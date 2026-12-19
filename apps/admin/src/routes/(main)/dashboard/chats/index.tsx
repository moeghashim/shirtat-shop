import { useMemo, useState } from "react";

import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { z } from "zod";

import { DashboardCard, PageHeader, type RecordColumn, RecordTable, recordTableLabels } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import type { ChatSessionSummary } from "../../../../../../../lib/admin-api/types.ts";
import { type ChatLocale, ChatLocaleProvider, chatText } from "./-components/copy";
import { loadChats, requireOwnerRoute } from "./-components/functions";

const searchSchema = z.object({
  deleted: z.string().optional(),
  error: z.string().optional(),
  lang: z.literal("ar").optional(),
});

export const Route = createFileRoute("/(main)/dashboard/chats/")({
  validateSearch: (search) => searchSchema.parse(search),
  beforeLoad: () => requireOwnerRoute(),
  loader: () => loadChats(),
  component: ChatsPage,
});

function ChatsPage() {
  const loaded = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const locale: ChatLocale = search.lang === "ar" ? "ar" : "en";
  const [invalid, setInvalid] = useState(search.error === "invalid");
  const view = loaded.data;
  const t = (key: Parameters<typeof chatText>[1]) => chatText(locale, key);
  const keep = locale === "ar" ? { lang: "ar" as const } : {};
  const sessions = view?.sessions ?? [];
  const columns = useMemo<RecordColumn<ChatSessionSummary>[]>(
    () => [
      {
        accessor: (row) => row.preview,
        aggregate: "count",
        cell: (row) => (
          <span dir={row.direction} lang={row.direction === "rtl" ? "ar" : "en"}>
            {row.preview}
          </span>
        ),
        header: chatText(locale, "preview"),
        id: "preview",
        type: "text",
        width: 320,
      },
      {
        accessor: (row) => row.turns,
        header: chatText(locale, "repliesCount"),
        id: "turns",
        type: "number",
        width: 110,
      },
      {
        accessor: (row) => row.sessionId,
        header: chatText(locale, "session"),
        id: "sessionId",
        type: "text",
        width: 220,
      },
      {
        accessor: (row) => (row.direction === "rtl" ? "Arabic" : "English"),
        header: chatText(locale, "script"),
        id: "direction",
        options: [
          { label: "English", tone: "gray", value: "English" },
          { label: "Arabic", tone: "teal", value: "Arabic" },
        ],
        type: "tag",
        width: 120,
      },
    ],
    [locale],
  );
  const openSession = (sessionId: string) => {
    void navigate({
      params: { sessionId },
      search: sessionId === "sample-layout" ? { ...keep, fixture: "sample" } : keep,
      to: "/dashboard/chats/$sessionId",
    });
  };
  return (
    <ChatLocaleProvider locale={locale}>
      <div className="grid w-full min-w-0 gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        {loaded.error ? (
          <Alert variant="destructive">
            <AlertTitle>Chats did not load</AlertTitle>
            <AlertDescription>{loaded.error}</AlertDescription>
          </Alert>
        ) : null}
        {search.deleted ? <p role="status">{t("deleted")}</p> : null}
        {invalid ? <p role="alert">That session id is not usable.</p> : null}
        {view?.sessions.some((item) => item.sessionId === "sample-layout") ? (
          <p className="bg-muted rounded-lg px-3 py-2 text-sm" role="note">
            {t("sample")}
          </p>
        ) : null}
        <DashboardCard>
          <CardHeader className="border-b">
            <PageHeader
              actions={
                <Button
                  onClick={() => {
                    void navigate({
                      replace: true,
                      search: (prev) => {
                        const next = { ...prev };
                        if (locale === "ar") delete next.lang;
                        else next.lang = "ar";
                        return next;
                      },
                      to: "/dashboard/chats",
                    });
                  }}
                  type="button"
                  variant="outline"
                >
                  {t("language")}: {locale === "en" ? "العربية" : "English"}
                </Button>
              }
              description={t("listDescription")}
              title={t("listTitle")}
            />
          </CardHeader>
          <CardContent className="flex flex-col gap-4 px-0 pb-0">
            <p className="text-muted-foreground px-4 text-sm tabular-nums" aria-live="polite">
              {sessions.length} {locale === "ar" ? "محادثة" : sessions.length === 1 ? "conversation" : "conversations"}
            </p>
            <div className="flex h-140 flex-col border-t">
              <RecordTable
                aria-label={t("listTitle")}
                columns={columns}
                data={sessions}
                empty={<p className="text-muted-foreground text-sm">{t("empty")}</p>}
                getRowId={(row) => row.sessionId}
                labels={recordTableLabels(locale)}
                onCellOpen={openSession}
                onRowOpen={openSession}
              />
            </div>
          </CardContent>
        </DashboardCard>
        <details className="rounded-lg border p-4 text-sm">
          <summary className="flex min-h-11 cursor-pointer items-center font-medium">{t("details")}</summary>
          <form
            className="mt-3 flex max-w-xl flex-wrap items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const value = String(new FormData(event.currentTarget).get("sessionId") ?? "").trim();
              if (!/^[A-Za-z0-9_-]{8,200}$/.test(value)) {
                setInvalid(true);
                return;
              }
              setInvalid(false);
              openSession(value);
            }}
          >
            <label className="grid min-w-64 flex-1 gap-1" htmlFor="sessionId">
              {t("session")}
              <Input id="sessionId" name="sessionId" required />
            </label>
            <Button type="submit">{t("open")}</Button>
          </form>
        </details>
      </div>
    </ChatLocaleProvider>
  );
}
