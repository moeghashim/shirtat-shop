import { useMemo, useState } from "react";

import { type ColumnDef, useTable } from "@tanstack/react-table";

import {
  DashboardCard,
  DataTable,
  type DataTableFeatures,
  dataTableFeatures,
  EmptyState,
  SectionHeader,
  StatCard,
} from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { formatCheckDate, type SeoChecklistLocale, seoText } from "@/server/seo/copy";
import {
  filterOutreachQueue,
  type OutreachProspect,
  type OutreachStatus,
  type OutreachSummary,
  outreachBatchNumbers,
  outreachProspectId,
  shirtatPath,
} from "@/server/seo/outreach";

const PAGE_SIZE = 25;

function statusVariant(status: OutreachStatus) {
  if (status === "sent") return "default" as const;
  if (status === "failed") return "destructive" as const;
  return "secondary" as const;
}

function statusLabel(status: OutreachStatus, locale: SeoChecklistLocale) {
  if (status === "sent") return seoText("outreachSent", locale);
  if (status === "failed") return seoText("outreachFailed", locale);
  return seoText("outreachQueued", locale);
}

function batchLabel(batch: number, locale: SeoChecklistLocale, sentBatch: boolean) {
  const base = `${seoText("outreachBatch", locale)} ${batch}`;
  return sentBatch ? `${base} (${seoText("outreachBatchSent", locale)})` : base;
}

function PitchCell({ locale, prospect }: { locale: SeoChecklistLocale; prospect: OutreachProspect }) {
  const [open, setOpen] = useState(false);
  const text = prospect.notes ? `${prospect.pitchAngle}\n\n${prospect.notes}` : prospect.pitchAngle;
  return (
    <div className="grid max-w-80 gap-1">
      <p className={open ? "text-sm whitespace-pre-wrap" : "line-clamp-2 text-sm"} dir="auto">
        {open ? text : prospect.pitchAngle}
      </p>
      {prospect.notes || prospect.pitchAngle.length > 96 ? (
        <Button
          aria-expanded={open}
          className="h-auto justify-start p-0 text-xs"
          onClick={() => setOpen(!open)}
          size="sm"
          type="button"
          variant="link"
        >
          {open ? seoText("outreachShowLess", locale) : seoText("outreachShowMore", locale)}
        </Button>
      ) : null}
    </div>
  );
}

function buildColumns(locale: SeoChecklistLocale): ColumnDef<DataTableFeatures, OutreachProspect>[] {
  return [
    {
      id: "batch",
      header: seoText("outreachBatch", locale),
      accessorFn: (row) => row.batchNumber * 100 + row.positionInBatch,
      cell: ({ row }) => (
        <span className="tabular-nums">
          {seoText("outreachBatch", locale)} {row.original.batchNumber} · #{row.original.positionInBatch}
        </span>
      ),
      sortFn: "alphanumeric",
    },
    {
      id: "site",
      header: seoText("outreachSite", locale),
      accessorFn: (row) => row.siteName,
      cell: ({ row }) => (
        <div className="grid gap-1">
          <span dir="auto">{row.original.siteName}</span>
          <a
            className="text-muted-foreground text-xs underline-offset-2 hover:underline"
            href={row.original.targetUrl}
            rel="noreferrer"
            target="_blank"
          >
            {row.original.domain}
          </a>
        </div>
      ),
      sortFn: "text",
    },
    {
      id: "contact",
      header: seoText("outreachContact", locale),
      accessorFn: (row) => row.contactEmail,
      cell: ({ row }) => (
        <div className="grid gap-1">
          <span className="font-mono text-xs">{row.original.contactEmail}</span>
          <a
            className="text-muted-foreground text-xs underline-offset-2 hover:underline"
            href={row.original.contactSourceUrl}
            rel="noreferrer"
            target="_blank"
          >
            {seoText("outreachProvenance", locale)}
          </a>
        </div>
      ),
      sortFn: "text",
    },
    {
      id: "category",
      header: seoText("outreachCategory", locale),
      accessorFn: (row) => row.category,
      cell: ({ row }) => (
        <span className="text-sm" dir="auto">
          {row.original.category}
        </span>
      ),
      sortFn: "text",
    },
    {
      id: "recommended",
      header: seoText("outreachRecommended", locale),
      accessorFn: (row) => row.recommendedShirtatUrl,
      cell: ({ row }) => (
        <a
          className="font-mono text-xs underline-offset-2 hover:underline"
          href={row.original.recommendedShirtatUrl}
          rel="noreferrer"
          target="_blank"
        >
          {shirtatPath(row.original.recommendedShirtatUrl)}
        </a>
      ),
      sortFn: "text",
    },
    {
      id: "status",
      header: seoText("outreachStatus", locale),
      accessorFn: (row) => row.status,
      cell: ({ row }) => (
        <div className="grid gap-1">
          <Badge variant={statusVariant(row.original.status)}>{statusLabel(row.original.status, locale)}</Badge>
          {row.original.sentAt ? (
            <span className="text-muted-foreground text-xs">
              {formatCheckDate(new Date(row.original.sentAt), locale)}
            </span>
          ) : null}
        </div>
      ),
      sortFn: "text",
    },
    {
      id: "pitch",
      header: seoText("outreachPitch", locale),
      accessorFn: (row) => row.pitchAngle,
      cell: ({ row }) => <PitchCell locale={locale} prospect={row.original} />,
      enableSorting: false,
    },
  ];
}

export function OutreachQueue({
  categories,
  locale,
  prospects,
  summary,
}: {
  categories: readonly string[];
  locale: SeoChecklistLocale;
  prospects: readonly OutreachProspect[];
  summary: OutreachSummary;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | OutreachStatus>("all");
  const [category, setCategory] = useState("all");
  const [batch, setBatch] = useState<"all" | number>("all");
  const batches = useMemo(() => outreachBatchNumbers(prospects), [prospects]);
  const filtered = useMemo(
    () => filterOutreachQueue(prospects, { batch, category, query, status }),
    [batch, category, prospects, query, status],
  );
  const columns = useMemo(() => buildColumns(locale), [locale]);
  const table = useTable({
    columns,
    data: filtered,
    features: dataTableFeatures,
    getRowId: (row) => outreachProspectId(row),
    initialState: { pagination: { pageIndex: 0, pageSize: PAGE_SIZE } },
  });

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={seoText("outreachTotal", locale)} value={String(summary.total)} />
        <StatCard label={seoText("outreachSummarySent", locale)} value={String(summary.sent)} />
        <StatCard label={seoText("outreachSummaryQueued", locale)} value={String(summary.queued)} />
        <StatCard
          help="5/weekday"
          label={seoText("outreachBatchesRemaining", locale)}
          value={String(summary.batchesRemaining)}
        />
      </div>
      <DashboardCard>
        <SectionHeader description={seoText("outreachSchedule", locale)} title={seoText("outreachTab", locale)} />
        <CardContent className="grid gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex min-w-56 flex-1 flex-col gap-1 text-sm" htmlFor="outreach-search">
              {seoText("outreachSearch", locale)}
              <Input
                id="outreach-search"
                onChange={(event) => {
                  setQuery(event.target.value);
                  table.setPageIndex(0);
                }}
                placeholder={seoText("outreachSearchPlaceholder", locale)}
                value={query}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm" htmlFor="outreach-status">
              {seoText("outreachStatus", locale)}
              <NativeSelect
                id="outreach-status"
                onChange={(event) => {
                  setStatus(event.target.value as "all" | OutreachStatus);
                  table.setPageIndex(0);
                }}
                value={status}
              >
                <NativeSelectOption value="all">{seoText("outreachAllStatuses", locale)}</NativeSelectOption>
                <NativeSelectOption value="queued">{seoText("outreachQueued", locale)}</NativeSelectOption>
                <NativeSelectOption value="sent">{seoText("outreachSent", locale)}</NativeSelectOption>
                <NativeSelectOption value="failed">{seoText("outreachFailed", locale)}</NativeSelectOption>
              </NativeSelect>
            </label>
            <label className="flex min-w-56 flex-col gap-1 text-sm" htmlFor="outreach-category">
              {seoText("outreachCategory", locale)}
              <NativeSelect
                id="outreach-category"
                onChange={(event) => {
                  setCategory(event.target.value);
                  table.setPageIndex(0);
                }}
                value={category}
              >
                <NativeSelectOption value="all">{seoText("outreachAllCategories", locale)}</NativeSelectOption>
                {categories.map((item) => (
                  <NativeSelectOption key={item} value={item}>
                    {item}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <label className="flex flex-col gap-1 text-sm" htmlFor="outreach-batch">
              {seoText("outreachBatchFilter", locale)}
              <NativeSelect
                id="outreach-batch"
                onChange={(event) => {
                  const next = event.target.value;
                  setBatch(next === "all" ? "all" : Number(next));
                  table.setPageIndex(0);
                }}
                value={batch === "all" ? "all" : String(batch)}
              >
                <NativeSelectOption value="all">{seoText("outreachAllBatches", locale)}</NativeSelectOption>
                {batches.map((number) => (
                  <NativeSelectOption key={number} value={String(number)}>
                    {batchLabel(number, locale, number === 0)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
          </div>
          <DataTable
            empty={<EmptyState title={seoText("outreachEmpty", locale)} />}
            label={seoText("outreachTable", locale)}
            table={table}
          />
        </CardContent>
      </DashboardCard>
    </div>
  );
}
