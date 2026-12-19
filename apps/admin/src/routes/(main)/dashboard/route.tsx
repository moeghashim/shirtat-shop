import { MobileNavigation } from "./-components/mobile-navigation";
import "./-components/sidebar/shell-sidebar.css";

import { type CSSProperties, useEffect } from "react";

import { createFileRoute, Outlet, useRouter, useRouterState } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

import { cn } from "cn";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { requireAppRoute } from "@/lib/auth/app-route";
import { isOwner } from "@/lib/auth/roles";
import { seedAuthStateCache } from "@/lib/auth/state-cache";
import { useSessionRefresh } from "@/lib/auth/use-session-refresh";
import { getDashboardLayout } from "@/server/server-actions";

import { ShellHeader } from "./-components/header/shell-header";
import { AppSidebar } from "./-components/sidebar/app-sidebar";

const getAccounts = createServerFn({ method: "GET" }).handler(async () => {
  const { requireSession } = await import("@/lib/auth/session.server");
  await requireSession();
  const { readAccounts } = await import("@/server/data/accounts");
  return readAccounts();
});

export const Route = createFileRoute("/(main)/dashboard")({
  beforeLoad: async ({ location, matches }) => {
    if (matches.at(-1)?.routeId === "/(main)/dashboard/$") return { app: null };
    return { app: await requireAppRoute({ location }) };
  },
  loader: async ({ context }) => {
    if (!context.app) return null;
    const { auth } = context.app;
    const identityPromise =
      auth.mode === "auth" && auth.user
        ? Promise.resolve({ mode: "auth" as const, user: auth.user })
        : getAccounts().then((accounts) => ({ mode: "demo" as const, accounts }));
    const [layout, identity] = await Promise.all([getDashboardLayout(), identityPromise]);
    const owner = identity.mode === "demo" || isOwner(identity.user);
    return { ...layout, identity, owner };
  },
  component: DashboardLayout,
});

function DashboardLayout() {
  const router = useRouter();
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const previous = router.options.defaultViewTransition;
    const sync = () => {
      router.options.defaultViewTransition = !media.matches && typeof document.startViewTransition === "function";
    };
    sync();
    media.addEventListener("change", sync);
    return () => {
      media.removeEventListener("change", sync);
      router.options.defaultViewTransition = previous;
    };
  }, [router]);
  const data = Route.useLoaderData();
  const { app } = Route.useRouteContext();
  const searchStr = useRouterState({ select: (state) => state.location.searchStr });
  const arabic = new URLSearchParams(searchStr).get("lang") === "ar";
  useEffect(() => {
    if (app?.auth) seedAuthStateCache(app.auth);
  }, [app?.auth]);
  useSessionRefresh(data?.identity.mode === "auth");
  if (!data) return <Outlet />;
  const { defaultOpen, variant, collapsible, identity } = data;

  return (
    <SidebarProvider
      className="tenboards-shell"
      defaultOpen={defaultOpen}
      dir={arabic ? "rtl" : "ltr"}
      lang={arabic ? "ar" : "en"}
      style={
        {
          "--sidebar-width": "18rem",
          "--sidebar-width-icon": "4.5rem",
        } as CSSProperties
      }
    >
      <AppSidebar
        authenticated={identity.mode === "auth"}
        collapsible={collapsible}
        dir={arabic ? "rtl" : "ltr"}
        owner={data.owner}
        side={arabic ? "right" : "left"}
        variant={variant}
      />
      <SidebarInset
        className={cn(
          "[html[data-content-layout=centered]_&>*]:mx-auto",
          "[html[data-content-layout=centered]_&>*]:w-full",
          "[html[data-content-layout=centered]_&>*]:max-w-screen-2xl",
          "peer-data-[variant=inset]:border",
          "[--dashboard-header-height:var(--shell-header-height)]",
          "min-w-0 overflow-x-clip",
        )}
      >
        <ShellHeader identity={identity} />
        {/* Pages can set data-content-padding="false" to render full-bleed app layouts. */}
        <div
          data-route-content
          className="min-h-0 min-w-0 flex-1 overflow-x-hidden p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0 [&>*]:max-w-full [&>*]:min-w-0"
        >
          <Outlet />
        </div>
      </SidebarInset>
      <MobileNavigation arabic={arabic} owner={data.owner} />
    </SidebarProvider>
  );
}
