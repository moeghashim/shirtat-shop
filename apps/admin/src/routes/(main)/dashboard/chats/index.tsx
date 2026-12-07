import { useState } from "react";

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";

import { z } from "zod";

import { PageHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
  return (
    <ChatLocaleProvider locale={locale}>
      <div className="grid w-full min-w-0 gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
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
        {view?.sessions.length ? (
          <ul className="grid">
            {view.sessions.map((item) => (
              <li className="border-b py-3 last:border-b-0" key={item.sessionId}>
                <Link
                  className="grid gap-1"
                  params={{ sessionId: item.sessionId }}
                  search={item.sessionId === "sample-layout" ? { ...keep, fixture: "sample" } : keep}
                  to="/dashboard/chats/$sessionId"
                >
                  <span
                    className="text-sm font-medium underline"
                    dir={item.direction}
                    lang={item.direction === "rtl" ? "ar" : "en"}
                  >
                    {item.preview}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    {item.turns} {item.turns === 1 ? t("reply") : t("replies")}
                    {" · "}
                    <span className="font-mono" dir="ltr">
                      {item.sessionId}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">{t("empty")}</p>
        )}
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
              void navigate({
                params: { sessionId: value },
                search: keep,
                to: "/dashboard/chats/$sessionId",
              });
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
