import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { requireAppRoute } from "@/lib/auth/app-route";
import { isOwner } from "@/lib/auth/roles";

export const Route = createFileRoute("/ads")({
  beforeLoad: async ({ location }) => {
    const app = await requireAppRoute({ location });
    if (app.auth.mode === "auth" && app.auth.user && !isOwner(app.auth.user)) {
      throw redirect({ to: "/unauthorized" });
    }
    return { app };
  },
  component: AdsLayout,
});

function AdsLayout() {
  return <Outlet />;
}
