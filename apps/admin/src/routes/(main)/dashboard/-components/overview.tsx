import { Link } from "@tanstack/react-router";

import { TrendingDown, TrendingUp } from "lucide-react";

import { DashboardCard, PageHeader, SectionHeader, StatCard } from "@/components/blocks";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CardContent } from "@/components/ui/card";

import type { ChatsView, DesignersView, DesignSuggestionsView } from "../../../../../../../lib/admin-api/types.ts";
import { money } from "../designers/-components/copy";
import { designerGlance } from "../designers/-components/designer-stats";
import { LanguageToggle } from "./language-toggle";
import { OverviewChart } from "./overview-chart";
import { type OverviewLocale, overviewText, paidSummary } from "./overview-copy";
import { dailySales, designerShares, netSales60, periodChange, recentSales, sumSales, units60 } from "./overview-stats";
import { OverviewSalesTable } from "./overview-table";

function lang(locale: OverviewLocale): { lang: "ar" } | Record<string, never> {
  return locale === "ar" ? { lang: "ar" } : {};
}

function Trend({ change, positive }: { change: string; positive: boolean }) {
  return (
    <span
      className={
        positive ? "text-success flex items-center gap-1 text-xs" : "text-danger flex items-center gap-1 text-xs"
      }
    >
      {positive ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
      {change}
    </span>
  );
}

export function Overview({
  asOf,
  chats,
  designers,
  locale,
  onLocale,
  suggestions,
}: {
  asOf: string;
  chats: { data: ChatsView | null; error: string | null };
  designers: { data: DesignersView | null; error: string | null; sample: boolean };
  locale: OverviewLocale;
  onLocale: () => void;
  suggestions: { data: DesignSuggestionsView | null; error: string | null; sample: boolean };
}) {
  const t = (key: Parameters<typeof overviewText>[1]) => overviewText(locale, key);
  const view = designers.data;
  const glance = view ? designerGlance(view, asOf) : null;
  const cash = (value: number | null | undefined) => {
    if (value === null || value === undefined) return "—";
    return <span dir="ltr">{money(locale, value)}</span>;
  };
  const pending = view?.creators.filter((creator) => creator.status === "pending").slice(0, 5) ?? [];
  const moneyRows =
    view?.ledgers
      .filter((ledger) => ledger.pendingUsd > 0 || ledger.payableUsd > 0)
      .slice()
      .sort((left, right) => right.payableUsd - left.payableUsd || right.pendingUsd - left.pendingUsd)
      .slice(0, 5) ?? [];
  const sessions = chats.data?.sessions.slice(0, 4) ?? [];
  const pendingSuggestions =
    suggestions.data?.items.filter((item) => item.approvalStatus === "pending").slice(0, 4) ?? [];
  const sample =
    designers.sample ||
    suggestions.sample ||
    Boolean(chats.data?.sessions.some((item) => item.sessionId === "sample-layout"));
  const salesKnown = Boolean(view && !view.performance.salesUnavailable);
  const last60 = view && salesKnown ? dailySales(view, asOf, 60) : [];
  const last30 = last60.slice(-30);
  const prior30 = view && salesKnown ? dailySales(view, asOf, 60).slice(0, 30) : [];
  const royalties30 = salesKnown ? sumSales(last30, "royalties") : null;
  const royaltyTrend = salesKnown ? periodChange(royalties30 ?? 0, sumSales(prior30, "royalties")) : null;
  const chatsStoreError = Boolean(chats.data?.storeError);
  const suggestionsStoreError = Boolean(suggestions.data?.storeError);
  const shares = view && salesKnown ? designerShares(view).slice(0, 5) : [];
  const salesRows = view ? recentSales(view) : [];
  const chartColors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"] as const;

  return (
    <div className="flex w-full min-w-0 flex-col gap-4" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      <PageHeader
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link className="text-sm underline underline-offset-4" search={lang(locale)} to="/dashboard/seo">
              {t("openSeo")}
            </Link>
            <LanguageToggle locale={locale} onToggle={onLocale} />
          </div>
        }
        description={t("description")}
        title={t("title")}
      />
      {sample ? (
        <p className="bg-muted rounded-lg px-3 py-2 text-sm" role="note">
          {t("sample")}
        </p>
      ) : null}
      {designers.error ? (
        <Alert variant="destructive">
          <AlertTitle>{t("designersUnavailable")}</AlertTitle>
          <AlertDescription>{designers.error}</AlertDescription>
        </Alert>
      ) : null}
      {chats.error || chatsStoreError ? (
        <Alert variant="destructive">
          <AlertTitle>{t("chatsUnavailable")}</AlertTitle>
          <AlertDescription>{chats.error ?? t("chatsStoreError")}</AlertDescription>
        </Alert>
      ) : null}
      {suggestions.error || suggestionsStoreError ? (
        <Alert variant="destructive">
          <AlertTitle>{t("suggestionsUnavailable")}</AlertTitle>
          <AlertDescription>{suggestions.error ?? t("suggestionsStoreError")}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="grid min-w-0 gap-4 xl:col-span-12 xl:grid-cols-12">
          <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:col-span-5">
            {salesKnown && view ? (
              <StatCard
                comparison={t("netSalesHelp")}
                density="compact"
                emphasis="hero"
                label={t("netSales")}
                sparkline={last30.map((point) => point.units)}
                value={<span dir="ltr">{money(locale, netSales60(view))}</span>}
              />
            ) : (
              <StatCard
                comparison={t("waitingHelp")}
                density="compact"
                emphasis="hero"
                label={t("waiting")}
                value={glance?.waiting ?? "—"}
              />
            )}
            {salesKnown && view ? (
              <StatCard
                comparison={t("last60")}
                density="compact"
                label={t("units60")}
                sparkline={last30.map((point) => point.units)}
                value={units60(view)}
              />
            ) : null}
            <StatCard
              comparison={t("payableHelp")}
              density="compact"
              label={t("payable")}
              value={
                <Link className="underline" search={lang(locale)} to="/dashboard/payouts">
                  {cash(glance?.payableUsd)}
                </Link>
              }
            />
            <StatCard
              comparison={t("waitingHelp")}
              density="compact"
              label={t("waiting")}
              value={
                <Link className="underline" search={lang(locale)} to="/dashboard/designs">
                  {glance?.waiting ?? "—"}
                </Link>
              }
            />
          </div>
          <div className="min-w-0 xl:col-span-7">
            {salesKnown ? (
              <OverviewChart locale={locale} points={last60} />
            ) : (
              <DashboardCard className="h-full">
                <SectionHeader description={t("salesUnavailable")} title={t("salesChart")} />
              </DashboardCard>
            )}
          </div>
        </div>

        {salesKnown && glance ? (
          <div className="grid min-w-0 gap-4 sm:grid-cols-2 xl:col-span-12 xl:grid-cols-4">
            <StatCard
              comparison={paidSummary(locale, glance.payoutCount, glance.designersPaid)}
              density="compact"
              help={t("paidHelp")}
              label={t("paid")}
              value={cash(glance.paidUsd)}
            />
            <StatCard comparison={t("holdHelp")} density="compact" label={t("hold")} value={cash(glance.onHoldUsd)} />
            <StatCard
              comparison={t("balanceHelp")}
              density="compact"
              label={t("balance")}
              value={cash(glance.balanceUsd)}
            />
            <StatCard
              comparison={t("previousPeriod")}
              density="compact"
              label={t("royalties30")}
              sparkline={last30.map((point) => point.royalties)}
              trend={royaltyTrend ? <Trend change={royaltyTrend.change} positive={royaltyTrend.positive} /> : undefined}
              value={cash(royalties30)}
            />
          </div>
        ) : null}

        {view?.performance.salesUnavailable ? (
          <p className="text-muted-foreground text-sm xl:col-span-12">{t("salesUnavailable")}</p>
        ) : null}

        <DashboardCard className="h-full xl:col-span-4">
          <SectionHeader
            actions={
              <Link className="text-sm underline" search={lang(locale)} to="/dashboard/designers">
                {t("openDesigners")}
              </Link>
            }
            description={t("topDesignersHelp")}
            title={t("topDesigners")}
          />
          <CardContent className="grid gap-3">
            {shares.length === 0 ? <p className="text-muted-foreground text-sm">{t("noSales")}</p> : null}
            {shares.map((row, index) => (
              <div className="grid gap-1" key={row.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium">{row.name}</span>
                  <span className="text-muted-foreground text-xs tabular-nums" dir="ltr">
                    {money(locale, row.net60)} · {row.share}%
                  </span>
                </div>
                <div className="bg-muted h-2 overflow-hidden rounded-sm" aria-hidden="true">
                  <div
                    className={`${chartColors[index % chartColors.length]} h-full rounded-sm`}
                    style={{ width: `${row.share}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </DashboardCard>

        <DashboardCard className="h-full xl:col-span-4">
          <SectionHeader
            actions={
              <Link className="text-sm underline" search={lang(locale)} to="/dashboard/payouts">
                {t("openPayouts")}
              </Link>
            }
            description={t("holdHelp")}
            title={t("payoutsTitle")}
          />
          <CardContent>
            {view && moneyRows.length === 0 ? <p className="text-muted-foreground text-sm">{t("noMoney")}</p> : null}
            <ul className="grid">
              {moneyRows.map((ledger) => (
                <li
                  className="flex items-baseline justify-between gap-3 border-b py-3 last:border-b-0"
                  key={ledger.creatorId}
                >
                  <Link className="text-sm font-medium underline" search={lang(locale)} to="/dashboard/payouts">
                    {ledger.name}
                  </Link>
                  <span className="text-muted-foreground text-sm" dir="ltr">
                    {t("payableLine")} {money(locale, ledger.payableUsd)} · {t("holdLine")}{" "}
                    {money(locale, ledger.pendingUsd)}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </DashboardCard>

        <DashboardCard className="h-full xl:col-span-4">
          <SectionHeader
            actions={
              <Link className="text-sm underline" search={lang(locale)} to="/dashboard/designs">
                {t("openDesigns")}
              </Link>
            }
            description={t("waitingHelp")}
            title={t("pipelineTitle")}
          />
          <CardContent className="grid gap-3">
            {glance ? (
              <dl className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <dt className="text-muted-foreground text-xs">{t("waiting")}</dt>
                  <dd className="text-lg font-medium tabular-nums">{glance.waiting}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">{t("live")}</dt>
                  <dd className="text-lg font-medium tabular-nums">{glance.live}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground text-xs">{t("applications")}</dt>
                  <dd className="text-lg font-medium tabular-nums">{glance.pendingApplications}</dd>
                </div>
              </dl>
            ) : null}
            {view && view.waiting.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t("noWaiting")}</p>
            ) : null}
            <ul className="grid">
              {view?.waiting.slice(0, 4).map((item) => (
                <li className="border-b py-3 last:border-b-0" key={`${item.creatorId}-${item.designId}`}>
                  <Link
                    className="grid gap-1"
                    params={{ creatorId: item.creatorId, designId: item.designId }}
                    search={lang(locale)}
                    to="/dashboard/designs/$creatorId/$designId"
                  >
                    <span className="text-sm font-medium underline" dir="auto">
                      {item.title}
                    </span>
                    <span className="text-muted-foreground text-sm">{item.designerName}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {pending.length > 0 ? (
              <ul className="grid">
                {pending.map((creator) => (
                  <li className="border-b py-3 last:border-b-0" key={creator.id}>
                    <Link
                      className="text-sm font-medium underline"
                      params={{ creatorId: creator.id }}
                      search={lang(locale)}
                      to="/dashboard/designers/$creatorId"
                    >
                      {creator.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
            {view && pending.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t("noApplications")}</p>
            ) : null}
          </CardContent>
        </DashboardCard>

        <DashboardCard className="h-full xl:col-span-6">
          <SectionHeader
            actions={
              <Link className="text-sm underline" search={lang(locale)} to="/dashboard/chats">
                {t("openChats")}
              </Link>
            }
            description={t("chatsHelp")}
            title={t("chatsTitle")}
          />
          <CardContent>
            {chatsStoreError ? <p className="text-muted-foreground text-sm">{t("chatsStoreError")}</p> : null}
            {chats.data && !chatsStoreError && sessions.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t("noChats")}</p>
            ) : null}
            <ul className="grid">
              {sessions.map((item) => (
                <li className="border-b py-3 last:border-b-0" key={item.sessionId}>
                  <Link
                    className="grid gap-1"
                    params={{ sessionId: item.sessionId }}
                    search={item.sessionId === "sample-layout" ? { ...lang(locale), fixture: "sample" } : lang(locale)}
                    to="/dashboard/chats/$sessionId"
                  >
                    <span className="text-sm font-medium underline" dir={item.direction}>
                      {item.preview}
                    </span>
                    <span className="text-muted-foreground text-sm">
                      {item.turns} {item.turns === 1 ? t("reply") : t("replies")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </DashboardCard>

        <DashboardCard className="h-full xl:col-span-6">
          <SectionHeader
            actions={
              <Link className="text-sm underline" search={lang(locale)} to="/dashboard/design-suggestions">
                {t("openSuggestions")}
              </Link>
            }
            description={t("suggestionsHelp")}
            title={t("suggestionsTitle")}
          />
          <CardContent className="grid gap-3">
            {suggestionsStoreError || suggestions.error ? (
              <p className="text-muted-foreground text-sm">{t("suggestionsUnavailable")}</p>
            ) : (
              <>
                <p className="text-2xl font-medium tabular-nums">{suggestions.data?.counts.pending ?? "—"}</p>
                <p className="text-muted-foreground text-sm">{t("suggestionsPending")}</p>
                {suggestions.data && pendingSuggestions.length === 0 ? (
                  <p className="text-muted-foreground text-sm">{t("noSuggestions")}</p>
                ) : null}
                <ul className="grid">
                  {pendingSuggestions.map((item) => (
                    <li className="border-b py-3 last:border-b-0" key={item.id}>
                      <Link className="grid gap-1" search={lang(locale)} to="/dashboard/design-suggestions">
                        <span className="text-sm font-medium underline" dir="auto">
                          {locale === "ar" ? item.phraseAr : item.phraseEn || item.phraseAr}
                        </span>
                        <span className="text-muted-foreground text-sm">{item.title || item.category}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </CardContent>
        </DashboardCard>

        <div className="min-w-0 xl:col-span-12">
          <OverviewSalesTable locale={locale} rows={salesRows} />
        </div>
      </div>
    </div>
  );
}
