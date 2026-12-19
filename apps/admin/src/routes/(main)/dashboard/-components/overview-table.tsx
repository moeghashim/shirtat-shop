import { useMemo } from "react";

import { useNavigate } from "@tanstack/react-router";

import { DashboardCard, type RecordColumn, RecordTable, recordTableLabels, SectionHeader } from "@/components/blocks";
import { CardContent } from "@/components/ui/card";

import { money } from "../designers/-components/copy";
import { type OverviewLocale, overviewText } from "./overview-copy";
import type { RecentSaleRow } from "./overview-stats";

export function OverviewSalesTable({ locale, rows }: { locale: OverviewLocale; rows: RecentSaleRow[] }) {
  const t = (key: Parameters<typeof overviewText>[1]) => overviewText(locale, key);
  const navigate = useNavigate();
  const columns = useMemo<RecordColumn<RecentSaleRow>[]>(() => {
    const earning = overviewText(locale, "earning");
    const refund = overviewText(locale, "refund");
    return [
      {
        accessor: (row) => row.at,
        header: overviewText(locale, "chartDate"),
        id: "at",
        type: "date",
        width: 140,
      },
      {
        accessor: (row) => row.designer,
        header: overviewText(locale, "designer"),
        id: "designer",
        type: "text",
        width: 160,
      },
      {
        accessor: (row) => row.title,
        header: overviewText(locale, "recentSales"),
        id: "title",
        type: "text",
        width: 240,
      },
      {
        accessor: (row) => (row.kind === "refund" ? refund : earning),
        header: overviewText(locale, "kind"),
        id: "kind",
        options: [
          { label: earning, tone: "green", value: earning },
          { label: refund, tone: "amber", value: refund },
        ],
        type: "tag",
        width: 120,
      },
      {
        accessor: (row) => row.units,
        header: overviewText(locale, "units"),
        id: "units",
        type: "number",
        width: 100,
      },
      {
        accessor: (row) => row.amountUsd,
        cell: (row) => <span dir="ltr">{money(locale, row.amountUsd)}</span>,
        header: overviewText(locale, "royalties"),
        id: "amountUsd",
        type: "currency",
        width: 130,
      },
    ];
  }, [locale]);
  return (
    <DashboardCard>
      <SectionHeader description={t("recentSalesHelp")} title={t("recentSales")} />
      <CardContent className="px-0 pb-0">
        <div className="flex h-72 flex-col border-t">
          <RecordTable
            aria-label={t("recentSales")}
            columns={columns}
            data={rows}
            empty={<p className="text-muted-foreground text-sm">{t("noSales")}</p>}
            getRowId={(row) => row.id}
            labels={recordTableLabels(locale)}
            onRowOpen={() => {
              void navigate({
                search: locale === "ar" ? { lang: "ar" } : {},
                to: "/dashboard/payouts",
              });
            }}
          />
        </div>
      </CardContent>
    </DashboardCard>
  );
}
