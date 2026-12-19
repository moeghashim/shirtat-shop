import { useState } from "react";

import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { z } from "zod";

import { PageHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  DESIGN_SUGGESTION_APPROVAL_STATUSES,
  DESIGN_SUGGESTION_CATEGORIES,
  DESIGN_SUGGESTION_DESIGN_STATUSES,
  DESIGN_SUGGESTION_DIALECTS,
} from "../../../../../../../lib/design-suggestions/index.ts";
import { AddSuggestion } from "./-components/add-suggestion";
import { type SuggestionLocale, SuggestionLocaleProvider, suggestionText } from "./-components/copy";
import { loadDesignSuggestions, requireOwnerRoute } from "./-components/functions";
import { SuggestionsTable } from "./-components/suggestions-table";
import type { ActionNotice } from "./-components/use-suggestion-action";

const searchSchema = z.object({
  approvalStatus: z.enum(DESIGN_SUGGESTION_APPROVAL_STATUSES).optional(),
  category: z.enum(DESIGN_SUGGESTION_CATEGORIES).optional(),
  designStatus: z.enum(DESIGN_SUGGESTION_DESIGN_STATUSES).optional(),
  dialect: z.enum(DESIGN_SUGGESTION_DIALECTS).optional(),
  lang: z.literal("ar").optional(),
});

export const Route = createFileRoute("/(main)/dashboard/design-suggestions/")({
  validateSearch: (search) => searchSchema.parse(search),
  beforeLoad: () => requireOwnerRoute(),
  loaderDeps: ({ search }) => ({
    approvalStatus: search.approvalStatus,
    category: search.category,
    designStatus: search.designStatus,
    dialect: search.dialect,
  }),
  loader: ({ deps }) => loadDesignSuggestions({ data: deps }),
  component: DesignSuggestionsPage,
});

type SearchState = z.infer<typeof searchSchema>;

function DesignSuggestionsPage() {
  const loaded = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const locale: SuggestionLocale = search.lang === "ar" ? "ar" : "en";
  const [notice, setNotice] = useState<ActionNotice | null>(null);
  const t = (key: Parameters<typeof suggestionText>[1]) => suggestionText(locale, key);
  const view = loaded.data;

  function pickFilter(next: string | undefined, current: string | undefined): string | undefined {
    if (next === undefined) return current;
    if (next === "all") return undefined;
    return next;
  }

  function setFilter(next: { approvalStatus?: string; category?: string; designStatus?: string; dialect?: string }) {
    const approvalStatus = pickFilter(next.approvalStatus, search.approvalStatus);
    const designStatus = pickFilter(next.designStatus, search.designStatus);
    const category = pickFilter(next.category, search.category);
    const dialect = pickFilter(next.dialect, search.dialect);
    const out: SearchState = {};
    if (locale === "ar") out.lang = "ar";
    if (approvalStatus && (DESIGN_SUGGESTION_APPROVAL_STATUSES as readonly string[]).includes(approvalStatus)) {
      out.approvalStatus = approvalStatus as (typeof DESIGN_SUGGESTION_APPROVAL_STATUSES)[number];
    }
    if (designStatus && (DESIGN_SUGGESTION_DESIGN_STATUSES as readonly string[]).includes(designStatus)) {
      out.designStatus = designStatus as (typeof DESIGN_SUGGESTION_DESIGN_STATUSES)[number];
    }
    if (category && (DESIGN_SUGGESTION_CATEGORIES as readonly string[]).includes(category)) {
      out.category = category as (typeof DESIGN_SUGGESTION_CATEGORIES)[number];
    }
    if (dialect && (DESIGN_SUGGESTION_DIALECTS as readonly string[]).includes(dialect)) {
      out.dialect = dialect as (typeof DESIGN_SUGGESTION_DIALECTS)[number];
    }
    void navigate({
      replace: true,
      search: out,
      to: "/dashboard/design-suggestions",
    });
  }

  return (
    <SuggestionLocaleProvider locale={locale}>
      <div className="grid w-full min-w-0 gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        <PageHeader
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {view ? (
                <Badge variant="secondary">
                  {view.counts.pending} {t("pending")}
                </Badge>
              ) : null}
              <Button
                onClick={() => {
                  const out: SearchState = {
                    ...(search.approvalStatus ? { approvalStatus: search.approvalStatus } : {}),
                    ...(search.designStatus ? { designStatus: search.designStatus } : {}),
                    ...(search.category ? { category: search.category } : {}),
                    ...(search.dialect ? { dialect: search.dialect } : {}),
                    ...(locale === "ar" ? {} : { lang: "ar" as const }),
                  };
                  void navigate({
                    replace: true,
                    search: out,
                    to: "/dashboard/design-suggestions",
                  });
                }}
                type="button"
                variant="outline"
              >
                {t("language")}: {locale === "en" ? "العربية" : "English"}
              </Button>
            </div>
          }
          description={t("listDescription")}
          title={t("listTitle")}
        />
        {loaded.error ? (
          <Alert variant="destructive">
            <AlertTitle>Design suggestions did not load</AlertTitle>
            <AlertDescription>{loaded.error}</AlertDescription>
          </Alert>
        ) : null}
        {view?.storeError ? (
          <Alert variant="destructive">
            <AlertTitle>{t("notDone")}</AlertTitle>
            <AlertDescription>{t("storeError")}</AlertDescription>
          </Alert>
        ) : null}
        {notice ? (
          <Alert variant={notice.ok ? "default" : "destructive"}>
            <AlertTitle>{notice.ok ? t("done") : t("notDone")}</AlertTitle>
            <AlertDescription>{notice.text}</AlertDescription>
          </Alert>
        ) : null}
        {loaded.sample ? (
          <p className="bg-muted rounded-lg px-3 py-2 text-sm" role="note">
            {t("sample")}
          </p>
        ) : null}
        <AddSuggestion notify={setNotice} />
        {view && !view.storeError ? (
          <SuggestionsTable
            approvalStatus={search.approvalStatus ?? ""}
            category={search.category ?? ""}
            designStatus={search.designStatus ?? ""}
            dialect={search.dialect ?? ""}
            items={view.items}
            notify={setNotice}
            onApprovalStatusChange={(value) => setFilter({ approvalStatus: value })}
            onCategoryChange={(value) => setFilter({ category: value })}
            onDesignStatusChange={(value) => setFilter({ designStatus: value })}
            onDialectChange={(value) => setFilter({ dialect: value })}
          />
        ) : null}
      </div>
    </SuggestionLocaleProvider>
  );
}
