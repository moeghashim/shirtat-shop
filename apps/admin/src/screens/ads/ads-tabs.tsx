import { Link } from "@tanstack/react-router";

export function AdsTabs({ active }: { active: "funnel" | "performance" }) {
  return (
    <nav aria-label="Ads views" className="ads-tabs">
      <Link
        aria-current={active === "performance" ? "page" : undefined}
        className={active === "performance" ? "ads-tab ads-tab-active" : "ads-tab"}
        to="/ads"
      >
        Performance
      </Link>
      <Link
        aria-current={active === "funnel" ? "page" : undefined}
        className={active === "funnel" ? "ads-tab ads-tab-active" : "ads-tab"}
        to="/ads/funnel"
      >
        Funnel
      </Link>
    </nav>
  );
}
