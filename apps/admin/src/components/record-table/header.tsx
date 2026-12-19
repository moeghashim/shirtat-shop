/*
 * Column header: grab handle to move the column, menu (sort, filter,
 * move, hide + the column's own options) and an optional extra.
 */

import type { KeyboardEvent, PointerEvent, Ref } from "react";

import { Menu, MenuContent, MenuGroup, MenuGroupLabel, MenuItem, MenuSeparator, MenuTrigger } from "@ui-sdk/react/menu";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, EyeOff, GripVertical, ListFilter, X } from "lucide-react";

import { useRecordTableLabels } from "./labels";
import { cx, isNum, REC_PIN_TITLE } from "./logic";
import { Icon } from "./parts";
import type { RecordColumn, SortState } from "./types";

export type HeaderAction = "asc" | "desc" | "clear-sort" | "filter" | "hide" | "left" | "right";

export function HeaderCell<T>({
  column: c,
  pinned,
  index,
  last,
  sort,
  grabbed,
  dragging,
  instructionsId,
  thRef,
  onAction,
  onGripPointerDown,
  onGripKeyDown,
}: {
  column: RecordColumn<T>;
  /** The title column: cannot be moved or hidden. */
  pinned: boolean;
  /** Position among the movable columns (0 = right after the title). */
  index: number;
  last: boolean;
  sort: SortState;
  grabbed: boolean;
  dragging: boolean;
  instructionsId: string;
  thRef?: Ref<HTMLTableCellElement>;
  onAction: (action: HeaderAction) => void;
  onGripPointerDown?: (event: PointerEvent<HTMLButtonElement>) => void;
  onGripKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const labels = useRecordTableLabels();
  const sorted = sort?.columnId === c.id ? sort.direction : null;
  let ariaSort: "ascending" | "descending" | undefined;
  if (sorted === "asc") ariaSort = "ascending";
  else if (sorted === "desc") ariaSort = "descending";

  return (
    <th
      ref={thRef}
      data-th={c.id}
      data-grabbed={grabbed ? "" : undefined}
      data-dragging={dragging ? "" : undefined}
      className={cx("rec-th", pinned && "rec-sticky")}
      style={pinned ? REC_PIN_TITLE : undefined}
      aria-sort={ariaSort}
    >
      <span className="rec-th-inner">
        {!pinned && (
          <button
            type="button"
            className="rec-grip"
            aria-label={labels.moveColumn(c.header)}
            aria-roledescription="movable column"
            aria-describedby={instructionsId}
            aria-pressed={grabbed}
            onPointerDown={(e) => {
              if (e.pointerType === "touch") return;
              onGripPointerDown?.(e);
            }}
            onKeyDown={onGripKeyDown}
          >
            <Icon icon={GripVertical} size={12} />
          </button>
        )}
        <Menu onAction={(v) => onAction(v as HeaderAction)}>
          <MenuTrigger className={cx("rec-th-btn", isNum(c.type) && "rec-num")}>
            {c.icon && <Icon icon={c.icon} className="rec-th-icon" />}
            <span className="rec-trunc">{c.header}</span>
            {sorted && <Icon icon={sorted === "asc" ? ChevronUp : ChevronDown} size={12} />}
          </MenuTrigger>
          <MenuContent className="rec-pop" align="start" sideOffset={2}>
            <MenuGroup>
              <MenuGroupLabel className="rec-label">{c.header}</MenuGroupLabel>
              <MenuItem value="asc" className="rec-item">
                <Icon icon={ChevronUp} className="rec-item-icon" />
                {labels.sortAscending}
              </MenuItem>
              <MenuItem value="desc" className="rec-item">
                <Icon icon={ChevronDown} className="rec-item-icon" />
                {labels.sortDescending}
              </MenuItem>
              {sorted && (
                <MenuItem value="clear-sort" className="rec-item">
                  <Icon icon={X} className="rec-item-icon" />
                  {labels.clearSort}
                </MenuItem>
              )}
              <MenuItem value="filter" className="rec-item">
                <Icon icon={ListFilter} className="rec-item-icon" />
                {labels.filter}
              </MenuItem>
            </MenuGroup>
            <MenuSeparator className="rec-sep" />
            <MenuItem value="left" className="rec-item" disabled={pinned || index === 0}>
              <Icon icon={ChevronLeft} className="rec-item-icon" />
              {labels.moveLeft}
            </MenuItem>
            <MenuItem value="right" className="rec-item" disabled={pinned || last}>
              <Icon icon={ChevronRight} className="rec-item-icon" />
              {labels.moveRight}
            </MenuItem>
            <MenuItem value="hide" className="rec-item" disabled={pinned}>
              <Icon icon={EyeOff} className="rec-item-icon" />
              {labels.hide}
            </MenuItem>
            {c.menuItems && (
              <>
                <MenuSeparator className="rec-sep" />
                {c.menuItems}
              </>
            )}
          </MenuContent>
        </Menu>
        {c.headerAddon}
      </span>
    </th>
  );
}

/** "Hidden columns (n)": shows them again. */
export function HiddenColumnsMenu<T>({
  columns,
  onShow,
}: {
  columns: RecordColumn<T>[];
  onShow: (id: string) => void;
}) {
  const labels = useRecordTableLabels();
  if (!columns.length) return null;
  return (
    <Menu onAction={(id) => onShow(id)}>
      <MenuTrigger className="rec-th-btn rec-hidden-btn">
        <Icon icon={EyeOff} />
        <span className="sr-only">{labels.hiddenColumns(columns.length)} </span>
        {columns.length}
      </MenuTrigger>
      <MenuContent className="rec-pop" align="end" sideOffset={2}>
        <MenuGroup>
          <MenuGroupLabel className="rec-label">{labels.hiddenColumns(columns.length)}</MenuGroupLabel>
          {columns.map((h) => (
            <MenuItem key={h.id} value={h.id} className="rec-item">
              {h.icon && <Icon icon={h.icon} className="rec-item-icon" />}
              {h.header}
              <span className="rec-item-ind rec-muted">{labels.show}</span>
            </MenuItem>
          ))}
        </MenuGroup>
      </MenuContent>
    </Menu>
  );
}
