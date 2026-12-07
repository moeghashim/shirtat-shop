import { Link } from "@tanstack/react-router";

import { DashboardCard, PageHeader, SectionHeader, StatCard } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CardContent } from "@/components/ui/card";

import type { ChatsView, DesignersView } from "../../../../../../../lib/admin-api/types.ts";
import { money } from "../designers/-components/copy";
import { designerGlance } from "../designers/-components/designer-stats";
import { LanguageToggle } from "./language-toggle";
import { type OverviewLocale, overviewText, paidSummary } from "./overview-copy";

function lang(locale: OverviewLocale): { lang: "ar" } | Record<string, never> {
  return locale === "ar" ? { lang: "ar" } : {};
}

export function Overview({
  asOf,
  chats,
  designers,
  locale,
  onLocale,
}: {
  asOf: string;
  chats: { data: ChatsView | null; error: string | null };
  designers: { data: DesignersView | null; error: string | null; sample: boolean };
  locale: OverviewLocale;
  onLocale: () => void;
}) {
  const t = (key: Parameters<typeof overviewText>[1]) => overviewText(locale, key);
  const view = designers.data;
  const glance = view ? designerGlance(view, asOf) : null;
  const cash = (value: number | null | undefined) => {
    if (value === null || value === undefined) return "—";
    return <span dir="ltr">{money(locale, value)}</span>;
  };
  const pending = view?.creators.filter((creator) => creator.status === "pending").slice(0, 5) ?? [];
  const moneyRows =
    view?.ledgers
      .filter((ledger) => ledger.pendingUsd > 0 || ledger.payableUsd > 0)
      .slice()
      .sort((left, right) => right.payableUsd - left.payableUsd || right.pendingUsd - left.pendingUsd)
      .slice(0, 5) ?? [];
  const sessions = chats.data?.sessions.slice(0, 4) ?? [];
  const sample = designers.sample || Boolean(chats.data?.sessions.some((item) => item.sessionId === "sample-layout"));
  return (
    <div className="grid w-full min-w-0 gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      <PageHeader
        actions={<LanguageToggle locale={locale} onToggle={onLocale} />}
        description={t("description")}
        title={t("title")}
      />
      {sample ? (
        <p className="bg-muted rounded-lg px-3 py-2 text-sm" role="note">
          {t("sample")}
        </p>
      ) : null}
      {designers.error ? (
        <Alert variant="destructive">
          <AlertTitle>{t("designersUnavailable")}</AlertTitle>
          <AlertDescription>{designers.error}</AlertDescription>
        </Alert>
      ) : null}
      {chats.error ? (
        <Alert variant="destructive">
          <AlertTitle>{t("chatsUnavailable")}</AlertTitle>
          <AlertDescription>{chats.error}</AlertDescription>
        </Alert>
      ) : null}
      {glance ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            help={t("waitingHelp")}
            label={t("waiting")}
            value={
              <Link className="underline" search={lang(locale)} to="/dashboard/designs">
                {glance.waiting}
              </Link>
            }
          />
          <StatCard
            help={t("holdHelp")}
            label={t("hold")}
            value={
              <Link className="underline" search={lang(locale)} to="/dashboard/payouts">
                {cash(glance.onHoldUsd)}
              </Link>
            }
          />
          <StatCard
            help={t("balanceHelp")}
            label={t("balance")}
            value={
              <Link className="underline" search={lang(locale)} to="/dashboard/payouts">
                {cash(glance.balanceUsd)}
              </Link>
            }
          />
          <StatCard
            help={t("payableHelp")}
            label={t("payable")}
            value={
              <Link className="underline" search={lang(locale)} to="/dashboard/payouts">
                {cash(glance.payableUsd)}
              </Link>
            }
          />
        </div>
      ) : null}
      {glance ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            help={
              <span className="grid gap-1">
                <span>{t("paidHelp")}</span>
                <span>{paidSummary(locale, glance.payoutCount, glance.designersPaid)}</span>
              </span>
            }
            label={t("paid")}
            value={
              <Link className="underline" search={lang(locale)} to="/dashboard/payouts">
                {cash(glance.paidUsd)}
              </Link>
            }
          />
          {view?.performance.salesUnavailable ? null : (
            <StatCard
              help={t("salesHelp")}
              label={t("units")}
              value={
                <Link className="underline" hash="performance-heading" search={lang(locale)} to="/dashboard/designers">
                  {glance.units30}
                </Link>
              }
            />
          )}
          {view?.performance.salesUnavailable ? null : (
            <StatCard
              help={t("salesHelp")}
              label={t("royalties")}
              value={
                <Link className="underline" hash="performance-heading" search={lang(locale)} to="/dashboard/designers">
                  {cash(glance.royalties30Usd)}
                </Link>
              }
            />
          )}
        </div>
      ) : null}
      {view?.performance.salesUnavailable ? (
        <p className="text-muted-foreground text-sm">{t("salesUnavailable")}</p>
      ) : null}
      <h2 className="text-base font-medium tracking-tight">{t("attention")}</h2>
      <div className="grid gap-4 xl:grid-cols-2">
        <DashboardCard>
          <SectionHeader
            actions={
              <Link className="text-sm underline" search={lang(locale)} to="/dashboard/designs">
                {t("openDesigns")}
              </Link>
            }
            description={t("waitingHelp")}
            title={t("waiting")}
          />
          <CardContent>
            {view && view.waiting.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t("noWaiting")}</p>
            ) : null}
            <ul className="grid">
              {view?.waiting.slice(0, 5).map((item) => (
                <li className="border-b py-3 last:border-b-0" key={`${item.creatorId}-${item.designId}`}>
                  <Link
                    className="grid gap-1"
                    params={{ creatorId: item.creatorId, designId: item.designId }}
                    search={lang(locale)}
                    to="/dashboard/designs/$creatorId/$designId"
                  >
                    <span className="text-sm font-medium underline" dir="auto">
                      {item.title}
                    </span>
                    <span className="text-muted-foreground text-sm">{item.designerName}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </DashboardCard>
        <DashboardCard>
          <SectionHeader
            actions={
              <Link className="text-sm underline" search={lang(locale)} to="/dashboard/payouts">
                {t("openPayouts")}
              </Link>
            }
            description={t("holdHelp")}
            title={t("payable")}
          />
          <CardContent>
            {view && moneyRows.length === 0 ? <p className="text-muted-foreground text-sm">{t("noMoney")}</p> : null}
            <ul className="grid">
              {moneyRows.map((ledger) => (
                <li
                  className="flex items-baseline justify-between gap-3 border-b py-3 last:border-b-0"
                  key={ledger.creatorId}
                >
                  <Link className="text-sm font-medium underline" search={lang(locale)} to="/dashboard/payouts">
                    {ledger.name}
                  </Link>
                  <span className="text-muted-foreground text-sm" dir="ltr">
                    {t("payableLine")} {money(locale, ledger.payableUsd)} · {t("holdLine")}{" "}
                    {money(locale, ledger.pendingUsd)}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </DashboardCard>
        <DashboardCard>
          <SectionHeader
            actions={
              <Link
                className="text-sm underline"
                search={locale === "ar" ? { lang: "ar", show: "pending" } : { show: "pending" }}
                to="/dashboard/designers"
              >
                {t("openDesigners")}
              </Link>
            }
            description={t("applicationsHelp")}
            title={t("applications")}
          />
          <CardContent>
            {view && pending.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t("noApplications")}</p>
            ) : null}
            <ul className="grid">
              {pending.map((creator) => (
                <li className="border-b py-3 last:border-b-0" key={creator.id}>
                  <Link
                    className="text-sm font-medium underline"
                    params={{ creatorId: creator.id }}
                    search={lang(locale)}
                    to="/dashboard/designers/$creatorId"
                  >
                    {creator.name}
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </DashboardCard>
        <DashboardCard>
          <SectionHeader
            actions={
              <Link className="text-sm underline" search={lang(locale)} to="/dashboard/chats">
                {t("openChats")}
              </Link>
            }
            description={t("chatsHelp")}
            title={t("chatsTitle")}
          />
          <CardContent>
            {chats.data && sessions.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t("noChats")}</p>
            ) : null}
            <ul className="grid">
              {sessions.map((item) => (
                <li className="border-b py-3 last:border-b-0" key={item.sessionId}>
                  <Link
                    className="grid gap-1"
                    params={{ sessionId: item.sessionId }}
                    search={item.sessionId === "sample-layout" ? { ...lang(locale), fixture: "sample" } : lang(locale)}
                    to="/dashboard/chats/$sessionId"
                  >
                    <span className="text-sm font-medium underline" dir={item.direction}>
                      {item.preview}
                    </span>
                    <span className="text-muted-foreground text-sm">
                      {item.turns} {item.turns === 1 ? t("reply") : t("replies")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </DashboardCard>
        <DashboardCard>
          <SectionHeader
            actions={
              <Link className="text-sm underline" search={lang(locale)} to="/dashboard/seo">
                {t("openSeo")}
              </Link>
            }
            description={t("seoHelp")}
            title={t("seoTitle")}
          />
        </DashboardCard>
      </div>
    </div>
  );
}
