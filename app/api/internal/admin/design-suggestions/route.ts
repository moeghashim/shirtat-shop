import { connection } from "next/server";

import {
  createDesignSuggestion,
  readDesignSuggestionsView,
  updateDesignSuggestionNote,
  updateDesignSuggestionStatus,
} from "@/lib/admin-api/design-suggestions";
import { authorizeAdminRequest, formOf, json, notFound } from "@/lib/admin-api/request";

/** Owner-only list of Arabic calligraphy design suggestions. */
export async function GET(request: Request): Promise<Response> {
  await connection();
  const authorized = await authorizeAdminRequest(request);
  if (!authorized) return notFound();
  return json(await readDesignSuggestionsView(authorized.url));
}

/**
 * ?op=create adds a suggestion or generated design.
 * ?op=status sets approved/declined with an optional feedback note.
 * ?op=note updates the feedback note only.
 */
export async function POST(request: Request): Promise<Response> {
  await connection();
  const authorized = await authorizeAdminRequest(request);
  if (!authorized) return notFound();
  const op = authorized.url.searchParams.get("op");
  const form = await formOf(request, authorized.body);
  if (!form) return json({ code: "invalid", ok: false }, 400);
  if (op === "create") return json(await createDesignSuggestion(form));
  if (op === "status") return json(await updateDesignSuggestionStatus(form, authorized.actor));
  if (op === "note") return json(await updateDesignSuggestionNote(form));
  return json({ code: "invalid", ok: false }, 400);
}
