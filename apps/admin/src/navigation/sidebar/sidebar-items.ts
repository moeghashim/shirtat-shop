import {
  Blocks,
  CircleDollarSign,
  LayoutDashboard,
  Lightbulb,
  type LucideIcon,
  Megaphone,
  MessagesSquare,
  Palette,
  Search,
  UserRound,
  Users,
} from "lucide-react";

import type { FileRoutesByTo } from "@/routeTree.gen";

export type NavBadge = "new" | "updated" | "soon";
export type AppPath = keyof FileRoutesByTo;

export interface NavSubItem {
  id: string;
  title: string;
  url: AppPath;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

interface NavItemBase {
  id: string;
  title: string;
  icon?: LucideIcon;
  badge?: NavBadge;
  disabled?: boolean;
  newTab?: boolean;
}

export interface NavMainLinkItem extends NavItemBase {
  url: AppPath;
  subItems?: never;
  /** Designs waiting for review. Hidden when unset or zero. */
  count?: number;
}

export interface NavMainParentItem extends NavItemBase {
  subItems: NavSubItem[];
}

export type NavMainItem = NavMainLinkItem | NavMainParentItem;

export interface NavGroup {
  id: number;
  label?: string;
  items: NavMainItem[];
}

/** Sidebar items only owners see. Designers keep Designers, Profile, and the blocks kit. */
export const OWNER_ONLY_ITEMS: ReadonlySet<string> = new Set([
  "ads",
  "chats",
  "dashboard",
  "design-suggestions",
  "designs",
  "payouts",
  "seo",
]);

export const sidebarItems: NavGroup[] = [
  {
    id: 1,
    label: "Overview",
    items: [
      {
        id: "dashboard",
        title: "Dashboard",
        url: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    id: 2,
    label: "Studio",
    items: [
      {
        id: "designers",
        title: "Designers",
        url: "/dashboard/designers",
        icon: Users,
      },
      {
        id: "designs",
        title: "Design review",
        url: "/dashboard/designs",
        icon: Palette,
      },
      {
        id: "design-suggestions",
        title: "Design Suggestions",
        url: "/dashboard/design-suggestions",
        icon: Lightbulb,
      },
      {
        id: "payouts",
        title: "Payouts",
        url: "/dashboard/payouts",
        icon: CircleDollarSign,
      },
    ],
  },
  {
    id: 3,
    label: "Shop",
    items: [
      {
        id: "ads",
        title: "Ads",
        icon: Megaphone,
        subItems: [
          {
            id: "ads-performance",
            title: "Performance",
            url: "/ads",
          },
          {
            id: "ads-funnel",
            title: "Funnel",
            url: "/ads/funnel",
          },
        ],
      },
      {
        id: "chats",
        title: "Chat review",
        url: "/dashboard/chats",
        icon: MessagesSquare,
      },
      {
        id: "seo",
        title: "SEO",
        url: "/dashboard/seo",
        icon: Search,
      },
    ],
  },
  {
    id: 4,
    label: "Account",
    items: [
      {
        id: "profile",
        title: "Profile",
        url: "/dashboard/profile",
        icon: UserRound,
      },
      {
        id: "kit",
        title: "Blocks kit",
        url: "/dashboard/kit",
        icon: Blocks,
      },
    ],
  },
];
