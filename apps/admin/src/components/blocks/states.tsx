import type { ReactNode } from "react";

import { SearchX, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";

export function EmptyState({
  title,
  description,
  icon = <SearchX />,
  action,
  onClear,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  onClear?: () => void;
}) {
  return (
    <Empty className="gap-3 whitespace-normal">
      <EmptyHeader>
        <EmptyMedia variant="icon">{icon}</EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action ??
        (onClear && (
          <Button variant="outline" onClick={onClear}>
            Clear filters
          </Button>
        ))}
    </Empty>
  );
}
export function ErrorState({ message, retry, details }: { message: string; retry: () => void; details?: string }) {
  return (
    <div className="mx-auto grid max-w-md justify-items-center gap-3 p-4 text-center">
      <TriangleAlert aria-hidden="true" className="text-danger size-5" />
      <p role="alert">{message}</p>
      <Button onClick={retry}>Try again</Button>
      {details && (
        <details className="min-w-0 text-sm">
          <summary className="text-muted-foreground min-h-7 cursor-pointer">Details</summary>
          <p className="wrap-anywhere">{details}</p>
        </details>
      )}
    </div>
  );
}
export function StatCardSkeleton() {
  return (
    <div className="grid gap-3 rounded-xl border p-4">
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  );
}
export function ChartSkeleton() {
  return (
    <div className="grid gap-4 rounded-xl border p-4">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-64 w-full sm:h-80" />
    </div>
  );
}
export function ListSkeleton() {
  return (
    <div className="grid gap-4 rounded-xl border p-4">
      <Skeleton className="h-5 w-36" />
      {["first", "second", "third", "fourth"].map((id) => (
        <div key={id} className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="ml-auto h-4 w-16" />
        </div>
      ))}
    </div>
  );
}
export function DataTableSkeleton() {
  return (
    <div className="grid gap-4 rounded-xl border p-4">
      <Skeleton className="h-8 w-1/2" />
      {["head", "one", "two", "three", "four", "five"].map((row) => (
        <div key={row} className="grid grid-cols-3 gap-4 border-b py-3">
          <Skeleton className="h-5" />
          <Skeleton className="h-5" />
          <Skeleton className="h-5" />
        </div>
      ))}
    </div>
  );
}
export function DashboardPending({ home = false }: { home?: boolean }) {
  return (
    <div role="status" className="space-y-5">
      <span className="sr-only">Loading dashboard…</span>
      {home && <Skeleton className="h-14 w-1/2" />}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
      {home ? (
        <div className="grid gap-5 xl:grid-cols-2">
          <ListSkeleton />
          <ListSkeleton />
        </div>
      ) : (
        <>
          <ChartSkeleton />
          <DataTableSkeleton />
        </>
      )}
    </div>
  );
}
export function TablePending() {
  return (
    <div role="status" className="grid gap-5">
      <span className="sr-only">Loading records…</span>
      <Skeleton className="h-16 w-1/2" />
      <DataTableSkeleton />
    </div>
  );
}
