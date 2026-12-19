import type { AuthState } from "./types";

export const AUTH_STATE_CACHE_TTL_MS = 30_000;

type CacheEntry = {
  state: AuthState;
  expiresAt: number;
};

let cached: CacheEntry | null = null;
let inFlight: Promise<AuthState> | null = null;
let cleared = false;

function isCacheable(state: AuthState): boolean {
  return state.mode === "demo" || (state.mode === "auth" && state.user !== null);
}

export function getCachedAuthState(): AuthState | null {
  if (typeof window === "undefined") return null;
  if (!cached) return null;
  if (Date.now() >= cached.expiresAt) {
    cached = null;
    return null;
  }
  return cached.state;
}

export function setCachedAuthState(state: AuthState): void {
  if (typeof window === "undefined") return;
  if (!isCacheable(state)) {
    cached = null;
    return;
  }
  cleared = false;
  cached = { state, expiresAt: Date.now() + AUTH_STATE_CACHE_TTL_MS };
}

export function seedAuthStateCache(state: AuthState): void {
  if (typeof window === "undefined") return;
  if (cleared || cached !== null) return;
  setCachedAuthState(state);
}

export function clearAuthStateCache(): void {
  if (typeof window === "undefined") return;
  cleared = true;
  cached = null;
  inFlight = null;
}

export async function readCachedAuthState(fetcher: () => Promise<AuthState>): Promise<AuthState> {
  if (typeof window === "undefined") return fetcher();
  const hit = getCachedAuthState();
  if (hit) return hit;

  if (!inFlight) {
    const request = fetcher()
      .then((state) => {
        if (inFlight === request) {
          inFlight = null;
          setCachedAuthState(state);
        }
        return state;
      })
      .catch((error) => {
        if (inFlight === request) {
          inFlight = null;
        }
        throw error;
      });
    inFlight = request;
  }
  return inFlight;
}
