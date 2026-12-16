import { type ComponentProps, type ReactNode, useEffect, useId, useRef } from "react";

import { cn } from "cn";

import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";

/** Card surface using the shared compact or standard spacing; compose with UI card slots. */
export type DashboardCardProps = ComponentProps<typeof Card> & {
  /** Compact uses 12px spacing; standard follows responsive card tokens. Defaults to standard. */
  density?: "compact" | "standard";
};

/** Shared dashboard card. All native Card props, children and accessible names pass through. */
export function DashboardCard({ density = "standard", className, ...props }: DashboardCardProps) {
  return <Card {...props} size={density === "compact" ? "sm" : "default"} className={cn("min-w-0", className)} />;
}

/** Props for a card-level semantic heading. */
export interface SectionHeaderProps {
  /** Visible section heading. */
  title: ReactNode;
  /** Supporting content below the heading. */
  description?: ReactNode;
  /** Route-owned controls, wrapping beside the heading. */
  actions?: ReactNode;
  /** Heading hierarchy; defaults to h2. */
  level?: 2 | 3;
  /** Heading ID for aria-labelledby and fragment links. */
  id?: string;
}

/** Wrapping h2/h3 header for DashboardCard, with optional description and actions. */
export function SectionHeader({ title, description, actions, level = 2, id }: SectionHeaderProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <CardHeader className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1 basis-40">
        <Heading id={id} className="text-base font-medium tracking-tight wrap-break-word">
          {title}
        </Heading>
        {description && <div className="text-muted-foreground mt-1 text-sm">{description}</div>}
      </div>
      {actions && <div className="flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
    </CardHeader>
  );
}

/** Props for an accessibly labelled metric card. */
export interface StatCardProps {
  /** Ordered observations. Decorative, never the sole source of trend meaning. */
  sparkline?: readonly number[];
  /** Period or baseline represented by the trend. */
  comparison?: ReactNode;
  /** Progress in the caller's units, with an accessible goal label. */
  target?: { value: number; max: number; label: string };
  /** Lead metric in a comparison row. */
  emphasis?: "hero";
  /** Heading hierarchy; defaults to h2. */
  level?: 2 | 3;
  /** Accessible metric name and visible heading. */
  label: string;
  /** Route-formatted metric; units and locale belong to the caller. */
  value: ReactNode;
  /** Supporting explanation below the value. */
  help?: ReactNode;
  /** Text or indicator alongside the value; pair color with a label. */
  trend?: ReactNode;
  /** Route-owned controls in the card header. */
  actions?: ReactNode;
  /** Optional decorative or accessibly named icon. */
  icon?: ReactNode;
  /** Card spacing; defaults to standard. */
  density?: "compact" | "standard";
  /** Additional layout classes. */
  className?: string;
}

/** Metric card with tabular values and optional help, trend, icon and action slots. */
export function StatCard({
  label,
  value,
  sparkline,
  comparison,
  target,
  emphasis,
  help,
  trend,
  actions,
  icon,
  density = "standard",
  level = 2,
  className,
}: StatCardProps) {
  const id = useId();
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <DashboardCard
      density={density}
      data-stat={emphasis ?? "standard"}
      className={cn("gap-2", emphasis === "hero" ? "shadow-sm" : "shadow-none", className)}
      role="group"
      aria-labelledby={id}
    >
      <CardHeader className="flex items-center justify-between gap-2">
        {icon}
        <Heading id={id} className="text-muted-foreground text-sm font-medium wrap-break-word">
          {label}
        </Heading>
        {sparkline && sparkline.length > 1 && <Sparkline data={sparkline} lead={emphasis === "hero"} />}
        {actions && <CardAction>{actions}</CardAction>}
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <div
            className={cn(
              "min-w-0 leading-tight font-medium tracking-tight wrap-break-word tabular-nums",
              emphasis === "hero" ? "text-3xl font-semibold xl:text-4xl" : "text-2xl",
            )}
          >
            <MetricValue value={value} />
          </div>
          {trend}
        </div>
        {comparison && <div className="text-muted-foreground text-xs">{comparison}</div>}
        {target && target.max > 0 && (
          <div className="mt-2 grid gap-1 text-xs">
            <span>{target.label}</span>
            <progress
              className="accent-primary h-1 w-full"
              aria-label={target.label}
              value={Math.max(0, Math.min(target.max, target.value))}
              max={target.max}
            />
          </div>
        )}
        {help && <div className="text-muted-foreground text-sm">{help}</div>}
      </CardContent>
    </DashboardCard>
  );
}

function Sparkline({ data, lead }: { data: readonly number[]; lead: boolean }) {
  const low = Math.min(...data),
    range = Math.max(...data) - low;
  const points = data.map((v, i) => [2 + (76 * i) / (data.length - 1), range ? 24 - (20 * (v - low)) / range : 14]);
  const path = points.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 28"
      className={cn("h-8 w-20 min-w-10 shrink", lead ? "text-chart-1" : "text-chart-2")}
    >
      <path d={`${path} L78,28 L2,28 Z`} fill="currentColor" opacity={0.09} />
      <path d={path} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={78} cy={points.at(-1)?.[1]} r={2} fill="currentColor" />
    </svg>
  );
}

// Reserve the formatted final width and keep the accessible value stable.
function MetricValue({ value }: { value: ReactNode }) {
  const node = useRef<HTMLSpanElement>(null);
  const animated = useRef(false);
  const text = typeof value === "number" || typeof value === "string" ? String(value) : null;
  useEffect(() => {
    const el = node.current;
    if (!el || !text || animated.current) return;
    const parts = text.match(/^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)([^0-9]*)$/);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    if (!parts || media.matches) return;
    const [, prefix, number, suffix] = parts;
    const amount = Number(number.replaceAll(",", ""));
    if (!Number.isFinite(amount) || amount <= 0 || /[-−]/.test(prefix)) return;
    const decimals = number.split(".")[1]?.length ?? 0;
    const format = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: number.includes(","),
    });
    const start = performance.now();
    const tick = (now: number) => {
      animated.current = true;
      const t = Math.min(1, Math.max(0, (now - start) / 200));
      if (media.matches || t === 1) {
        el.textContent = text;
        return;
      }
      el.textContent = `${prefix}${format.format(amount * (1 - 0.08 * (1 - t) ** 3))}${suffix}`;
      frame = requestAnimationFrame(tick);
    };
    let frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [text]);
  if (text === null) return value;
  return (
    <span className="relative inline-block">
      <span className="opacity-0">{text}</span>
      <span ref={node} aria-hidden="true" className="absolute inset-0">
        {text}
      </span>
    </span>
  );
}
