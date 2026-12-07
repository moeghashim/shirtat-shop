import { useState } from "react";

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { PageHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { isOwner } from "@/lib/auth/roles";
import { getAuthState } from "@/lib/auth/server-functions";
import { loadReviewInboxPreview } from "@/server/shirtat/review-inbox";

import type { AdminCreator } from "../../../../../../../../lib/admin-api/types.ts";
import { type DesignLocale, DesignLocaleProvider, langSearch, text } from "../-components/copy";
import { DesignerReview } from "../-components/designer-review";
import { loadDesigners } from "../-components/functions";
import type { ActionNotice } from "../-components/use-designer-action";

export const Route = createFileRoute("/(main)/dashboard/designers/$creatorId/review")({
  validateSearch: (search: Record<string, unknown>): { lang?: "ar" } => (search.lang === "ar" ? { lang: "ar" } : {}),
  loader: async () => {
    const auth = await getAuthState();
    const owner = auth.mode === "demo" || Boolean(auth.user && isOwner(auth.user));
    if (!owner) return { designers: null, owner: false, sample: false };
    const designers = await loadDesigners();
    return {
      designers,
      owner: true,
      sample: Boolean(designers.data) && (await loadReviewInboxPreview()) !== null,
    };
  },
  component: DesignerReviewPage,
});

function DesignerReviewPage() {
  const { designers, owner, sample } = Route.useLoaderData();
  const { creatorId } = Route.useParams();
  const { lang } = Route.useSearch();
  const navigate = useNavigate();
  const locale: DesignLocale = lang === "ar" ? "ar" : "en";
  const [notice, setNotice] = useState<ActionNotice | null>(null);
  const creator = designers?.data?.creators.find((item) => item.id === creatorId);
  if (!owner) return <PageHeader description="Designer tools will live here." title="Review designs" />;
  return (
    <DesignLocaleProvider locale={locale}>
      <div className="grid w-full min-w-0 gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        <PageHeader
          actions={
            <div className="flex flex-wrap items-center gap-3">
              <Button
                onClick={() => {
                  void navigate({
                    params: { creatorId },
                    replace: true,
                    search: locale === "ar" ? {} : { lang: "ar" },
                    to: "/dashboard/designers/$creatorId/review",
                  });
                }}
                type="button"
                variant="outline"
              >
                {text(locale, "language")}: {locale === "en" ? "العربية" : "English"}
              </Button>
              <Link
                className="text-sm underline"
                params={{ creatorId }}
                search={langSearch(locale)}
                to="/dashboard/designers/$creatorId"
              >
                {text(locale, "designerPage")}
              </Link>
              <Link className="text-sm underline" search={langSearch(locale)} to="/dashboard/designers">
                {text(locale, "allDesigners")}
              </Link>
            </div>
          }
          description={
            creator
              ? `${creator.name}${creator.handle ? ` (@${creator.handle})` : ""} · ${text(locale, "notifyOff")}`
              : text(locale, "notifyOff")
          }
          title={text(locale, "reviewDesigns")}
        />
        {sample ? (
          <p className="bg-muted rounded-lg px-3 py-2 text-sm" role="note">
            {text(locale, "samplePage")}
          </p>
        ) : null}
        {notice ? (
          <Alert variant={notice.ok ? "default" : "destructive"}>
            <AlertTitle>{notice.ok ? text(locale, "done") : text(locale, "notDone")}</AlertTitle>
            <AlertDescription>{notice.text}</AlertDescription>
          </Alert>
        ) : null}
        <ReviewBody
          creator={creator}
          error={designers?.error}
          loaded={Boolean(designers?.data)}
          locale={locale}
          notify={setNotice}
        />
      </div>
    </DesignLocaleProvider>
  );
}

function ReviewBody({
  creator,
  error,
  loaded,
  locale,
  notify,
}: {
  creator: AdminCreator | undefined;
  error: string | null | undefined;
  loaded: boolean;
  locale: DesignLocale;
  notify: (notice: ActionNotice) => void;
}) {
  if (!loaded) return <p className="text-sm">{error ?? "The storefront could not be reached."}</p>;
  if (!creator) return <p className="text-sm">{text(locale, "noDesigners")}</p>;
  return <DesignerReview creator={creator} notify={notify} />;
}
