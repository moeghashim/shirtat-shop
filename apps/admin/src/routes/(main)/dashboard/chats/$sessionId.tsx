import { useState } from "react";

import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";

import { ThumbsDown, ThumbsUp } from "lucide-react";
import { z } from "zod";

import { DashboardCard, PageHeader, SectionHeader } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

import type { ChatTurnView } from "../../../../../../../lib/admin-api/types.ts";
import { type ChatLocale, ChatLocaleProvider, chatText, useChatText } from "./-components/copy";
import { loadChatDetail, requireOwnerRoute, runChatAction } from "./-components/functions";
import { Transcript } from "./-components/transcript";

const searchSchema = z.object({ fixture: z.string().optional() });

export const Route = createFileRoute("/(main)/dashboard/chats/$sessionId")({
  validateSearch: (search) => searchSchema.parse(search),
  beforeLoad: () => requireOwnerRoute(),
  loaderDeps: ({ search }) => ({ fixture: search.fixture }),
  loader: ({ params, deps }) =>
    /^[A-Za-z0-9_-]{8,200}$/.test(params.sessionId)
      ? loadChatDetail({ data: { fixture: deps.fixture, sessionId: params.sessionId } })
      : Promise.resolve({ data: null, error: "That session id is not usable." }),
  component: ChatDetailPage,
});

function ChatDetailPage() {
  const loaded = Route.useLoaderData();
  const navigate = useNavigate();
  const [locale, setLocale] = useState<ChatLocale>("en");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const view = loaded.data;
  const t = (key: Parameters<typeof chatText>[1]) => chatText(locale, key);
  return (
    <ChatLocaleProvider locale={locale}>
      <div className="grid gap-6" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        <PageHeader
          actions={
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => setLocale(locale === "en" ? "ar" : "en")} type="button" variant="outline">
                {t("language")}: {locale === "en" ? "العربية" : "English"}
              </Button>
              <Link className="text-sm underline" to="/dashboard/chats">
                {t("all")}
              </Link>
            </div>
          }
          description={view?.sample ? t("sample") : t("listDescription")}
          title={t("listTitle")}
        />
        {loaded.error ? (
          <Alert variant="destructive">
            <AlertTitle>Transcript did not load</AlertTitle>
            <AlertDescription>{loaded.error}</AlertDescription>
          </Alert>
        ) : null}
        {notice ? (
          <Alert variant={notice.ok ? "default" : "destructive"}>
            <AlertTitle>{notice.ok ? "Done" : "Not done"}</AlertTitle>
            <AlertDescription>{notice.text}</AlertDescription>
          </Alert>
        ) : null}
        {view?.turns.map((turn) => (
          <TurnCard
            key={`${turn.turn.turnId}:${turn.turn.version}`}
            onSaved={setNotice}
            sample={view.sample}
            sessionId={view.sessionId}
            turn={turn}
          />
        ))}
        {view && view.turns.length === 0 ? <p className="text-sm">No replies in this conversation.</p> : null}
        {view ? (
          <details className="rounded-lg border p-4 text-sm">
            <summary className="cursor-pointer font-medium">{t("details")}</summary>
            <div className="mt-3 grid gap-2">
              <p>
                {t("session")} <span className="font-mono break-all">{view.sessionId}</span>
              </p>
              {view.liveUnavailable ? (
                <p>The live assistant session could not be read. A stored copy is shown.</p>
              ) : null}
              {view.storeError ? <p>The private store is not available from the storefront.</p> : null}
              {!view.sample ? (
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    const form = new FormData();
                    form.set("_op", "delete");
                    form.set("sessionId", view.sessionId);
                    setDeleting(true);
                    void runChatAction({ data: form })
                      .then((result) =>
                        result.ok
                          ? navigate({ search: { deleted: "1" }, to: "/dashboard/chats" })
                          : setNotice({ ok: false, text: "The stored copy was not deleted." }),
                      )
                      .finally(() => setDeleting(false));
                  }}
                >
                  <Button disabled={deleting} type="submit" variant="outline">
                    {t("deleteCopy")}
                  </Button>
                </form>
              ) : null}
            </div>
          </details>
        ) : null}
      </div>
    </ChatLocaleProvider>
  );
}

function TurnCard({
  onSaved,
  sample,
  sessionId,
  turn,
}: {
  onSaved: (notice: { ok: boolean; text: string }) => void;
  sample: boolean;
  sessionId: string;
  turn: ChatTurnView;
}) {
  const router = useRouter();
  const t = useChatText();
  const saved = turn.feedback?.verdict === "pass" ? "up" : "down";
  const initial = turn.feedback?.verdict === "pass" || turn.feedback?.verdict === "fail" ? saved : null;
  const [rating, setRating] = useState<"down" | "up" | null>(initial);
  const [note, setNote] = useState(turn.feedback?.note ?? "");
  const [pending, setPending] = useState(false);
  const save = (next: "down" | "up", nextNote: string) => {
    const form = new FormData();
    form.set("_op", "feedback");
    form.set("sessionId", sessionId);
    form.set("turnId", turn.turn.turnId);
    form.set("turnVersion", turn.turn.version);
    form.set("rating", next);
    form.set("note", next === "down" ? nextNote : "");
    if (sample) form.set("sample", "1");
    setPending(true);
    void runChatAction({ data: form })
      .then((result) => {
        onSaved(result.ok ? { ok: true, text: t("saved") } : { ok: false, text: "The rating was not saved." });
        return router.invalidate();
      })
      .finally(() => setPending(false));
  };
  return (
    <DashboardCard>
      <SectionHeader level={2} title={t("assistant")} />
      <CardContent className="grid gap-4">
        <Transcript view={turn} />
        <div className="flex flex-wrap gap-2">
          <Button
            aria-pressed={rating === "up"}
            disabled={pending}
            onClick={() => {
              setRating("up");
              save("up", "");
            }}
            type="button"
            variant={rating === "up" ? "default" : "outline"}
          >
            <ThumbsUp />
            {t("up")}
          </Button>
          <Button
            aria-pressed={rating === "down"}
            disabled={pending}
            onClick={() => setRating("down")}
            type="button"
            variant={rating === "down" ? "default" : "outline"}
          >
            <ThumbsDown />
            {t("down")}
          </Button>
        </div>
        {rating === "down" ? (
          <form
            className="grid max-w-xl gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              save("down", note);
            }}
          >
            <label className="grid gap-1 text-sm" htmlFor={`note-${turn.turn.turnId}`}>
              {t("noteLabel")}
              <Textarea
                id={`note-${turn.turn.turnId}`}
                onChange={(event) => setNote(event.currentTarget.value)}
                value={note}
              />
            </label>
            <div>
              <Button disabled={pending} type="submit">
                {pending ? t("saving") : t("save")}
              </Button>
            </div>
          </form>
        ) : null}
        <details className="text-sm">
          <summary className="text-muted-foreground cursor-pointer">{t("details")}</summary>
          <div className="mt-2 grid gap-1">
            <p>
              {t("replyId")} <span className="font-mono break-all">{turn.turn.turnId}</span>
            </p>
            <p>
              {t("version")} <span className="font-mono break-all">{turn.turn.version}</span>
            </p>
            {turn.turn.modelId ? (
              <p>
                {t("model")} <span className="font-mono">{turn.turn.modelId}</span>
              </p>
            ) : null}
            {turn.graded.length ? (
              <ul>
                {turn.graded.map((check) => (
                  <li key={`${check.kind}:${check.text}`}>
                    {check.kind}: {check.text} ({check.result})
                  </li>
                ))}
              </ul>
            ) : null}
            {turn.feedback && !sample ? (
              <a
                className="underline"
                href={`/api/chats/export?session=${encodeURIComponent(sessionId)}&turn=${encodeURIComponent(turn.turn.turnId)}&version=${encodeURIComponent(turn.turn.version)}`}
              >
                {t("export")}
              </a>
            ) : null}
          </div>
        </details>
      </CardContent>
    </DashboardCard>
  );
}
