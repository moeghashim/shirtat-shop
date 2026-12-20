import { type ReactNode, useState } from "react";

import { useNavigate, useRouter } from "@tanstack/react-router";

import {
  Bar,
  BarChart,
  CartesianGrid,
  chartAxis,
  chartCursor,
  chartGrid,
  DashboardCard,
  DashboardChart,
  DashboardLegend,
  DashboardTooltip,
  Legend,
  PageHeader,
  SectionHeader,
  StatCard,
  seriesConfig,
  Tooltip,
  useChartMotion,
  XAxis,
  YAxis,
} from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { seoText } from "@/server/seo/copy.ts";
import type { SeoDashboardData, SeoQuery } from "@/server/seo/read.server";

import type {
  CountReading,
  ProgressSlice,
  SearchRow,
  SearchSlice,
} from "../../../../../../../../lib/seo-plan/types.ts";
import { ReviewInboxLink } from "../../-components/review-count";
import { OutreachQueue } from "./outreach-queue";
import { SeoChecklist } from "./seo-checklist";

const PHASES = [
  ["all", "All phases"],
  ["foundation", "Already in the storefront"],
  ["now", "Quick wins, Nov 10–30"],
  ["dec", "December"],
  ["q1", "Q1 2027"],
] as const;

const AREAS = [
  ["all", "All areas"],
  ["Backlinks", "Backlinks"],
  ["Content", "Content"],
  ["International", "International"],
  ["Keywords", "Keywords"],
  ["Linking", "Linking"],
  ["Measurement", "Measurement"],
  ["On-page", "On-page"],
  ["Shopping", "Shopping"],
  ["Technical", "Technical"],
] as const;

const STATUSES = [
  ["all", "All statuses"],
  ["not-started", "Not started"],
  ["in-progress", "In progress"],
  ["blocked-on-approval", "Blocked on approval"],
  ["done", "Done"],
] as const;

const OWNERS = [
  ["all", "All owners"],
  ["moe", "Moe"],
  ["bot", "Bot"],
] as const;

const phaseChart = seriesConfig({ done: "Done", remaining: "Remaining" });

function Table({
  "aria-label": label,
  className,
  children,
}: {
  "aria-label": string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <table aria-label={label} className={["w-full text-sm", className].filter(Boolean).join(" ")}>
      {children}
    </table>
  );
}
function TableHeader({ children }: { children: ReactNode }) {
  return <thead>{children}</thead>;
}
function TableBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}
function TableRow({ children }: { children: ReactNode }) {
  return <tr className="border-b">{children}</tr>;
}
function TableHead({
  children,
  scope = "col",
  numeric = false,
}: {
  children: ReactNode;
  scope?: "col";
  numeric?: boolean;
}) {
  return (
    <th
      className={["p-2 align-middle font-medium", numeric ? "text-end tabular-nums" : "text-start"].join(" ")}
      scope={scope}
    >
      {children}
    </th>
  );
}
function TableCell({
  children,
  colSpan,
  numeric = false,
}: {
  children: ReactNode;
  colSpan?: number;
  numeric?: boolean;
}) {
  return (
    <td className={["p-2 align-middle", numeric ? "text-end tabular-nums" : "text-start"].join(" ")} colSpan={colSpan}>
      {children}
    </td>
  );
}

function ProgressSummaryTable({
  "aria-label": label,
  firstColumn,
  rows,
}: {
  "aria-label": string;
  firstColumn: string;
  rows: ProgressSlice[];
}) {
  return (
    <Table aria-label={label} className="table-fixed">
      <colgroup>
        <col className="w-2/5" />
        <col className="w-3/20" />
        <col className="w-3/20" />
        <col className="w-3/20" />
        <col className="w-3/20" />
      </colgroup>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">{firstColumn}</TableHead>
          <TableHead numeric scope="col">
            Done
          </TableHead>
          <TableHead numeric scope="col">
            Remaining
          </TableHead>
          <TableHead numeric scope="col">
            Total
          </TableHead>
          <TableHead numeric scope="col">
            Percent
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>{row.label}</TableCell>
            <TableCell numeric>{row.done}</TableCell>
            <TableCell numeric>{row.total - row.done}</TableCell>
            <TableCell numeric>{row.total}</TableCell>
            <TableCell numeric>{row.percent}%</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function readingValue(reading: CountReading): string {
  if (reading.state === "ok" && typeof reading.count === "number") return reading.count.toLocaleString("en");
  if (reading.state === "not-connected") return "Not connected";
  if (reading.state === "no-data") return "No data";
  return "Unavailable";
}

function formatCtr(value: number): string {
  return new Intl.NumberFormat("en", { maximumFractionDigits: 1, style: "percent" }).format(value);
}

function formatPosition(value: number): string {
  return new Intl.NumberFormat("en", { maximumFractionDigits: 1 }).format(value);
}

function Bilingual({ children }: { children: string }) {
  return <span dir="auto">{children}</span>;
}

function RowsTable({ label, rows }: { label: string; rows: SearchRow[] }) {
  return (
    <Table aria-label={label}>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Key</TableHead>
          <TableHead scope="col">Clicks</TableHead>
          <TableHead scope="col">Impressions</TableHead>
          <TableHead scope="col">CTR</TableHead>
          <TableHead scope="col">Position</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5}>No rows</TableCell>
          </TableRow>
        ) : (
          rows.map((row) => (
            <TableRow key={row.key}>
              <TableCell>
                <Bilingual>{row.key}</Bilingual>
              </TableCell>
              <TableCell>{row.clicks.toLocaleString("en")}</TableCell>
              <TableCell>{row.impressions.toLocaleString("en")}</TableCell>
              <TableCell>{formatCtr(row.ctr)}</TableCell>
              <TableCell>{formatPosition(row.position)}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}

function SearchSliceView({ slice, title }: { slice: SearchSlice; title: string }) {
  return (
    <DashboardCard>
      <SectionHeader title={title} description={slice.state === "ok" ? "Search Console" : slice.state} />
      <CardContent className="grid gap-4">
        {slice.totals ? (
          <p className="text-sm">
            {slice.totals.clicks.toLocaleString("en")} clicks · {slice.totals.impressions.toLocaleString("en")}{" "}
            impressions · {formatCtr(slice.totals.ctr)} CTR · position {formatPosition(slice.totals.position)}
          </p>
        ) : (
          <p className="text-muted-foreground text-sm">No totals for this window.</p>
        )}
        <RowsTable label={`${title} by page`} rows={slice.byPage} />
        <RowsTable label={`${title} by country`} rows={slice.byCountry} />
      </CardContent>
    </DashboardCard>
  );
}

function PhaseChart({ phases }: { phases: ProgressSlice[] }) {
  const motion = useChartMotion();
  const data = phases.map((phase) => ({
    done: phase.done,
    phase: phase.label,
    remaining: phase.total - phase.done,
  }));
  return (
    <div className="grid gap-4">
      <DashboardChart
        aria-label="Tasks done and remaining by phase. The table lists the same counts."
        config={phaseChart}
      >
        <BarChart data={data} accessibilityLayer>
          <CartesianGrid {...chartGrid} />
          <XAxis dataKey="phase" {...chartAxis} />
          <YAxis {...chartAxis} allowDecimals={false} width={32} />
          <Tooltip {...motion} content={<DashboardTooltip />} cursor={chartCursor} />
          <Legend content={<DashboardLegend config={phaseChart} />} />
          <Bar dataKey="done" fill={phaseChart.done.color} {...motion} />
          <Bar dataKey="remaining" fill={phaseChart.remaining.color} {...motion} />
        </BarChart>
      </DashboardChart>
      <ProgressSummaryTable aria-label="Tasks done and remaining by phase" firstColumn="Phase" rows={phases} />
    </div>
  );
}

function pageDescription(state: SeoDashboardData["tasks"]["checksState"], locale: SeoDashboardData["tasks"]["locale"]) {
  if (state === "ready") return seoText("pageReady", locale);
  if (state === "missing-table") return seoText("pageMissing", locale);
  return seoText("pageDemo", locale);
}

export function SeoDashboard({ data, search }: { data: SeoDashboardData; search: SeoQuery & { lang?: "ar" } }) {
  const navigate = useNavigate();
  const router = useRouter();
  const custom = search.window?.includes(":") ? search.window.split(":") : ["", ""];
  const [start, setStart] = useState(custom[0] ?? "");
  const [end, setEnd] = useState(custom[1] ?? "");
  const gsc = data.kpis.gsc;
  const locale = data.tasks.locale;
  const description = pageDescription(data.tasks.checksState, locale);
  const checkedValue = search.checked === "done" || search.checked === "open" ? search.checked : "all";
  const tab = search.tab === "outreach" ? "outreach" : "plan";
  const langSearch = search.lang === "ar" ? ({ lang: "ar" as const } as const) : {};
  return (
    <div className="grid gap-6">
      <ReviewInboxLink />
      <PageHeader
        title="SEO plan"
        description={description}
        actions={
          <Button type="button" variant="ghost" onClick={() => void router.invalidate()}>
            Refresh
          </Button>
        }
      />
      <Tabs
        onValueChange={(value) => {
          void navigate({
            to: "/dashboard/seo",
            search: {
              ...langSearch,
              area: search.area,
              checked: search.checked,
              owner: search.owner,
              phase: search.phase,
              status: search.status,
              tab: value === "outreach" ? ("outreach" as const) : undefined,
              window: search.window,
            },
            replace: true,
          });
        }}
        value={tab}
      >
        <TabsList variant="line">
          <TabsTrigger value="plan">{seoText("outreachPlanTab", locale)}</TabsTrigger>
          <TabsTrigger value="outreach">{seoText("outreachTab", locale)}</TabsTrigger>
        </TabsList>
        <TabsContent className="grid gap-6" value="plan">
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const value = (key: string) => {
                const next = form.get(key);
                return typeof next === "string" && next !== "all" && next !== "" ? next : undefined;
              };
              const window = start && end ? `${start}:${end}` : value("window");
              void navigate({
                to: "/dashboard/seo",
                search: {
                  area: value("area"),
                  checked: value("checked"),
                  ...langSearch,
                  owner: value("owner"),
                  phase: value("phase"),
                  status: value("status"),
                  window,
                },
              });
            }}
          >
            <Filter name="phase" label="Phase" value={search.phase ?? "all"} options={PHASES} />
            <Filter name="area" label="Area" value={search.area ?? "all"} options={AREAS} />
            <Filter name="status" label="Status" value={search.status ?? "all"} options={STATUSES} />
            <Filter name="owner" label="Owner" value={search.owner ?? "all"} options={OWNERS} />
            <Filter
              name="checked"
              label={seoText("checkedFilter", locale)}
              value={checkedValue}
              options={[
                ["all", seoText("checkedAll", locale)],
                ["done", seoText("checkedDone", locale)],
                ["open", seoText("checkedOpen", locale)],
              ]}
            />
            <Filter
              name="window"
              label="Date window"
              value={search.window === "90" ? "90" : "28"}
              options={[
                ["28", "Last 28 days"],
                ["90", "Last 90 days"],
              ]}
            />
            <label className="flex flex-col gap-1 text-sm" htmlFor="seo-start">
              Start date
              <Input id="seo-start" onChange={(event) => setStart(event.target.value)} type="date" value={start} />
            </label>
            <label className="flex flex-col gap-1 text-sm" htmlFor="seo-end">
              End date
              <Input id="seo-end" onChange={(event) => setEnd(event.target.value)} type="date" value={end} />
            </label>
            <Button type="submit">Apply</Button>
          </form>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Done"
              value={`${data.progress.percent}%`}
              help={`${data.progress.done} of ${data.progress.total}`}
            />
            <StatCard label="In progress" value={String(data.progress.inProgress)} />
            <StatCard label="Blocked on approval" value={String(data.progress.blocked)} />
            <StatCard label="Not started" value={String(data.progress.notStarted)} />
          </div>
          <DashboardCard>
            <SectionHeader title="Progress" description={seoText("progressDescription", locale)} />
            <CardContent className="grid gap-6">
              <Progress aria-label={seoText("checkedDone", locale)} locale="en-US" value={data.progress.percent}>
                <ProgressLabel>{seoText("checkedDone", locale)}</ProgressLabel>
                <ProgressValue />
              </Progress>
              <PhaseChart phases={data.progress.phases} />
              <ProgressSummaryTable aria-label="Progress by area" firstColumn="Area" rows={data.progress.areas} />
            </CardContent>
          </DashboardCard>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Published products" value={readingValue(data.kpis.catalog.products)} />
            <StatCard label="Collections" value={readingValue(data.kpis.catalog.collections)} />
            <StatCard label="Sitemap URLs" value={readingValue(data.kpis.sitemapUrls)} help="English and Arabic" />
          </div>
          <DashboardCard>
            <SectionHeader title="Search Console" description={data.site} />
            <CardContent className="grid gap-4">
              <GscState reading={gsc} />
              {gsc.web ? <SearchSliceView slice={gsc.web} title="Web" /> : null}
              {gsc.image ? <SearchSliceView slice={gsc.image} title="Image" /> : null}
              {gsc.sitemaps ? (
                <p className="text-sm">
                  Sitemap index: {gsc.sitemaps.state}
                  {typeof gsc.sitemaps.indexed === "number" && typeof gsc.sitemaps.submitted === "number"
                    ? ` · ${gsc.sitemaps.indexed.toLocaleString("en")} indexed of ${gsc.sitemaps.submitted.toLocaleString("en")} submitted`
                    : ""}
                  {typeof gsc.sitemaps.errors === "number"
                    ? ` · ${gsc.sitemaps.errors.toLocaleString("en")} errors`
                    : ""}
                  {typeof gsc.sitemaps.warnings === "number"
                    ? ` · ${gsc.sitemaps.warnings.toLocaleString("en")} warnings`
                    : ""}
                  {gsc.sitemaps.path ? ` · ${gsc.sitemaps.path}` : ""}
                </p>
              ) : null}
            </CardContent>
          </DashboardCard>
          <DashboardCard>
            <SectionHeader title="KPI definitions" />
            <CardContent>
              <Table aria-label="KPI definitions">
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">KPI</TableHead>
                    <TableHead scope="col">Baseline</TableHead>
                    <TableHead scope="col">Source</TableHead>
                    <TableHead scope="col">Cadence</TableHead>
                    <TableHead scope="col">Checkpoint</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.kpis.definitions.map((kpi) => (
                    <TableRow key={kpi.id}>
                      <TableCell>{kpi.name}</TableCell>
                      <TableCell>
                        <Bilingual>{kpi.baseline}</Bilingual>
                      </TableCell>
                      <TableCell>
                        <Bilingual>{kpi.source}</Bilingual>
                      </TableCell>
                      <TableCell>{kpi.cadence}</TableCell>
                      <TableCell>{kpi.checkpoint}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </DashboardCard>
          <DashboardCard>
            <SectionHeader title="Tasks" description={seoText("tasksDescription", locale)} />
            <CardContent>
              <SeoChecklist tasks={data.tasks} />
            </CardContent>
          </DashboardCard>
          <DashboardCard>
            <SectionHeader
              title="Approvals"
              description={`${data.approvals.granted} granted · ${data.approvals.pending} pending`}
            />
            <CardContent>
              <Table aria-label="Approvals">
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">State</TableHead>
                    <TableHead scope="col">Approval</TableHead>
                    <TableHead scope="col">Detail</TableHead>
                    <TableHead scope="col">Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.approvals.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.state === "granted" ? "Granted" : "Pending"}</TableCell>
                      <TableCell>
                        <Bilingual>{item.text}</Bilingual>
                      </TableCell>
                      <TableCell>{item.meta ? <Bilingual>{item.meta}</Bilingual> : "—"}</TableCell>
                      <TableCell>{item.updated ?? "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </DashboardCard>
          <DashboardCard>
            <SectionHeader title="Timeline" />
            <CardContent>
              <Table aria-label="Timeline">
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Window</TableHead>
                    <TableHead scope="col">Focus</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.timeline.rows.map((row) => (
                    <TableRow key={row.window}>
                      <TableCell>{row.window}</TableCell>
                      <TableCell>
                        <Bilingual>{row.focus}</Bilingual>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </DashboardCard>
          <DashboardCard>
            <SectionHeader title="Keyword targets" />
            <CardContent>
              <Table aria-label="Keyword targets">
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Cluster</TableHead>
                    <TableHead scope="col">Examples</TableHead>
                    <TableHead scope="col">Intent</TableHead>
                    <TableHead scope="col">Language</TableHead>
                    <TableHead scope="col">Priority</TableHead>
                    <TableHead scope="col">Target</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.reference.keywords.map((row) => (
                    <TableRow key={row.cluster}>
                      <TableCell>
                        <Bilingual>{row.cluster}</Bilingual>
                      </TableCell>
                      <TableCell>
                        <Bilingual>{row.examples}</Bilingual>
                      </TableCell>
                      <TableCell>{row.intent}</TableCell>
                      <TableCell>{row.lang}</TableCell>
                      <TableCell>{row.priority}</TableCell>
                      <TableCell>
                        <Bilingual>{row.target}</Bilingual>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </DashboardCard>
          <DashboardCard>
            <SectionHeader title="Sample titles" />
            <CardContent>
              <Table aria-label="Sample titles">
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col">Page</TableHead>
                    <TableHead scope="col">Current</TableHead>
                    <TableHead scope="col">Proposed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.reference.titles.map((row) => (
                    <TableRow key={row.page}>
                      <TableCell>{row.page}</TableCell>
                      <TableCell>
                        <Bilingual>{row.current}</Bilingual>
                      </TableCell>
                      <TableCell>
                        <Bilingual>{row.proposed}</Bilingual>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </DashboardCard>
        </TabsContent>
        <TabsContent value="outreach">
          <OutreachQueue
            categories={data.outreach.categories}
            locale={locale}
            prospects={data.outreach.prospects}
            summary={data.outreach.summary}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function GscState({ reading }: { reading: SeoDashboardData["kpis"]["gsc"] }) {
  if (reading.state === "not-connected") {
    return (
      <p className="text-sm">
        Search Console is not connected. Set GSC_CLIENT_ID, GSC_CLIENT_SECRET and GSC_REFRESH_TOKEN.
      </p>
    );
  }
  if (reading.code === "invalid-window") {
    return <p className="text-sm">That date window is invalid. Use 28, 90, or YYYY-MM-DD:YYYY-MM-DD.</p>;
  }
  if (reading.state === "error") return <p className="text-sm">Search Console is unavailable.</p>;
  return (
    <p className="text-muted-foreground text-sm">
      {reading.start && reading.end ? `${reading.start} to ${reading.end}` : "Connected"}
    </p>
  );
}

function Filter({
  label,
  name,
  options,
  value,
}: {
  label: string;
  name: string;
  options: readonly (readonly [string, string])[];
  value: string;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm" htmlFor={`seo-${name}`}>
      {label}
      <NativeSelect defaultValue={value} id={`seo-${name}`} name={name}>
        {options.map(([id, text]) => (
          <NativeSelectOption key={id} value={id}>
            {text}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </label>
  );
}
