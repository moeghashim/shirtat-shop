import type { ReactNode } from "react";

import type { AdsDashboard, AdsRange, ChannelRow, Money, OrderRow, SourceId } from "@/server/ads/read.server";

import "./ads.css";
import { AdsTabs } from "./ads-tabs";
import { type AdsLocale, adsCopy } from "./copy";

const CHANNELS = ["meta", "google", "direct", "organic"] as const;

export function AdsScreen({
  data,
  locale,
  onLocale,
  onRange,
  range,
}: {
  data: AdsDashboard;
  locale: AdsLocale;
  onLocale: () => void;
  onRange: (range: AdsRange) => void;
  range: AdsRange;
}) {
  const copy = adsCopy(locale);
  const sample = data.mode === "sample";
  const names = { direct: copy.direct, google: copy.google, meta: copy.meta, organic: copy.organic };
  const unrecorded = data.orders.filter((order) => order.channel === "unrecorded");
  const channelRevenue = data.channels.reduce((sum, row) => sum + (row.revenue?.amount ?? 0), 0);
  const unrecordedTotal =
    data.revenue === null || sample
      ? unrecorded.reduce((sum, order) => sum + order.amount.amount, 0)
      : Math.max(0, data.revenue.amount - channelRevenue);
  const unrecordedInTotal = !sample && data.revenue !== null && unrecordedTotal > 0.01;

  return (
    <main className="ads-page" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      {sample ? (
        <div className="ads-banner">
          <strong>{copy.sample}</strong>
          <span>{copy.sampleAside}</span>
        </div>
      ) : null}
      {data.mode === "unavailable" ? (
        <div className="ads-banner">
          <strong>{copy.unavailableTitle}</strong>
          <span>{data.unavailableDetail}</span>
        </div>
      ) : null}
      <AdsTabs active="performance" />
      <header className="ads-header">
        <div>
          <h1>{copy.title}</h1>
          <p className="ads-sub">{sample ? copy.sampleHint : copy.subtitle}</p>
        </div>
        <div className="ads-controls">
          <label>
            <span className="ads-sr">{copy.range}</span>
            <select
              className="ads-picker"
              onChange={(event) => {
                const next = event.target.value;
                if (next === "7" || next === "28" || next === "90") onRange(next);
              }}
              value={range}
            >
              <option value="7">{copy.days["7"]}</option>
              <option value="28">{copy.days["28"]}</option>
              <option value="90">{copy.days["90"]}</option>
            </select>
          </label>
          <button className="ads-lang" onClick={onLocale} type="button">
            {copy.language}: {locale === "en" ? "العربية" : "English"}
          </button>
          <p className="ads-live">
            <span className={sample || data.mode === "unavailable" ? "ads-dot ads-dot-sample" : "ads-dot"} />
            {copy.updated} {clock(data.fetchedAt, locale)}
          </p>
        </div>
      </header>

      <section className="ads-cards">
        <MetricCard
          hint={spendHint(data, copy, sample)}
          label={copy.spend}
          series={spendSeries(data)}
          stroke="#ededed"
          value={spendValue(data, copy.unavailable)}
        >
          <Bars
            rows={data.channels
              .filter((row) => row.id !== "organic")
              .map((row) => ({
                label: names[row.id],
                text: moneyText(row.spend, sample, copy.unavailable, false),
                tone: row.id,
                value: row.spendUsd ?? row.spend?.amount ?? 0,
              }))}
          />
        </MetricCard>
        <MetricCard
          hint={sample ? copy.sampleHint : null}
          label={copy.revenue}
          series={data.days.map((day) => day.revenue)}
          stroke="#3ecf71"
          value={data.revenue ? money(data.revenue.amount, data.revenue.currency) : copy.unavailable}
        >
          <Bars
            rows={CHANNELS.map((id) => {
              const row = data.channels.find((channel) => channel.id === id);
              return {
                label: names[id],
                text: moneyText(row?.revenue ?? null, sample, copy.unavailable, false),
                tone: id,
                value: row?.revenue?.amount ?? 0,
              };
            })}
          />
        </MetricCard>
        <MetricCard
          hint={roasHint(data, copy, sample)}
          label={copy.roas}
          series={null}
          stroke="#f5a524"
          value={data.roas === null ? "—" : data.roas.toFixed(2)}
        >
          <Bars
            rows={(["meta", "google", "direct"] as const).map((id) => {
              const row = data.channels.find((channel) => channel.id === id);
              const ratio = channelRoas(row);
              return { label: names[id], text: ratio === null ? "—" : ratio.toFixed(2), tone: id, value: ratio ?? 0 };
            })}
          />
        </MetricCard>
        <MetricCard
          hint={sample ? copy.sampleHint : null}
          label={copy.orders}
          series={data.days.map((day) => (day.revenue && day.revenue > 0 ? 1 : 0))}
          stroke="#52a8ff"
          value={data.orderCount === null ? copy.unavailable : formatCount(data.orderCount)}
        >
          <Bars
            rows={CHANNELS.map((id) => {
              const row = data.channels.find((channel) => channel.id === id);
              const conversions = row?.conversions;
              return {
                label: names[id],
                text: conversions == null ? blankOrUnavailable(sample, copy.unavailable) : formatCount(conversions),
                tone: id,
                value: conversions ?? 0,
              };
            })}
          />
        </MetricCard>
      </section>

      <section className="ads-panel">
        <h2>{copy.organicCard}</h2>
        <p className="ads-note">{copy.cost}</p>
        <div className="ads-metrics">
          <Mini
            label={copy.revenue}
            value={data.seo.revenue.amount === null ? "—" : money(data.seo.revenue.amount, data.seo.revenue.currency)}
            change={data.seo.revenue.change}
          />
          <Mini
            label={copy.sessions}
            value={countText(data.seo.sessions.value, data.seo.sessions.state, copy.unavailable, sample)}
            change={data.seo.sessions.change}
          />
          <Mini
            label={copy.searchClicks}
            value={countText(data.seo.clicks.value, data.seo.clicks.state, copy.unavailable, sample)}
            change={data.seo.clicks.change}
          />
          <Mini
            label={copy.position}
            value={
              data.seo.position.value === null
                ? missing(data.seo.position.state, copy.unavailable, sample)
                : data.seo.position.value.toFixed(1)
            }
            delta={data.seo.position.delta}
          />
        </div>
        <p className="ads-muted">
          {copy.shopifyCheck}:{" "}
          {data.seo.shopifySearchSessions === null
            ? missing(sourceState(data, "shopify-search"), copy.unavailable, sample)
            : formatCount(data.seo.shopifySearchSessions)}
          {" · "}
          {copy.bing}:{" "}
          {data.seo.bingClicks === null
            ? missing(data.seo.bingState, copy.unavailable, sample)
            : formatCount(data.seo.bingClicks)}
          {data.seo.bingImpressions === null ? "" : ` / ${formatCount(data.seo.bingImpressions)}`}
        </p>
        <p className="ads-muted">
          {data.seo.paidEquivalent
            ? `${copy.equivalent}: ${money(data.seo.paidEquivalent.amount, data.seo.paidEquivalent.currency)}`
            : copy.equivalentMissing}
        </p>
        <RankList clicks={copy.clicks} label={copy.pages} position={copy.position} rows={data.seo.pages} />
        <RankList clicks={copy.clicks} label={copy.queries} position={copy.position} rows={data.seo.queries} />
      </section>

      <section className="ads-panel">
        <h2>{sample ? `${copy.channels} · ${copy.sampleHint}` : copy.channels}</h2>
        <div className="ads-scroll">
          <table>
            <thead>
              <tr>
                <th>{copy.channels}</th>
                <th>{copy.spend}</th>
                <th>{copy.clicks}</th>
                <th>{copy.ctr}</th>
                <th>{copy.conversions}</th>
                <th>{copy.costPer}</th>
                <th>{copy.revenue}</th>
              </tr>
            </thead>
            <tbody>
              {data.channels.map((row) => (
                <tr key={row.id}>
                  <td>
                    <span className="ads-ch">
                      <i className={`ads-sw ads-${row.id}`} />
                      {names[row.id]}
                    </span>
                    {row.id === "google" && row.pmaxSpend ? (
                      <span className="ads-muted"> {copy.googlePmax}</span>
                    ) : null}
                  </td>
                  <td>{row.id === "organic" ? "—" : spendCell(row, copy.unavailable, sample)}</td>
                  <td>
                    {row.id === "direct"
                      ? "—"
                      : countText(
                          row.clicks,
                          row.state === "na" ? sourceState(data, "gsc") : row.state,
                          copy.unavailable,
                          sample,
                        )}
                  </td>
                  <td>{row.ctr === null ? "—" : formatRatio(row.ctr)}</td>
                  <td>{row.conversions === null ? copy.unavailable : formatCount(row.conversions)}</td>
                  <td>
                    {row.id === "organic" || row.id === "direct"
                      ? "—"
                      : moneyText(row.costPerConversion, sample, copy.unavailable, false)}
                  </td>
                  <td>{moneyText(row.revenue, sample, copy.unavailable, false)}</td>
                </tr>
              ))}
              <tr>
                <td>
                  <span className="ads-subrow">{copy.bing}</span>
                </td>
                <td>—</td>
                <td>
                  {data.seo.bingClicks === null
                    ? missing(data.seo.bingState, copy.unavailable, sample)
                    : formatCount(data.seo.bingClicks)}
                </td>
                <td>—</td>
                <td>—</td>
                <td>—</td>
                <td>—</td>
              </tr>
            </tbody>
          </table>
        </div>
        {unrecorded.length ? (
          <p className="ads-foot">
            {unrecordedInTotal ? copy.unrecordedNote : copy.unrecordedListed}{" "}
            {money(unrecordedTotal, data.revenue?.currency ?? unrecorded[0]?.amount.currency ?? "USD")} ·{" "}
            {formatCount(unrecorded.length)}
          </p>
        ) : null}
        <p className="ads-foot">{copy.footnote}</p>
      </section>

      <section className="ads-split">
        <div className="ads-panel">
          <h2>{sample ? `${copy.chart} · ${copy.sampleHint}` : copy.chart}</h2>
          <p className="ads-note">{copy.chartNote}</p>
          <SpendChart copy={copy} data={data} locale={locale} />
        </div>
        <div className="ads-panel">
          <h2>{sample ? `${copy.orders} · ${copy.sampleHint}` : copy.orders}</h2>
          {data.orders.length === 0 ? <p className="ads-muted">{copy.unavailable}</p> : null}
          {data.orders.map((order) => (
            <div className="ads-order" key={`${order.name}-${order.createdAt}`}>
              <span>{order.name}</span>
              <span className="ads-amt">{money(order.amount.amount, order.amount.currency)}</span>
              <OrderTag order={order} />
            </div>
          ))}
        </div>
      </section>

      <section className="ads-panel">
        <h2>{copy.keywords}</h2>
        {data.rankings.length === 0 ? (
          <p className="ads-muted">{sample ? "—" : copy.unavailable}</p>
        ) : (
          <RankList clicks={copy.clicks} label={copy.keywords} position={copy.position} rows={data.rankings} />
        )}
      </section>
      {sample ? null : <SourceLine data={data} locale={locale} />}
    </main>
  );
}

function MetricCard({
  children,
  hint,
  label,
  series,
  stroke,
  value,
}: {
  children: ReactNode;
  hint: string | null;
  label: string;
  series: (number | null)[] | null;
  stroke: string;
  value: string;
}) {
  const points = series?.some((item) => item !== null) ? series.map((item) => item ?? 0) : null;
  return (
    <article className="ads-card">
      <div className="ads-label">{label}</div>
      <div className="ads-value">{value}</div>
      {hint ? <div className="ads-hint">{hint}</div> : null}
      {points ? <Sparkline stroke={stroke} values={points} /> : null}
      {children}
    </article>
  );
}

function Sparkline({ stroke, values }: { stroke: string; values: number[] }) {
  const max = Math.max(...values, 1);
  const points = values
    .map((item, index) => {
      const x = values.length === 1 ? 0 : (index / (values.length - 1)) * 180;
      const y = 32 - (item / max) * 28;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg aria-hidden="true" className="ads-spark" viewBox="0 0 180 36">
      <polyline fill="none" points={points} stroke={stroke} strokeWidth="1.6" />
    </svg>
  );
}

function Bars({ rows }: { rows: { label: string; text: string; tone: string; value: number }[] }) {
  const max = Math.max(...rows.map((row) => row.value), 0);
  return (
    <div className="ads-bars">
      {rows.map((row) => (
        <div className="ads-barrow" key={row.label}>
          <span>{row.label}</span>
          <span className="ads-track">
            <span
              className={`ads-fill ads-${row.tone}`}
              style={{ width: `${max === 0 ? 0 : Math.round((row.value / max) * 100)}%` }}
            />
          </span>
          <span>{row.text}</span>
        </div>
      ))}
    </div>
  );
}

function Mini({
  change,
  delta,
  label,
  value,
}: {
  change?: number | null;
  delta?: number | null;
  label: string;
  value: string;
}) {
  const changeText = change == null ? null : `${change > 0 ? "+" : ""}${(change * 100).toFixed(1)}%`;
  const deltaText = delta == null ? null : `${delta > 0 ? "+" : ""}${delta.toFixed(1)}`;
  return (
    <div>
      <div className="ads-label">{label}</div>
      <div className="ads-metric-value">{value}</div>
      {changeText ? <div className="ads-hint">{changeText}</div> : null}
      {deltaText ? <div className="ads-hint">{deltaText}</div> : null}
    </div>
  );
}

function RankList({
  clicks,
  label,
  position,
  rows,
}: {
  clicks: string;
  label: string;
  position: string;
  rows: { clicks: number; impressions: number; key: string; position: number }[];
}) {
  if (rows.length === 0) return null;
  return (
    <details>
      <summary>{label}</summary>
      <table>
        <thead>
          <tr>
            <th>{label}</th>
            <th>{clicks}</th>
            <th>{position}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td>{row.key}</td>
              <td>{formatCount(row.clicks)}</td>
              <td>{row.position.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function OrderTag({ order }: { order: OrderRow }) {
  const paid = order.channel === "meta" || order.channel === "google";
  return <span className={paid ? "ads-tag ads-tag-paid" : "ads-tag ads-tag-plain"}>{order.tag}</span>;
}

function SourceLine({ data, locale }: { data: AdsDashboard; locale: AdsLocale }) {
  const labels: Record<SourceId, string> = {
    bing: "Bing",
    fx: locale === "ar" ? "تحويل العملة" : "FX",
    ga4: "GA4",
    google: "Google Ads",
    gsc: "Search Console",
    meta: "Meta",
    orders: "Shopify",
    "shopify-search": locale === "ar" ? "جلسات Shopify" : "Shopify sessions",
  };
  return (
    <p className="ads-foot">{data.sources.map((source) => `${labels[source.id]}: ${source.state}`).join(" · ")}</p>
  );
}

function SpendChart({
  copy,
  data,
  locale,
}: {
  copy: ReturnType<typeof adsCopy>;
  data: AdsDashboard;
  locale: AdsLocale;
}) {
  if (data.days.length === 0) return <p className="ads-muted">{copy.unavailable}</p>;
  const left = 48;
  const right = 700;
  const top = 16;
  const bottom = 200;
  const moneyValues = data.days
    .flatMap((day) => [day.metaSpend, day.googleSpend, day.revenue, day.organicRevenue])
    .filter((value): value is number => value !== null);
  const maxMoney = Math.max(40, ...moneyValues, 1);
  const maxClicks = Math.max(1, ...data.days.map((day) => day.searchClicks ?? 0));
  const x = (index: number) =>
    data.days.length === 1 ? left : left + (index / (data.days.length - 1)) * (right - left);
  const yMoney = (value: number) => bottom - (value / maxMoney) * (bottom - top);
  const yClicks = (value: number) => bottom - (value / maxClicks) * (bottom - top);
  const line = (pick: (day: AdsDashboard["days"][number]) => number | null, scale: (value: number) => number) =>
    data.days
      .map((day, index) => {
        const value = pick(day);
        return value === null ? null : `${x(index).toFixed(1)},${scale(value).toFixed(1)}`;
      })
      .filter((point): point is string => point !== null)
      .join(" ");
  const area = (pick: (day: AdsDashboard["days"][number]) => number | null) => {
    const pts = data.days.flatMap((day, index) => {
      const value = pick(day);
      return value === null ? [] : [`${x(index).toFixed(1)},${yMoney(value).toFixed(1)}`];
    });
    if (pts.length === 0) return "";
    const first = pts[0]?.split(",")[0] ?? String(left);
    const last = pts[pts.length - 1]?.split(",")[0] ?? String(right);
    return `M${pts[0]} L${pts.slice(1).join(" L")} L${last},${bottom} L${first},${bottom} Z`;
  };
  const settled = data.days
    .map((day, index) =>
      day.searchLag || day.searchClicks === null
        ? null
        : `${x(index).toFixed(1)},${yClicks(day.searchClicks).toFixed(1)}`,
    )
    .filter(Boolean);
  const lag = data.days
    .map((day, index) =>
      !day.searchLag || day.searchClicks === null
        ? null
        : `${x(index).toFixed(1)},${yClicks(day.searchClicks).toFixed(1)}`,
    )
    .filter(Boolean);

  return (
    <div>
      <div className="ads-legend">
        <span>
          <i className="ads-meta" />
          {copy.meta}
        </span>
        <span>
          <i className="ads-google" />
          {copy.google}
        </span>
        <span>
          <i className="ads-direct" />
          {copy.revenue}
        </span>
        <span>
          <i className="ads-organic" />
          {copy.organic}
        </span>
        <span>
          <i style={{ background: "#8b8b8b" }} />
          {copy.searchClicks}
        </span>
      </div>
      <svg aria-label={copy.chart} role="img" viewBox="0 0 760 230" width="100%">
        <g stroke="#2e2e2e">
          <line x1={left} x2={left} y1={top} y2={bottom} />
          <line x1={left} x2={right} y1={bottom} y2={bottom} />
          <line strokeDasharray="3 5" x1={left} x2={right} y1={yMoney(maxMoney / 2)} y2={yMoney(maxMoney / 2)} />
        </g>
        <text fill="#a1a1a1" fontSize="11" x="4" y={bottom}>
          0
        </text>
        <text fill="#a1a1a1" fontSize="11" x="4" y={yMoney(maxMoney)}>
          {money(maxMoney, "USD")}
        </text>
        {data.days.map((day, index) =>
          index % Math.ceil(data.days.length / 7) === 0 ? (
            <text fill="#a1a1a1" fontSize="11" key={day.date} x={x(index)} y="222">
              {dayLabel(day.date, locale)}
            </text>
          ) : null,
        )}
        <path d={area((day) => day.metaSpend)} fill="#52a8ff22" />
        <polyline fill="none" points={line((day) => day.metaSpend, yMoney)} stroke="#52a8ff" strokeWidth="2.2" />
        <path d={area((day) => day.googleSpend)} fill="#f5a52418" />
        <polyline fill="none" points={line((day) => day.googleSpend, yMoney)} stroke="#f5a524" strokeWidth="2.2" />
        <polyline fill="none" points={line((day) => day.revenue, yMoney)} stroke="#3ecf71" strokeWidth="2.2" />
        <polyline fill="none" points={line((day) => day.organicRevenue, yMoney)} stroke="#c4c4c4" strokeWidth="2" />
        <polyline fill="none" points={settled.join(" ")} stroke="#8b8b8b" strokeWidth="1.6" />
        <polyline fill="none" opacity="0.35" points={lag.join(" ")} stroke="#8b8b8b" strokeWidth="1.6" />
      </svg>
      <details>
        <summary>{copy.viewData}</summary>
        <table>
          <thead>
            <tr>
              <th>{copy.range}</th>
              <th>{copy.meta}</th>
              <th>{copy.google}</th>
              <th>{copy.revenue}</th>
              <th>{copy.organic}</th>
              <th>{copy.searchClicks}</th>
            </tr>
          </thead>
          <tbody>
            {data.days.map((day) => (
              <tr key={day.date}>
                <td>
                  {dayLabel(day.date, locale)}
                  {day.searchLag ? ` (${copy.lag})` : ""}
                </td>
                <td>{day.metaSpend === null ? "—" : money(day.metaSpend, "USD")}</td>
                <td>{day.googleSpend === null ? "—" : money(day.googleSpend, "USD")}</td>
                <td>{day.revenue === null ? "—" : money(day.revenue, "USD")}</td>
                <td>{day.organicRevenue === null ? "—" : money(day.organicRevenue, "USD")}</td>
                <td>{day.searchClicks === null ? "—" : formatCount(day.searchClicks)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

function spendValue(data: AdsDashboard, unavailable: string) {
  if (data.mode === "sample" && data.spendUsd !== null) return money(data.spendUsd, "USD");
  const metaLive = data.sources.find((source) => source.id === "meta")?.state === "live";
  const googleLive = data.sources.find((source) => source.id === "google")?.state === "live";
  if (!metaLive || !googleLive) return unavailable;
  if (data.spendUsd !== null) return money(data.spendUsd, "USD");
  if (data.spendLines.length > 0) return data.spendLines.map((line) => money(line.amount, line.currency)).join(" + ");
  return unavailable;
}

function spendHint(data: AdsDashboard, copy: ReturnType<typeof adsCopy>, sample: boolean) {
  if (sample) return copy.sampleHint;
  if (data.fxRate && data.channels.some((row) => row.id === "meta" && row.spend?.currency === "GBP"))
    return copy.metaFx;
  if (data.spendLines.length > 1 && data.spendUsd === null) return copy.separate;
  return null;
}

function roasHint(data: AdsDashboard, copy: ReturnType<typeof adsCopy>, sample: boolean) {
  if (sample)
    return `${copy.sampleHint} · ${money(data.revenue?.amount ?? 0, "USD")} / ${money(data.spendUsd ?? 0, "USD")}`;
  if (data.roas === null && data.spendLines.length > 1) return copy.separate;
  if (data.revenue && data.spendUsd)
    return `${money(data.revenue.amount, data.revenue.currency)} / ${money(data.spendUsd, "USD")}`;
  return null;
}

function spendSeries(data: AdsDashboard) {
  return data.days.map((day) => {
    if (day.metaSpend === null && day.googleSpend === null) return null;
    return (day.metaSpend ?? 0) + (day.googleSpend ?? 0);
  });
}

function channelRoas(row: ChannelRow | undefined) {
  if (!row?.spendUsd || !row.revenue || row.spendUsd === 0) return null;
  return row.revenue.amount / row.spendUsd;
}

function moneyText(value: Money | null, sample: boolean, unavailable: string, na: boolean) {
  if (na) return "—";
  if (!value) return sample ? "—" : unavailable;
  return money(value.amount, value.currency);
}

function spendCell(row: ChannelRow, unavailable: string, sample: boolean) {
  if (!row.spend) return sample ? "—" : unavailable;
  if (row.spend.currency !== "USD" && row.spendUsd !== null)
    return `${money(row.spend.amount, row.spend.currency)} (${money(row.spendUsd, "USD")})`;
  return money(row.spend.amount, row.spend.currency);
}

function countText(value: number | null, state: string, unavailable: string, sample: boolean) {
  if (value === null) return missing(state, unavailable, sample);
  return formatCount(value);
}

function blankOrUnavailable(sample: boolean, unavailable: string) {
  return sample ? "—" : unavailable;
}

function missing(state: string, unavailable: string, sample: boolean) {
  if (sample || state === "na") return "—";
  return unavailable;
}

function sourceState(data: AdsDashboard, id: SourceId) {
  return data.sources.find((source) => source.id === id)?.state ?? "not-configured";
}

function money(amount: number, currency: string) {
  return new Intl.NumberFormat("en-US", { currency, maximumFractionDigits: 2, style: "currency" }).format(amount);
}

function formatCount(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatRatio(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 1, style: "percent" }).format(value);
}

function clock(iso: string, locale: AdsLocale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
    timeZoneName: "short",
  }).format(new Date(iso));
}

function dayLabel(iso: string, locale: AdsLocale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en-US", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}
