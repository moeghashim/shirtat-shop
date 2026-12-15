import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";

import { isOwner } from "@/lib/auth/roles";

import { Overview } from "./-components/overview";
import { SectionPending } from "./-components/section-pending";
import { loadChats } from "./chats/-components/functions";
import { loadDesigners } from "./designers/-components/functions";

export const Route = createFileRoute("/(main)/dashboard/")({
  validateSearch: (search: Record<string, unknown>): { lang?: "ar" } => (search.lang === "ar" ? { lang: "ar" } : {}),
  beforeLoad: ({ context }) => {
    const auth = context.app?.auth;
    if (auth?.mode === "auth" && auth.user && !isOwner(auth.user)) {
      throw redirect({ to: "/dashboard/designers", replace: true });
    }
  },
  loader: async () => {
    const asOf = new Date().toISOString();
    const [designers, chats] = await Promise.all([loadDesigners(), loadChats()]);
    return { asOf, chats, designers };
  },
  pendingComponent: SectionPending,
  pendingMs: 150,
  component: DashboardHome,
});

function DashboardHome() {
  const { asOf, chats, designers } = Route.useLoaderData();
  const { lang } = Route.useSearch();
  const navigate = useNavigate();
  const locale = lang === "ar" ? "ar" : "en";
  return (
    <Overview
      asOf={asOf}
      chats={chats}
      designers={designers}
      locale={locale}
      onLocale={() => {
        void navigate({
          replace: true,
          search: locale === "ar" ? {} : { lang: "ar" },
          to: "/dashboard",
        });
      }}
    />
  );
}
