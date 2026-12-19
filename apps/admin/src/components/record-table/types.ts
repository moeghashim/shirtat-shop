/* Types for RecordTable. */

import type { ReactNode } from "react";

import type { LucideIcon } from "lucide-react";

import type { TagTone } from "./cells";

export type IconT = LucideIcon;

export type ColumnType = "text" | "number" | "currency" | "domain" | "person" | "tag" | "date" | "boolean";

export type Aggregate = "none" | "count" | "empty" | "filled" | "percentFilled" | "sum" | "avg" | "min" | "max";

export type CellValue = string | number | boolean | null | undefined;

export type ColumnOption = { value: string; label?: string; tone?: TagTone };

/** Column definition for RecordTable. */
export type RecordColumn<T> = {
  /** Unique column identifier. */
  id: string;
  /** Visible column heading. */
  header: string;
  /** Optional Lucide icon shown beside the column heading. */
  icon?: IconT;
  /** Data type controlling formatting, filtering, alignment and editor kind. */
  type: ColumnType;
  /** Extracts the raw cell value from a row. */
  accessor: (row: T) => CellValue;
  /** Fixed pixel width of the column (defaults to 150). */
  width?: number;
  /** Whether the cell can be edited inline. */
  editable?: boolean;
  /** Default aggregate shown in the totals footer row. */
  aggregate?: Aggregate;
  /** Options for tag and person columns; gives a searchable picker when editing. */
  options?: ColumnOption[];
  /** Custom rendering of the cell. Default follows `type`. */
  cell?: (row: T) => ReactNode;
  /** Number format for number/currency and sums. */
  format?: (value: number) => string;
  /** Extra content on the right of the column header. */
  headerAddon?: ReactNode;
  /** Extra menu items at the bottom of the column header menu. */
  menuItems?: ReactNode;
  /** Keyboard and validation when editing. Default follows `type`. */
  inputType?: InputKind;
};

/** Reference to a specific cell by row and column identifier. */
export type CellRef = { rowId: string; columnId: string };

export type InputKind = "text" | "email" | "tel" | "url" | "numeric" | "decimal";

/** Active column sort state, or null when unsorted. */
export type SortState = { columnId: string; direction: "asc" | "desc" } | null;

export type FilterOperator =
  | "contains"
  | "notContains"
  | "is"
  | "isNot"
  | "gt"
  | "lt"
  | "eq"
  | "empty"
  | "notEmpty"
  | "isTrue"
  | "isFalse";

/** Active per-column filter predicate. */
export type ColumnFilter = {
  id: string;
  columnId: string;
  operator: FilterOperator;
  value: string;
};

/** What a right-click menu applies to. */
export type RowMenuTarget = {
  /** The row that was right-clicked. */
  rowId: string;
  /**
   * The rows the actions apply to: the whole selection if the row is selected, otherwise
   * only the row itself.
   */
  rowIds: string[];
  /** The column under the pointer, or null (the checkbox column). */
  columnId: string | null;
};

/** Per-cell save status indicator. */
export type CellSaveStatus = "saving" | "saved" | "error";

/** Props for the RecordTable block. */
export type RecordTableProps<T> = {
  /** Rows to display. */
  data: T[];
  /** Stable unique identifier for each row. */
  getRowId: (row: T) => string;
  /** Column definitions. The first column is always pinned as the record title. */
  columns: RecordColumn<T>[];
  /** Controlled selected row ids. */
  selection?: string[];
  /** Initial selected row ids (uncontrolled). */
  defaultSelection?: string[];
  /** Called when row selection changes. */
  onSelectionChange?: (ids: string[]) => void;
  /** Controlled active cell reference. */
  activeCell?: CellRef | null;
  /** Initial active cell reference (uncontrolled). */
  defaultActiveCell?: CellRef | null;
  /** Called when the active cell changes. */
  onActiveCellChange?: (cell: CellRef | null) => void;
  /** Called when an inline cell edit is committed. */
  onCellCommit?: (rowId: string, columnId: string, value: string | boolean) => void;
  /** The title chip in the first column was pressed (or Enter on it). */
  onRowOpen?: (rowId: string) => void;
  /** A cell that is not edited inline was opened. */
  onCellOpen?: (rowId: string, columnId: string) => void;
  /** The row shown in an open sheet is highlighted. */
  openRowId?: string | null;
  /**
   * Right-click menu on rows (also long press and Shift+F10). Return
   * RecordTable.MenuItem elements; the table owns the menu and its position.
   */
  rowMenu?: (target: RowMenuTarget) => ReactNode;
  /**
   * Save status per cell, key "rowId:columnId". "saving" shows a dot
   * (after 150ms), "saved" a check mark that draws in and fades out,
   * "error" highlights the cell and shows an error icon.
   */
  cellStatus?: Record<string, CellSaveStatus>;
  /**
   * Shown instead of the rows when there are none to show: an empty table,
   * or a filter with no matches. Give a heading, one line and the action.
   */
  empty?: ReactNode;
  /**
   * "Filter" in the column menu. Return true when the page handles it itself (for
   * example a page that filters on the server); otherwise the table's
   * own filter opens.
   */
  onColumnFilter?: (columnId: string) => boolean;
  /** Content of the last column header, typically a "+ Add column" menu. */
  addColumn?: ReactNode;
  /** Order of column ids. The first column is always pinned first. */
  columnOrder?: string[];
  /** Initial column order (uncontrolled). */
  defaultColumnOrder?: string[];
  /** Called when columns are reordered. */
  onColumnOrderChange?: (order: string[]) => void;
  /** Controlled hidden column ids. */
  hiddenColumns?: string[];
  /** Initial hidden column ids (uncontrolled). */
  defaultHiddenColumns?: string[];
  /** Called when hidden columns change. */
  onHiddenColumnsChange?: (ids: string[]) => void;
  /** Controlled sort state. */
  sort?: SortState;
  /** Initial sort state (uncontrolled). */
  defaultSort?: SortState;
  /** Called when sort changes. */
  onSortChange?: (sort: SortState) => void;
  /** Controlled column filters. */
  filters?: ColumnFilter[];
  /** Initial column filters (uncontrolled). */
  defaultFilters?: ColumnFilter[];
  /** Called when column filters change. */
  onFiltersChange?: (filters: ColumnFilter[]) => void;
  /** Optional className on the table root container. */
  className?: string;
  /** Accessible name for the grid. */
  "aria-label"?: string;
  /** Visible table chrome. Defaults to English. */
  labels?: import("./labels").RecordTableLabels;
  /** Optional slot children: RecordTable.Toolbar, RecordTable.HeaderExtra, RecordTable.Footer. */
  children?: ReactNode;
};
