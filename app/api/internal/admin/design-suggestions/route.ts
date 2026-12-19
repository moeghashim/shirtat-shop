import { connection } from "next/server";

import {
  attachDesignSuggestionArtwork,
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
 * ?op=create adds a phrase (or generated design).
 * ?op=status sets approvalStatus approved/declined with optional feedback.
 * ?op=note updates the feedback note only.
 * ?op=attach attaches arabicdesign.ai artwork after phrase approval.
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
  if (op === "attach") return json(await attachDesignSuggestionArtwork(form));
  return json({ code: "invalid", ok: false }, 400);
}
