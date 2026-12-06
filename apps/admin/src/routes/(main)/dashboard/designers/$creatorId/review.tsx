import { useState } from "react";

import { createFileRoute, Link } from "@tanstack/react-router";

import { PageHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { isOwner } from "@/lib/auth/roles";
import { getAuthState } from "@/lib/auth/server-functions";

import type { AdminCreator } from "../../../../../../../../lib/admin-api/types.ts";
import { type DesignLocale, DesignLocaleProvider, text } from "../-components/copy";
import { DesignerReview } from "../-components/designer-review";
import { loadDesigners } from "../-components/functions";
import type { ActionNotice } from "../-components/use-designer-action";

export const Route = createFileRoute("/(main)/dashboard/designers/$creatorId/review")({
  loader: async () => {
    const auth = await getAuthState();
    const owner = auth.mode === "demo" || Boolean(auth.user && isOwner(auth.user));
    if (!owner) return { designers: null, owner: false };
    return { designers: await loadDesigners(), owner: true };
  },
  component: DesignerReviewPage,
});

function DesignerReviewPage() {
  const { designers, owner } = Route.useLoaderData();
  const { creatorId } = Route.useParams();
  const [locale, setLocale] = useState<DesignLocale>("en");
  const [notice, setNotice] = useState<ActionNotice | null>(null);
  const creator = designers?.data?.creators.find((item) => item.id === creatorId);
  if (!owner) return <PageHeader description="Designer tools will live here." title="Review designs" />;
  return (
    <DesignLocaleProvider locale={locale}>
      <div className="grid gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        <PageHeader
          actions={
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => setLocale(locale === "en" ? "ar" : "en")} type="button" variant="outline">
                {text(locale, "language")}: {locale === "en" ? "العربية" : "English"}
              </Button>
              <Link className="text-sm underline" params={{ creatorId }} to="/dashboard/designers/$creatorId">
                {text(locale, "designerPage")}
              </Link>
              <Link className="text-sm underline" to="/dashboard/designers">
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
        {notice ? (
          <Alert variant={notice.ok ? "default" : "destructive"}>
            <AlertTitle>{notice.ok ? "Done" : "Not done"}</AlertTitle>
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
