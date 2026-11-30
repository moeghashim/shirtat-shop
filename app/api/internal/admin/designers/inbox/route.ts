import { connection } from "next/server";

import { readWaitingReviewCount } from "@/lib/admin-api/designers";
import { authorizeAdminRequest, json, notFound } from "@/lib/admin-api/request";

/** Owner-only count of submitted designs that are not on a product yet. */
export async function GET(request: Request): Promise<Response> {
  await connection();
  if (!(await authorizeAdminRequest(request))) return notFound();
  return json({ count: await readWaitingReviewCount() });
}
