# Upstream provenance — RecordTable

Adapted from the MIT-licensed Signalt record table:

- **Repository:** https://github.com/Codehagen/Table
- **Commit:** `12a5846`
- **Folder:** `registry/record-table/`
- **Registry item:** https://signalt-table.vercel.app/r/record-table.json

## Upstream licence

```text
MIT License

Copyright (c) 2026 Signalt

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Local changes

File names and module structure are kept aligned with upstream so future upstream changes can be diffed cleanly.

1. **Theming onto tenboards tokens (`record-table.css`):**
   - Removed all raw `oklch(...)` colour literals and the `.dark .rec-root` override block.
   - Removed `--surface`, `--border`, `--border-strong`, and `--text` re-declarations on `.rec-root`/`.rec-pop` so the table inherits the active theme preset (Cobalt, Violet, Emerald), custom `brand.color`, and dark mode directly.
   - Prefixed internal custom properties with `--rec-*` and mapped them to tenboards tokens (`--surface-raised`, `--text-muted`, `--border-strong`, `--primary`, `--primary-foreground`, `--accent`, `--ring`, `--success`, `--warning`, `--danger`, `--info`, `--chart-2`, `--chart-5`, `--control-overlay`, `--ease-standard`).
   - Added `--rec-hue-red: var(--danger)` and `TagTone` `"red"` for semantic status tags.
   - Replaced `"Inter Variable"` font and removed `@fontsource-variable/inter` import; uses `var(--app-font-sans)`.
2. **Icons (`types.ts`, `parts.tsx`, `header.tsx`, `footer.tsx`, `filters.tsx`, `record-table.tsx`):**
   - Replaced `@hugeicons/react` and `@hugeicons/core-free-icons` with `lucide-react` (`AlertCircle`, `Check`, `ChevronDown`, `ChevronLeft`, `ChevronRight`, `ChevronUp`, `EyeOff`, `GripVertical`, `ListFilter`, `Pencil`, `X`).
   - Typed `IconT` as `LucideIcon`.
3. **Density, touch and accessibility (`record-table.css`, `record-table.tsx`, `header.tsx`, `hooks.ts`):**
   - Raised `.rec-extra-cell` (11.5px → 12px) and `.rec-label` (11px → 12px) to meet the ≥12px metadata floor.
   - Raised interactive targets (`.rec-title-chip`, `.rec-filter-edit`, `.rec-filter-x`, `.rec-grip`, `.rec-check::after`) to ≥24px.
   - Added `useReducedMotion()` (`useSyncExternalStore` with `true` SSR snapshot, matching `useChartMotion`) and `data-reduced-motion` attribute on `.rec-root` to disable animations/transitions before hydration and when reduced motion is enabled.
   - On touch (`prefersTouch()`), first tap on an inactive cell selects it and a second tap (or Enter) edits; disabled pointer column drag on touch.
   - Updated `Enter` on column 0: edits when `col.editable` is true, and calls `onRowOpen` when `!col.editable && onRowOpen` (the title chip always opens the row on click).
4. **Cell error state (`types.ts`, `record-table.tsx`, `record-table.css`):**
   - Extended `cellStatus` from `"saving" | "saved"` to `"saving" | "saved" | "error"` with `data-error` cell border/surface highlight and an `AlertCircle` icon.
5. **Locale and numeric editing (`record-table.tsx`, `logic.ts`, `cells.tsx`):**
   - Replaced Norwegian `"nb"` sort locale with `"en-US"`.
   - Removed `.replace(".", ",")` when initializing numeric cell editors so decimal numbers edit in en-US format, and allowed `$` stripping in `parseNumber`.
   - Rounded numeric aggregates to 2 decimal places (`Math.round(x * 100) / 100`) for currency accuracy.
6. **Signalt-specific removals and repo integration (`types.ts`, `record-table.tsx`):**
   - Removed `"enrichment"` from `ColumnType`.
   - Removed `"use client"` directives (not used outside generated `src/components/ui/`).
   - Exported `RecordMenuItem` and `RecordMenuSeparator` (also as `RecordTable.MenuItem` and `RecordTable.MenuSeparator`) so callers never import `@ui-sdk/react/menu` directly.
   - Marked `Object.assign(RecordTableRoot, ...)` with `/* @__PURE__ */` so routes that do not render `RecordTable` tree-shake it out cleanly.
7. **`@ui-sdk/react` / `@ui-sdk/core` version (`0.1.0-beta.17` → `0.1.0-beta.25`):**
   - Verified all `@ui-sdk/core` (`createVirtualizer`, `createReorder`) and `@ui-sdk/react` (`checkbox`, `combobox`, `field`, `input`, `menu`, `popover`, `scroll-area`, `select`) APIs against `0.1.0-beta.25`: zero breaking TypeScript API drift.
   - Added cross-platform `Shift+F10` / `ContextMenu` keyboard trigger dispatch (`contextmenu` `MouseEvent`) in `onKeyDownCapture` because `menuContextTrigger` in `@ui-sdk/core` listens for DOM `contextmenu`, which macOS Chromium does not synthesize on `Shift+F10`.
8. **Review fixes (`record-table.tsx`, `parts.tsx`):**
   - Keep a tab stop on the first cell when the active cell is no longer rendered (its row was filtered out or removed, or its column hidden).
   - Guard `setSelectionRange` in the text editor: `email` and `number` inputs throw `InvalidStateError`.
   - A blur commit no longer moves focus back to the edited cell, so a click on another cell or control keeps its focus; Enter, Escape and Tab still return to the grid.
   - `date` columns sort chronologically (`Date.parse`) instead of by string.
9. **Shirtat RTL and virtual gaps (`record-table.tsx`, `header.tsx`, `footer.tsx`, `virtual.tsx`, `record-table.css`):**
   - Pinned checkbox and title columns use `insetInlineStart` so Arabic tables keep those columns on the inline-start edge while scrolling.
   - Virtual rows insert a spacer for any gap when `keep` retains a focused row outside the visible range.
