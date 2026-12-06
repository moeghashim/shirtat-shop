import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FollowerCodeCard } from "@/components/creators/follower-code";
import { ChangePasswordForm, AvatarForm, SubmitDesignForm } from "@/components/creators/forms";
import { PayoutLedger } from "@/components/creators/payout-ledger";
import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { adminDesignersUrl } from "@/lib/admin-api/urls";
import { signOutAction } from "@/lib/creators/action";
import { getSession } from "@/lib/creators/auth";
import {
  previewCreator,
  previewEarnings,
  previewRequested,
} from "@/lib/creators/dashboard-preview";
import { needsDesignerDiscount } from "@/lib/creators/discount-code";
import { attachCreatorDiscount } from "@/lib/creators/discount-shopify";
import { getCreatorEarnings, type CreatorEarnings } from "@/lib/creators/earnings";
import { ledgerAsOfNow, type LedgerSale } from "@/lib/creators/ledger";
import { salesForLedger } from "@/lib/creators/ledger-records";
import { designProductTypeIds, getProductType } from "@/lib/creators/product-types";
import { designReviewStatus } from "@/lib/creators/review-status";
import { getCreator, saveCreator } from "@/lib/creators/store";
import { CREATOR_TERMS } from "@/lib/creators/terms";
import { siteUrl } from "@/lib/creators/tokens";
import type { DesignRecord } from "@/lib/creators/types";
import { formatLocale, localizePath, type Locale, type Translate } from "@/lib/i18n";
import { getLocale, getT } from "@/lib/i18n/server";

function designStatusKey(design: DesignRecord): string {
  const review = designReviewStatus(design);
  if (review === "declined") return "Declined";
  if (review === "approved" && design.status === "published") return "Approved · live in the store";
  if (review === "approved") return "Approved";
  return "Pending review";
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Designer dashboard"), robots: { index: false } };
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string | string[] }>;
}) {
  const t = await getT();
  return (
    <Page>
      <Container className="max-w-4xl">
        <h1 className="text-3xl md:text-5xl font-semibold">{t("Designer dashboard")}</h1>
        <Suspense fallback={<p className="mt-8 text-muted-foreground">{t("Loading…")}</p>}>
          <DashboardContent searchParams={searchParams} />
        </Suspense>
      </Container>
    </Page>
  );
}

function Stat({ label, value, hint }: { hint?: string; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold" dir="ltr">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function SignOut({ locale, t }: { locale: Locale; t: Translate }) {
  return (
    <form action={signOutAction}>
      <input type="hidden" name="locale" value={locale} />
      <button className="text-sm underline cursor-pointer" type="submit">
        {t("Sign out")}
      </button>
    </form>
  );
}

async function DashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string | string[] }>;
}) {
  const locale = await getLocale();
  const t = await getT();
  const params = await searchParams;
  const previewValue = Array.isArray(params.preview) ? params.preview[0] : params.preview;
  if (previewRequested(previewValue)) {
    const earnings = previewEarnings();
    return (
      <ApprovedDashboard
        creator={previewCreator()}
        data={earnings}
        ledgerSales={earnings.sales}
        locale={locale}
        preview
        t={t}
      />
    );
  }
  const session = await getSession();
  if (!session) redirect(localizePath(locale, "/creators/signin"));
  if (session.isAdmin) redirect(adminDesignersUrl());
  const creator = await getCreator(session.uid);
  if (!creator) redirect(localizePath(locale, "/creators/apply"));
  if (needsDesignerDiscount(creator)) {
    try {
      if (await attachCreatorDiscount(creator)) await saveCreator(creator);
    } catch {
      creator.discountError ??= "Could not save the follower code";
    }
  }

  if (creator.status !== "approved") {
    return (
      <div className="mt-8 flex flex-col gap-4">
        <p className="text-lg">{t("Hello, {name}.", { name: creator.name })}</p>
        <div className="rounded-2xl border border-border bg-muted/60 p-6">
          <p className="font-semibold">
            {creator.status === "pending"
              ? t("Your application is under review.")
              : t("Your application was not approved this time.")}
          </p>
          <p className="mt-2 text-muted-foreground">
            {creator.status === "pending"
              ? t(
                  "We review every application by hand. Your dashboard opens as soon as you are approved.",
                )
              : t(
                  "Thank you for applying. You are welcome to apply again with new work in the future.",
                )}
          </p>
        </div>
        <SignOut locale={locale} t={t} />
      </div>
    );
  }

  const data = await getCreatorEarnings(creator);
  return (
    <ApprovedDashboard
      creator={creator}
      data={data}
      ledgerSales={await salesForLedger(creator.id, data?.sales ?? null)}
      locale={locale}
      t={t}
    />
  );
}

function ApprovedDashboard({
  creator,
  data,
  ledgerSales,
  locale,
  preview = false,
  t,
}: {
  creator: NonNullable<Awaited<ReturnType<typeof getCreator>>>;
  data: CreatorEarnings | null;
  ledgerSales: LedgerSale[];
  locale: Locale;
  preview?: boolean;
  t: Translate;
}) {
  const ledger = ledgerAsOfNow({
    payouts: creator.payouts ?? [],
    rate: data?.rate ?? CREATOR_TERMS.baseRate,
    sales: ledgerSales,
    tier: data?.tier ?? "standard",
  });
  const money = (n: number) =>
    new Intl.NumberFormat(formatLocale(locale), {
      style: "currency",
      currency: data?.currency ?? "USD",
    }).format(n);
  const num = (n: number) => new Intl.NumberFormat(formatLocale(locale)).format(n);
  const progress = data
    ? Math.min(100, Math.round((data.quarterUnits / CREATOR_TERMS.topUnitsPerQuarter) * 100))
    : 0;
  const share = creator.discountCode
    ? t("Get 15% off at Shirtat with my code {code} — {url}", {
        code: locale === "ar" ? `\u2066${creator.discountCode}\u2069` : creator.discountCode,
        url: locale === "ar" ? `\u2066${siteUrl()}\u2069` : siteUrl(),
      })
    : "";

  return (
    <div className="mt-8 flex flex-col gap-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg">
          {t("Hello, {name}.", { name: creator.name })}{" "}
          <span className="text-muted-foreground" dir="ltr">
            @{creator.handle}
          </span>
        </p>
        <SignOut locale={locale} t={t} />
      </div>
      <FollowerCodeCard
        code={creator.discountCode ?? ""}
        share={share}
        uses={data ? data.codeUses : null}
        windowDays={data?.windowDays ?? CREATOR_TERMS.ordersWindowDays}
      />
      {!creator.avatar && !creator.details?.avatar && (
        <section className="flex flex-col gap-3 rounded-2xl border-2 border-foreground p-6">
          <h2 className="text-xl font-semibold">{t("Add your logo or profile picture")}</h2>
          <p className="text-muted-foreground">
            {t(
              "Every designer needs one. Until you add it, your designer page shows your initials.",
            )}
          </p>
          <AvatarForm />
        </section>
      )}
      {!data ? (
        <p className="text-muted-foreground">
          {t("Sales data is temporarily unavailable. Please try again later.")}
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Stat label={t("Units sold")} value={num(data.units)} />
            <Stat
              label={t("Net sales")}
              value={money(data.netSales)}
              hint={t("After discounts and refunds, excluding tax and shipping.")}
            />
            <Stat
              label={t("Refunds")}
              value={`−${money(data.refunds)}`}
              hint={t("{units} refunded units, deducted from net sales and earnings.", {
                units: num(data.refundedUnits),
              })}
            />
            <Stat
              label={t("Earnings")}
              value={money(data.earnings)}
              hint={t("At your current rate of {rate}.", {
                rate: `${Math.round(data.rate * 100)}%`,
              })}
            />
            <Stat
              label={t("Pending hold")}
              value={money(ledger.pendingUsd)}
              hint={t(
                "Commission on orders from the last {days} days. It is not ready to pay yet.",
                {
                  days: CREATOR_TERMS.holdDays,
                },
              )}
            />
            <Stat
              label={t("Payable now")}
              value={money(ledger.payableUsd)}
              hint={
                ledger.rollsOver
                  ? t("Under ${min}, so this balance rolls over to the next month.", {
                      min: CREATOR_TERMS.minimumPayoutUsd,
                    })
                  : t(
                      "Paid by PayPal or Wise by the {day}th once the balance reaches ${min}. Smaller balances roll over.",
                      {
                        day: CREATOR_TERMS.payoutDayOfMonth,
                        min: CREATOR_TERMS.minimumPayoutUsd,
                      },
                    )
              }
            />
            <Stat
              label={t("Balance")}
              value={money(ledger.balanceUsd)}
              hint={
                ledger.balanceUsd < 0
                  ? t("This deficit carries forward into the next period.")
                  : t(
                      "Available commission minus payments. A deficit carries forward when refunds in a period exceed sales.",
                    )
              }
            />
            <Stat
              label={t("Tier")}
              value={data.tier === "top" ? t("Top designer") : t("Standard")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-medium">
              {t("Progress to the top tier: {units} of {target} units this quarter", {
                units: num(data.quarterUnits),
                target: num(CREATOR_TERMS.topUnitsPerQuarter),
              })}
            </p>
            <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-foreground"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <h2 className="text-2xl font-semibold">{t("Your products")}</h2>
            {data.products.length === 0 ? (
              <p className="text-muted-foreground">
                {t("No products are linked to your account yet.")}
              </p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="py-2 text-start font-medium">{t("Product")}</th>
                    <th className="py-2 text-end font-medium">{t("Units")}</th>
                    <th className="py-2 text-end font-medium">{t("Net sales")}</th>
                    <th className="py-2 text-end font-medium">{t("Earnings")}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.products.map((p) => (
                    <tr key={p.productId} className="border-b">
                      <td className="py-2">
                        <Link className="underline" href={`/products/${p.handle}`}>
                          {p.title}
                        </Link>
                      </td>
                      <td className="py-2 text-end" dir="ltr">
                        {num(p.units)}
                      </td>
                      <td className="py-2 text-end" dir="ltr">
                        {money(p.netSales)}
                      </td>
                      <td className="py-2 text-end" dir="ltr">
                        {money(p.netSales * data.rate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {data.converted
              ? t(
                  "All figures are in US dollars. Orders paid in another currency are converted at the exchange rate on the order date (ECB reference rates).",
                )
              : t("All figures are in US dollars.")}
          </p>
          <p className="text-sm text-muted-foreground">
            {t(
              "Figures cover the last {days} days of orders, the furthest back Shopify lets this site read, and update when you reload. Final payouts are confirmed by Shirtat.",
              { days: data.windowDays },
            )}
          </p>
        </>
      )}
      <PayoutLedger
        ledger={ledger}
        locale={locale}
        salesKnown={data !== null || ledgerSales.length > 0}
        t={t}
      />
      {(creator.designs?.length ?? 0) > 0 && (
        <div className="mt-2 flex flex-col gap-2">
          <h3 className="text-lg font-semibold">{t("Your designs")}</h3>
          <ul className="divide-y divide-border rounded-xl border border-border">
            {creator.designs!.map((d) => {
              const labels = designProductTypeIds(d).map((id) => {
                const type = getProductType(id);
                return type ? (locale === "ar" ? type.labelAr : type.labelEn) : id;
              });
              return (
                <li
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <span>
                    <span className="font-medium">{d.title}</span>
                    {labels.length > 0 && (
                      <span className="text-muted-foreground"> · {labels.join(" · ")}</span>
                    )}
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className="rounded-full bg-muted px-3 py-1 text-xs">
                      {t(designStatusKey(d))}
                    </span>
                    {d.declineReason ? (
                      <span className="max-w-sm text-end text-muted-foreground" dir="auto">
                        {d.declineReason}
                      </span>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {preview ? null : (
        <section className="flex flex-col gap-4 rounded-2xl border border-border p-6">
          <h2 className="text-2xl font-semibold">{t("Submit a new design")}</h2>
          <SubmitDesignForm />
        </section>
      )}
      {preview ? null : (
        <details className="rounded-2xl border border-border p-6">
          <summary className="cursor-pointer text-lg font-semibold">{t("Change password")}</summary>
          <div className="mt-4 max-w-md">
            <ChangePasswordForm />
          </div>
        </details>
      )}
    </div>
  );
}
