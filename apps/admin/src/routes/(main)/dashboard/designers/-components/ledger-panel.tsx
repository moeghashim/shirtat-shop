import { useMemo, useState } from "react";

import { useNavigate } from "@tanstack/react-router";

import {
  DashboardCard,
  type RecordColumn,
  RecordTable,
  recordTableLabels,
  SectionHeader,
  StatCard,
} from "@/components/blocks";
import { CardContent } from "@/components/ui/card";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

import type { DesignerLedgerView } from "../../../../../../../../lib/admin-api/types.ts";
import type { LedgerEntry, LedgerPeriod } from "../../../../../../../../lib/creators/ledger.ts";
import { money, useDesignLocale, useText } from "./copy";

function balanceNote(ledger: DesignerLedgerView, t: ReturnType<typeof useText>): string {
  if (!ledger.salesKnown) return t("salesUnavailable");
  if (ledger.balanceUsd < 0) return t("deficit");
  if (ledger.rollsOver) return t("rollover");
  if (ledger.payableUsd > 0) return t("ready");
  return t("balanceHelp");
}

function methodName(t: ReturnType<typeof useText>, method: LedgerEntry["method"]): string {
  if (method === "bank") return t("bank");
  if (method === "other") return t("other");
  if (method === "wise") return t("wise");
  return t("paypal");
}

function kindLabel(t: ReturnType<typeof useText>, entry: LedgerEntry): string {
  if (entry.kind === "earning") return t("earning");
  if (entry.kind === "refund") return t("refund");
  return methodName(t, entry.method);
}

function detailLabel(t: ReturnType<typeof useText>, entry: LedgerEntry): string {
  if (entry.kind === "payment") return entry.reference?.trim() || t("payment");
  const units = t("units", { count: entry.units });
  return entry.title ? `${entry.title} · ${units}` : units;
}

type DesignRow = DesignerLedgerView["designs"][number] & { untied?: boolean };

export function LedgerPanel({ ledgers, sample = false }: { ledgers: readonly DesignerLedgerView[]; sample?: boolean }) {
  const locale = useDesignLocale();
  const t = useText();
  const navigate = useNavigate();
  const [creatorId, setCreatorId] = useState(ledgers[0]?.creatorId ?? "");
  const ledger = ledgers.find((item) => item.creatorId === creatorId) ?? ledgers[0];
  const entryColumns = useMemo<RecordColumn<LedgerEntry>[]>(
    () => [
      {
        accessor: (row) => row.at,
        aggregate: "count",
        cell: (row) => <span dir="ltr">{row.at}</span>,
        header: t("date"),
        id: "at",
        type: "date",
        width: 130,
      },
      {
        accessor: (row) => `${kindLabel(t, row)}${row.held ? ` · ${t("held")}` : ""}`,
        header: t("kind"),
        id: "kind",
        type: "text",
        width: 160,
      },
      {
        accessor: (row) => detailLabel(t, row),
        cell: (row) => <span dir="auto">{detailLabel(t, row)}</span>,
        header: t("detail"),
        id: "detail",
        type: "text",
        width: 240,
      },
      {
        accessor: (row) => row.amountUsd,
        cell: (row) => <span dir="ltr">{money(locale, row.amountUsd)}</span>,
        format: (value) => money(locale, value),
        header: t("amount"),
        id: "amountUsd",
        type: "currency",
        width: 130,
      },
      {
        accessor: (row) => row.balanceUsd,
        cell: (row) => <span dir="ltr">{row.balanceUsd === null ? "—" : money(locale, row.balanceUsd)}</span>,
        header: t("running"),
        id: "balanceUsd",
        type: "currency",
        width: 150,
      },
    ],
    [locale, t],
  );
  const periodColumns = useMemo<RecordColumn<LedgerPeriod>[]>(
    () => [
      {
        accessor: (row) => row.month,
        aggregate: "count",
        cell: (row) => <span dir="ltr">{row.month}</span>,
        header: t("month"),
        id: "month",
        type: "text",
        width: 120,
      },
      {
        accessor: (row) => row.earnedUsd,
        cell: (row) => <span dir="ltr">{money(locale, row.earnedUsd)}</span>,
        format: (value) => money(locale, value),
        header: t("earning"),
        id: "earnedUsd",
        type: "currency",
        width: 130,
      },
      {
        accessor: (row) => row.refundedCommissionUsd,
        cell: (row) => <span dir="ltr">{money(locale, row.refundedCommissionUsd)}</span>,
        format: (value) => money(locale, value),
        header: t("refunds"),
        id: "refundedCommissionUsd",
        type: "currency",
        width: 130,
      },
      {
        accessor: (row) => row.netCommissionUsd,
        cell: (row) => <span dir="ltr">{money(locale, row.netCommissionUsd)}</span>,
        format: (value) => money(locale, value),
        header: t("net"),
        id: "netCommissionUsd",
        type: "currency",
        width: 180,
      },
      {
        accessor: (row) => row.paidUsd,
        cell: (row) => <span dir="ltr">{money(locale, row.paidUsd)}</span>,
        format: (value) => money(locale, value),
        header: t("paid"),
        id: "paidUsd",
        type: "currency",
        width: 120,
      },
    ],
    [locale, t],
  );
  const designColumns = useMemo<RecordColumn<DesignRow>[]>(
    () => [
      {
        accessor: (row) => row.title,
        aggregate: "count",
        cell: (row) => (row.untied ? t("otherProducts") : <span dir="auto">{row.title}</span>),
        header: t("designPage"),
        id: "title",
        type: "text",
        width: 240,
      },
      {
        accessor: (row) => {
          if (row.untied || !row.unlisted) return "";
          return t("notOnProduct");
        },
        header: t("listing"),
        id: "listing",
        type: "text",
        width: 420,
      },
      {
        accessor: (row) => row.units,
        header: t("unitsSold"),
        id: "units",
        type: "number",
        width: 120,
      },
      {
        accessor: (row) => (ledger?.salesKnown ? row.commissionUsd : null),
        cell: (row) => <span dir="ltr">{ledger?.salesKnown ? money(locale, row.commissionUsd) : "—"}</span>,
        format: (value) => money(locale, value),
        header: t("commission"),
        id: "commissionUsd",
        type: "currency",
        width: 140,
      },
      {
        accessor: (row) => (ledger?.salesKnown ? row.refundCommissionUsd : null),
        cell: (row) => <span dir="ltr">{ledger?.salesKnown ? money(locale, row.refundCommissionUsd) : "—"}</span>,
        format: (value) => money(locale, value),
        header: t("refunds"),
        id: "refundCommissionUsd",
        type: "currency",
        width: 130,
      },
    ],
    [ledger?.salesKnown, locale, t],
  );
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
  const designRows: DesignRow[] = [
    ...ledger.designs,
    ...(ledger.untiedUnits > 0 || ledger.untiedCommissionUsd !== 0
      ? [
          {
            commissionUsd: ledger.untiedCommissionUsd,
            creatorId: ledger.creatorId,
            designId: "untied",
            refundCommissionUsd: 0,
            refundedUnits: 0,
            title: t("otherProducts"),
            units: ledger.untiedUnits,
            unlisted: false,
            untied: true,
          },
        ]
      : []),
  ];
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
        <CardContent className="px-0 pb-0">
          <div className="flex h-72 flex-col border-t">
            <RecordTable
              aria-label={t("entries")}
              columns={entryColumns}
              data={[...ledger.entries]}
              empty={<p className="text-muted-foreground text-sm">{t("noLines")}</p>}
              getRowId={(row) => row.id}
              labels={recordTableLabels(locale)}
            />
          </div>
        </CardContent>
      </DashboardCard>
      {ledger.periods.length > 0 ? (
        <DashboardCard>
          <SectionHeader id="ledger-periods-heading" title={t("period")} />
          <CardContent className="px-0 pb-0">
            <div className="flex h-72 flex-col border-t">
              <RecordTable
                aria-label={t("period")}
                columns={periodColumns}
                data={[...ledger.periods]}
                getRowId={(row) => row.month}
                labels={recordTableLabels(locale)}
              />
            </div>
          </CardContent>
        </DashboardCard>
      ) : null}
      <DashboardCard>
        <SectionHeader description={t("byDesignHelp")} id="earnings-by-design-heading" title={t("byDesign")} />
        <CardContent className="px-0 pb-0">
          <div className="flex h-72 flex-col border-t">
            <RecordTable
              aria-label={t("byDesign")}
              columns={designColumns}
              data={designRows}
              empty={<p className="text-muted-foreground text-sm">{t("noLines")}</p>}
              getRowId={(row) => row.designId}
              labels={recordTableLabels(locale)}
              onCellOpen={(rowId) => {
                const row = designRows.find((item) => item.designId === rowId);
                if (!row || row.untied) return;
                void navigate({
                  params: { creatorId: row.creatorId, designId: row.designId },
                  to: "/dashboard/designs/$creatorId/$designId",
                });
              }}
              onRowOpen={(rowId) => {
                const row = designRows.find((item) => item.designId === rowId);
                if (!row || row.untied) return;
                void navigate({
                  params: { creatorId: row.creatorId, designId: row.designId },
                  to: "/dashboard/designs/$creatorId/$designId",
                });
              }}
            />
          </div>
        </CardContent>
      </DashboardCard>
    </section>
  );
}
