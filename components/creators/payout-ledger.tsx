import type { DesignerLedger, LedgerEntry } from "@/lib/creators/ledger";
import { CREATOR_TERMS } from "@/lib/creators/terms";
import { formatLocale, type Locale, type Translate } from "@/lib/i18n";

function money(locale: Locale, value: number): string {
  return new Intl.NumberFormat(formatLocale(locale), {
    currency: "USD",
    style: "currency",
  }).format(value);
}

function entryKind(t: Translate, entry: LedgerEntry): string {
  if (entry.kind === "earning") return t("Earning");
  if (entry.kind === "refund") return t("Refund");
  if (entry.method === "bank") return t("Bank transfer");
  if (entry.method === "other") return t("Other");
  if (entry.method === "wise") return t("Wise");
  return t("PayPal");
}

function entryDetail(t: Translate, entry: LedgerEntry): string {
  if (entry.kind === "payment") {
    return entry.reference?.trim()
      ? t("Reference: {note}", { note: entry.reference.trim() })
      : t("Payment");
  }
  const units = t("{units} units", { units: entry.units });
  return entry.title ? `${entry.title} · ${units}` : units;
}

export function PayoutLedger({
  ledger,
  locale,
  salesKnown,
  t,
}: {
  ledger: DesignerLedger;
  locale: Locale;
  salesKnown: boolean;
  t: Translate;
}) {
  const tier = ledger.tier === "top" ? t("Top designer") : t("Standard");
  const balanceNote = !salesKnown
    ? t(
        "Sales figures are unavailable, so the balance cannot be calculated. Recorded payments are listed below.",
      )
    : ledger.balanceUsd < 0
      ? t("This deficit carries forward into the next period.")
      : ledger.rollsOver
        ? t("Under ${min}, so this balance rolls over to the next month.", {
            min: CREATOR_TERMS.minimumPayoutUsd,
          })
        : ledger.payableUsd > 0
          ? t("Ready to pay by the {day}th.", { day: CREATOR_TERMS.payoutDayOfMonth })
          : t(
              "Available commission minus payments. A deficit carries forward when refunds in a period exceed sales.",
            );

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-semibold">{t("Payout ledger")}</h2>
      <p className="text-sm text-muted-foreground">
        {t("This ledger is read-only. Shirtat records a payment after each payout.")}
      </p>
      <p className="text-sm text-muted-foreground">
        {t(
          "Your rate is {rate} ({tier}). Top designers earn 20% after 50 units in a calendar quarter.",
          {
            rate: `${Math.round(ledger.rate * 100)}%`,
            tier,
          },
        )}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat
          hint={t("Commission on orders from the last {days} days. It is not ready to pay yet.", {
            days: ledger.holdDays,
          })}
          label={t("Pending hold")}
          value={money(locale, ledger.pendingUsd)}
        />
        <Stat
          hint={t("Commission past the {days}-day hold, after refunds.", { days: ledger.holdDays })}
          label={t("Available")}
          value={money(locale, ledger.matureUsd)}
        />
        <Stat label={t("Paid out")} value={money(locale, ledger.paidUsd)} />
        <Stat
          hint={balanceNote}
          label={t("Balance")}
          value={salesKnown ? money(locale, ledger.balanceUsd) : "—"}
        />
        <Stat
          hint={t(
            "Paid by PayPal or Wise by the {day}th once the balance reaches ${min}. Smaller balances roll over.",
            { day: CREATOR_TERMS.payoutDayOfMonth, min: CREATOR_TERMS.minimumPayoutUsd },
          )}
          label={t("Payable now")}
          value={salesKnown ? money(locale, ledger.payableUsd) : "—"}
        />
      </div>
      {ledger.periods.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-lg font-semibold">{t("By month")}</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="py-2 text-start font-medium">{t("Month")}</th>
                <th className="py-2 text-end font-medium">{t("Earning")}</th>
                <th className="py-2 text-end font-medium">{t("Refunds")}</th>
                <th className="py-2 text-end font-medium">{t("Net commission")}</th>
                <th className="py-2 text-end font-medium">{t("Paid out")}</th>
              </tr>
            </thead>
            <tbody>
              {ledger.periods.map((period) => (
                <tr className="border-b" key={period.month}>
                  <td className="py-2" dir="ltr">
                    {period.month}
                  </td>
                  <td className="py-2 text-end" dir="ltr">
                    {money(locale, period.earnedUsd)}
                  </td>
                  <td className="py-2 text-end" dir="ltr">
                    {money(locale, period.refundedCommissionUsd)}
                  </td>
                  <td className="py-2 text-end" dir="ltr">
                    {money(locale, period.netCommissionUsd)}
                  </td>
                  <td className="py-2 text-end" dir="ltr">
                    {money(locale, period.paidUsd)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <h3 className="text-lg font-semibold">{t("Ledger lines")}</h3>
        <p className="text-sm text-muted-foreground">
          {t("Oldest first. Lines still on hold do not change the running balance.")}
        </p>
        {ledger.entries.length === 0 ? (
          <p className="text-muted-foreground">
            {t("No earnings or payments in this ledger yet.")}
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="py-2 text-start font-medium">{t("Date")}</th>
                <th className="py-2 text-start font-medium">{t("Type")}</th>
                <th className="py-2 text-start font-medium">{t("Detail")}</th>
                <th className="py-2 text-end font-medium">{t("Amount")}</th>
                <th className="py-2 text-end font-medium">{t("Running balance")}</th>
              </tr>
            </thead>
            <tbody>
              {ledger.entries.map((entry) => (
                <tr className="border-b" key={entry.id}>
                  <td className="py-2" dir="ltr">
                    {entry.at}
                  </td>
                  <td className="py-2">
                    {entryKind(t, entry)}
                    {entry.held ? ` · ${t("On hold")}` : ""}
                  </td>
                  <td className="py-2" dir="auto">
                    {entryDetail(t, entry)}
                  </td>
                  <td className="py-2 text-end" dir="ltr">
                    {money(locale, entry.amountUsd)}
                  </td>
                  <td className="py-2 text-end" dir="ltr">
                    {entry.balanceUsd === null ? "—" : money(locale, entry.balanceUsd)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        {t(
          "Shopify returns the last {days} days of orders. Orders already recorded stay on this ledger after they leave that window, so a payment is not subtracted from missing commission. Amounts are US dollars.",
          { days: CREATOR_TERMS.ordersWindowDays },
        )}
      </p>
    </section>
  );
}

function Stat({ hint, label, value }: { hint?: string; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold" dir="ltr">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
