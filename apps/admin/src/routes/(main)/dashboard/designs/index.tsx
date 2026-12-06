import { useState } from "react";

import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { isOwner } from "@/lib/auth/roles";
import { getAuthState } from "@/lib/auth/server-functions";

import { type DesignLocale, DesignLocaleProvider, text } from "../designers/-components/copy";
import { DesignStatusList } from "../designers/-components/designer-glance";
import { DESIGN_FILTERS, type DesignFilter } from "../designers/-components/designer-stats";
import { loadDesigners } from "../designers/-components/functions";
import { ReviewInbox } from "../designers/-components/review-inbox";
import type { ActionNotice } from "../designers/-components/use-designer-action";

export const Route = createFileRoute("/(main)/dashboard/designs/")({
  validateSearch: (search: Record<string, unknown>): { status?: DesignFilter } => {
    const status = search.status;
    if (typeof status === "string" && (DESIGN_FILTERS as readonly string[]).includes(status)) {
      return { status: status as DesignFilter };
    }
    return {};
  },
  loader: async () => {
    const auth = await getAuthState();
    const owner = auth.mode === "demo" || Boolean(auth.user && isOwner(auth.user));
    const asOf = new Date().toISOString();
    if (!owner) return { asOf, designers: null, owner: false };
    return { asOf, designers: await loadDesigners(), owner: true };
  },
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
  const { status } = Route.useSearch();
  const [locale, setLocale] = useState<DesignLocale>("en");
  const [notice, setNotice] = useState<ActionNotice | null>(null);
  if (!owner) {
    return <PageHeader description="Designer tools will live here." title="Design review" />;
  }
  return (
    <DesignLocaleProvider locale={locale}>
      <div className="grid gap-6">
        <PageHeader
          actions={
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => setLocale(locale === "en" ? "ar" : "en")} type="button" variant="outline">
                {text(locale, "language")}: {locale === "en" ? "العربية" : "English"}
              </Button>
              <Link className="text-sm underline" to="/dashboard/designers">
                Designers
              </Link>
            </div>
          }
          description={status ? text(locale, "filteredDesignsHelp") : text(locale, "designReviewDescription")}
          title={text(locale, listTitle(status))}
        />
        {notice ? (
          <Alert variant={notice.ok ? "default" : "destructive"}>
            <AlertTitle>{notice.ok ? "Done" : "Not done"}</AlertTitle>
            <AlertDescription>{notice.text}</AlertDescription>
          </Alert>
        ) : null}
        {designers?.data && status ? (
          <DesignStatusList asOf={asOf} filter={status} notify={setNotice} view={designers.data} />
        ) : null}
        {designers?.data && !status ? (
          <ReviewInbox items={designers.data.waiting} notify={setNotice} sample={false} />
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
