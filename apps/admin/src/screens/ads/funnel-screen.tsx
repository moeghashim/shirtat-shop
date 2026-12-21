import type { ReactNode } from "react";

import {
  aggregatePeriod,
  type FunnelStage,
  fmt,
  lastFullDays,
  metaStages,
  monthDay,
  num1,
  ordersInWindow,
  pct,
  ratio,
  siteStages,
  sum,
  usd,
  worstOf,
} from "@/server/ads/funnel/calc";
import type { FunnelDashboardMode } from "@/server/ads/funnel/read.server";
import type { FunnelPeriod, FunnelSnapshot } from "@/server/ads/funnel/schema";

import "./ads.css";
import { AdsTabs } from "./ads-tabs";

type Cell = ReactNode | { text: string; tone?: "danger" };

function cellClass(value: Cell): string | undefined {
  return typeof value === "object" && value !== null && "tone" in value && value.tone === "danger"
    ? "ads-danger"
    : undefined;
}

function cellText(value: Cell): ReactNode {
  return typeof value === "object" && value !== null && "text" in value ? value.text : value;
}

function Sparkline({ color, values }: { color: string; values: number[] }) {
  const width = 100;
  const height = 28;
  const pad = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const points = values.map((value, index) => {
    const x = pad + (values.length > 1 ? (index * (width - 2 * pad)) / (values.length - 1) : 0);
    const y = span === 0 ? height / 2 : height - pad - ((value - min) / span) * (height - 2 * pad);
    return [x, y] as const;
  });
  const last = points[points.length - 1] ?? [pad, height / 2];
  return (
    <svg aria-label="7-day trend" className="ads-spark" role="img" viewBox={`0 0 ${width} ${height}`}>
      <polyline
        fill="none"
        points={points.map((point) => `${point[0].toFixed(1)},${point[1].toFixed(1)}`).join(" ")}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
      />
      <circle cx={last[0]} cy={last[1]} fill={color} r={2.5} />
    </svg>
  );
}

function LossBars({ stages, worst }: { stages: FunnelStage[]; worst: FunnelStage | null }) {
  return (
    <div>
      {stages.map((stage) => {
        const lost = stage.from > 0 ? (1 - stage.rate) * 100 : 0;
        const isWorst = worst !== null && stage.label === worst.label;
        return (
          <div className="ads-loss" key={stage.label}>
            <div className="ads-loss-head">
              <span>
                {stage.label}
                {isWorst ? " (biggest drop-off)" : ""}
              </span>
              <span className="ads-muted">
                {lost.toFixed(1)}% lost · {fmt(stage.from)} → {fmt(stage.to)}
                {stage.eligible ? "" : " (small sample)"}
              </span>
            </div>
            <div className="ads-loss-track">
              <div
                className={isWorst ? "ads-loss-fill ads-loss-fill-worst" : "ads-loss-fill"}
                style={{ width: `${Math.max(lost, 0.8)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function FunnelTable({ columns, rows }: { columns: string[]; rows: Cell[][] }) {
  return (
    <div className="ads-scroll">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const rowKey = typeof row[0] === "string" ? row[0] : cellText(row[0]);
            return (
              <tr key={String(rowKey)}>
                {row.map((value, cellIndex) => (
                  <td className={cellClass(value)} key={`${String(rowKey)}-${cellIndex}`}>
                    {cellText(value)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function FunnelScreen({
  availableDates,
  mode,
  onAsOf,
  onPeriod,
  period,
  selectedAsOf,
  snapshot,
  updatedAt,
}: {
  availableDates: string[];
  mode: FunnelDashboardMode;
  onAsOf: (asOf: string | undefined) => void;
  onPeriod: (period: FunnelPeriod) => void;
  period: FunnelPeriod;
  selectedAsOf: string | null;
  snapshot: FunnelSnapshot | null;
  updatedAt: string | null;
}) {
  return (
    <main className="ads-page" lang="en">
      {mode === "sample" ? (
        <div className="ads-banner">
          <strong>Sample data, not live</strong>
          <span>Local or demo mode. Production never invents funnel numbers.</span>
        </div>
      ) : null}
      <AdsTabs active="funnel" />
      <header className="ads-header">
        <div>
          <h1>Shirtat Ads Funnel Dashboard</h1>
          <p className="ads-sub">
            {snapshot ? funnelSummary(snapshot) : "Owner-only funnel view for Meta, Google, and site-wide conversion."}
          </p>
        </div>
        <div className="ads-controls">
          {availableDates.length > 1 ? (
            <label>
              <span className="ads-sr">Snapshot date</span>
              <select
                className="ads-picker"
                onChange={(event) => onAsOf(event.target.value || undefined)}
                value={selectedAsOf ?? ""}
              >
                {availableDates.map((date) => (
                  <option key={date} value={date}>
                    {date}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <p className="ads-live">
            <span className={mode === "live" ? "ads-dot" : "ads-dot ads-dot-sample"} />
            {mode === "live" && updatedAt
              ? `Synced ${new Date(updatedAt).toLocaleString("en-US", { timeZone: "UTC" })} UTC`
              : mode === "sample"
                ? "Sample snapshot"
                : "No snapshot synced"}
          </p>
        </div>
      </header>

      {mode === "empty" || !snapshot ? (
        <section className="ads-empty" aria-live="polite">
          <h2>No funnel snapshot yet</h2>
          <p>
            The morning refresh routine has not pushed a daily snapshot to this admin. Once{" "}
            <code>POST /api/ads/funnel</code> upserts a payload, this page will show the live funnel.
          </p>
        </section>
      ) : (
        <FunnelBody onPeriod={onPeriod} period={period} snapshot={snapshot} />
      )}
    </main>
  );
}

function funnelSummary(snapshot: FunnelSnapshot): string {
  const full = aggregatePeriod(snapshot, "14 days");
  return `Paid ads spent ${usd(full.M.usd + full.G.cost)} in the last 14 days; platforms attributed ${num1(full.M.pur + full.G.conv)} purchases and Shopify took ${fmt(full.S.orders)} orders. As of ${monthDay(snapshot.asOf)}; USD, Meta converted at ${snapshot.fx} per £.`;
}

function FunnelBody({
  onPeriod,
  period,
  snapshot,
}: {
  onPeriod: (period: FunnelPeriod) => void;
  period: FunnelPeriod;
  snapshot: FunnelSnapshot;
}) {
  const { G, M, S } = aggregatePeriod(snapshot, period);
  const metaSt = metaStages({ G, M, S });
  const siteSt = siteStages({ G, M, S });
  const worstMeta = worstOf(metaSt);
  const worstSite = worstOf(siteSt);
  const tone = (text: string, stage: FunnelStage, worst: FunnelStage | null): Cell =>
    worst !== null && stage.label === worst.label ? { text, tone: "danger" } : text;
  const spendAll = M.usd + G.cost;
  const purAll = M.pur + G.conv;
  const revAll = M.rev + G.val;
  const clicksAll = M.clicks + G.clicks;

  const funnelRows: Cell[][] = [
    ["Impressions", fmt(M.imp), fmt(G.imp), fmt(M.imp + G.imp), "n/a"],
    ["Reach", fmt(M.reach), "n/a", "n/a", "n/a"],
    ["Link clicks", fmt(M.clicks), fmt(G.clicks), fmt(clicksAll), "n/a"],
    ["Visits", fmt(M.visits), "n/a", "n/a", fmt(S.pv)],
    ["Add to cart", fmt(M.atc), "n/a", "n/a", fmt(S.atc)],
    ["Initiate checkout", fmt(M.ic), "n/a", "n/a", fmt(S.ic)],
    ["Purchases", fmt(M.pur), num1(G.conv), num1(purAll), fmt(S.orders)],
    ["Revenue", usd(M.rev), usd(G.val), usd(revAll), usd(S.rev)],
    ["Spend", `${usd(M.usd)} (£${M.gbp.toFixed(2)})`, usd(G.cost), usd(spendAll), usd(spendAll)],
    ["ROAS", ratio(M.rev, M.usd), ratio(G.val, G.cost), ratio(revAll, spendAll), ratio(S.rev, spendAll)],
    ["CTR", pct(M.clicks, M.imp, 2), pct(G.clicks, G.imp, 2), pct(clicksAll, M.imp + G.imp, 2), "n/a"],
    ["Click → visit", tone(pct(M.visits, M.clicks), metaSt[0], worstMeta), "n/a", "n/a", "n/a"],
    ["Page view → product view", "n/a", "n/a", "n/a", tone(pct(S.vc, S.pv), siteSt[0], worstSite)],
    [
      "Visit → cart",
      tone(pct(M.atc, M.visits), metaSt[1], worstMeta),
      "n/a",
      "n/a",
      tone(pct(S.atc, S.vc), siteSt[1], worstSite),
    ],
    [
      "Cart → checkout",
      tone(pct(M.ic, M.atc), metaSt[2], worstMeta),
      "n/a",
      "n/a",
      tone(pct(S.ic, S.atc), siteSt[2], worstSite),
    ],
    [
      "Checkout → purchase",
      tone(pct(M.pur, M.ic), metaSt[3], worstMeta),
      "n/a",
      "n/a",
      tone(pct(S.orders, S.ic), siteSt[3], worstSite),
    ],
    [
      "Session → purchase",
      pct(M.pur, M.visits, 2),
      `${pct(G.conv, G.clicks, 2)} per click`,
      `${pct(purAll, clicksAll, 2)} per click`,
      pct(S.orders, S.pv, 2),
    ],
  ];

  const funnelCaption =
    (period === "Today"
      ? `${monthDay(snapshot.asOf)} so far (partial day). `
      : `${monthDay(snapshot.window.start)} to ${monthDay(snapshot.window.end)}. `) +
    `Google data starts ${monthDay(snapshot.google.firstDataDay)}. Site-wide: visits are pixel page views, visit → cart uses product views, purchases are Shopify orders, spend is Meta + Google, ROAS is blended. Red marks the biggest drop-off (stages with 30+ in).`;

  const full = aggregatePeriod(snapshot, "14 days");
  const fullMetaSt = metaStages(full);
  const fullSiteSt = siteStages(full);
  const bigM = worstOf(fullMetaSt);
  const bigS = worstOf(fullSiteSt);
  const m7 = lastFullDays(snapshot.meta.daily, snapshot.asOf);
  const g7 = lastFullDays(snapshot.google.daily, snapshot.asOf);
  const s7 = lastFullDays(snapshot.site.daily, snapshot.asOf);
  const dayRate = (to: number, from: number) => (from > 0 ? (to / from) * 100 : 0);

  const metaTrend: Cell[][] = [
    [
      "Impressions",
      fmt(sum(m7, (row) => row.imp)),
      <Sparkline color="#52a8ff" key="m-imp" values={m7.map((row) => row.imp)} />,
    ],
    [
      "Reach (daily sum)",
      fmt(sum(m7, (row) => row.reach)),
      <Sparkline color="#52a8ff" key="m-reach" values={m7.map((row) => row.reach)} />,
    ],
    [
      "Link clicks",
      fmt(sum(m7, (row) => row.clicks)),
      <Sparkline color="#52a8ff" key="m-clicks" values={m7.map((row) => row.clicks)} />,
    ],
    [
      "Landing views",
      fmt(sum(m7, (row) => row.visits)),
      <Sparkline color="#52a8ff" key="m-visits" values={m7.map((row) => row.visits)} />,
    ],
    [
      "Add to cart",
      fmt(sum(m7, (row) => row.atc)),
      <Sparkline color="#52a8ff" key="m-atc" values={m7.map((row) => row.atc)} />,
    ],
    [
      "Checkouts",
      fmt(sum(m7, (row) => row.ic)),
      <Sparkline color="#52a8ff" key="m-ic" values={m7.map((row) => row.ic)} />,
    ],
    [
      "Purchases",
      fmt(sum(m7, (row) => row.pur)),
      <Sparkline color="#52a8ff" key="m-pur" values={m7.map((row) => row.pur)} />,
    ],
    [
      "CTR",
      pct(
        sum(m7, (row) => row.clicks),
        sum(m7, (row) => row.imp),
        2,
      ),
      <Sparkline color="#52a8ff" key="m-ctr" values={m7.map((row) => dayRate(row.clicks, row.imp))} />,
    ],
    [
      "Click → visit",
      pct(
        sum(m7, (row) => row.visits),
        sum(m7, (row) => row.clicks),
      ),
      <Sparkline color="#52a8ff" key="m-c2v" values={m7.map((row) => dayRate(row.visits, row.clicks))} />,
    ],
    [
      "Spend",
      `${usd(sum(m7, (row) => row.spendUsd))} (£${sum(m7, (row) => row.spendGbp).toFixed(2)})`,
      <Sparkline color="#52a8ff" key="m-spend" values={m7.map((row) => row.spendUsd)} />,
    ],
    [
      "ROAS",
      ratio(
        sum(m7, (row) => row.revUsd),
        sum(m7, (row) => row.spendUsd),
      ),
      <Sparkline
        color="#52a8ff"
        key="m-roas"
        values={m7.map((row) => (row.spendUsd > 0 ? row.revUsd / row.spendUsd : 0))}
      />,
    ],
  ];

  const googleTrend: Cell[][] = [
    [
      "Impressions",
      fmt(sum(g7, (row) => row.imp)),
      <Sparkline color="#f5a524" key="g-imp" values={g7.map((row) => row.imp)} />,
    ],
    ["Reach", "n/a", "n/a"],
    [
      "Clicks",
      fmt(sum(g7, (row) => row.clicks)),
      <Sparkline color="#f5a524" key="g-clicks" values={g7.map((row) => row.clicks)} />,
    ],
    ["Add to cart", "n/a", "n/a"],
    ["Checkouts", "n/a", "n/a"],
    [
      "Purchases",
      num1(sum(g7, (row) => row.conv)),
      <Sparkline color="#f5a524" key="g-conv" values={g7.map((row) => row.conv)} />,
    ],
    [
      "CTR",
      pct(
        sum(g7, (row) => row.clicks),
        sum(g7, (row) => row.imp),
        2,
      ),
      <Sparkline color="#f5a524" key="g-ctr" values={g7.map((row) => dayRate(row.clicks, row.imp))} />,
    ],
    [
      "Spend",
      usd(sum(g7, (row) => row.costUsd)),
      <Sparkline color="#f5a524" key="g-spend" values={g7.map((row) => row.costUsd)} />,
    ],
    [
      "ROAS",
      ratio(
        sum(g7, (row) => row.convValue),
        sum(g7, (row) => row.costUsd),
      ),
      <Sparkline
        color="#f5a524"
        key="g-roas"
        values={g7.map((row) => (row.costUsd > 0 ? row.convValue / row.costUsd : 0))}
      />,
    ],
  ];

  const siteTrend: Cell[][] = [
    [
      "Page views",
      fmt(sum(s7, (row) => row.pv)),
      <Sparkline color="#3ecf71" key="s-pv" values={s7.map((row) => row.pv)} />,
    ],
    [
      "Product views",
      fmt(sum(s7, (row) => row.vc)),
      <Sparkline color="#3ecf71" key="s-vc" values={s7.map((row) => row.vc)} />,
    ],
    [
      "Add to cart",
      fmt(sum(s7, (row) => row.atc)),
      <Sparkline color="#3ecf71" key="s-atc" values={s7.map((row) => row.atc)} />,
    ],
    [
      "Checkout starts",
      fmt(sum(s7, (row) => row.ic)),
      <Sparkline color="#3ecf71" key="s-ic" values={s7.map((row) => row.ic)} />,
    ],
    [
      "Pixel purchases",
      fmt(sum(s7, (row) => row.pixelPur)),
      <Sparkline color="#3ecf71" key="s-pp" values={s7.map((row) => row.pixelPur)} />,
    ],
    [
      "Shopify orders",
      fmt(sum(s7, (row) => row.orders)),
      <Sparkline color="#3ecf71" key="s-orders" values={s7.map((row) => row.orders)} />,
    ],
    [
      "Revenue",
      usd(sum(s7, (row) => row.revUsd)),
      <Sparkline color="#3ecf71" key="s-rev" values={s7.map((row) => row.revUsd)} />,
    ],
  ];

  const siteRate = full.S.pv > 0 ? (full.S.orders / full.S.pv) * 100 : 0;
  const metaRate = full.M.visits > 0 ? (full.M.pur / full.M.visits) * 100 : 0;
  const googleRate = full.G.clicks > 0 ? (full.G.conv / full.G.clicks) * 100 : 0;
  const targetBars = [
    ...snapshot.targets.map((target) => ({
      display: `${target.low}-${target.high}%`,
      label: target.label,
      meta: "target",
      value: target.high,
    })),
    {
      display: `${siteRate.toFixed(2)}%`,
      label: "Site-wide, orders per page view",
      meta: `${fmt(full.S.orders)} orders, ${fmt(full.S.pv)} page views`,
      value: siteRate,
    },
    {
      display: `${metaRate.toFixed(2)}%`,
      label: "Meta, purchases per landing view",
      meta: `${fmt(full.M.pur)} of ${fmt(full.M.visits)}`,
      value: metaRate,
    },
    {
      display: `${googleRate.toFixed(2)}%`,
      label: "Google, conversions per click",
      meta: `${num1(full.G.conv)} of ${fmt(full.G.clicks)}`,
      value: googleRate,
    },
  ].sort((a, b) => b.value - a.value);
  const maxTarget = Math.max(...targetBars.map((bar) => bar.value), 1);
  const groups = Array.from(new Set(snapshot.plan.map((item) => item.group)));
  const lf = snapshot.landingFix;
  const recentOrders = ordersInWindow(snapshot, period);
  const trendCaption =
    m7.length > 0
      ? `Last 7 full days, ${monthDay(m7[0].d)} to ${monthDay(m7[m7.length - 1].d)}. Reach totals are daily sums, so they count some people twice.`
      : "Not enough full days for a 7-day trend.";

  return (
    <>
      <section className="ads-panel">
        <div className="ads-panel-head">
          <h2>Funnel by channel</h2>
          <fieldset aria-label="Period" className="ads-segment">
            <legend className="ads-sr">Period</legend>
            <button aria-pressed={period === "14 days"} onClick={() => onPeriod("14 days")} type="button">
              14 days
            </button>
            <button aria-pressed={period === "Today"} onClick={() => onPeriod("Today")} type="button">
              Today
            </button>
          </fieldset>
        </div>
        <p className="ads-caption">{funnelCaption}</p>
        <FunnelTable
          columns={["Stage", "Meta Ya Kulla", "Google Ads", "Combined paid", "Site-wide"]}
          rows={funnelRows}
        />
      </section>

      <section className="ads-panel">
        <h2>7-day trends</h2>
        <p className="ads-caption">{trendCaption}</p>
        <div className="ads-grid-3">
          <div>
            <h2>Meta Ya Kulla</h2>
            <FunnelTable columns={["Metric", "7 days", "Trend"]} rows={metaTrend} />
          </div>
          <div>
            <h2>Google Ads</h2>
            <FunnelTable columns={["Metric", "7 days", "Trend"]} rows={googleTrend} />
          </div>
          <div>
            <h2>Site-wide</h2>
            <FunnelTable columns={["Metric", "7 days", "Trend"]} rows={siteTrend} />
          </div>
        </div>
      </section>

      <section className="ads-panel">
        <h2>Biggest drop-off</h2>
        {bigS !== null || bigM !== null ? (
          <div className="ads-callout">
            <strong>Biggest drop-off: {(bigS ?? bigM)?.label.toLowerCase()}</strong>
            <span>
              {(bigM
                ? `Meta lost ${((1 - bigM.rate) * 100).toFixed(1)}% at ${bigM.label.toLowerCase()} (${fmt(bigM.from)} → ${fmt(bigM.to)}). `
                : "") +
                (bigS
                  ? `Site-wide lost ${((1 - bigS.rate) * 100).toFixed(1)}% at ${bigS.label.toLowerCase()} (${fmt(bigS.from)} → ${fmt(bigS.to)}).`
                  : "")}
            </span>
          </div>
        ) : null}
        <div className="ads-grid-2">
          <div>
            <h2>Meta, 14 days</h2>
            <LossBars stages={fullMetaSt} worst={bigM} />
          </div>
          <div>
            <h2>Site-wide, 14 days</h2>
            <LossBars stages={fullSiteSt} worst={bigS} />
          </div>
        </div>
        <ul className="ads-bullets">
          <li>
            Google Ads tracks no add-to-cart or checkout stage: {fmt(full.G.clicks)} clicks, {num1(full.G.conv)}{" "}
            conversions recorded, {snapshot.google.conversionActions.enabled} of{" "}
            {snapshot.google.conversionActions.total} conversion actions enabled.
          </li>
          <li>
            Meta click → visit was {pct(lf.before_dec2.visits, lf.before_dec2.link_clicks)} ({lf.before_dec2.visits} of{" "}
            {lf.before_dec2.link_clicks}) before the Dec 2 landing fix and{" "}
            {pct(lf.dec3_to_yesterday.visits, lf.dec3_to_yesterday.link_clicks)} ({lf.dec3_to_yesterday.visits} of{" "}
            {lf.dec3_to_yesterday.link_clicks}) from Dec 3.
          </li>
          <li>
            Checkout → order is the most abnormal stage for the whole site: {fmt(full.S.orders)} orders from{" "}
            {fmt(full.S.ic)} checkout starts, though some of those starts may be internal tests.
          </li>
        </ul>
      </section>

      <section className="ads-panel">
        <h2>Session → purchase vs the 5–7% target</h2>
        <div className="ads-compare">
          {targetBars.map((bar) => (
            <div className="ads-compare-row" key={bar.label}>
              <div className="ads-compare-meta">
                <span>{bar.label}</span>
                <span>
                  {bar.display}
                  {bar.meta !== "target" ? ` · ${bar.meta}` : ""}
                </span>
              </div>
              <div className="ads-loss-track">
                <div className="ads-loss-fill" style={{ width: `${Math.max((bar.value / maxTarget) * 100, 0.8)}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="ads-note">
          5–7% is far above the 1–3% typical of cold paid traffic, so treat it as a goal for warm traffic (email,
          returning and abandoned-cart visitors). Page views overstate sessions, so the true site rate is higher by an
          unknown amount.
        </p>
      </section>

      <section className="ads-panel">
        <h2>Optimisation plan</h2>
        {groups.map((group) => (
          <div key={group}>
            <h2>{group}</h2>
            <div>
              {snapshot.plan
                .filter((item) => item.group === group)
                .map((item) => (
                  <div className="ads-plan-item" key={item.n}>
                    <span className="ads-plan-n">{item.n}</span>
                    <div>
                      <strong>{item.title}</strong>
                      <p className="ads-note">
                        {item.detail} Effect: {item.effect} Owner: {item.owner}. Moe&apos;s OK: {item.moeWhy}
                      </p>
                    </div>
                    {item.moe ? <span className="ads-badge">Needs Moe&apos;s OK</span> : null}
                  </div>
                ))}
            </div>
          </div>
        ))}
        <h2>Needs Moe&apos;s decision</h2>
        <ul className="ads-bullets">
          {snapshot.blockers.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <h2>Data gaps</h2>
        <ul className="ads-bullets">
          {snapshot.gaps.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section className="ads-panel">
        <h2>Recent orders</h2>
        <p className="ads-caption">
          Shopify orders in the {period === "Today" ? "partial current day" : "last 14 full days"}.
        </p>
        {recentOrders.length === 0 ? (
          <p className="ads-muted">No orders in this window.</p>
        ) : (
          recentOrders.map((order) => (
            <div className="ads-order" key={order.name}>
              <span>{order.name}</span>
              <span className="ads-amt">{usd(order.usd)}</span>
              <span className="ads-tag ads-tag-plain">
                {order.date} · {order.where} · {order.who}
              </span>
            </div>
          ))
        )}
      </section>
    </>
  );
}
