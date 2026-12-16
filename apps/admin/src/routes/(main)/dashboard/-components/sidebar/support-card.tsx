import { useContext } from "react";

import { Visits } from "@/components/navigation/visits";
import { sidebarItems } from "@/navigation/sidebar/sidebar-items";

const staticPaths = new Set(
  sidebarItems
    .flatMap((group) => group.items.flatMap((item) => item.subItems ?? [item]))
    .filter((item) => !item.disabled && item.url.startsWith("/dashboard"))
    .map((item) => item.url),
);

export function SupportCard({ authenticated = false }: { authenticated?: boolean }) {
  const pathsKey = JSON.stringify([...staticPaths]);
  const demoPaths = new Set<string>(JSON.parse(pathsKey));
  const { counts } = useContext(Visits);
  const visited = new Set([...demoPaths].filter((path) => counts[path]));
  return (
    <div className="space-y-2 rounded-xl border p-3 group-data-[collapsible=icon]:hidden">
      <div className="text-sm">{authenticated ? "Signed in" : "Demo mode"}</div>
      <p className="text-muted-foreground text-xs">
        {visited.size} of {demoPaths.size} pages explored
      </p>
      <progress
        aria-label="Pages explored in this browser"
        value={visited.size}
        max={demoPaths.size}
        className="shell-demo-progress block h-1 w-full"
      />
    </div>
  );
}
