import { cacheLife } from "next/cache";

import { listCreatorRecords } from "@/lib/creators/store";
import type { CreatorRecord } from "@/lib/creators/types";

// Time-based remote cache only: tag expiry on product pages has thrown revalidate -1.
export async function getCreatorDirectory(): Promise<CreatorRecord[]> {
  "use cache: remote";
  cacheLife("hours");
  return listCreatorRecords();
}
