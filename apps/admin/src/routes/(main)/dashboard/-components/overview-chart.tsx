import { useMemo, useState } from "react";

import {
  Bar,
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
import { CardContent } from "@/components/ui/card";
import { ChartLegend, ChartTooltip } from "@/components/ui/chart";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { type OverviewLocale, overviewText } from "./overview-copy";
import { bucketSales, type DailySalesPoint, type SalesGranularity } from "./overview-stats";

function tickDate(locale: OverviewLocale, value: string): string {
  return new Date(`${value}T12:00:00.000Z`).toLocaleDateString(locale === "ar" ? "ar" : "en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function OverviewChart({ locale, points }: { locale: OverviewLocale; points: readonly DailySalesPoint[] }) {
  const t = (key: Parameters<typeof overviewText>[1]) => overviewText(locale, key);
  const [unit, setUnit] = useState<SalesGranularity>("week");
  const chartData = useMemo(() => bucketSales(points, unit), [points, unit]);
  const config = seriesConfig({ royalties: t("royalties"), units: t("units") });
  const motion = useChartMotion();
  const units: SalesGranularity[] = ["day", "week", "month"];
  return (
    <DashboardCard className="h-full">
      <SectionHeader
        actions={
          <fieldset aria-label={t("salesChart")} className="bg-muted inline-flex rounded-lg p-0.5">
            {units.map((item) => (
              <button
                aria-pressed={unit === item}
                className="text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground min-h-8 cursor-pointer rounded-md px-3 text-xs font-medium aria-pressed:shadow-sm"
                key={item}
                onClick={() => setUnit(item)}
                type="button"
              >
                {t(item)}
              </button>
            ))}
          </fieldset>
        }
        description={t("salesChartHelp")}
        title={t("salesChart")}
      />
      <CardContent className="grid gap-3">
        {chartData.every((row) => row.units === 0 && row.royalties === 0) ? (
          <p className="text-muted-foreground text-sm">{t("noSales")}</p>
        ) : (
          <DashboardChart aria-label={t("salesChart")} className="h-72 sm:h-80" config={config}>
            <ComposedChart accessibilityLayer data={chartData} margin={{ left: 0, right: 8, top: 8 }}>
              <CartesianGrid {...chartGrid} />
              <XAxis
                {...chartAxis}
                dataKey="date"
                minTickGap={32}
                tickFormatter={(value: string) => tickDate(locale, value)}
              />
              <YAxis {...chartAxis} width={40} yAxisId="units" />
              <YAxis
                {...chartAxis}
                orientation="right"
                tickFormatter={(value: number) => formatCurrency(value)}
                width={56}
                yAxisId="royalties"
              />
              <ChartTooltip
                {...motion}
                content={
                  <DashboardTooltip
                    formatter={(value, name) => {
                      const label = String(name);
                      const amount =
                        label === "royalties" || label === t("royalties")
                          ? formatCurrency(Number(value))
                          : String(value);
                      return `${label}: ${amount}`;
                    }}
                    labelFormatter={(value) => tickDate(locale, String(value))}
                  />
                }
                cursor={chartCursor}
              />
              <ChartLegend content={<DashboardLegend config={config} />} />
              <Bar {...motion} dataKey="units" fill="var(--color-units)" radius={[2, 2, 0, 0]} yAxisId="units" />
              <Line
                {...motion}
                dataKey="royalties"
                dot={false}
                stroke="var(--color-royalties)"
                strokeWidth={2}
                yAxisId="royalties"
              />
            </ComposedChart>
          </DashboardChart>
        )}
        <details>
          <summary className="w-fit cursor-pointer rounded-sm text-sm underline underline-offset-4">
            {t("chartData")}
          </summary>
          <Table aria-label={t("salesChart")}>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">{t("chartDate")}</TableHead>
                <TableHead scope="col">{t("units")}</TableHead>
                <TableHead scope="col">{t("royalties")}</TableHead>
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </details>
      </CardContent>
    </DashboardCard>
  );
}
