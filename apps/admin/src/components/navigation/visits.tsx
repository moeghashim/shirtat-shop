import { createContext, type ReactNode, useEffect, useRef, useState } from "react";

import { useRouterState } from "@tanstack/react-router";

import { routeCatalog } from "@/navigation/route-catalog";

type History = { recent: string[]; counts: Record<string, number> };
const empty: History = { recent: [], counts: {} };

function trackable(path: string) {
  const normalized = path.length > 1 ? path.replace(/\/$/, "") : path;
  if (routeCatalog.some((route) => route.path.replace(/\/$/, "") === normalized && normalized.startsWith("/dashboard")))
    return normalized;
  if (/^\/dashboard\/(?:chats|designers|designs)\/.+/.test(normalized)) return normalized;
  return null;
}

export const Visits = createContext(empty);

export function VisitProvider({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (state) => state.resolvedLocation?.pathname ?? state.location.pathname });
  const [history, setHistory] = useState(empty);
  const last = useRef("");
  useEffect(() => {
    const current = trackable(path);
    if (!current || last.current === current) return;
    last.current = current;
    let previous = history;
    try {
      const saved = JSON.parse(localStorage.getItem("tenboards:visits") ?? "null");
      if (
        Array.isArray(saved?.recent) &&
        saved.recent.every((item: unknown) => typeof item === "string") &&
        saved.counts &&
        Object.values(saved.counts).every(Number.isSafeInteger)
      )
        previous = saved;
    } catch {
      /* Storage can be disabled. Keep in-memory history. */
    }
    const next = {
      recent: [current, ...previous.recent.filter((item) => item !== current)].slice(0, 5),
      counts: { ...previous.counts, [current]: (previous.counts[current] ?? 0) + 1 },
    };
    setHistory(next);
    try {
      localStorage.setItem("tenboards:visits", JSON.stringify(next));
    } catch {
      /* Storage can be disabled. Keep in-memory history. */
    }
  }, [path, history]);
  return <Visits.Provider value={history}>{children}</Visits.Provider>;
}
