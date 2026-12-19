import { useState } from "react";

import { type ColumnDef, useTable } from "@tanstack/react-table";

import { DataTable, type DataTableFeatures, dataTableFeatures, EmptyState, FilterSelect } from "@/components/blocks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import type { DesignSuggestionView } from "../../../../../../../../lib/admin-api/types.ts";
import {
  categoryLabel,
  DESIGN_SUGGESTION_CATEGORIES,
  dialectLabel,
  sourceLabel,
} from "../../../../../../../../lib/design-suggestions/index.ts";
import { useSuggestionLocale, useSuggestionText } from "./copy";
import type { ActionNotice } from "./use-suggestion-action";
import { stamp, thumbSrc, useSuggestionAction } from "./use-suggestion-action";

function statusVariant(status: DesignSuggestionView["status"]) {
  if (status === "approved") return "default" as const;
  if (status === "declined") return "destructive" as const;
  return "secondary" as const;
}

function statusLabel(status: DesignSuggestionView["status"], t: ReturnType<typeof useSuggestionText>) {
  if (status === "approved") return t("approved");
  if (status === "declined") return t("declined");
  return t("pending");
}

function RowActions({ notify, row }: { notify: (notice: ActionNotice) => void; row: DesignSuggestionView }) {
  const t = useSuggestionText();
  const { pending, submit } = useSuggestionAction(notify);
  const [note, setNote] = useState(row.feedbackNote ?? "");
  return (
    <div className="grid min-w-48 gap-2">
      <div className="flex flex-wrap items-end gap-2">
        {row.status !== "approved" ? (
          <form onSubmit={submit("status", { id: row.id, status: "approved" })}>
            <Button disabled={pending} size="sm" type="submit">
              {pending ? t("saving") : t("approve")}
            </Button>
          </form>
        ) : null}
        {row.status !== "declined" ? (
          <form className="grid min-w-48 flex-1 gap-2" onSubmit={submit("status", { id: row.id, status: "declined" })}>
            <label className="grid gap-1 text-xs" htmlFor={`decline-${row.id}`}>
              {t("reasonLabel")}
              <Textarea
                id={`decline-${row.id}`}
                name="feedbackNote"
                onChange={(event) => setNote(event.target.value)}
                placeholder={t("feedbackPlaceholder")}
                value={note}
              />
            </label>
            <div>
              <Button disabled={pending} size="sm" type="submit" variant="outline">
                {t("disapprove")}
              </Button>
            </div>
          </form>
        ) : (
          <form className="grid min-w-48 flex-1 gap-2" onSubmit={submit("note", { id: row.id })}>
            <label className="grid gap-1 text-xs" htmlFor={`note-${row.id}`}>
              {t("feedback")}
              <Textarea
                id={`note-${row.id}`}
                name="feedbackNote"
                onChange={(event) => setNote(event.target.value)}
                placeholder={t("feedbackPlaceholder")}
                value={note}
              />
            </label>
            <div>
              <Button disabled={pending} size="sm" type="submit" variant="ghost">
                {t("saveNote")}
              </Button>
            </div>
          </form>
        )}
      </div>
      {row.status === "approved" ? (
        <form className="grid gap-2" onSubmit={submit("note", { id: row.id })}>
          <label className="grid gap-1 text-xs" htmlFor={`approved-note-${row.id}`}>
            {t("feedback")}
            <Textarea
              id={`approved-note-${row.id}`}
              name="feedbackNote"
              onChange={(event) => setNote(event.target.value)}
              placeholder={t("feedbackPlaceholder")}
              value={note}
            />
          </label>
          <div>
            <Button disabled={pending} size="sm" type="submit" variant="ghost">
              {t("saveNote")}
            </Button>
          </div>
        </form>
      ) : null}
    </div>
  );
}

function buildColumns(
  locale: "ar" | "en",
  notify: (notice: ActionNotice) => void,
  t: ReturnType<typeof useSuggestionText>,
): ColumnDef<DataTableFeatures, DesignSuggestionView>[] {
  return [
    {
      id: "preview",
      header: t("preview"),
      cell: ({ row }) => {
        const src = thumbSrc(row.original.imageUrl);
        return src ? (
          <img alt="" className="bg-muted size-14 rounded-md object-cover" height={56} src={src} width={56} />
        ) : (
          <span
            aria-hidden
            className="bg-muted text-muted-foreground flex size-14 items-center justify-center rounded-md text-lg"
            dir="rtl"
            lang="ar"
          >
            {row.original.phraseAr.slice(0, 1) || "؟"}
          </span>
        );
      },
      enableSorting: false,
    },
    {
      id: "phrase",
      header: t("phraseAr"),
      accessorFn: (row) => row.phraseAr,
      cell: ({ row }) => (
        <div className="grid min-w-40 gap-1 text-sm">
          {row.original.title ? (
            <span className="text-muted-foreground text-xs" dir="ltr" lang="en">
              {row.original.title}
            </span>
          ) : null}
          <span className="font-medium" dir="rtl" lang="ar">
            {row.original.phraseAr}
          </span>
          <span className="text-muted-foreground" dir="ltr" lang="en">
            {row.original.phraseEn}
          </span>
          {row.original.description ? (
            <span className="text-muted-foreground text-xs">{row.original.description}</span>
          ) : null}
        </div>
      ),
      sortFn: "text",
    },
    {
      id: "category",
      header: t("category"),
      accessorFn: (row) => categoryLabel(row.category, locale),
      cell: ({ row }) => (
        <div className="grid gap-1 text-sm">
          <span>{categoryLabel(row.original.category, locale)}</span>
          <span className="text-muted-foreground text-xs">
            {dialectLabel(row.original.dialect, locale)}
            {row.original.style ? ` · ${row.original.style}` : ""}
          </span>
        </div>
      ),
      sortFn: "text",
    },
    {
      id: "source",
      header: t("source"),
      accessorFn: (row) => sourceLabel(row.source),
      cell: ({ row }) => (
        <div className="grid gap-1 text-sm">
          {row.original.sourceUrl ? (
            <a className="underline" dir="ltr" href={row.original.sourceUrl} rel="noreferrer" target="_blank">
              {sourceLabel(row.original.source)}
            </a>
          ) : (
            <span dir="ltr">{sourceLabel(row.original.source)}</span>
          )}
          <span className="text-muted-foreground text-xs" dir="ltr">
            {stamp(row.original.createdAt)}
          </span>
        </div>
      ),
      sortFn: "text",
    },
    {
      id: "status",
      header: t("status"),
      accessorFn: (row) => row.status,
      cell: ({ row }) => (
        <div className="grid gap-1">
          <Badge variant={statusVariant(row.original.status)}>{statusLabel(row.original.status, t)}</Badge>
          {row.original.feedbackNote ? (
            <span className="text-muted-foreground text-xs">{row.original.feedbackNote}</span>
          ) : null}
        </div>
      ),
      sortFn: "text",
    },
    {
      id: "actions",
      header: t("feedback"),
      cell: ({ row }) => <RowActions notify={notify} row={row.original} />,
      enableSorting: false,
    },
  ];
}

export function SuggestionsTable({
  category,
  items,
  notify,
  onCategoryChange,
  onStatusChange,
  status,
}: {
  category: string;
  items: readonly DesignSuggestionView[];
  notify: (notice: ActionNotice) => void;
  onCategoryChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  status: string;
}) {
  const locale = useSuggestionLocale();
  const t = useSuggestionText();
  const table = useTable({
    features: dataTableFeatures,
    data: [...items],
    columns: buildColumns(locale, notify, t),
    getRowId: (row) => row.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
  });

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <FilterSelect
          allValue="all"
          label={t("status")}
          onValueChange={onStatusChange}
          options={[
            { label: t("pending"), value: "pending" },
            { label: t("approved"), value: "approved" },
            { label: t("declined"), value: "declined" },
          ]}
          value={status || "all"}
        />
        <FilterSelect
          allValue="all"
          label={t("category")}
          onValueChange={onCategoryChange}
          options={DESIGN_SUGGESTION_CATEGORIES.map((id) => ({
            label: categoryLabel(id, locale),
            value: id,
          }))}
          searchable
          value={category || "all"}
        />
      </div>
      <DataTable empty={<EmptyState title={t("empty")} />} label={t("listTitle")} table={table} />
    </div>
  );
}
