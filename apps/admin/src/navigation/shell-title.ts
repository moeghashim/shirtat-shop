import { routeCatalog } from "@/navigation/route-catalog";

export function shellTitle(path: string, arabic: boolean): string {
  if (arabic) {
    if (path === "/dashboard" || path === "/dashboard/") return "لوحة المتابعة";
    if (/^\/dashboard\/chats\/[^/]+\/?$/.test(path)) return "نص المحادثة";
    if (/^\/dashboard\/designers\/[^/]+\/review\/?$/.test(path)) return "مراجعة التصاميم";
    if (/^\/dashboard\/designers\/[^/]+\/?$/.test(path)) return "المصمم";
    if (/^\/dashboard\/designs\/[^/]+\/[^/]+\/?$/.test(path)) return "التصميم";
    if (path.startsWith("/dashboard/payouts")) return "المدفوعات";
    if (path.startsWith("/dashboard/designers")) return "المصممون";
    if (path.startsWith("/dashboard/designs")) return "مراجعة التصاميم";
    if (path.startsWith("/dashboard/chats")) return "مراجعة المحادثات";
    if (path.startsWith("/dashboard/seo")) return "خطة البحث";
    if (path.startsWith("/dashboard/profile")) return "الملف";
    if (path.startsWith("/dashboard/kit")) return "مكوّنات الواجهة";
  }
  if (/^\/dashboard\/chats\/[^/]+\/?$/.test(path)) return "Chat transcript";
  if (/^\/dashboard\/designers\/[^/]+\/review\/?$/.test(path)) return "Review designs";
  if (/^\/dashboard\/designers\/[^/]+\/?$/.test(path)) return "Designer";
  if (/^\/dashboard\/designs\/[^/]+\/[^/]+\/?$/.test(path)) return "Design";
  const normalized = path.length > 1 ? path.replace(/\/$/, "") : path;
  return routeCatalog.find((item) => item.path.replace(/\/$/, "") === normalized)?.label ?? "Page not found";
}
