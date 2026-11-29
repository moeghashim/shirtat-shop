"use client";

import { cn } from "cn";
import { usePathname, useSearchParams } from "next/navigation";

import { localizePath, type Locale } from "@/lib/i18n";
import { useLocale } from "@/lib/i18n/client";

/** EN / العربية switch. The href follows the current path, including after client navigations. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname() || "/";
  const search = useSearchParams().toString();
  const href = `${targetPath(locale, pathname)}${search ? `?${search}` : ""}`;
  return <SwitchLink className={className} href={href} locale={locale} />;
}

/** Path-only link for the static shell while search params resolve. */
export function LanguageSwitcherFallback({ className }: { className?: string }) {
  const locale = useLocale();
  const pathname = usePathname() || "/";
  return <SwitchLink className={className} href={targetPath(locale, pathname)} locale={locale} />;
}

function targetPath(locale: Locale, pathname: string): string {
  return localizePath(locale === "ar" ? "en" : "ar", pathname);
}

function SwitchLink({
  className,
  href,
  locale,
}: {
  className?: string;
  href: string;
  locale: Locale;
}) {
  const target = locale === "ar" ? "en" : "ar";
  return (
    <a
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center px-1 text-sm transition-opacity hover:opacity-70",
        className,
      )}
      href={href}
      hrefLang={target}
      lang={target}
      onFocus={keepLocationHash}
      onPointerDown={keepLocationHash}
    >
      {target === "ar" ? (
        <span className="font-arabic">العربية</span>
      ) : (
        <span className="font-sans">EN</span>
      )}
    </a>
  );
}

function keepLocationHash(event: { currentTarget: HTMLAnchorElement }) {
  const hash = window.location.hash;
  if (hash) event.currentTarget.hash = hash;
}
