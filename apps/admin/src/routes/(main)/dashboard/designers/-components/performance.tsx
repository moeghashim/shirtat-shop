import { useMemo, useState } from "react";

import { DashboardCard, SectionHeader } from "@/components/blocks";
import { CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import type { DesignersView, PerformanceRow } from "../../../../../../../../lib/admin-api/types.ts";
import type { DesignLocale } from "./copy";

const COLUMNS: { key: keyof PerformanceRow; label: string; money?: boolean }[] = [
  { key: "name", label: "Designer" },
  { key: "status", label: "Status" },
  { key: "code", label: "Code" },
  { key: "codeUses", label: "Code uses" },
  { key: "codeNet", label: "Code net", money: true },
  { key: "rate", label: "Tier / rate" },
  { key: "units60", label: "Units 60d" },
  { key: "net60", label: "Net 60d", money: true },
  { key: "unitsQtd", label: "Units QTD" },
  { key: "netQtd", label: "Net QTD", money: true },
  { key: "refunds", label: "Refunds", money: true },
  { key: "earnings", label: "Owed", money: true },
  { key: "pending", label: "Pending", money: true },
  { key: "payable", label: "Payable", money: true },
  { key: "designsSubmitted", label: "Designs" },
  { key: "designsLive", label: "Live" },
  { key: "designsRejected", label: "Rejected" },
  { key: "lastSignIn", label: "Last sign-in" },
  { key: "lastUpload", label: "Last upload" },
];

const usd = new Intl.NumberFormat("en-US", { currency: "USD", style: "currency" });

type Sort = { dir: 1 | -1; key: keyof PerformanceRow };

function ariaSort(sort: Sort, key: keyof PerformanceRow) {
  if (sort.key !== key) return "none" as const;
  return sort.dir === 1 ? ("ascending" as const) : ("descending" as const);
}

function arrow(sort: Sort, key: keyof PerformanceRow): string {
  if (sort.key !== key) return "";
  return sort.dir === 1 ? " ▲" : " ▼";
}

function cellText(row: PerformanceRow, column: (typeof COLUMNS)[number]): string {
  if (column.key === "name") return `${row.name}${row.handle ? ` (@${row.handle})` : ""}`;
  if (column.key === "code") return row.code || "—";
  if (column.key === "codeUses") return row.code ? String(row.codeUses) : "—";
  if (column.key === "codeNet") return row.code ? usd.format(row.codeNet) : "—";
  if (column.key === "rate") return row.status === "approved" ? `${row.tier} ${Math.round(row.rate * 100)}%` : "—";
  const value = row[column.key];
  if (column.money) return usd.format(Number(value));
  return String(value || "—");
}

export function Performance({ locale = "en", view }: { locale?: DesignLocale; view: DesignersView }) {
  const { rows, salesUnavailable } = view.performance;
  const sum = (key: keyof PerformanceRow) => rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);
  const totals: [string, string][] = [
    ["Approved designers", String(view.counts.approved)],
    ["Pending applications", String(view.counts.pending)],
    ["Units (60 days)", String(sum("units60"))],
    ["Net sales (60 days)", usd.format(sum("net60"))],
    ["Net sales (QTD)", usd.format(sum("netQtd"))],
    ["Refunds", usd.format(sum("refunds"))],
    ["Owed to designers", usd.format(sum("earnings"))],
    ["Payable now", usd.format(sum("payable"))],
    ["Designs live", `${sum("designsLive")} of ${sum("designsSubmitted")}`],
  ];
  return (
    <section
      aria-labelledby="performance-heading"
      className="grid min-w-0 grid-cols-1 gap-4"
      dir={locale === "ar" ? "rtl" : "ltr"}
      lang={locale}
    >
      <h2 className="text-base font-medium tracking-tight" id="performance-heading">
        {locale === "ar" ? "الأداء" : "Performance"}
      </h2>
      <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
        {totals.map(([label, value]) => (
          <div className="flex items-baseline justify-between gap-3 border-b pb-2" key={label}>
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="text-sm font-medium tabular-nums" dir="ltr">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {salesUnavailable ? (
        <p className="text-destructive text-sm">Sales data is unavailable right now; figures show 0.</p>
      ) : null}
      {rows.length ? (
        <div dir="ltr" lang="en">
          <PerformanceTable rows={rows} />
        </div>
      ) : null}
      <p className="text-muted-foreground text-xs" dir="ltr" lang="en">
        USD. Orders from the last 60 days (Shopify window); QTD is quarter-to-date within that window. Non-USD orders
        are converted at the order-date rate. Refunds are deducted. Pending = within the 30-day hold; payable = past it.
        Code uses count orders that applied the designer's code, including other products. They are not added to owed
        commission.
      </p>
    </section>
  );
}

function PerformanceTable({ rows }: { rows: PerformanceRow[] }) {
  const [sort, setSort] = useState<Sort>({ dir: -1, key: "net60" });
  const sorted = useMemo(
    () =>
      [...rows].sort((a, b) => {
        const x = a[sort.key];
        const y = b[sort.key];
        return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir;
      }),
    [rows, sort],
  );
  return (
    <DashboardCard density="compact">
      <SectionHeader level={3} title="Designers by sales" description="Select a column to sort." />
      <CardContent>
        <Table className="w-max min-w-full">
          <TableHeader>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableHead aria-sort={ariaSort(sort, column.key)} key={column.key}>
                  <button
                    className="min-h-6 cursor-pointer whitespace-nowrap"
                    onClick={() =>
                      setSort((s) => ({ dir: s.key === column.key && s.dir === -1 ? 1 : -1, key: column.key }))
                    }
                    type="button"
                  >
                    {column.label}
                    {arrow(sort, column.key)}
                  </button>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((row) => (
              <TableRow key={row.id}>
                {COLUMNS.map((column) => (
                  <TableCell className="whitespace-nowrap tabular-nums" key={column.key}>
                    {cellText(row, column)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </DashboardCard>
  );
}
