import { type ReactNode, useState } from "react";

import { SlidersHorizontal, X } from "lucide-react";

import { FilterSelect, type FilterSelectProps } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";

type Field = Omit<FilterSelectProps, "onValueChange" | "options"> & {
  id: string;
  options?: FilterSelectProps["options"];
};
export function MobileFilters({ fields, apply }: { fields: Field[]; apply: (values: Record<string, string>) => void }) {
  const [draft, setDraft] = useState<Record<string, string>>({});
  const current = Object.fromEntries(fields.map((f) => [f.id, f.value]));
  const defaults = Object.fromEntries(fields.map((f) => [f.id, f.allValue ?? "All"]));
  const active = fields.filter((f) => f.value !== defaults[f.id]);
  return (
    <div className="flex flex-wrap items-center gap-2 sm:hidden">
      <Drawer
        onOpenChange={(open) => {
          if (open) setDraft(current);
        }}
      >
        <DrawerTrigger render={<Button variant="outline" className="min-h-11" />}>
          <SlidersHorizontal />
          Filters ({active.length})
        </DrawerTrigger>
        <DrawerContent className="overflow-y-auto">
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>Choose which records to show.</DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-wrap gap-3 px-4 py-2">
            {fields.map(({ id, label, options, allValue, searchable }) => {
              const change = (value: string) => setDraft((prev) => ({ ...prev, [id]: value }));
              return options ? (
                <FilterSelect
                  key={id}
                  label={label}
                  options={options}
                  allValue={allValue}
                  searchable={searchable}
                  value={draft[id] ?? current[id]}
                  onValueChange={change}
                />
              ) : (
                <label key={id} htmlFor={`filter-${id}`}>
                  {label}
                  <Input
                    id={`filter-${id}`}
                    value={draft[id] ?? ""}
                    maxLength={80}
                    onChange={(e) => change(e.target.value)}
                  />
                </label>
              );
            })}
          </div>
          <DrawerFooter className="flex-row">
            <DrawerClose
              render={<Button variant="outline" className="min-h-11 flex-1" />}
              onClick={() => apply(defaults)}
            >
              Clear
            </DrawerClose>
            <DrawerClose render={<Button className="min-h-11 flex-1" />} onClick={() => apply(draft)}>
              Apply
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      {active.map((f) => (
        <Button
          key={f.id}
          variant="secondary"
          aria-label={`Remove ${f.label} filter`}
          onClick={() => apply({ ...current, [f.id]: defaults[f.id] })}
        >
          <span className="truncate">
            {f.label} · {f.options?.find((o) => o.value === f.value)?.label ?? f.value}
          </span>
          <X />
        </Button>
      ))}
    </div>
  );
}
export function ChartControls({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <div className="hidden items-center gap-2 sm:contents">{children}</div>
      <Drawer>
        <DrawerTrigger render={<Button variant="outline" className="min-h-11 sm:hidden" />}>
          <SlidersHorizontal />
          {label}
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Chart settings</DrawerTitle>
            <DrawerDescription>Changes update the chart immediately.</DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-wrap items-center gap-3 px-4">{children}</div>
          <DrawerFooter>
            <DrawerClose render={<Button className="min-h-11" />}>Done</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
