export const jumps = [
  ["d", "/dashboard"],
  ["s", "/dashboard/designers"],
  ["r", "/dashboard/designs"],
  ["p", "/dashboard/payouts"],
  ["c", "/dashboard/chats"],
  ["e", "/dashboard/seo"],
  ["a", "/ads/funnel"],
  ["o", "/dashboard/profile"],
  ["k", "/dashboard/kit"],
].map(([key, path]) => ({ key, path, hint: `g ${key}` }));

export const controls = { search: "⌘ / Ctrl K", sidebar: "[", help: "?", legacySidebar: "⌘ / Ctrl B" };

export function shortcutAllowed(
  event: Pick<KeyboardEvent, "repeat" | "defaultPrevented" | "isComposing" | "altKey">,
  editing: boolean,
  overlay: boolean,
) {
  return !editing && !overlay && !event.repeat && !event.defaultPrevented && !event.isComposing && !event.altKey;
}
