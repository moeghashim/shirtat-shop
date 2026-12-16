import { useEffect, useState } from "react";

import { Link, useRouterState } from "@tanstack/react-router";

import { Blocks, LayoutDashboard, Menu, Palette, Search, UserRound, Users } from "lucide-react";

import { useSidebar } from "@/components/ui/sidebar";

export function MobileNavigation({ arabic, owner }: { arabic: boolean; owner: boolean }) {
  const { setOpenMobile } = useSidebar();
  const path = useRouterState({ select: (state) => state.location.pathname });
  const [hidden, setHidden] = useState(false);
  const search = arabic ? { lang: "ar" as const } : {};
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let previous = window.scrollY;
    const scroll = () => {
      const next = Math.max(0, window.scrollY);
      if (Math.abs(previous - next) < 8 && next > 64) return;
      setHidden(!reduced.matches && next > 64 && next > previous);
      previous = next;
    };
    const reset = () => setHidden(false);
    reduced.addEventListener("change", reset);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      reduced.removeEventListener("change", reset);
    };
  }, []);
  const home = owner
    ? { to: "/dashboard" as const, icon: LayoutDashboard, label: arabic ? "المتابعة" : "Dashboard" }
    : { to: "/dashboard/designers" as const, icon: Users, label: arabic ? "المصممون" : "Designers" };
  const second = owner
    ? { to: "/dashboard/designers" as const, icon: Users, label: arabic ? "المصممون" : "Designers" }
    : { to: "/dashboard/profile" as const, icon: UserRound, label: arabic ? "الملف" : "Profile" };
  const fourth = owner
    ? { to: "/dashboard/designs" as const, icon: Palette, label: arabic ? "المراجعة" : "Review" }
    : { to: "/dashboard/kit" as const, icon: Blocks, label: arabic ? "المكوّنات" : "Blocks" };
  const current = (target: string) => {
    const normalized = path.length > 1 ? path.replace(/\/$/, "") : path;
    if (target === "/dashboard") return normalized === "/dashboard";
    return normalized === target || normalized.startsWith(`${target}/`);
  };
  return (
    <nav
      aria-label={arabic ? "تنقل سريع" : "Quick navigation"}
      data-hidden={hidden}
      onFocus={() => setHidden(false)}
      className="mobile-nav bg-card text-muted-foreground fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t text-xs font-medium transition-transform motion-safe:data-[hidden=true]:translate-y-full sm:hidden"
    >
      {[home, second].map((item) => (
        <Link
          key={item.to + item.label}
          to={item.to}
          search={search}
          aria-current={current(item.to) ? "page" : undefined}
        >
          <item.icon />
          {item.label}
        </Link>
      ))}
      <button
        type="button"
        onClick={(event) =>
          document.dispatchEvent(new CustomEvent("tenboards:search", { detail: event.currentTarget }))
        }
      >
        <Search />
        {arabic ? "بحث" : "Search"}
      </button>
      <Link to={fourth.to} search={search} aria-current={current(fourth.to) ? "page" : undefined}>
        <fourth.icon />
        {fourth.label}
      </Link>
      <button type="button" onClick={() => setOpenMobile(true)}>
        <Menu />
        {arabic ? "القائمة" : "Menu"}
      </button>
    </nav>
  );
}
