import { useState } from "react";

import { Link } from "@tanstack/react-router";

import { DashboardCard, SectionHeader, StatCard } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

import type { DesignerLedgerView } from "../../../../../../../../lib/admin-api/types.ts";
import type { LedgerEntry } from "../../../../../../../../lib/creators/ledger.ts";
import { money, useDesignLocale, useText } from "./copy";
import { useDesignerAction } from "./use-designer-action";

function balanceNote(ledger: DesignerLedgerView, t: ReturnType<typeof useText>): string {
  if (!ledger.salesKnown) return t("salesUnavailable");
  if (ledger.balanceUsd < 0) return t("deficit");
  if (ledger.rollsOver) return t("rollover");
  if (ledger.payableUsd > 0) return t("ready");
  return t("balanceHelp");
}

function kindLabel(t: ReturnType<typeof useText>, entry: LedgerEntry): string {
  if (entry.kind === "earning") return t("earning");
  if (entry.kind === "refund") return t("refund");
  return entry.method === "wise" ? t("wise") : t("paypal");
}

function detailLabel(t: ReturnType<typeof useText>, entry: LedgerEntry): string {
  if (entry.kind === "payment") return entry.reference?.trim() || t("payment");
  const units = t("units", { count: entry.units });
  return entry.title ? `${entry.title} · ${units}` : units;
}

export function LedgerPanel({
  ledgers,
  notify,
  sample = false,
}: {
  ledgers: readonly DesignerLedgerView[];
  notify: (notice: { ok: boolean; text: string }) => void;
  sample?: boolean;
}) {
  const locale = useDesignLocale();
  const t = useText();
  const { pending, submit } = useDesignerAction(notify);
  const [creatorId, setCreatorId] = useState(ledgers[0]?.creatorId ?? "");
  const ledger = ledgers.find((item) => item.creatorId === creatorId) ?? ledgers[0];
  const today = new Date().toISOString().slice(0, 10);
  if (!ledger) {
    return (
      <section aria-labelledby="ledger-heading" className="grid gap-3" id="commission-ledger">
        <DashboardCard>
          <SectionHeader description={t("ledgerDescription")} id="ledger-heading" title={t("ledgerTitle")} />
          <CardContent>
            <p className="text-muted-foreground text-sm">{t("noDesigners")}</p>
          </CardContent>
        </DashboardCard>
      </section>
    );
  }
  const tier = ledger.tier === "top" ? t("top") : t("standard");
  const balanceHelp = balanceNote(ledger, t);
  return (
    <section
      aria-labelledby="ledger-heading"
      className="grid min-w-0 grid-cols-1 gap-3"
      dir={locale === "ar" ? "rtl" : "ltr"}
      id="commission-ledger"
      lang={locale}
    >
      <SectionHeader description={t("ledgerDescription")} id="ledger-heading" title={t("ledgerTitle")} />
      {sample ? <p className="text-muted-foreground text-sm">{t("sampleLedger")}</p> : null}
      <p className="text-muted-foreground text-sm">
        {t("rateNote", { rate: `${Math.round(ledger.rate * 100)}%`, tier })} {t("windowNote")}
      </p>
      {ledgers.length > 1 ? (
        <label className="grid w-fit gap-1 text-sm" htmlFor="ledger-designer">
          {t("designer")}
          <NativeSelect
            id="ledger-designer"
            onChange={(event) => setCreatorId(event.currentTarget.value)}
            value={ledger.creatorId}
          >
            {ledgers.map((item) => (
              <NativeSelectOption key={item.creatorId} value={item.creatorId}>
                {item.name}
                {item.handle ? ` (@${item.handle})` : ""}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
      ) : (
        <p className="text-sm font-medium" dir="auto">
          {ledger.name}
          {ledger.handle ? ` (@${ledger.handle})` : ""}
        </p>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        <StatCard
          help={balanceHelp}
          label={t("balance")}
          value={<span dir="ltr">{ledger.salesKnown ? money(locale, ledger.balanceUsd) : "—"}</span>}
        />
        <StatCard
          help={t("pendingHelp")}
          label={t("pendingHold")}
          value={<span dir="ltr">{money(locale, ledger.pendingUsd)}</span>}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          density="compact"
          help={t("availableHelp")}
          label={t("available")}
          level={3}
          value={<span dir="ltr">{money(locale, ledger.matureUsd)}</span>}
        />
        <StatCard
          density="compact"
          label={t("paid")}
          level={3}
          value={<span dir="ltr">{money(locale, ledger.paidUsd)}</span>}
        />
        <StatCard
          density="compact"
          help={t("payableHelp")}
          label={t("payableNow")}
          level={3}
          value={<span dir="ltr">{ledger.salesKnown ? money(locale, ledger.payableUsd) : "—"}</span>}
        />
      </div>
      <DashboardCard>
        <SectionHeader description={t("oldest")} id="ledger-lines-heading" title={t("entries")} />
        <CardContent>
          {ledger.entries.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t("noLines")}</p>
          ) : (
            <Table className="w-max min-w-full whitespace-nowrap">
              <TableHeader>
                <TableRow>
                  <TableHead>{t("date")}</TableHead>
                  <TableHead>{t("kind")}</TableHead>
                  <TableHead>{t("detail")}</TableHead>
                  <TableHead className="text-end">{t("amount")}</TableHead>
                  <TableHead className="text-end">{t("running")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ledger.entries.map((entry) => (
                  <TableRow className={entry.held ? "text-muted-foreground" : undefined} key={entry.id}>
                    <TableCell dir="ltr">{entry.at}</TableCell>
                    <TableCell>
                      {kindLabel(t, entry)}
                      {entry.held ? ` · ${t("held")}` : ""}
                    </TableCell>
                    <TableCell dir="auto">{detailLabel(t, entry)}</TableCell>
                    <TableCell className="text-end" dir="ltr">
                      {money(locale, entry.amountUsd)}
                    </TableCell>
                    <TableCell className="text-end" dir="ltr">
                      {entry.balanceUsd === null ? "—" : money(locale, entry.balanceUsd)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </DashboardCard>
      {ledger.periods.length > 0 ? (
        <DashboardCard>
          <SectionHeader id="ledger-periods-heading" title={t("period")} />
          <CardContent>
            <Table className="w-max min-w-full whitespace-nowrap">
              <TableHeader>
                <TableRow>
                  <TableHead>{t("month")}</TableHead>
                  <TableHead className="text-end">{t("earning")}</TableHead>
                  <TableHead className="text-end">{t("refunds")}</TableHead>
                  <TableHead className="text-end">{t("net")}</TableHead>
                  <TableHead className="text-end">{t("paid")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ledger.periods.map((period) => (
                  <TableRow key={period.month}>
                    <TableCell dir="ltr">{period.month}</TableCell>
                    <TableCell className="text-end" dir="ltr">
                      {money(locale, period.earnedUsd)}
                    </TableCell>
                    <TableCell className="text-end" dir="ltr">
                      {money(locale, period.refundedCommissionUsd)}
                    </TableCell>
                    <TableCell className="text-end" dir="ltr">
                      {money(locale, period.netCommissionUsd)}
                    </TableCell>
                    <TableCell className="text-end" dir="ltr">
                      {money(locale, period.paidUsd)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </DashboardCard>
      ) : null}
      <DashboardCard>
        <SectionHeader description={t("byDesignHelp")} id="earnings-by-design-heading" title={t("byDesign")} />
        <CardContent>
          {ledger.designs.length === 0 ? (
            <p className="text-muted-foreground text-sm">{t("noLines")}</p>
          ) : (
            <Table className="w-max min-w-full whitespace-nowrap">
              <TableHeader>
                <TableRow>
                  <TableHead>{t("designPage")}</TableHead>
                  <TableHead className="text-end">{t("unitsSold")}</TableHead>
                  <TableHead className="text-end">{t("commission")}</TableHead>
                  <TableHead className="text-end">{t("refunds")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ledger.designs.map((design) => (
                  <TableRow key={design.designId}>
                    <TableCell>
                      <Link
                        className="underline"
                        params={{ creatorId: design.creatorId, designId: design.designId }}
                        to="/dashboard/designs/$creatorId/$designId"
                      >
                        <span dir="auto">{design.title}</span>
                      </Link>
                      {design.unlisted ? <p className="text-muted-foreground text-xs">{t("notOnProduct")}</p> : null}
                    </TableCell>
                    <TableCell className="text-end" dir="ltr">
                      {design.units}
                    </TableCell>
                    <TableCell className="text-end" dir="ltr">
                      {ledger.salesKnown ? money(locale, design.commissionUsd) : "—"}
                    </TableCell>
                    <TableCell className="text-end" dir="ltr">
                      {ledger.salesKnown ? money(locale, design.refundCommissionUsd) : "—"}
                    </TableCell>
                  </TableRow>
                ))}
                {ledger.untiedUnits > 0 || ledger.untiedCommissionUsd !== 0 ? (
                  <TableRow>
                    <TableCell>{t("otherProducts")}</TableCell>
                    <TableCell className="text-end" dir="ltr">
                      {ledger.untiedUnits}
                    </TableCell>
                    <TableCell className="text-end" dir="ltr">
                      {ledger.salesKnown ? money(locale, ledger.untiedCommissionUsd) : "—"}
                    </TableCell>
                    <TableCell />
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </DashboardCard>
      <DashboardCard>
        <SectionHeader id="record-payment-heading" title={t("recordPayment")} />
        <CardContent>
          <form className="grid items-end gap-3 sm:grid-cols-2" onSubmit={submit("payout", { id: ledger.creatorId })}>
            <label className="grid gap-1 text-sm" htmlFor="payout-date">
              {t("date")}
              <Input defaultValue={today} id="payout-date" max={today} name="paidAt" required type="date" />
            </label>
            <label className="grid gap-1 text-sm" htmlFor="payout-amount">
              {t("amount")}
              <Input
                id="payout-amount"
                inputMode="decimal"
                min="0.01"
                name="amount"
                required
                step="0.01"
                type="number"
              />
            </label>
            <label className="grid gap-1 text-sm" htmlFor="payout-method">
              {t("method")}
              <NativeSelect defaultValue="paypal" id="payout-method" name="method" required>
                <NativeSelectOption value="paypal">{t("paypal")}</NativeSelectOption>
                <NativeSelectOption value="wise">{t("wise")}</NativeSelectOption>
              </NativeSelect>
            </label>
            <label className="grid gap-1 text-sm sm:col-span-2" htmlFor="payout-reference">
              {t("reference")}
              <Textarea id="payout-reference" name="reference" />
            </label>
            <div>
              <Button disabled={pending} type="submit">
                {pending ? t("saving") : t("savePayment")}
              </Button>
            </div>
          </form>
        </CardContent>
      </DashboardCard>
    </section>
  );
}
