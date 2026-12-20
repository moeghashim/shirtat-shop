"use client";

import { cn } from "cn";
import { useSearchParams } from "next/navigation";

import { Link } from "@/components/ui/link";

interface ThemeFilterChip {
  count: number;
  href: string;
  id: string;
  label: string;
}

interface CollectionThemeFiltersNavProps {
  allHref: string;
  allLabel: string;
  facets: ThemeFilterChip[];
  heading: string;
  param: "culture" | "occasion";
}

export function CollectionThemeFiltersNav({
  allHref,
  allLabel,
  facets,
  heading,
  param,
}: CollectionThemeFiltersNavProps) {
  const searchParams = useSearchParams();
  const selected = searchParams.get(param)?.trim().toLowerCase() ?? "";

  return (
    <nav aria-label={heading} className="grid gap-2">
      <p className="text-sm font-medium">{heading}</p>
      <ul className="flex flex-wrap gap-2">
        <li>
          <ThemeFilterChip href={allHref} label={allLabel} selected={!selected} />
        </li>
        {facets.map((facet) => (
          <li key={facet.id}>
            <ThemeFilterChip
              count={facet.count}
              href={facet.href}
              label={facet.label}
              selected={selected === facet.id}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ThemeFilterChip({
  count,
  href,
  label,
  selected,
}: {
  count?: number;
  href: string;
  label: string;
  selected: boolean;
}) {
  return (
    <Link
      aria-current={selected ? "page" : undefined}
      className={cn(
        "inline-flex min-h-8 cursor-pointer items-center rounded-full border px-3 py-1 text-sm transition-colors",
        selected
          ? "border-foreground bg-foreground text-background"
          : "border-border text-muted-foreground hover:border-foreground hover:text-foreground",
      )}
      href={href}
      scroll={false}
    >
      {label}
      {count !== undefined ? <span className="ms-1 opacity-70">({count})</span> : null}
    </Link>
  );
}
