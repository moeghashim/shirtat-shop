import { useState } from "react";

import { Link, useNavigate } from "@tanstack/react-router";

import { PageHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

import type { DesignersView } from "../../../../../../../../lib/admin-api/types.ts";
import { type DesignLocale, DesignLocaleProvider, langSearch, text } from "./copy";
import { CreateFromDesign } from "./create-design";
import { CreatorCard } from "./creator-card";
import { DesignerStats } from "./designer-glance";
import { DesignerReviewList } from "./designer-review";
import { LedgerPanel } from "./ledger-panel";
import { Performance } from "./performance";
import { ReviewInbox } from "./review-inbox";
import type { ActionNotice } from "./use-designer-action";

function noticeTitle(notice: ActionNotice, locale: DesignLocale): string {
  if (notice.warn) return text(locale, "paidCopyTitle");
  if (notice.ok) return text(locale, "done");
  return text(locale, "notDone");
}

const FILTERS = ["all", "pending", "approved", "rejected"] as const;

function applicationFilterLabel(locale: DesignLocale, value: (typeof FILTERS)[number]): string {
  if (value === "all") return text(locale, "filterAll");
  if (value === "pending") return text(locale, "pendingReview");
  if (value === "approved") return text(locale, "approved");
  return locale === "ar" ? "مرفوض" : "Rejected";
}

export function DesignersAdmin({
  asOf,
  locale,
  onLocale,
  sample = false,
  show = "all",
  view,
}: {
  asOf: string;
  locale: DesignLocale;
  onLocale: (locale: DesignLocale) => void;
  sample?: boolean;
  show?: (typeof FILTERS)[number];
  view: DesignersView;
}) {
  const navigate = useNavigate();
  const [notice, setNotice] = useState<ActionNotice | null>(null);
  const filter = show;
  const shown = view.creators.filter((c) => filter === "all" || c.status === filter);
  const notify = (next: ActionNotice) => {
    setNotice(next);
    if (typeof window !== "undefined") window.scrollTo({ behavior: "smooth", top: 0 });
  };
  return (
    <DesignLocaleProvider locale={locale}>
      <div className="grid w-full min-w-0 grid-cols-1 gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        <PageHeader
          title={text(locale, "designersPage")}
          description={text(locale, "glanceHelp")}
          actions={
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => onLocale(locale === "en" ? "ar" : "en")} type="button" variant="outline">
                {text(locale, "language")}: {locale === "en" ? "العربية" : "English"}
              </Button>
              <Link className="text-sm underline" search={langSearch(locale)} to="/dashboard/designs">
                {text(locale, "designReviewTitle")}
              </Link>
              <p className="flex flex-wrap gap-x-4 text-sm">
                <Link className="underline" search={langSearch(locale)} to="/dashboard/chats">
                  {text(locale, "chatsLink")}
                </Link>
                <Link className="underline" to="/dashboard/seo">
                  {text(locale, "seoLink")}
                </Link>
              </p>
            </div>
          }
        />
        {sample ? (
          <p className="bg-muted rounded-lg px-3 py-2 text-sm" role="note">
            {text(locale, "samplePage")}
          </p>
        ) : null}
        {notice ? (
          <Alert aria-live="polite" role="status" variant={notice.ok && !notice.warn ? "default" : "destructive"}>
            <AlertTitle>{noticeTitle(notice, locale)}</AlertTitle>
            <AlertDescription>{notice.text}</AlertDescription>
          </Alert>
        ) : null}
        <DesignerStats asOf={asOf} view={view} />
        <ReviewInbox items={view.waiting} notify={notify} sample={sample} />
        <DesignerReviewList creators={view.creators} />
        <LedgerPanel ledgers={view.ledgers} notify={notify} sample={sample} />
        <Performance locale={locale} view={view} />
        <CreateFromDesign notify={notify} view={view} />
        <p className="text-muted-foreground text-sm">
          To link products to a designer, add the tag <code>designer:&lt;handle&gt;</code> (legacy <code>creator:</code>{" "}
          still counts) to the product in Shopify admin. Designers apply and sign in on{" "}
          <a className="underline" href={`${view.storefrontUrl}/creators/apply`} rel="noopener" target="_blank">
            shirtat.co/creators
          </a>
          .
        </p>
        <section aria-labelledby="applications-heading" className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-medium" id="applications-heading">
              {text(locale, "applications")}
            </h2>
            <fieldset className="flex flex-wrap gap-2">
              <legend className="sr-only">{text(locale, "show")}</legend>
              {FILTERS.map((value) => (
                <label className="flex min-h-6 items-center gap-1 text-sm" key={value}>
                  <input
                    checked={filter === value}
                    className="accent-primary size-4"
                    name="creator-filter"
                    onChange={() => {
                      void navigate({
                        to: "/dashboard/designers",
                        search: langSearch(locale, value === "all" ? {} : { show: value }),
                      });
                    }}
                    type="radio"
                    value={value}
                  />
                  {applicationFilterLabel(locale, value)}
                  {value === "pending" ? ` (${view.counts.pending})` : ""}
                </label>
              ))}
            </fieldset>
          </div>
          {view.creators.length === 0 ? (
            <p className="text-muted-foreground">{text(locale, "noApplications")}</p>
          ) : null}
          {view.creators.length > 0 && shown.length === 0 ? (
            <p className="text-muted-foreground">Nothing in this filter.</p>
          ) : null}
          {shown.map((creator) => (
            <CreatorCard catalog={view.catalog} creator={creator} key={creator.id} notify={notify} />
          ))}
        </section>
      </div>
    </DesignLocaleProvider>
  );
}
