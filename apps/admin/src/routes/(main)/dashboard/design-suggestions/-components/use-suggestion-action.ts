import { type FormEvent, useRef, useState } from "react";

import { useRouter } from "@tanstack/react-router";

import type { AdminActionResult } from "../../../../../../../../lib/admin-api/types.ts";
import { suggestionText, useSuggestionLocale } from "./copy";
import { runDesignSuggestionAction } from "./functions";

export interface ActionNotice {
  ok: boolean;
  text: string;
}

function message(result: AdminActionResult, locale: "ar" | "en"): string {
  if (!result.ok) {
    if (result.code === "missing") return suggestionText(locale, "missing");
    return suggestionText(locale, "tryAgain");
  }
  if (result.code === "approved") return suggestionText(locale, "approvedMsg");
  if (result.code === "declined") return suggestionText(locale, "declinedMsg");
  if (result.code === "created") return suggestionText(locale, "createdMsg");
  if (result.code === "noted" || result.code === "attached") return suggestionText(locale, "noteSaved");
  return suggestionText(locale, "noteSaved");
}

export function useSuggestionAction(onDone: (notice: ActionNotice) => void) {
  const router = useRouter();
  const locale = useSuggestionLocale();
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const submit =
    (op: "attach" | "create" | "note" | "status", extra?: Record<string, string>) =>
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (pending || lock.current) return;
      lock.current = true;
      const form = new FormData(event.currentTarget);
      form.set("_op", op);
      for (const [key, value] of Object.entries(extra ?? {})) form.set(key, value);
      setPending(true);
      void runDesignSuggestionAction({ data: form })
        .then((result: AdminActionResult) => {
          onDone({ ok: result.ok, text: message(result, locale) });
          return router.invalidate();
        })
        .catch(() => onDone({ ok: false, text: suggestionText(locale, "tryAgain") }))
        .finally(() => {
          lock.current = false;
          setPending(false);
        });
    };
  return { pending, submit };
}

export function thumbSrc(imageUrl: string | null): string | null {
  if (!imageUrl) return null;
  if (
    imageUrl.startsWith("http://") ||
    imageUrl.startsWith("https://") ||
    imageUrl.startsWith("data:") ||
    imageUrl.startsWith("/design-suggestions/")
  ) {
    return imageUrl;
  }
  if (imageUrl.startsWith("uploads/design-suggestions/")) {
    return `/api/designers/file?p=${encodeURIComponent(imageUrl)}`;
  }
  return null;
}

export const stamp = (iso?: string | null) => (iso ? `${iso.slice(0, 16).replace("T", " ")} UTC` : "");
