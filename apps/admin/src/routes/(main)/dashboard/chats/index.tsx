import { useState } from "react";

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { z } from "zod";

import { DashboardCard, PageHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { type ChatLocale, ChatLocaleProvider, chatText } from "./-components/copy";
import { loadChats, requireOwnerRoute } from "./-components/functions";

const searchSchema = z.object({ deleted: z.string().optional(), error: z.string().optional() });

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
  const [locale, setLocale] = useState<ChatLocale>("en");
  const [invalid, setInvalid] = useState(search.error === "invalid");
  const view = loaded.data;
  const t = (key: Parameters<typeof chatText>[1]) => chatText(locale, key);
  return (
    <ChatLocaleProvider locale={locale}>
      <div className="grid gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        <PageHeader
          actions={
            <Button onClick={() => setLocale(locale === "en" ? "ar" : "en")} type="button" variant="outline">
              {t("language")}: {locale === "en" ? "العربية" : "English"}
            </Button>
          }
          description={t("listDescription")}
          title={t("listTitle")}
        />
        {loaded.error ? (
          <Alert variant="destructive">
            <AlertTitle>Chats did not load</AlertTitle>
            <AlertDescription>{loaded.error}</AlertDescription>
          </Alert>
        ) : null}
        {search.deleted ? <p role="status">{t("deleted")}</p> : null}
        {invalid ? <p role="alert">That session id is not usable.</p> : null}
        {view?.sessions.length ? (
          <ul className="grid gap-3">
            {view.sessions.map((item) => (
              <li key={item.sessionId}>
                <DashboardCard density="compact">
                  <CardContent className="grid gap-1">
                    <Link
                      className="text-sm underline"
                      params={{ sessionId: item.sessionId }}
                      search={item.sessionId === "sample-layout" ? { fixture: "sample" } : {}}
                      to="/dashboard/chats/$sessionId"
                    >
                      <span dir={item.direction} lang={item.direction === "rtl" ? "ar" : "en"}>
                        {item.preview}
                      </span>
                    </Link>
                    <span className="text-muted-foreground text-xs">
                      {item.turns} {item.turns === 1 ? "reply" : "replies"}
                    </span>
                  </CardContent>
                </DashboardCard>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">No conversations yet.</p>
        )}
        <details className="rounded-lg border p-4 text-sm">
          <summary className="cursor-pointer font-medium">{t("details")}</summary>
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
              void navigate({ params: { sessionId: value }, to: "/dashboard/chats/$sessionId" });
            }}
          >
            <label className="grid min-w-64 flex-1 gap-1" htmlFor="sessionId">
              {t("session")}
              <Input id="sessionId" name="sessionId" required />
            </label>
            <Button type="submit">Open</Button>
          </form>
        </details>
      </div>
    </ChatLocaleProvider>
  );
}
