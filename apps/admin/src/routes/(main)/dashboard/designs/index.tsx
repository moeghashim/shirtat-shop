import { useState } from "react";

import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { PageHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { isOwner } from "@/lib/auth/roles";

import { LanguageToggle } from "../-components/language-toggle";
import { SectionPending } from "../-components/section-pending";
import { type DesignLocale, DesignLocaleProvider, text } from "../designers/-components/copy";
import { DesignStatusList } from "../designers/-components/designer-glance";
import { DesignerReviewList } from "../designers/-components/designer-review";
import { DESIGN_FILTERS, type DesignFilter } from "../designers/-components/designer-stats";
import { loadDesigners } from "../designers/-components/functions";
import { ReviewInbox } from "../designers/-components/review-inbox";
import type { ActionNotice } from "../designers/-components/use-designer-action";

export const Route = createFileRoute("/(main)/dashboard/designs/")({
  validateSearch: (search: Record<string, unknown>): { lang?: "ar"; status?: DesignFilter } => {
    const status = search.status;
    const next: { lang?: "ar"; status?: DesignFilter } = {};
    if (typeof status === "string" && (DESIGN_FILTERS as readonly string[]).includes(status)) {
      next.status = status as DesignFilter;
    }
    if (search.lang === "ar") next.lang = "ar";
    return next;
  },
  loader: async ({ context }) => {
    const auth = context.app?.auth;
    const owner = !auth || auth.mode === "demo" || Boolean(auth.user && isOwner(auth.user));
    const asOf = new Date().toISOString();
    if (!owner) return { asOf, designers: null, owner: false };
    return { asOf, designers: await loadDesigners(), owner: true };
  },
  pendingComponent: SectionPending,
  pendingMs: 150,
  component: DesignReviewPage,
});

function listTitle(
  status: DesignFilter | undefined,
): "designReviewTitle" | "designsApproved" | "designsDeclined" | "designsLive" | "designsNew" {
  if (status === "approved") return "designsApproved";
  if (status === "declined") return "designsDeclined";
  if (status === "live") return "designsLive";
  if (status === "recent") return "designsNew";
  return "designReviewTitle";
}

function DesignReviewPage() {
  const { asOf, designers, owner } = Route.useLoaderData();
  const { lang, status } = Route.useSearch();
  const navigate = useNavigate();
  const locale: DesignLocale = lang === "ar" ? "ar" : "en";
  const [notice, setNotice] = useState<ActionNotice | null>(null);
  if (!owner) {
    return <PageHeader description="Designer tools will live here." title="Design review" />;
  }
  return (
    <DesignLocaleProvider locale={locale}>
      <div className="grid w-full min-w-0 gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        <PageHeader
          actions={
            <LanguageToggle
              locale={locale}
              onToggle={() => {
                const next: { lang?: "ar"; status?: DesignFilter } = {};
                if (status) next.status = status;
                if (locale !== "ar") next.lang = "ar";
                void navigate({ replace: true, search: next, to: "/dashboard/designs" });
              }}
            />
          }
          description={status ? text(locale, "filteredDesignsHelp") : text(locale, "designReviewDescription")}
          title={text(locale, listTitle(status))}
        />
        {notice ? (
          <Alert variant={notice.ok ? "default" : "destructive"}>
            <AlertTitle>{notice.ok ? text(locale, "done") : text(locale, "notDone")}</AlertTitle>
            <AlertDescription>{notice.text}</AlertDescription>
          </Alert>
        ) : null}
        {designers?.sample ? (
          <p className="bg-muted rounded-lg px-3 py-2 text-sm" role="note">
            {text(locale, "samplePage")}
          </p>
        ) : null}
        {designers?.data && status ? (
          <DesignStatusList asOf={asOf} filter={status} notify={setNotice} view={designers.data} />
        ) : null}
        {designers?.data && !status ? (
          <>
            <ReviewInbox items={designers.data.waiting} notify={setNotice} sample={designers.sample} />
            <DesignerReviewList creators={designers.data.creators} />
          </>
        ) : null}
        {designers?.data ? null : (
          <Alert variant="destructive">
            <AlertTitle>Designs did not load</AlertTitle>
            <AlertDescription>{designers?.error ?? "The storefront could not be reached."}</AlertDescription>
          </Alert>
        )}
      </div>
    </DesignLocaleProvider>
  );
}
