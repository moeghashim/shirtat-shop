"use client";

import { useState } from "react";

import { useT } from "@/lib/i18n/client";

interface FollowerCodeCardProps {
  code: string;
  share: string;
  uses: number | null;
  windowDays: number;
}

export function FollowerCodeCard({ code, share, uses, windowDays }: FollowerCodeCardProps) {
  const t = useT();
  const [copied, setCopied] = useState<"code" | "share" | null>(null);

  async function copy(value: string, which: "code" | "share") {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(which);
    } catch {
      setCopied(null);
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-border p-6">
      <h2 className="text-2xl font-semibold">{t("Your follower code")}</h2>
      {code ? (
        <>
          <p className="font-mono text-2xl font-semibold tracking-wide" dir="ltr">
            {code}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              className="cursor-pointer rounded-full border border-border px-4 py-2 text-sm"
              type="button"
              onClick={() => void copy(code, "code")}
            >
              {copied === "code" ? t("Copied") : t("Copy code")}
            </button>
            <button
              className="cursor-pointer rounded-full border border-border px-4 py-2 text-sm"
              type="button"
              onClick={() => void copy(share, "share")}
            >
              {copied === "share" ? t("Copied") : t("Copy share text")}
            </button>
          </div>
          <p dir="auto">{share}</p>
          <p className="text-sm text-muted-foreground">
            {t(
              "15% off the order. Free shipping is added when someone uses this code. The code can be used more than once.",
            )}
          </p>
          {uses !== null ? (
            <p className="text-sm text-muted-foreground">
              {t("Used on {count} orders in the last {days} days.", {
                count: uses,
                days: windowDays,
              })}
            </p>
          ) : null}
        </>
      ) : (
        <p className="text-muted-foreground">
          {t("Your follower code is not ready yet. It will show here once it is created.")}
        </p>
      )}
    </section>
  );
}
