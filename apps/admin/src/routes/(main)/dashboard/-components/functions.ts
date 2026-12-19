import { createServerFn } from "@tanstack/react-start";

import { loadChats } from "../chats/-components/functions";
import { loadDesignSuggestions } from "../design-suggestions/-components/functions";
import { loadDesigners } from "../designers/-components/functions";

/** Owner dashboard home. Session is checked before any storefront read. */
export const loadDashboardHome = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const asOf = new Date().toISOString();
  const [designers, chats, suggestions] = await Promise.all([
    loadDesigners(),
    loadChats(),
    loadDesignSuggestions({ data: {} }),
  ]);
  return { asOf, chats, designers, suggestions };
});
