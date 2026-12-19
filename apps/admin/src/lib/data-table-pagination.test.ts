import { constructTable } from "@tanstack/table-core";
import { storeReactivityBindings } from "@tanstack/table-core/store-reactivity-bindings";

import { dataTableFeatures } from "./data-table-features.ts";
import assert from "node:assert/strict";
import test from "node:test";

const features = {
  ...dataTableFeatures,
  coreReactivityFeature: storeReactivityBindings(),
};

type Row = { id: string; title: string };

const columns = [{ accessorKey: "title", header: "Title" }];

function rows(count: number): Row[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `row-${index + 1}`,
    title: `Row ${index + 1}`,
  }));
}

function createPagedTable(data: Row[]) {
  return constructTable({
    columns,
    data,
    features,
    getRowId: (row: Row) => row.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 5 } },
  });
}

test("Next and Previous move a stable data table between pages", () => {
  const data = rows(12);
  const table = createPagedTable(data);
  table.getRowModel();
  assert.equal(table.atoms.pagination.get().pageIndex, 0);
  assert.equal(table.getRowModel().rows.length, 5);
  assert.equal(table.getCanNextPage(), true);

  table.nextPage();
  table.getRowModel();
  assert.equal(table.atoms.pagination.get().pageIndex, 1);
  assert.equal(table.getRowModel().rows[0]?.id, "row-6");
  assert.equal(table.getCanPreviousPage(), true);

  table.previousPage();
  table.getRowModel();
  assert.equal(table.atoms.pagination.get().pageIndex, 0);
  assert.equal(table.getRowModel().rows[0]?.id, "row-1");
});

test("keeping the same data reference preserves the current page", () => {
  const data = rows(12);
  const table = createPagedTable(data);
  table.getRowModel();
  table.nextPage();
  table.getRowModel();
  assert.equal(table.atoms.pagination.get().pageIndex, 1);

  table.setOptions((previous) => ({ ...previous, data }));
  table.getRowModel();
  assert.equal(table.atoms.pagination.get().pageIndex, 1);
  assert.equal(table.getRowModel().rows[0]?.id, "row-6");
});
