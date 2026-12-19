import {
  Children,
  type ComponentProps,
  cloneElement,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";

import { cn } from "cn";
import { Area, Bar, LabelList, Line, ReferenceLine, Tooltip } from "recharts";

import { ChartContainer, type ChartLegendContent, ChartTooltipContent } from "@/components/ui/chart";

/** Opaque chart colors and distinct line patterns across the five-colour chart palette. */
export const chartSeries = [
  { color: "var(--chart-1)", strokeDasharray: undefined },
  { color: "var(--chart-2)", strokeDasharray: "6 3" },
  { color: "var(--chart-3)", strokeDasharray: "2 3" },
  { color: "var(--chart-4)", strokeDasharray: "8 3 2 3" },
  { color: "var(--chart-5)", strokeDasharray: "4 2 1 2" },
] as const;

/** Accessible series identity shared by marks, tooltip and legend. */
export interface SeriesStyle {
  /** Human-readable series name. */
  label: string;
  /** CSS token color for marks and legend samples. */
  color: string;
  /** Supplementary line pattern so color is not the only distinction. */
  strokeDasharray?: string;
}

/** Assign shared colors/patterns to named series in insertion order; styles repeat after five series. */
export function seriesConfig<T extends string>(labels: Record<T, string>): Record<T, SeriesStyle> {
  return Object.fromEntries(
    Object.entries<string>(labels).map(([key, label], index) => [
      key,
      { label, ...chartSeries[index % chartSeries.length] },
    ]),
  ) as Record<T, SeriesStyle>;
}

/** Recharts axis props: muted 12px ticks without decorative axis lines. */
export const chartAxis = {
  axisLine: false,
  tickLine: false,
  tickMargin: 8,
  tick: { fill: "var(--text-muted)", fontSize: 12 },
} as const;
/** Recharts CartesianGrid props for decorative dashed horizontal separators. */
export const chartGrid = { vertical: false, stroke: "var(--border)", strokeDasharray: "3 3" } as const;
/** Recharts tooltip cursor props using a dashed muted stroke. */
export const chartCursor = { stroke: "var(--text-muted)", strokeDasharray: "3 3" } as const;

/** Format a number using the explicit en-US locale. */
export const formatNumber = (value: number) => new Intl.NumberFormat("en-US").format(value);
/** Format an amount using en-US and the supplied ISO currency (USD by default). */
export const formatCurrency = (value: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
/** Format a ratio as an en-US percentage with at most one decimal place. */
export const formatPercent = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 }).format(value);

function subscribeMotion(onChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
// Static SSR and first client paint; enable short animations only after hydration.
/** SSR-safe reduced-motion subscription. Spread onto every animated series and tooltip. */
export function useChartMotion() {
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
  return { isAnimationActive: !reduced, animationDuration: 200 } as const;
}

/** ChartContainer props, including required config/children and optional height/layout className. */
export type DashboardChartProps = ComponentProps<typeof ChartContainer> & {
  /** Horizontal reference rules in axis units. */
  annotations?: readonly { value: number; label: string }[];
  /** Direct labels for up to four lines. Allow room in the chart margin. */
  endLabels?: boolean;
};
type Point = Record<string, unknown>;
type PlotProps = { data?: Point[]; children?: ReactNode; dataKey?: string; hide?: boolean; cursor?: unknown };
const Plot = createContext<{
  rows: Point[];
  config: DashboardChartProps["config"];
  hidden: string[];
  toggle: (key: string, keys: string[]) => void;
} | null>(null);
export type Granularity = "day" | "week" | "month";
export function GranularityControl({
  value,
  onChange,
}: {
  value: Granularity;
  onChange: (value: Granularity) => void;
}) {
  return (
    <fieldset aria-label="Granularity" className="bg-muted inline-flex rounded-lg p-0.5">
      {(["day", "week", "month"] as const).map((unit) => (
        <button
          key={unit}
          type="button"
          className="text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground min-h-8 rounded-md px-3 text-xs font-medium capitalize aria-pressed:shadow-sm"
          aria-pressed={value === unit}
          onClick={() => onChange(unit)}
        >
          {unit}
        </button>
      ))}
    </fieldset>
  );
}
/** ChartTooltipContent props; Recharts supplies payload/active and callers own value/label formatters. */
export type DashboardTooltipProps = ComponentProps<typeof ChartTooltipContent>;
/** Legend content props with the same named series config used by the marks. */
export type DashboardLegendProps = ComponentProps<typeof ChartLegendContent> & {
  /** Series labels, token colors and line patterns, keyed by dataKey. */
  config: Record<string, SeriesStyle>;
};

/** Bounded responsive chart container with keyboard focus treatment; provide an accessible data alternative. */
export function DashboardChart({ className, children, config, annotations, endLabels, ...props }: DashboardChartProps) {
  const [muted, setMuted] = useState<string[]>([]);
  const chart = isValidElement<PlotProps>(children) ? children : null;
  const marks = Children.toArray(chart?.props.children).filter(isValidElement<PlotProps>);
  const rows = chart?.props.data ?? marks.find((m) => m.props.data)?.props.data ?? [];
  const series = marks
    .filter((m) => m.type === Line || m.type === Area || m.type === Bar)
    .map((m) => m.props.dataKey)
    .filter((key): key is string => typeof key === "string");
  const hidden = series.every((k) => muted.includes(k)) ? [] : muted;
  const toggle = (key: string, keys: string[]) => {
    if (hidden.includes(key)) setMuted(hidden.filter((k) => k !== key));
    else if (keys.some((k) => k !== key && !hidden.includes(k))) setMuted([...hidden, key]);
  };
  const columns = Object.keys(rows[0] ?? {}).filter(
    (k) => ["number", "string"].includes(typeof rows[0][k]) && k !== "fill",
  );
  const content = chart
    ? cloneElement(
        chart,
        {},
        Children.map(chart.props.children, (child) => {
          if (!isValidElement<PlotProps>(child)) return child;
          const key = child.props.dataKey;
          if (child.type === Tooltip && series.length > 1) return cloneElement(child, { cursor: chartCursor });
          if (!key || ![Line, Area, Bar].some((type) => type === child.type)) return child;
          const hide = child.props.hide || hidden.includes(key);
          if (!endLabels || series.length > 4 || child.type === Bar) return cloneElement(child, { hide });
          return cloneElement(
            child,
            { hide },
            child.props.children,
            <LabelList
              dataKey={key}
              position="right"
              fill="var(--text)"
              fontSize={12}
              content={(p) => {
                if (p.index !== rows.length - 1 || !p.viewBox || !("x" in p.viewBox)) return null;
                return (
                  <text
                    x={Number(p.viewBox.x) + 8}
                    y={Number(p.viewBox.y)}
                    dominantBaseline="central"
                    fill="var(--text)"
                    fontSize={12}
                  >
                    {config[key]?.label ?? key}
                  </text>
                );
              }}
            />,
          );
        }),
        annotations?.map((a) => (
          <ReferenceLine
            key={a.label}
            y={a.value}
            stroke="var(--text-muted)"
            strokeDasharray="4 4"
            label={{ value: a.label, position: "insideTopRight", fill: "var(--text-muted)", fontSize: 12 }}
          />
        )),
      )
    : children;
  return (
    <Plot.Provider value={{ rows, config, hidden, toggle }}>
      <ChartContainer
        config={config}
        className={cn(
          "[&_.recharts-surface:focus-visible]:outline-ring aspect-auto h-64 w-full min-w-0 tabular-nums sm:h-80 [&_.recharts-surface:focus-visible]:outline-2 [&_.recharts-surface:focus-visible]:outline-offset-2 [&_.recharts-surface:focus-visible]:outline-solid",
          className,
        )}
        {...props}
      >
        {content}
      </ChartContainer>
      {rows.length > 0 && (
        <div className="sr-only">
          <table>
            <caption>{props["aria-label"] ?? "Chart data"}</caption>
            <thead>
              <tr>
                {columns.map((k) => (
                  <th key={k} scope="col">
                    {config[k]?.label ?? k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: Read-only ordered points may repeat every value.
                <tr key={String(row[columns[0]]) + i}>
                  {columns.map((k) => (
                    <td key={k}>{String(row[k] ?? "—")}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Plot.Provider>
  );
}

/** Token-colored tooltip content for a Recharts Tooltip. */
export function DashboardTooltip(props: DashboardTooltipProps) {
  const plot = useContext(Plot);
  if (plot && props.active && props.payload?.length && !props.formatter && props.payload.length > 0) {
    const first = props.payload[0];
    const index = plot.rows.indexOf(first.payload);
    if (
      index >= 0 &&
      props.payload.every((item) => plot.config[String(item.dataKey)] && typeof item.value === "number")
    ) {
      const previous = plot.rows[index - 1];
      return (
        <div className="bg-popover text-popover-foreground grid gap-2 rounded-lg border p-3 text-xs shadow-md">
          <div className="font-medium">
            {props.labelFormatter ? props.labelFormatter(props.label, props.payload) : props.label}
          </div>
          {props.payload.map((item) => {
            const key = String(item.dataKey),
              series = plot.config[key] as SeriesStyle;
            const prior = previous?.[key];
            const delta = typeof prior === "number" ? Number(item.value) - prior : null;
            return (
              <div key={key} className="flex items-center gap-2">
                <svg width="18" height="8" aria-hidden="true">
                  <line
                    x2="18"
                    y1="4"
                    y2="4"
                    stroke={series.color}
                    strokeWidth="2"
                    strokeDasharray={series.strokeDasharray}
                  />
                </svg>
                {series.label}
                <strong className="ml-auto">{formatNumber(Number(item.value))}</strong>
                <span className="text-muted-foreground">
                  {delta === null
                    ? "—"
                    : new Intl.NumberFormat("en-US", { signDisplay: "exceptZero", maximumFractionDigits: 2 }).format(
                        delta,
                      )}
                </span>
              </div>
            );
          })}
          <span className="text-muted-foreground">Change from previous point</span>
        </div>
      );
    }
  }
  return (
    <ChartTooltipContent
      {...props}
      className={cn("border-border bg-popover text-popover-foreground tabular-nums", props.className)}
    />
  );
}

/** Wrapping legend with bar or distinct line samples matched to the marks. */
export function DashboardLegend({ config, payload, className }: DashboardLegendProps) {
  const plot = useContext(Plot);
  const keys = (payload ?? [])
    .filter((entry) => entry.type !== "none")
    .map((entry) => String(entry.dataKey ?? entry.value))
    .filter((k) => config[k]);
  return (
    <div className={cn("text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 py-3 text-xs", className)}>
      {payload
        ?.filter((entry) => entry.type !== "none")
        .map((entry) => {
          const key = String(entry.dataKey ?? entry.value);
          const series = config[key];
          if (!series) return null;
          return (
            <button
              type="button"
              key={key}
              aria-pressed={!plot?.hidden.includes(key)}
              onClick={() => plot?.toggle(key, keys)}
              className="hover:bg-muted flex min-h-7 items-center gap-1.5 rounded-md px-1 aria-[pressed=false]:line-through"
            >
              <svg width="24" height="12" viewBox="0 0 24 12" aria-hidden="true" className="shrink-0">
                {entry.type === "rect" ? (
                  <rect x="6" y="0" width="12" height="12" fill={series.color} />
                ) : (
                  <line
                    x1="0"
                    y1="6"
                    x2="24"
                    y2="6"
                    stroke={series.color}
                    strokeWidth="2"
                    strokeDasharray={series.strokeDasharray}
                  />
                )}
              </svg>
              {series.label}
            </button>
          );
        })}
    </div>
  );
}

/** Recharts primitives share this public boundary; callers retain data and composition. */
export {
  Area,
  AreaChart,
  Bar,
  BarChart,
  type BarShapeProps,
  CartesianGrid,
  ComposedChart,
  Label,
  LabelList,
  type LabelProps,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
