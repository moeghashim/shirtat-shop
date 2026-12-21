import { isOwner } from "../../../lib/auth/roles.ts";
import type { AuthState } from "../../../lib/auth/types.ts";

/** Page access for the ads funnel: owners and local demo only. */
export function canViewAdsFunnel(auth: AuthState): boolean {
  if (auth.mode === "demo") return true;
  return auth.mode === "auth" && auth.user !== null && isOwner(auth.user);
}

export function adsFunnelAccessDecision(auth: AuthState): "allow" | "forbidden" | "unauthenticated" {
  if (auth.mode === "demo") return "allow";
  if (auth.mode === "auth" && !auth.user) return "unauthenticated";
  if (auth.mode === "auth" && auth.user && isOwner(auth.user)) return "allow";
  return "forbidden";
}
