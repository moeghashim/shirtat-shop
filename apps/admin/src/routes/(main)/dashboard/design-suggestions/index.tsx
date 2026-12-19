import { useState } from "react";

import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { z } from "zod";

import { PageHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  DESIGN_SUGGESTION_CATEGORIES,
  DESIGN_SUGGESTION_STATUSES,
} from "../../../../../../../lib/design-suggestions/index.ts";
import { AddSuggestion } from "./-components/add-suggestion";
import { type SuggestionLocale, SuggestionLocaleProvider, suggestionText } from "./-components/copy";
import { loadDesignSuggestions, requireOwnerRoute } from "./-components/functions";
import { SuggestionsTable } from "./-components/suggestions-table";
import type { ActionNotice } from "./-components/use-suggestion-action";

const searchSchema = z.object({
  category: z.enum(DESIGN_SUGGESTION_CATEGORIES).optional(),
  lang: z.literal("ar").optional(),
  status: z.enum(DESIGN_SUGGESTION_STATUSES).optional(),
});

export const Route = createFileRoute("/(main)/dashboard/design-suggestions/")({
  validateSearch: (search) => searchSchema.parse(search),
  beforeLoad: () => requireOwnerRoute(),
  loaderDeps: ({ search }) => ({ category: search.category, status: search.status }),
  loader: ({ deps }) => loadDesignSuggestions({ data: deps }),
  component: DesignSuggestionsPage,
});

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

  function setFilter(next: { category?: string; status?: string }) {
    const statusValue = pickFilter(next.status, search.status);
    const categoryValue = pickFilter(next.category, search.category);
    void navigate({
      replace: true,
      search: {
        ...(locale === "ar" ? { lang: "ar" as const } : {}),
        ...(statusValue && (DESIGN_SUGGESTION_STATUSES as readonly string[]).includes(statusValue)
          ? { status: statusValue as (typeof DESIGN_SUGGESTION_STATUSES)[number] }
          : {}),
        ...(categoryValue && (DESIGN_SUGGESTION_CATEGORIES as readonly string[]).includes(categoryValue)
          ? { category: categoryValue as (typeof DESIGN_SUGGESTION_CATEGORIES)[number] }
          : {}),
      },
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
                  void navigate({
                    replace: true,
                    search: {
                      ...(search.category ? { category: search.category } : {}),
                      ...(search.status ? { status: search.status } : {}),
                      ...(locale === "ar" ? {} : { lang: "ar" as const }),
                    },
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
        {view ? (
          <SuggestionsTable
            category={search.category ?? ""}
            items={view.items}
            notify={setNotice}
            onCategoryChange={(value) => setFilter({ category: value })}
            onStatusChange={(value) => setFilter({ status: value })}
            status={search.status ?? ""}
          />
        ) : null}
      </div>
    </SuggestionLocaleProvider>
  );
}
