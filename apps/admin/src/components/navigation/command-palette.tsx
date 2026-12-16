import { useCallback, useContext, useEffect, useRef, useState } from "react";

import { useNavigate, useRouterState } from "@tanstack/react-router";

import { defaultFilter } from "cmdk";
import { File, Keyboard, Link, LogOut, type LucideIcon, PanelLeft, Settings, Sun } from "lucide-react";

import { EmptyState } from "@/components/blocks";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { signOut } from "@/lib/auth/client";
import { routeCatalog } from "@/navigation/route-catalog";
import { shellTitle } from "@/navigation/shell-title";
import { controls, jumps, shortcutAllowed } from "@/navigation/shortcuts";
import type { AppPath } from "@/navigation/sidebar/sidebar-items";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

import { Visits } from "./visits";

const aliasRoutes = new Set(["/", "/dashboard/", "/auth/v2"]);
const searchRoutes = routeCatalog.filter((item) => !aliasRoutes.has(item.route));
const groupLabels: Record<string, string> = {
  Account: "الحساب",
  Overview: "نظرة عامة",
  Shop: "المتجر",
  Studio: "الاستوديو",
  "Other screens": "شاشات أخرى",
};

type Result = { label: string; context: string; icon: LucideIcon; path?: string; hint?: string; run: () => unknown };

function rowId(group: string, item: Result) {
  return `${group}-${item.label}-${item.path ?? item.context}`;
}

function Row({ item, group }: { item: Result; group: string }) {
  return (
    <CommandItem value={rowId(group, item)} onSelect={item.run} className="min-h-10 gap-3">
      <item.icon aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      <span className="text-muted-foreground max-w-1/3 truncate text-xs">{item.context}</span>
      <CommandShortcut>
        <Kbd>{item.hint ?? "↵"}</Kbd>
      </CommandShortcut>
    </CommandItem>
  );
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const [query, setQuery] = useState("");
  const returnFocus = useRef<HTMLElement | null>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const navigate = useNavigate();
  const searchStr = useRouterState({ select: (state) => state.location.searchStr });
  const arabic = new URLSearchParams(searchStr).get("lang") === "ar";
  const search = arabic ? { lang: "ar" as const } : {};
  const shell = useRouterState({
    select: (state) =>
      state.matches.find((match) => match.routeId === "/(main)/dashboard")?.loaderData as
        | { identity: { mode: string } }
        | null
        | undefined,
  });
  const { recent } = useContext(Visits);
  const [help, setHelp] = useState(false);
  const setPreference = usePreferencesStore((state) => state.setPreference);
  const text = (english: string, arabicText: string) => (arabic ? arabicText : english);

  const go = (path: string) => {
    setOpen(false);
    setQuery("");
    void navigate({ to: path as AppPath, search });
  };

  useEffect(() => {
    const show = (event?: Event) => {
      returnFocus.current =
        event instanceof CustomEvent && event.detail instanceof HTMLElement
          ? event.detail
          : (document.activeElement as HTMLElement);
      setSelected("");
      setQuery("");
      setOpen(true);
    };
    const destination = arabic ? { lang: "ar" as const } : {};
    let until = 0;
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const modified = event.ctrlKey || event.metaKey;
      const editing =
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest("input,textarea,select,[role=textbox],[role=combobox]") !== null);
      const overlay = [
        ...document.querySelectorAll("[role=dialog],[role=alertdialog],[role=menu],[role=listbox]"),
      ].some((node) => node.getClientRects().length > 0);
      if (!shortcutAllowed(event, editing, overlay)) {
        until = 0;
        if (modified && key === "b") event.stopPropagation();
        return;
      }
      if (modified) {
        if (key === "k" && !event.shiftKey) {
          event.preventDefault();
          show();
        }
        return;
      }
      if (event.shiftKey && key !== "?") return;
      const jump = Date.now() < until ? jumps.find((item) => item.key === key) : undefined;
      until = 0;
      if (jump) void navigate({ to: jump.path as AppPath, search: destination });
      else if (key === "g") until = Date.now() + 950;
      else if (key === controls.sidebar && shell) document.dispatchEvent(new Event("tenboards:sidebar"));
      else if (key === controls.help) setHelp(true);
      else return;
      event.preventDefault();
    };
    document.addEventListener("keydown", down);
    document.addEventListener("tenboards:search", show);
    return () => {
      document.removeEventListener("keydown", down);
      document.removeEventListener("tenboards:search", show);
    };
  }, [arabic, navigate, shell]);

  const connectInput = useCallback((field: HTMLInputElement | null) => {
    input.current = field;
    const command = field?.closest("[cmdk-root]");
    if (!field || !command) return;
    const syncSelection = () => {
      const active = command.querySelector('[cmdk-item][aria-selected="true"]');
      const id = active?.id;
      if (id && field.getAttribute("aria-activedescendant") !== id) field.setAttribute("aria-activedescendant", id);
      else if (!id && field.hasAttribute("aria-activedescendant")) field.removeAttribute("aria-activedescendant");
    };
    const observer = new MutationObserver(syncSelection);
    observer.observe(command, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-selected", "aria-activedescendant"],
    });
    syncSelection();
    return () => {
      observer.disconnect();
      input.current = null;
    };
  }, []);

  const pages: Result[] = searchRoutes.map((route) => ({
    label: shellTitle(route.path, arabic),
    context: arabic ? (groupLabels[route.group] ?? route.group) : route.group,
    icon: route.icon ?? File,
    path: route.path,
    hint: jumps.find((item) => item.path === route.path.replace(/\/$/, ""))?.hint,
    run: () => go(route.path),
  }));
  const actions: Result[] = [
    {
      label: text("Toggle theme", "تبديل المظهر"),
      context: text("Appearance", "المظهر"),
      icon: Sun,
      run: () => setPreference("theme_mode", document.documentElement.classList.contains("dark") ? "light" : "dark"),
    },
    {
      label: text("Copy page URL", "نسخ رابط الصفحة"),
      context: text("Clipboard", "الحافظة"),
      icon: Link,
      run: async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          toast.add({ title: text("Page link copied", "تم نسخ رابط الصفحة"), type: "success" });
        } catch {
          toast.add({
            title: text("Copy unavailable", "النسخ غير متاح"),
            description: text("Copy the address from your browser.", "انسخ العنوان من المتصفح."),
            type: "error",
          });
        }
      },
    },
    {
      label: text("Keyboard shortcuts", "اختصارات لوحة المفاتيح"),
      context: text("Help", "مساعدة"),
      icon: Keyboard,
      hint: controls.help,
      run: () => setHelp(true),
    },
  ];
  if (shell)
    actions.push(
      {
        label: text("Open settings", "فتح الإعدادات"),
        icon: Settings,
        context: text("Layout", "التخطيط"),
        run: () => document.querySelector<HTMLElement>("[data-settings-trigger=header]")?.click(),
      },
      {
        label: text("Toggle sidebar", "إظهار الشريط أو إخفاؤه"),
        icon: PanelLeft,
        hint: controls.sidebar,
        context: text("Layout", "التخطيط"),
        run: () => document.dispatchEvent(new Event("tenboards:sidebar")),
      },
    );
  if (shell?.identity.mode === "auth")
    actions.push({
      label: text("Sign out", "تسجيل الخروج"),
      icon: LogOut,
      context: text("Account", "الحساب"),
      run: signOut,
    });
  const recentRows: Result[] = query
    ? []
    : recent.flatMap((path) => {
        const known = pages.find((page) => page.path?.replace(/\/$/, "") === path);
        if (known) return [known];
        if (!path.startsWith("/dashboard/")) return [];
        return [
          {
            label: shellTitle(path, arabic),
            context: text("Recent", "الأخيرة"),
            icon: File,
            path,
            run: () => go(path),
          },
        ];
      });
  const groups: [string, Result[]][] = [
    [text("Recent", "الأخيرة"), recentRows],
    [
      text("Actions", "إجراءات"),
      actions.map((action) => ({
        ...action,
        run: async () => {
          setOpen(false);
          try {
            await action.run();
          } catch {
            toast.add({ title: text(`${action.label} failed`, "تعذر تنفيذ الإجراء"), type: "error" });
          }
        },
      })),
    ],
    [text("Navigate", "الصفحات"), pages],
  ];
  const term = query.trim().toLowerCase();
  const score = (item: Result) => {
    if (!term) return 1;
    const label = item.label.toLowerCase();
    if (label === term) return 3;
    if (label.startsWith(term)) return 2;
    return defaultFilter(item.label, term, [item.context, item.path ?? ""]);
  };
  const filtered = groups
    .map(([heading, rows]) => {
      const ranked = rows
        .map((item) => ({ item, rank: score(item) }))
        .filter((item) => item.rank > 0)
        .sort((left, right) => right.rank - left.rank);
      return { heading, rank: ranked[0]?.rank ?? 0, rows: ranked.map((item) => item.item) };
    })
    .filter((group) => group.rows.length)
    .sort((left, right) => right.rank - left.rank);
  const ids = filtered.flatMap((group) => group.rows.map((item) => rowId(group.heading, item)));
  const shortcutRows = pages.filter((page) => page.hint).map((page) => [page.label, page.hint ?? ""] as const);
  return (
    <>
      <Sheet open={help} onOpenChange={setHelp}>
        <SheetContent className="overflow-y-auto p-6">
          <SheetTitle>{text("Keyboard shortcuts", "اختصارات لوحة المفاتيح")}</SheetTitle>
          <SheetDescription>
            {text("Press g, then the letter, to open a page.", "اضغط g ثم الحرف لفتح الصفحة.")}
          </SheetDescription>
          <section>
            <h2 className="text-muted-foreground mb-2 text-xs">{text("Navigate", "الصفحات")}</h2>
            {shortcutRows.map(([label, hint]) => (
              <div key={hint} className="flex items-center justify-between border-b py-3">
                {label}
                <Kbd>{hint}</Kbd>
              </div>
            ))}
          </section>
          <section>
            <h2 className="text-muted-foreground mb-2 text-xs">{text("Workspace", "مساحة العمل")}</h2>
            {(
              [
                [text("Search", "بحث"), controls.search],
                [text("Toggle sidebar", "إظهار الشريط أو إخفاؤه"), controls.sidebar],
                [text("Toggle sidebar", "إظهار الشريط أو إخفاؤه"), controls.legacySidebar],
                [text("Shortcuts", "الاختصارات"), controls.help],
              ] as const
            ).map(([label, hint]) => (
              <div key={hint} className="flex items-center justify-between border-b py-3">
                {label}
                <Kbd>{hint}</Kbd>
              </div>
            ))}
          </section>
        </SheetContent>
      </Sheet>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) setQuery("");
        }}
      >
        <DialogContent
          data-command-palette
          className="top-[12dvh] max-h-[76dvh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-lg"
          initialFocus={input}
          finalFocus={() => (returnFocus.current?.isConnected ? returnFocus.current : false)}
          showCloseButton
        >
          <DialogHeader className="border-b px-4 py-3 pe-12">
            <DialogTitle className="text-sm">{text("Quick search", "بحث سريع")}</DialogTitle>
            <DialogDescription>{text("Find pages and actions.", "ابحث عن صفحة أو إجراء.")}</DialogDescription>
          </DialogHeader>
          <Command
            shouldFilter={false}
            value={ids.includes(selected) ? selected : (ids[0] ?? "")}
            onValueChange={setSelected}
            label={text("Search pages", "بحث في الصفحات")}
            className="[&_[data-slot=input-group]:focus-within]:outline-ring min-h-0 rounded-none! p-2 [&_[data-slot=input-group]:focus-within]:[outline:2px_solid_var(--ring)] [&_[data-slot=input-group]:focus-within]:outline-offset-2"
          >
            <CommandInput
              ref={connectInput}
              className="focus-visible:outline-none!"
              aria-label={text("Search pages", "بحث في الصفحات")}
              placeholder={text("Search pages and actions", "ابحث في الصفحات والإجراءات")}
              value={query}
              onValueChange={(value) => {
                setSelected("");
                setQuery(value);
              }}
            />
            <CommandList className="max-h-[50dvh]">
              <CommandEmpty>
                <EmptyState
                  title={text("No matches", "لا توجد نتائج")}
                  description={text("Try Designers, Payouts or theme.", "جرّب المصممون أو المدفوعات أو المظهر.")}
                  action={
                    <button
                      type="button"
                      className="min-h-8 underline"
                      onClick={() => {
                        setQuery("");
                        input.current?.focus();
                      }}
                    >
                      {text("Clear search", "مسح البحث")}
                    </button>
                  }
                />
              </CommandEmpty>
              {filtered.map(
                ({ heading, rows }) =>
                  rows.length > 0 && (
                    <CommandGroup heading={heading} key={heading}>
                      {rows.map((item) => (
                        <Row key={rowId(heading, item)} group={heading} item={item} />
                      ))}
                    </CommandGroup>
                  ),
              )}
            </CommandList>
          </Command>
          <div className="text-muted-foreground flex gap-4 border-t px-4 py-2 text-xs">
            <span>{text("↑↓ Navigate", "↑↓ تنقل")}</span>
            <span>{text("↵ Open", "↵ فتح")}</span>
            <span className="ms-auto">{text("Esc Close", "Esc إغلاق")}</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
