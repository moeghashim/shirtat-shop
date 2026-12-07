import { useEffect, useState } from "react";

import { Link, useRouterState } from "@tanstack/react-router";

import { reviewCountLabel } from "@/navigation/review-count";
import { loadReviewCount } from "@/server/shirtat/review-inbox";

/** The shell badge and the SEO note. Does not block the page that is already on screen. */
export function useReviewCount(enabled: boolean, refreshKey: string): number | null {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    const request = refreshKey;
    void loadReviewCount()
      .then((value) => {
        if (live && request === refreshKey) setCount(value);
      })
      .catch(() => {
        if (live) setCount(null);
      });
    return () => {
      live = false;
    };
  }, [enabled, refreshKey]);
  return count;
}

export function ReviewInboxLink() {
  const searchStr = useRouterState({ select: (state) => state.location.searchStr });
  const arabic = new URLSearchParams(searchStr).get("lang") === "ar";
  const count = useReviewCount(true, searchStr);
  if (!count) return null;
  return (
    <p className="text-sm">
      <strong>{reviewCountLabel(count, arabic ? "ar" : "en")}.</strong>{" "}
      <Link className="underline" search={arabic ? { lang: "ar" } : {}} to="/dashboard/designs">
        {arabic ? "افتح قائمة المراجعة" : "Open the review inbox"}
      </Link>
    </p>
  );
}
