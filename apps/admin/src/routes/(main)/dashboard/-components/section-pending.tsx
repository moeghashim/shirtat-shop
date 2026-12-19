import { Skeleton } from "@/components/ui/skeleton";

export function SectionPending() {
  return (
    <div aria-busy="true" className="grid gap-4" role="status">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 xl:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-2 xl:col-span-5">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-80 xl:col-span-7" />
      </div>
    </div>
  );
}
