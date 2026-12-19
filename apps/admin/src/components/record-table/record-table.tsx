/*
 * RecordTable: spreadsheet-style table for records with inline editing,
 * per-column filters, sorting, column drag/hide with a pinned first column,
 * drag-to-select, totals row, right-click row menu, cell save status, and
 * row virtualization inside a real <table role="grid">.
 */

import {
  Children,
  type ComponentProps,
  isValidElement,
  type KeyboardEvent,
  type ReactElement,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { Menu, MenuContent, MenuContextTrigger, MenuItem, MenuSeparator } from "@ui-sdk/react/menu";
import { createPopoverController, Popover, PopoverContent } from "@ui-sdk/react/popover";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area";
import { AlertCircle, ChevronDown, Pencil } from "lucide-react";

import { useDragSelect } from "./drag-select";
import { FilterBar, FilterEditor } from "./filters";
import { AggregateRow } from "./footer";
import { type HeaderAction, HeaderCell, HiddenColumnsMenu } from "./header";
import { prefersTouch, useControllableState, useReducedMotion } from "./hooks";
import { RECORD_TABLE_LABELS_EN, RecordTableLabelsContext } from "./labels";
import { cx, isEmpty, isNum, kindOf, matches, REC_PIN_CHECK, REC_PIN_TITLE, textEditable, valueless } from "./logic";
import { OptionPicker } from "./option-picker";
import { DefaultCell, Icon, RowCheck, TextEditor } from "./parts";
import { useColumnReorder } from "./reorder";
import type {
  Aggregate,
  CellRef,
  ColumnFilter,
  RecordColumn,
  RecordTableProps,
  RowMenuTarget,
  SortState,
} from "./types";
import { useRowVirtualizer, VirtualRows } from "./virtual";
import "./record-table.css";

export { Avatar, DomainChip, PersonChip, TagPill, type TagTone } from "./cells";
export { inputPropsFor } from "./logic";
export type * from "./types";

/* ───────────── slots & menu items ───────────── */

function Toolbar({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
/** Extra row under the column headers; children receives the column id and returns the cell content. */
const HeaderExtra: (props: { children: (columnId: string) => ReactNode }) => null = () => null;
function Footer({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** Menu item styled for RecordTable row and column menus. */
export function RecordMenuItem({
  className,
  variant,
  ...props
}: Omit<ComponentProps<typeof MenuItem>, "className"> & { className?: string; variant?: "default" | "danger" }) {
  return (
    <MenuItem
      className={cx("rec-item", className)}
      data-variant={variant === "danger" ? "danger" : undefined}
      {...props}
    />
  );
}

/** Menu separator styled for RecordTable row and column menus. */
export function RecordMenuSeparator({
  className,
  ...props
}: Omit<ComponentProps<typeof MenuSeparator>, "className"> & { className?: string }) {
  return <MenuSeparator className={cx("rec-sep", className)} {...props} />;
}

/* ───────────── root ───────────── */

type Editing = { rowId: string; columnId: string; initial: string };

function RecordTableRoot<T>({
  data,
  getRowId,
  columns: allColumns,
  columnOrder: orderProp,
  defaultColumnOrder,
  onColumnOrderChange,
  hiddenColumns: hiddenProp,
  defaultHiddenColumns = [],
  onHiddenColumnsChange,
  sort: sortProp,
  defaultSort = null,
  onSortChange,
  filters: filtersProp,
  defaultFilters = [],
  onFiltersChange,
  selection: selectionProp,
  defaultSelection = [],
  onSelectionChange,
  activeCell: activeProp,
  defaultActiveCell = null,
  onActiveCellChange,
  onCellCommit,
  onRowOpen,
  onCellOpen,
  openRowId,
  rowMenu,
  empty,
  onColumnFilter,
  cellStatus,
  addColumn,
  className,
  "aria-label": ariaLabel = "Records",
  labels = RECORD_TABLE_LABELS_EN,
  children,
}: RecordTableProps<T>) {
  const reducedMotion = useReducedMotion();
  const [committedSelection, setSelection] = useControllableState({
    value: selectionProp,
    defaultValue: defaultSelection,
    onChange: onSelectionChange,
  });
  const [dragSelection, setDragSelection] = useState<string[] | null>(null);
  const selection = dragSelection ?? committedSelection;
  const [active, setActive] = useControllableState<CellRef | null>({
    value: activeProp,
    defaultValue: defaultActiveCell,
    onChange: onActiveCellChange,
  });
  const [order, setOrder] = useControllableState<string[]>({
    value: orderProp,
    defaultValue: defaultColumnOrder ?? allColumns.map((c) => c.id),
    onChange: onColumnOrderChange,
  });
  const [hidden, setHidden] = useControllableState<string[]>({
    value: hiddenProp,
    defaultValue: defaultHiddenColumns,
    onChange: onHiddenColumnsChange,
  });
  const [sort, setSort] = useControllableState<SortState>({
    value: sortProp,
    defaultValue: defaultSort,
    onChange: onSortChange,
  });
  const [filters, setFilters] = useControllableState<ColumnFilter[]>({
    value: filtersProp,
    defaultValue: defaultFilters,
    onChange: onFiltersChange,
  });
  const [editing, setEditing] = useState<Editing | null>(null);
  const touchWasActiveRef = useRef<string | null>(null);
  const [aggs, setAggs] = useState<Record<string, Aggregate>>({});
  const [filterPop] = useState(() => createPopoverController<{ columnId: string; filterId?: string }>());
  const rootRef = useRef<HTMLDivElement>(null);
  const instructionsId = useId();

  /* ── columns ── */

  const pinned = allColumns[0];
  const fullOrder = [
    ...order.filter((id) => allColumns.some((c) => c.id === id)),
    ...allColumns.map((c) => c.id).filter((id) => !order.includes(id)),
  ].filter((id) => id !== pinned?.id);
  const movable = fullOrder.filter((id) => !hidden.includes(id));
  const byId = (id: string) => allColumns.find((c) => c.id === id);

  const commitVisible = (next: string[]) => {
    const queue = [...next];
    setOrder(fullOrder.map((id) => (hidden.includes(id) ? id : (queue.shift() ?? id))));
  };
  const columnLabels = Object.fromEntries(allColumns.map((c) => [c.id, c.header]));
  const {
    state: dragState,
    order: draftOrder,
    reorder,
  } = useColumnReorder({
    value: movable,
    labels: columnLabels,
    offset: pinned ? 1 : 0,
    onCommit: commitVisible,
  });
  const columns = [...(pinned ? [pinned] : []), ...draftOrder.map(byId).filter((c): c is RecordColumn<T> => !!c)];
  const hiddenCols = allColumns.filter((c) => c !== pinned && hidden.includes(c.id));

  const openFilter = (columnId: string, anchor: Element | null, filterId?: string) => {
    requestAnimationFrame(() => {
      void filterPop.open({
        payload: { columnId, filterId },
        anchor: anchor ?? undefined,
      });
    });
  };

  const onHeaderAction = (c: RecordColumn<T>, action: HeaderAction) => {
    const i = movable.indexOf(c.id);
    if (action === "asc" || action === "desc") setSort({ columnId: c.id, direction: action });
    else if (action === "clear-sort") setSort(null);
    else if (action === "filter") {
      if (onColumnFilter?.(c.id)) return;
      openFilter(c.id, rootRef.current?.querySelector(`[data-th="${c.id}"]`) ?? null);
    } else if (action === "hide") setHidden([...hidden, c.id]);
    else if (action === "left" && i > 0) reorder.move(c.id, i - 1);
    else if (action === "right" && i >= 0 && i < movable.length - 1) reorder.move(c.id, i + 1);
  };

  /* ── slots ── */

  const slots = Children.toArray(children).filter(isValidElement) as ReactElement<{
    children: ReactNode | ((id: string) => ReactNode);
  }>[];
  const toolbar = slots.find((s) => s.type === Toolbar);
  const headerExtra = slots.find((s) => s.type === HeaderExtra)?.props.children as
    | ((id: string) => ReactNode)
    | undefined;
  const footer = slots.find((s) => s.type === Footer);

  /* ── rows ── */

  const rows = useMemo(() => {
    const live = filters.filter((f) => valueless.has(f.operator) || f.value.trim());
    const filtered = live.length
      ? data.filter((r) =>
          live.every((f) => {
            const c = allColumns.find((x) => x.id === f.columnId);
            return c ? matches(r, c, f) : true;
          }),
        )
      : data;
    if (!sort) return filtered;
    const col = allColumns.find((c) => c.id === sort.columnId);
    if (!col) return filtered;
    const sign = sort.direction === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const va = col.accessor(a);
      const vb = col.accessor(b);
      if (isEmpty(va) && isEmpty(vb)) return 0;
      if (isEmpty(va)) return 1;
      if (isEmpty(vb)) return -1;
      if (typeof va === "number" && typeof vb === "number") return (va - vb) * sign;
      if (col.type === "date") {
        const ta = Date.parse(String(va));
        const tb = Date.parse(String(vb));
        if (Number.isFinite(ta) && Number.isFinite(tb)) return (ta - tb) * sign;
      }
      return String(va).localeCompare(String(vb), "en-US") * sign;
    });
  }, [data, allColumns, sort, filters]);

  const ids = useMemo(() => rows.map(getRowId), [rows, getRowId]);
  const rowIndex = useMemo(() => new Map(ids.map((id, i) => [id, i])), [ids]);
  const selSet = new Set(selection);
  const allOn = rows.length > 0 && selection.length >= rows.length && ids.every((id) => selSet.has(id));
  const someOn = selection.length > 0 && ids.some((id) => selSet.has(id));

  /* ── drag to select, right-click menu ── */

  const dragSelect = useDragSelect({
    ids: () => ids,
    selection: () => selection,
    setSelection,
    preview: setDragSelection,
    viewport: () => rootRef.current?.querySelector(".rec-viewport") ?? null,
  });

  const [menuTarget, setMenuTarget] = useState<RowMenuTarget | null>(null);
  const targetFor = (rowId: string, columnId: string | null) => ({
    rowId,
    columnId,
    rowIds: selSet.has(rowId) ? ids.filter((id) => selSet.has(id)) : [rowId],
  });
  const onContextMenuCapture = (e: ReactMouseEvent) => {
    const el = e.target instanceof Element ? e.target : null;
    const tr = el?.closest<HTMLElement>("tr[data-row-id]");
    if (!tr?.dataset.rowId || el?.closest("input, textarea")) {
      e.stopPropagation();
      return;
    }
    const col = el?.closest<HTMLElement>("[data-col]")?.dataset.col ?? null;
    setMenuTarget(targetFor(tr.dataset.rowId, col));
  };
  const onKeyDownCapture = (e: KeyboardEvent) => {
    if (!((e.shiftKey && e.key === "F10") || e.key === "ContextMenu")) return;
    if (!active) {
      e.stopPropagation();
      return;
    }
    e.preventDefault();
    setMenuTarget(targetFor(active.rowId, active.columnId));
    // macOS browsers do not synthesize a `contextmenu` event on Shift+F10; dispatch it so MenuContextTrigger opens via keyboard.
    if (e.target instanceof HTMLElement) {
      e.target.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 0 }));
    }
  };
  const aIdx = active
    ? {
        r: rowIndex.get(active.rowId) ?? -1,
        c: columns.findIndex((c) => c.id === active.columnId),
      }
    : null;

  // The active cell can disappear (row filtered out or removed, column hidden); keep a tab stop.
  const activeShown = aIdx !== null && aIdx.r >= 0 && aIdx.c >= 0;

  const { virtual, connect } = useRowVirtualizer({
    count: rows.length,
    keepIndex: aIdx && aIdx.r >= 0 ? aIdx.r : null,
  });

  const focusCell = (r: number, c: number) => {
    const rr = Math.max(0, Math.min(r, rows.length - 1));
    const cc = Math.max(0, Math.min(c, columns.length - 1));
    const rowId = ids[rr];
    const col = columns[cc];
    if (!rowId || !col) return;
    setActive({ rowId, columnId: col.id });
    virtual.scrollToIndex(rr);
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        rootRef.current?.querySelector<HTMLElement>(`[data-cell="${rr}:${cc}"]`)?.focus({ preventScroll: true }),
      ),
    );
  };

  const startEdit = (row: T, col: RecordColumn<T>, init?: string) => {
    const rowId = getRowId(row);
    if (!col.editable) {
      onCellOpen?.(rowId, col.id);
      return;
    }
    if (col.type === "boolean") {
      onCellCommit?.(rowId, col.id, !col.accessor(row));
      return;
    }
    const v = col.accessor(row);
    setEditing({
      rowId,
      columnId: col.id,
      initial: init ?? (isEmpty(v) ? "" : String(v)),
    });
  };

  const onCellKey = (e: KeyboardEvent, row: T, col: RecordColumn<T>, r: number, c: number) => {
    const k = e.key;
    if (k === "ArrowDown") focusCell(r + 1, c);
    else if (k === "ArrowUp") focusCell(r - 1, c);
    else if (k === "ArrowLeft") focusCell(r, c - 1);
    else if (k === "ArrowRight") focusCell(r, c + 1);
    else if (k === "Home") focusCell(r, 0);
    else if (k === "End") focusCell(r, columns.length - 1);
    else if (k === "Enter" && c === 0 && !col.editable && onRowOpen) onRowOpen(getRowId(row));
    else if (k === "Enter" || k === "F2" || (k === " " && col.type === "boolean")) startEdit(row, col);
    else if (k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && col.editable && textEditable(col.type))
      startEdit(row, col, k);
    else return;
    e.preventDefault();
  };

  const trailing = !!addColumn || hiddenCols.length > 0;
  const trailingWidth = (addColumn ? 160 : 0) + (hiddenCols.length ? 52 : 0);
  const total = 32 + columns.reduce((s, c) => s + (c.width ?? 150), 0) + (trailing ? trailingWidth : 0);
  const span = columns.length + 2 + (trailing ? 1 : 0);
  const grabbedKey = dragState.moving?.key ?? null;

  let headerCheckState: boolean | "indeterminate" = false;
  if (allOn) headerCheckState = true;
  else if (someOn) headerCheckState = "indeterminate";

  const scrollArea = (
    <ScrollArea className="rec-scroll">
      <ScrollAreaViewport className="rec-viewport" ref={connect}>
        <ScrollAreaContent>
          <table
            // biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: interactive spreadsheet grid on a real table
            role="grid"
            aria-label={ariaLabel}
            aria-rowcount={rows.length + 1}
            aria-colcount={columns.length + 1}
            className="rec-table"
            style={{ width: total }}
          >
            <colgroup>
              <col style={{ width: 32 }} />
              {columns.map((c) => (
                <col key={c.id} style={{ width: c.width ?? 150 }} />
              ))}
              {trailing && <col style={{ width: trailingWidth }} />}
              <col />
            </colgroup>
            <thead>
              <tr aria-rowindex={1}>
                <th className="rec-th rec-sticky" style={REC_PIN_CHECK}>
                  <span className="rec-checkcell">
                    <RowCheck
                      checked={headerCheckState}
                      label={labels.selectAll}
                      onChange={(on) =>
                        setSelection((s) => {
                          const n = new Set(s);
                          for (const id of ids) {
                            if (on) n.add(id);
                            else n.delete(id);
                          }
                          return [...n];
                        })
                      }
                    />
                  </span>
                </th>
                {columns.map((c, ci) => {
                  const isPinned = ci === 0;
                  const mi = ci - 1;
                  return (
                    <HeaderCell
                      key={c.id}
                      column={c}
                      pinned={isPinned}
                      index={mi}
                      last={mi === columns.length - 2}
                      sort={sort}
                      grabbed={!isPinned && reorder.moving(dragState, c.id)}
                      dragging={!isPinned && reorder.dragging(dragState, c.id)}
                      instructionsId={instructionsId}
                      thRef={
                        isPinned ? undefined : (el) => (el ? reorder.bind(el, { key: c.id, props: {} }) : undefined)
                      }
                      onAction={(a) => onHeaderAction(c, a)}
                      onGripPointerDown={(e) => reorder.pointerdown(e.nativeEvent, c.id)}
                      onGripKeyDown={(e) => {
                        if (reorder.keydown(e.nativeEvent, c.id)) e.preventDefault();
                      }}
                    />
                  );
                })}
                {trailing && (
                  <th className="rec-th" aria-label={labels.columns}>
                    <span className="rec-th-inner">
                      {addColumn}
                      <HiddenColumnsMenu
                        columns={hiddenCols}
                        onShow={(id) => setHidden(hidden.filter((h) => h !== id))}
                      />
                    </span>
                  </th>
                )}
                <td className="rec-th rec-fill" />
              </tr>
              {headerExtra && (
                <tr className="rec-extra">
                  <td className="rec-extra-cell rec-sticky" style={REC_PIN_CHECK} />
                  {columns.map((c, ci) => (
                    <th
                      key={c.id}
                      className={cx("rec-extra-cell", ci === 0 && "rec-sticky")}
                      style={ci === 0 ? REC_PIN_TITLE : undefined}
                    >
                      {headerExtra(c.id)}
                    </th>
                  ))}
                  {trailing && <td className="rec-extra-cell" />}
                  <td className="rec-extra-cell rec-fill" />
                </tr>
              )}
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr className="rec-emptyrow">
                  <td colSpan={span} className="rec-emptycell">
                    {empty ?? <p className="rec-empty-title">No rows</p>}
                  </td>
                </tr>
              )}
              <VirtualRows
                virtual={virtual}
                count={rows.length}
                span={span}
                renderRow={(ri) => {
                  const row = rows[ri];
                  if (row === undefined) return null;
                  const rowId = getRowId(row);
                  const sel = selSet.has(rowId);
                  return (
                    <tr
                      key={rowId}
                      data-ri={ri}
                      data-row-id={rowId}
                      data-ctx={menuTarget?.rowIds.includes(rowId) ? "" : undefined}
                      aria-rowindex={ri + 2}
                      aria-selected={sel}
                      className="rec-tr"
                      data-selected={sel ? "" : undefined}
                      data-open={openRowId === rowId ? "" : undefined}
                    >
                      <td
                        className="rec-td rec-sticky rec-checktd"
                        style={REC_PIN_CHECK}
                        onPointerDown={(e) => dragSelect.onPointerDown(e, ri)}
                      >
                        <span className="rec-checkcell">
                          <RowCheck
                            checked={sel}
                            label={`Select row ${ri + 1}`}
                            onChange={(on) => setSelection((s) => (on ? [...s, rowId] : s.filter((x) => x !== rowId)))}
                          />
                        </span>
                      </td>
                      {columns.map((col, ci) => {
                        const isActive = aIdx?.r === ri && aIdx?.c === ci;
                        const isEditing = editing?.rowId === rowId && editing.columnId === col.id;
                        const tabbable = isActive || (!activeShown && ri === 0 && ci === 0);
                        const v = col.accessor(row);
                        const status = cellStatus?.[`${rowId}:${col.id}`];
                        const rowTitle = allColumns[0]?.accessor(row);
                        const rowTitleLabel = isEmpty(rowTitle) ? "row" : String(rowTitle);
                        return (
                          <td
                            key={col.id}
                            data-col={col.id}
                            aria-colindex={ci + 2}
                            className={cx("rec-td", ci === 0 && "rec-sticky")}
                            style={ci === 0 ? REC_PIN_TITLE : undefined}
                            data-active={isActive && !isEditing ? "" : undefined}
                            data-editing={isEditing ? "" : undefined}
                            data-error={status === "error" && !isEditing ? "" : undefined}
                            data-col-grabbed={grabbedKey === col.id ? "" : undefined}
                          >
                            <button
                              type="button"
                              className="rec-cellbtn"
                              data-cell={`${ri}:${ci}`}
                              tabIndex={tabbable ? 0 : -1}
                              aria-label={`${col.header}: ${isEmpty(v) ? "empty" : String(v)}`}
                              onPointerDown={(e) => {
                                if (e.pointerType === "touch") {
                                  touchWasActiveRef.current = isActive ? `${rowId}:${col.id}` : null;
                                }
                              }}
                              onFocus={() => {
                                if (!isActive) setActive({ rowId, columnId: col.id });
                              }}
                              onClick={() => {
                                if (prefersTouch()) {
                                  const key = `${rowId}:${col.id}`;
                                  const wasActive = touchWasActiveRef.current === key;
                                  touchWasActiveRef.current = null;
                                  if (!wasActive) {
                                    setActive({ rowId, columnId: col.id });
                                    return;
                                  }
                                }
                                setActive({ rowId, columnId: col.id });
                                startEdit(row, col);
                              }}
                              onKeyDown={(e) => onCellKey(e, row, col, ri, ci)}
                            />
                            <div className={cx("rec-cell", isNum(col.type) && "rec-num")}>
                              {ci === 0 && onRowOpen ? (
                                <button
                                  type="button"
                                  tabIndex={-1}
                                  className="rec-title-chip"
                                  data-row-open={rowId}
                                  onClick={() => {
                                    setActive({ rowId, columnId: col.id });
                                    onRowOpen(rowId);
                                  }}
                                >
                                  <DefaultCell row={row} col={col} />
                                </button>
                              ) : (
                                <DefaultCell row={row} col={col} />
                              )}
                            </div>
                            {col.editable && !isEditing && col.type !== "boolean" && (
                              <span className="rec-edit-hint" aria-hidden="true">
                                <Icon icon={col.options ? ChevronDown : Pencil} size={12} />
                              </span>
                            )}
                            {status && !isEditing && (
                              <span className="rec-save" data-state={status} aria-hidden="true">
                                {status === "saved" && (
                                  <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden="true">
                                    <path d="M2.4 6.3 4.9 8.7 9.6 3.5" pathLength={1} />
                                  </svg>
                                )}
                                {status === "error" && <Icon icon={AlertCircle} size={12} />}
                              </span>
                            )}
                            {isEditing &&
                              (col.options ? (
                                <OptionPicker
                                  options={col.options}
                                  value={isEmpty(v) ? null : String(v)}
                                  variant={col.type === "person" ? "person" : "tag"}
                                  aria-label={col.header}
                                  onValueChange={(val) => {
                                    setEditing(null);
                                    onCellCommit?.(rowId, col.id, val);
                                    focusCell(ri, ci);
                                  }}
                                  onDismiss={() => {
                                    setEditing(null);
                                    focusCell(ri, ci);
                                  }}
                                />
                              ) : (
                                <TextEditor
                                  initial={editing.initial}
                                  kind={kindOf(col)}
                                  label={`${col.header} for ${rowTitleLabel}`}
                                  onDone={(val, move, viaBlur) => {
                                    setEditing(null);
                                    if (val !== null) onCellCommit?.(rowId, col.id, val);
                                    // A blur commit keeps the user's new focus target; Enter/Escape/Tab return to the grid.
                                    if (!viaBlur) focusCell(ri, move === "right" ? ci + 1 : ci);
                                  }}
                                />
                              ))}
                          </td>
                        );
                      })}
                      {trailing && <td className="rec-td" aria-hidden="true" />}
                      <td className="rec-td rec-fill" aria-hidden="true" />
                    </tr>
                  );
                }}
              />
              {footer && (
                <tr className="rec-addrow">
                  <td className="rec-td rec-sticky" style={REC_PIN_CHECK} aria-hidden="true" />
                  <td className="rec-td rec-sticky" style={REC_PIN_TITLE}>
                    {footer}
                  </td>
                  <td colSpan={columns.length + (trailing ? 1 : 0)} className="rec-td rec-fill" aria-hidden="true" />
                </tr>
              )}
            </tbody>
            <AggregateRow
              columns={columns}
              rows={rows}
              aggs={aggs}
              trailing={trailing}
              onChange={(id, kind) => setAggs((m) => ({ ...m, [id]: kind }))}
            />
          </table>
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical" className="rec-scrollbar">
        <ScrollAreaThumb className="rec-thumb" />
      </ScrollAreaScrollbar>
      <ScrollAreaScrollbar orientation="horizontal" className="rec-scrollbar">
        <ScrollAreaThumb className="rec-thumb" />
      </ScrollAreaScrollbar>
      <ScrollAreaCorner />
    </ScrollArea>
  );

  return (
    <RecordTableLabelsContext.Provider value={labels}>
      <div ref={rootRef} className={cx("rec-root", className)} data-reduced-motion={reducedMotion ? "" : undefined}>
        {toolbar}
        <FilterBar
          filters={filters}
          columns={allColumns}
          onEdit={(f, anchor) => openFilter(f.columnId, anchor, f.id)}
          onRemove={(id) => setFilters(filters.filter((x) => x.id !== id))}
          onClear={() => setFilters([])}
        />
        <Popover controller={filterPop}>
          <PopoverContent<{ columnId: string; filterId?: string }>
            className="rec-pop rec-filter-pop"
            align="start"
            sideOffset={4}
            initialFocus={prefersTouch() ? "none" : "[data-autofocus]"}
          >
            {(state) => {
              const p = state.payload;
              const c = p ? allColumns.find((x) => x.id === p.columnId) : undefined;
              if (!p || !c) return null;
              const existing = p.filterId ? filters.find((f) => f.id === p.filterId) : undefined;
              return (
                <FilterEditor
                  key={`${p.columnId}-${p.filterId ?? "new"}`}
                  column={c}
                  initial={existing}
                  onApply={(op, value) => {
                    const next: ColumnFilter = {
                      id: existing?.id ?? `f-${c.id}-${filters.length}-${value}`,
                      columnId: c.id,
                      operator: op,
                      value,
                    };
                    setFilters(existing ? filters.map((f) => (f.id === existing.id ? next : f)) : [...filters, next]);
                    filterPop.close();
                  }}
                />
              );
            }}
          </PopoverContent>
        </Popover>
        <p id={instructionsId} className="sr-only">
          {labels.instructions}
        </p>
        {rowMenu ? (
          <Menu
            onOpenChange={(open) => {
              if (!open) setMenuTarget(null);
            }}
          >
            <MenuContextTrigger
              className="rec-ctx"
              onContextMenuCapture={onContextMenuCapture}
              onKeyDownCapture={onKeyDownCapture}
            >
              {scrollArea}
            </MenuContextTrigger>
            <MenuContent className="rec-pop">{menuTarget && rowMenu(menuTarget)}</MenuContent>
          </Menu>
        ) : (
          scrollArea
        )}
      </div>
    </RecordTableLabelsContext.Provider>
  );
}

/** Spreadsheet-style record table with inline editing, filters, sorting, column reorder and virtualization. */
export const RecordTable = /* @__PURE__ */ Object.assign(RecordTableRoot, {
  Toolbar,
  HeaderExtra,
  Footer,
  MenuItem: RecordMenuItem,
  MenuSeparator: RecordMenuSeparator,
});
