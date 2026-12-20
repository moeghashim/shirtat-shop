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
import {
  bucketSales,
  dailySales,
  defaultGranularity,
  rangeStartDay,
  type SalesGranularity,
  type SalesRange,
  type SalesScope,
  salesPeriodLabel,
  storeUnitsKnown,
} from "./overview-stats";

const RANGES: SalesRange[] = [7, 30, 60];

function rangeKey(range: SalesRange): "range30" | "range60" | "range7" {
  if (range === 7) return "range7";
  if (range === 30) return "range30";
  return "range60";
}

function scopeFromValue(value: string): SalesScope {
  if (value === "store") return { kind: "store" };
  if (value === "house") return { kind: "house" };
  return { creatorId: value, kind: "designer" };
}

function chartHelp(scope: SalesScope): "salesChartHelp" | "salesChartHelpDesigner" | "salesChartHelpHouse" {
  if (scope.kind === "designer") return "salesChartHelpDesigner";
  if (scope.kind === "house") return "salesChartHelpHouse";
  return "salesChartHelp";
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

function RangeControl({
  locale,
  onChange,
  value,
}: {
  locale: OverviewLocale;
  onChange: (value: SalesRange) => void;
  value: SalesRange;
}) {
  return (
    <fieldset aria-label={overviewText(locale, "salesRange")} className="bg-muted inline-flex rounded-lg p-0.5">
      {RANGES.map((item) => (
        <button
          aria-pressed={value === item}
          className="text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground min-h-8 cursor-pointer rounded-md px-3 text-xs font-medium aria-pressed:shadow-sm"
          key={item}
          onClick={() => onChange(item)}
          type="button"
        >
          {overviewText(locale, rangeKey(item))}
        </button>
      ))}
    </fieldset>
  );
}

export function OverviewChart({ asOf, locale, view }: { asOf: string; locale: OverviewLocale; view: DesignersView }) {
  const t = (key: Parameters<typeof overviewText>[1]) => overviewText(locale, key);
  const [scopeValue, setScopeValue] = useState("store");
  const [range, setRange] = useState<SalesRange>(30);
  const [unit, setUnit] = useState<SalesGranularity>(defaultGranularity(30));
  const [showReport, setShowReport] = useState(false);
  const scope = scopeFromValue(scopeValue);
  const rangeStart = rangeStartDay(asOf, range);
  const points = useMemo(
    () => dailySales(view, asOf, range, scopeFromValue(scopeValue)),
    [asOf, range, scopeValue, view],
  );
  const chartData = useMemo(() => bucketSales(points, unit), [points, unit]);
  const config = seriesConfig({ royalties: t("royalties"), units: t("units"), refunds: t("refunds") });
  const motion = useChartMotion();
  const unitsKnown = storeUnitsKnown(view);
  const showUnits = scope.kind === "designer" || unitsKnown;
  const empty = chartData.every(
    (row) => (showUnits ? row.units === 0 : true) && row.royalties === 0 && row.refunds === 0,
  );
  const labelFor = (value: string) => salesPeriodLabel(locale, value, unit, asOf, rangeStart);
  const houseUnitsMissing = scope.kind === "house" && !unitsKnown;
  return (
    <DashboardCard>
      <SectionHeader
        actions={
          <>
            <NativeSelect
              aria-label={t("salesFilter")}
              onChange={(event) => setScopeValue(event.target.value)}
              value={scopeValue}
            >
              <NativeSelectOption value="store">{t("wholeStore")}</NativeSelectOption>
              <NativeSelectOption value="house">{t("houseDesigner")}</NativeSelectOption>
              {view.ledgers.map((ledger) => (
                <NativeSelectOption key={ledger.creatorId} value={ledger.creatorId}>
                  {ledger.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <RangeControl
              locale={locale}
              onChange={(next) => {
                setRange(next);
                setUnit(defaultGranularity(next));
              }}
              value={range}
            />
            <Granularity locale={locale} onChange={setUnit} value={unit} />
            <Button aria-expanded={showReport} onClick={() => setShowReport(!showReport)} size="sm" variant="outline">
              {showReport ? t("hideReport") : t("viewReport")}
            </Button>
          </>
        }
        description={showUnits ? t(chartHelp(scope)) : t("storeUnitsUnavailable")}
        title={t("salesChart")}
      />
      <CardContent className="grid gap-3">
        {showReport && !houseUnitsMissing ? (
          <div className="max-h-64 overflow-auto">
            <Table aria-label={t("salesChart")}>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-start" scope="col">
                    {t("chartDate")}
                  </TableHead>
                  {showUnits ? (
                    <TableHead className="text-start" scope="col">
                      {t("units")}
                    </TableHead>
                  ) : null}
                  <TableHead className="text-start" scope="col">
                    {t("royalties")}
                  </TableHead>
                  <TableHead className="text-start" scope="col">
                    {t("refunds")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {chartData.map((row) => (
                  <TableRow key={row.date}>
                    <TableCell className="text-start">{labelFor(row.date)}</TableCell>
                    {showUnits ? <TableCell className="text-start">{row.units}</TableCell> : null}
                    <TableCell className="text-start">
                      <span dir="ltr">{formatCurrency(row.royalties)}</span>
                    </TableCell>
                    <TableCell className="text-start">
                      <span dir="ltr">{formatCurrency(row.refunds)}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : null}
        {houseUnitsMissing ? null : empty ? (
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
                  tickFormatter={(value: string) => labelFor(value)}
                />
                <YAxis
                  {...chartAxis}
                  tickFormatter={(value: number) => formatCurrency(value)}
                  width={56}
                  yAxisId="money"
                />
                {showUnits ? <YAxis {...chartAxis} orientation="right" width={40} yAxisId="units" /> : null}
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
                      labelFormatter={(value) => labelFor(String(value))}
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
                {showUnits ? (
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
                ) : null}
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
