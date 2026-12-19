import { useCallback, useEffect, useRef, useState } from "react";

import { Calendar, CheckSquare, DollarSign, Hash, Tag, Type } from "lucide-react";

import {
  type CellSaveStatus,
  type ColumnFilter,
  DashboardCard,
  EmptyState,
  formatCurrency,
  type RecordColumn,
  RecordTable,
} from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

type AccountRecord = {
  id: string;
  name: string;
  stage: "Active" | "Trial" | "Paused" | "At risk";
  seats: number;
  mrr: number;
  renewalDate: string;
  verified: boolean;
  region: string;
};

const initialRecords: AccountRecord[] = [
  {
    id: "ACC-101",
    name: "Northwind Logistics",
    stage: "Active",
    seats: 48,
    mrr: 4800,
    renewalDate: "2026-08-15",
    verified: true,
    region: "North America",
  },
  {
    id: "ACC-102",
    name: "Fjord Analytics",
    stage: "Trial",
    seats: 12,
    mrr: 1200,
    renewalDate: "2026-06-01",
    verified: false,
    region: "Europe",
  },
  {
    id: "ACC-103",
    name: "Cinder Health",
    stage: "Active",
    seats: 96,
    mrr: 9600,
    renewalDate: "2026-11-30",
    verified: true,
    region: "North America",
  },
  {
    id: "ACC-104",
    name: "Kestrel Robotics",
    stage: "At risk",
    seats: 24,
    mrr: 2400,
    renewalDate: "2026-05-18",
    verified: true,
    region: "Asia-Pacific",
  },
  {
    id: "ACC-105",
    name: "Bramble Commerce",
    stage: "Paused",
    seats: 8,
    mrr: 640,
    renewalDate: "2026-09-10",
    verified: false,
    region: "Europe",
  },
];

const stageOptions = [
  { value: "Active", tone: "green" as const },
  { value: "Trial", tone: "blue" as const },
  { value: "Paused", tone: "gray" as const },
  { value: "At risk", tone: "red" as const },
];

const columns: RecordColumn<AccountRecord>[] = [
  {
    id: "name",
    header: "Account",
    icon: Type,
    type: "text",
    accessor: (row) => row.name,
    width: 210,
    editable: true,
    aggregate: "count",
  },
  {
    id: "stage",
    header: "Stage",
    icon: Tag,
    type: "tag",
    accessor: (row) => row.stage,
    width: 130,
    editable: true,
    options: stageOptions,
  },
  {
    id: "seats",
    header: "Seats",
    icon: Hash,
    type: "number",
    accessor: (row) => row.seats,
    width: 110,
    editable: true,
    inputType: "numeric",
    aggregate: "sum",
  },
  {
    id: "mrr",
    header: "MRR",
    icon: DollarSign,
    type: "currency",
    accessor: (row) => row.mrr,
    width: 130,
    editable: true,
    format: (v) => formatCurrency(v),
    aggregate: "sum",
  },
  {
    id: "renewalDate",
    header: "Renewal",
    icon: Calendar,
    type: "date",
    accessor: (row) => row.renewalDate,
    width: 130,
    editable: true,
  },
  {
    id: "verified",
    header: "Verified",
    icon: CheckSquare,
    type: "boolean",
    accessor: (row) => row.verified,
    width: 110,
    editable: true,
  },
  {
    id: "region",
    header: "Region",
    icon: Type,
    type: "text",
    accessor: (row) => row.region,
    width: 140,
    editable: false,
  },
];

export function RecordTableExample() {
  const [rows, setRows] = useState<AccountRecord[]>(initialRecords);
  const [filters, setFilters] = useState<ColumnFilter[]>([]);
  const [hiddenColumns, setHiddenColumns] = useState<string[]>(["region"]);
  const [cellStatus, setCellStatus] = useState<Record<string, CellSaveStatus>>({});
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  const setStatusBriefly = useCallback((key: string, next: CellSaveStatus, clearAfterMs?: number) => {
    const prev = timersRef.current.get(key);
    if (prev) clearTimeout(prev);
    setCellStatus((current) => ({ ...current, [key]: next }));
    if (clearAfterMs) {
      const id = setTimeout(() => {
        setCellStatus((current) => {
          const copy = { ...current };
          delete copy[key];
          return copy;
        });
        timersRef.current.delete(key);
      }, clearAfterMs);
      timersRef.current.set(key, id);
    }
  }, []);

  const handleCellCommit = useCallback(
    (rowId: string, columnId: string, rawValue: string | boolean) => {
      const key = `${rowId}:${columnId}`;
      const previous = rows.find((r) => r.id === rowId);
      if (!previous) return;

      if (columnId === "name" && String(rawValue).trim().length === 0) {
        setStatusBriefly(key, "error", 2000);
        toast({ title: "Account name is required", type: "error" });
        return;
      }
      if (columnId === "seats" || columnId === "mrr") {
        const parsed = Number(String(rawValue).replace(/[\s,$]/g, ""));
        if (Number.isNaN(parsed) || parsed < 0) {
          setStatusBriefly(key, "error", 2000);
          toast({ title: "Enter a non-negative number", type: "error" });
          return;
        }
        setRows((current) => current.map((row) => (row.id === rowId ? { ...row, [columnId]: parsed } : row)));
      } else {
        setRows((current) => current.map((row) => (row.id === rowId ? { ...row, [columnId]: rawValue } : row)));
      }

      setStatusBriefly(key, "saving");
      const id = setTimeout(() => {
        setStatusBriefly(key, "saved", 1200);
      }, 220);
      timersRef.current.set(key, id);
    },
    [rows, setStatusBriefly],
  );

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setRows(initialRecords);
            setFilters([]);
            setHiddenColumns(["region"]);
          }}
        >
          Reset fixture
        </Button>
      </div>
      <DashboardCard density="compact" className="overflow-hidden p-0">
        <div className="flex h-72 flex-col">
          <RecordTable
            data={rows}
            getRowId={(row) => row.id}
            columns={columns}
            filters={filters}
            onFiltersChange={setFilters}
            hiddenColumns={hiddenColumns}
            onHiddenColumnsChange={setHiddenColumns}
            cellStatus={cellStatus}
            onCellCommit={handleCellCommit}
            onRowOpen={(rowId) => {
              const row = rows.find((r) => r.id === rowId);
              if (row)
                toast({ title: row.name, description: `${row.stage} · ${formatCurrency(row.mrr)}`, type: "info" });
            }}
            rowMenu={(target) => (
              <>
                <RecordTable.MenuItem
                  onSelect={() => {
                    toast({
                      title: `Selected ${target.rowIds.length} ${target.rowIds.length === 1 ? "row" : "rows"}`,
                      description: target.rowIds.join(", "),
                      type: "info",
                    });
                  }}
                >
                  Inspect selection ({target.rowIds.length})
                </RecordTable.MenuItem>
                <RecordTable.MenuSeparator />
                <RecordTable.MenuItem
                  variant="danger"
                  onSelect={() => {
                    setRows((current) => current.filter((row) => !target.rowIds.includes(row.id)));
                    toast({ title: `Removed ${target.rowIds.length} row(s)`, type: "info" });
                  }}
                >
                  Remove from demo
                </RecordTable.MenuItem>
              </>
            )}
            aria-label="Illustrative accounts"
            empty={
              <EmptyState
                title="No matching accounts."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setRows(initialRecords);
                      setFilters([]);
                    }}
                  >
                    Restore examples
                  </Button>
                }
              />
            }
          />
        </div>
      </DashboardCard>
    </div>
  );
}
