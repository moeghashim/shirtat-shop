import { useMemo, useState } from "react";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  chartAxis,
  chartCursor,
  chartGrid,
  DashboardCard,
  DashboardChart,
  DashboardLegend,
  DashboardTooltip,
  formatCurrency,
  Line,
  SectionHeader,
  seriesConfig,
  useChartMotion,
  XAxis,
  YAxis,
} from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { ChartLegend, ChartTooltip } from "@/components/ui/chart";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import type { DesignersView } from "../../../../../../../lib/admin-api/types.ts";
import { type OverviewLocale, overviewText } from "./overview-copy";
import { bucketSales, dailySales, type SalesGranularity } from "./overview-stats";

function tickDate(locale: OverviewLocale, value: string): string {
  return new Date(`${value}T12:00:00.000Z`).toLocaleDateString(locale === "ar" ? "ar" : "en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function Granularity({
  locale,
  onChange,
  value,
}: {
  locale: OverviewLocale;
  onChange: (value: SalesGranularity) => void;
  value: SalesGranularity;
}) {
  const units: SalesGranularity[] = ["day", "week", "month"];
  return (
    <fieldset aria-label={overviewText(locale, "salesChart")} className="bg-muted inline-flex rounded-lg p-0.5">
      {units.map((item) => (
        <button
          aria-pressed={value === item}
          className="text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground min-h-8 cursor-pointer rounded-md px-3 text-xs font-medium aria-pressed:shadow-sm"
          key={item}
          onClick={() => onChange(item)}
          type="button"
        >
          {overviewText(locale, item)}
        </button>
      ))}
    </fieldset>
  );
}

export function OverviewChart({ asOf, locale, view }: { asOf: string; locale: OverviewLocale; view: DesignersView }) {
  const t = (key: Parameters<typeof overviewText>[1]) => overviewText(locale, key);
  const [designerId, setDesignerId] = useState("all");
  const [unit, setUnit] = useState<SalesGranularity>("week");
  const [showReport, setShowReport] = useState(false);
  const points = useMemo(
    () => dailySales(view, asOf, 60, designerId === "all" ? undefined : designerId),
    [asOf, designerId, view],
  );
  const chartData = useMemo(() => bucketSales(points, unit), [points, unit]);
  const config = seriesConfig({ royalties: t("royalties"), units: t("units"), refunds: t("refunds") });
  const motion = useChartMotion();
  const empty = chartData.every((row) => row.units === 0 && row.royalties === 0 && row.refunds === 0);
  return (
    <DashboardCard>
      <SectionHeader
        actions={
          <>
            <NativeSelect
              aria-label={t("salesFilter")}
              onChange={(event) => setDesignerId(event.target.value)}
              value={designerId}
            >
              <NativeSelectOption value="all">{t("allDesigners")}</NativeSelectOption>
              {view.ledgers.map((ledger) => (
                <NativeSelectOption key={ledger.creatorId} value={ledger.creatorId}>
                  {ledger.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <Granularity locale={locale} onChange={setUnit} value={unit} />
            <Button aria-expanded={showReport} onClick={() => setShowReport(!showReport)} size="sm" variant="outline">
              {showReport ? t("hideReport") : t("viewReport")}
            </Button>
          </>
        }
        description={t("salesChartHelp")}
        title={t("salesChart")}
      />
      <CardContent className="grid gap-3">
        {showReport ? (
          <div className="max-h-64 overflow-auto">
            <Table aria-label={t("salesChart")}>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">{t("chartDate")}</TableHead>
                  <TableHead scope="col">{t("units")}</TableHead>
                  <TableHead scope="col">{t("royalties")}</TableHead>
                  <TableHead scope="col">{t("refund")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {chartData.map((row) => (
                  <TableRow key={row.date}>
                    <TableCell>{tickDate(locale, row.date)}</TableCell>
                    <TableCell>{row.units}</TableCell>
                    <TableCell>
                      <span dir="ltr">{formatCurrency(row.royalties)}</span>
                    </TableCell>
                    <TableCell>
                      <span dir="ltr">{formatCurrency(row.refunds)}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : null}
        {empty ? (
          <p className="text-muted-foreground text-sm">{t("noSales")}</p>
        ) : (
          <div dir="ltr">
            <DashboardChart aria-label={t("salesChart")} className="h-72 sm:h-80" config={config}>
              <ComposedChart accessibilityLayer data={chartData} margin={{ left: 0, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="fillRoyalties" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-royalties)" stopOpacity={0.08} />
                    <stop offset="95%" stopColor="var(--color-royalties)" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <CartesianGrid {...chartGrid} />
                <XAxis
                  {...chartAxis}
                  dataKey="date"
                  minTickGap={32}
                  tickFormatter={(value: string) => tickDate(locale, value)}
                />
                <YAxis
                  {...chartAxis}
                  tickFormatter={(value: number) => formatCurrency(value)}
                  width={56}
                  yAxisId="money"
                />
                <YAxis {...chartAxis} orientation="right" width={40} yAxisId="units" />
                <ChartTooltip
                  {...motion}
                  content={
                    <DashboardTooltip
                      formatter={(value, name) => {
                        const label = String(name);
                        const amount =
                          label === "units" || label === t("units") ? String(value) : formatCurrency(Number(value));
                        return `${label}: ${amount}`;
                      }}
                      indicator="line"
                      labelFormatter={(value) => tickDate(locale, String(value))}
                    />
                  }
                  cursor={chartCursor}
                />
                <ChartLegend
                  content={<DashboardLegend className="mb-2" config={config} />}
                  itemSorter={null}
                  verticalAlign="top"
                />
                <Area
                  {...motion}
                  baseValue="dataMin"
                  dataKey="royalties"
                  dot={false}
                  fill="url(#fillRoyalties)"
                  fillOpacity={1}
                  stroke="var(--color-royalties)"
                  strokeWidth={2}
                  type="monotone"
                  yAxisId="money"
                />
                <Line
                  {...motion}
                  dataKey="units"
                  dot={false}
                  stroke="var(--color-units)"
                  strokeDasharray={config.units.strokeDasharray}
                  strokeWidth={2}
                  type="monotone"
                  yAxisId="units"
                />
                <Line
                  {...motion}
                  dataKey="refunds"
                  dot={false}
                  stroke="var(--color-refunds)"
                  strokeDasharray={config.refunds.strokeDasharray}
                  strokeWidth={2}
                  type="monotone"
                  yAxisId="money"
                />
              </ComposedChart>
            </DashboardChart>
          </div>
        )}
      </CardContent>
    </DashboardCard>
  );
}
