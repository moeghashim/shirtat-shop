import type { ChatDetailView, ChatsView, ChatTurnView } from "../../../../../lib/admin-api/types.ts";

export const SAMPLE_SESSION_ID = "sample-layout";

const VERSION = "ab".repeat(32);

type Rating = { note: string; verdict: "fail" | "pass" };

const ratings = new Map<string, Rating>([["turn_en", { note: "", verdict: "pass" }]]);

function turn(turnId: string, shopper: string, assistant: string, direction: "ltr" | "rtl"): ChatTurnView {
  const rating = ratings.get(turnId);
  return {
    feedback: rating
      ? {
          checks: [],
          expected: "",
          note: rating.note,
          savedAt: "2026-12-06T12:00:00.000Z",
          sessionId: SAMPLE_SESSION_ID,
          turnId,
          turnVersion: VERSION,
          verdict: rating.verdict,
        }
      : null,
    graded: [],
    replaced: false,
    turn: {
      assistant,
      direction,
      modelId: "gpt-6-luna",
      shopper,
      turnId,
      version: VERSION,
    },
  };
}

export function sampleChatsView(): ChatsView {
  return {
    captureEnabled: false,
    sessions: [
      {
        direction: "ltr",
        preview: "Which hoodie works as a gift?",
        sessionId: SAMPLE_SESSION_ID,
        turns: 2,
      },
    ],
    storeError: false,
  };
}

export function sampleChatDetail(): ChatDetailView {
  return {
    liveUnavailable: false,
    sample: true,
    sessionId: SAMPLE_SESSION_ID,
    storeError: false,
    turns: [
      turn("turn_en", "Which hoodie works as a gift?", "The Ana Ibn Jala hoodie is $64.99.", "ltr"),
      turn("turn_ar", "أريد هدية بخط عربي", "تيشيرت تفكّر سعره 33.99 دولار.", "rtl"),
    ],
  };
}

const SAMPLE_TURNS = new Set(["turn_en", "turn_ar"]);

/** Sample ratings only, and only for the two sample replies. Unknown ids are not stored. */
export function applySampleRating(form: FormData): { code: string; ok: boolean } {
  const rating = form.get("rating");
  const turnId = String(form.get("turnId") ?? "");
  if ((rating !== "up" && rating !== "down") || !SAMPLE_TURNS.has(turnId)) return { code: "invalid", ok: false };
  ratings.set(turnId, {
    note:
      rating === "down"
        ? String(form.get("note") ?? "")
            .trim()
            .slice(0, 2000)
        : "",
    verdict: rating === "up" ? "pass" : "fail",
  });
  return { code: "saved", ok: true };
}
