import { useState } from "react";

import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { PageHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { isOwner } from "@/lib/auth/roles";

import { LanguageToggle } from "../-components/language-toggle";
import { SectionPending } from "../-components/section-pending";
import { type DesignLocale, DesignLocaleProvider, text } from "../designers/-components/copy";
import { loadDesigners } from "../designers/-components/functions";
import { LedgerPanel } from "../designers/-components/ledger-panel";
import type { ActionNotice } from "../designers/-components/use-designer-action";
import { PendingPayouts } from "./-components/pending-payouts";

export const Route = createFileRoute("/(main)/dashboard/payouts/")({
  validateSearch: (search: Record<string, unknown>): { lang?: "ar" } => (search.lang === "ar" ? { lang: "ar" } : {}),
  loader: async ({ context }) => {
    const auth = context.app?.auth;
    const owner = !auth || auth.mode === "demo" || Boolean(auth.user && isOwner(auth.user));
    if (!owner) return { designers: null, owner: false as const };
    return { designers: await loadDesigners(), owner: true as const };
  },
  pendingComponent: SectionPending,
  pendingMs: 150,
  component: PayoutsPage,
});

function PayoutsPage() {
  const { designers, owner } = Route.useLoaderData();
  const { lang } = Route.useSearch();
  const navigate = useNavigate();
  const locale: DesignLocale = lang === "ar" ? "ar" : "en";
  const [notice, setNotice] = useState<ActionNotice | null>(null);
  if (!owner) {
    return <PageHeader description="Designer tools will live here." title="Payouts" />;
  }
  return (
    <DesignLocaleProvider locale={locale}>
      <div className="grid w-full min-w-0 gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        <PageHeader
          actions={
            <LanguageToggle
              locale={locale}
              onToggle={() => {
                void navigate({
                  replace: true,
                  search: locale === "ar" ? {} : { lang: "ar" },
                  to: "/dashboard/payouts",
                });
              }}
            />
          }
          title={text(locale, "payoutsHeading")}
        />
        {notice ? (
          <Alert aria-live="polite" role="status" variant={notice.ok && !notice.warn ? "default" : "destructive"}>
            <AlertTitle>
              {notice.warn ? text(locale, "paidCopyTitle") : text(locale, notice.ok ? "done" : "notDone")}
            </AlertTitle>
            <AlertDescription>{notice.text}</AlertDescription>
          </Alert>
        ) : null}
        {designers?.sample ? (
          <p className="bg-muted rounded-lg px-3 py-2 text-sm" role="note">
            {text(locale, "samplePage")}
          </p>
        ) : null}
        {designers?.data ? (
          <>
            <PendingPayouts ledgers={designers.data.ledgers} notify={setNotice} />
            <LedgerPanel ledgers={designers.data.ledgers} sample={designers.sample} />
          </>
        ) : (
          <Alert variant="destructive">
            <AlertTitle>Payouts did not load</AlertTitle>
            <AlertDescription>{designers?.error ?? "The storefront could not be reached."}</AlertDescription>
          </Alert>
        )}
      </div>
    </DesignLocaleProvider>
  );
}
