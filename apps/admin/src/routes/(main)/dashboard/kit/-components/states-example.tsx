import { useState } from "react";

import {
  ChartSkeleton,
  DataTableSkeleton,
  EmptyState,
  ErrorState,
  ListSkeleton,
  StatCardSkeleton,
} from "@/components/blocks";
import { Button } from "@/components/ui/button";
export function StatesExample() {
  const [state, setState] = useState("empty");
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {["empty", "error", "loading"].map((name) => (
          <Button
            key={name}
            className="capitalize"
            variant="outline"
            aria-pressed={state === name}
            onClick={() => setState(name)}
          >
            {name}
          </Button>
        ))}
      </div>
      {state === "empty" && (
        <EmptyState
          title="No requests match “Review”"
          description="Clear the search to see all requests."
          onClear={() => setState("ready")}
        />
      )}
      {state === "error" && (
        <ErrorState
          message="Requests could not be loaded."
          details="Example connection timeout."
          retry={() => setState("ready")}
        />
      )}
      {state === "loading" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <StatCardSkeleton />
          <ListSkeleton />
          <ChartSkeleton />
          <DataTableSkeleton />
        </div>
      )}
      {state === "ready" && <p role="status">Example records restored.</p>}
    </div>
  );
}
