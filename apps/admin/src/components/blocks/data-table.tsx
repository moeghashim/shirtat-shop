import type { ReactNode } from "react";

import type { ReactTable, RowData } from "@tanstack/react-table";

import { cn } from "cn";
import { ArrowDown, ArrowUp, ArrowUpDown, Ellipsis } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { DataTableFeatures } from "@/lib/data-table-features";

/** Presentation contract for a caller-owned TanStack Table v9 instance. */
export interface DataTableProps<T extends RowData> {
  /** Create with dataTableFeatures. The caller owns data, columns, sorting and pagination state. */
  table: ReactTable<DataTableFeatures, T>;
  /** Accessible table name and pagination landmark prefix. */
  label: string;
  /** Empty content, including any route-owned recovery action. Defaults to “No results.” */
  empty?: ReactNode;
  /** Show Previous/Next controls and row counts. Disable for caller-owned pagination. Defaults to true. */
  pagination?: boolean;
  /** Reflow into labelled fields below sm, or retain a locally scrolling table. Defaults to reflow. */
  mobile?: "reflow" | "scroll";
  /** Plain labels keyed by column ID for mobile fields and sorting. Falls back to string header, then ID. */
  columnLabels?: Record<string, string>;
  /** Optional actions for each mobile record. */
  rowActions?: (row: T) => readonly { label: string; onSelect: () => void }[];
  /** Additional layout classes on the outer container. */
  className?: string;
}

/**
 * Shared sortable table with pagination, an empty state and labelled mobile fields.
 * Derived from the existing TaskRows renderer, Products pagination and Infrastructure reflow.
 * Use non-interactive column headers: this block supplies sort buttons for sortable leaf columns.
 * Configure server sorting/pagination on the supplied instance; no fetching or route behavior lives here.
 */
export function DataTable<T extends RowData>({
  table,
  label,
  empty = "No results.",
  pagination = true,
  mobile = "reflow",
  columnLabels,
  rowActions,
  className,
}: DataTableProps<T>) {
  const reflow = mobile === "reflow";
  const rows = table.getRowModel().rows;
  const { pageIndex, pageSize } = table.state.pagination;
  const total = table.getRowCount();
  const columnLabel = (id: string) => {
    const header = table.getColumn(id)?.columnDef.header;
    return columnLabels?.[id] ?? (typeof header === "string" ? header : id);
  };

  return (
    <div className={cn("min-w-0 space-y-3", className)}>
      <div className="bg-card overflow-hidden rounded-xl border">
        <div
          className={cn(
            !reflow &&
              "max-sm:after:from-card max-sm:[&_tr>:first-child]:bg-card relative max-sm:after:pointer-events-none max-sm:after:absolute max-sm:after:inset-y-0 max-sm:after:right-0 max-sm:after:w-5 max-sm:after:bg-linear-to-l max-sm:after:to-transparent max-sm:[&_tr>:first-child]:sticky max-sm:[&_tr>:first-child]:left-0 max-sm:[&_tr>:first-child]:z-10",
          )}
        >
          <Table aria-label={label} role="table" className={cn(reflow && "block sm:table")}>
            <TableHeader role="rowgroup" className={cn(reflow && "block sm:table-header-group")}>
              {table.getHeaderGroups().map((group) => (
                <TableRow
                  key={group.id}
                  role="row"
                  className={cn("hover:bg-transparent", reflow && "flex flex-wrap sm:table-row")}
                >
                  {group.headers.map((header) => {
                    const sorted = header.column.getIsSorted();
                    const sortable = !header.isPlaceholder && !header.subHeaders.length && header.column.getCanSort();
                    const sortPresentation = {
                      asc: { Icon: ArrowUp, ariaSort: "ascending" as const },
                      desc: { Icon: ArrowDown, ariaSort: "descending" as const },
                      none: { Icon: ArrowUpDown, ariaSort: "none" as const },
                    }[sorted || "none"];
                    const { Icon } = sortPresentation;
                    return (
                      <TableHead
                        key={header.id}
                        role="columnheader"
                        scope={header.colSpan > 1 ? "colgroup" : "col"}
                        colSpan={header.colSpan}
                        aria-sort={sortable ? sortPresentation.ariaSort : undefined}
                        className={cn(
                          "text-muted-foreground px-4 font-medium",
                          reflow && "flex items-center sm:table-cell",
                        )}
                      >
                        {!header.isPlaceholder &&
                          (sortable ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="-mx-2"
                              aria-label={`Sort by ${columnLabel(header.column.id)}`}
                              onClick={() => header.column.toggleSorting()}
                            >
                              <table.FlexRender header={header} />
                              <Icon className="size-3.5" aria-hidden="true" />
                            </Button>
                          ) : (
                            <table.FlexRender header={header} />
                          ))}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody role="rowgroup" className={cn(reflow && "block sm:table-row-group")}>
              {rows.length ? (
                rows.map((row) => (
                  <TableRow
                    key={row.id}
                    role="row"
                    data-state={table.state.rowSelection[row.id] ? "selected" : undefined}
                    className={cn("border-border", reflow && "grid grid-cols-2 gap-y-1 py-3 sm:table-row sm:py-0")}
                  >
                    {row.getVisibleCells().map((cell, index) => (
                      <TableCell
                        key={cell.id}
                        role="cell"
                        className={cn(
                          "px-4 py-2 align-middle",
                          reflow && "block min-w-0 wrap-anywhere whitespace-normal sm:table-cell",
                        )}
                      >
                        {reflow && (
                          <span aria-hidden="true" className="text-muted-foreground mb-1 block text-xs sm:hidden">
                            {columnLabel(cell.column.id)}
                          </span>
                        )}
                        {reflow && index === 0 && rowActions && (
                          <div className="float-right sm:hidden">
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={<Button variant="ghost" size="icon" aria-label={`Actions for ${row.id}`} />}
                              >
                                <Ellipsis />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent>
                                {rowActions(row.original).map((action) => (
                                  <DropdownMenuItem key={action.label} onClick={action.onSelect}>
                                    {action.label}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        )}
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow role="row" className={cn(reflow && "block sm:table-row")}>
                  <TableCell
                    role="cell"
                    colSpan={Math.max(1, table.getVisibleLeafColumns().length)}
                    className={cn(
                      "text-muted-foreground h-24 p-4 text-center whitespace-normal",
                      reflow && "block content-center sm:table-cell",
                    )}
                  >
                    {empty}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      {pagination && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted-foreground text-sm tabular-nums" role="status">
            {rows.length ? pageIndex * pageSize + 1 : 0}–{rows.length ? pageIndex * pageSize + rows.length : 0} of{" "}
            {total} rows
          </p>
          <nav aria-label={`${label} pages`} className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
            >
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
              Next
            </Button>
          </nav>
        </div>
      )}
    </div>
  );
}
