import { useCallback, useRef, useState } from "react";

import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import { InputGroupAddon } from "@/components/ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger } from "@/components/ui/select";

import { EmptyState } from "./states";

export interface FilterSelectProps {
  label: string;
  value: string;
  options: readonly { value: string; label: string; count?: number }[];
  onValueChange: (value: string) => void;
  allValue?: string;
  searchable?: boolean;
}
/** Caller-owned filter state; clear restores the sentinel and focuses the trigger. */
export function FilterSelect({
  label,
  value,
  options,
  onValueChange,
  allValue = "All",
  searchable = false,
}: FilterSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [triggerEl, setTriggerEl] = useState<HTMLButtonElement | null>(null);
  const setTriggerRef = useCallback((node: HTMLButtonElement | null) => {
    trigger.current = node;
    setTriggerEl(node);
  }, []);
  const active = value !== allValue;
  const title = active ? `${label}: ${options.find((option) => option.value === value)?.label ?? value}` : label;
  const rows = (option: FilterSelectProps["options"][number]) => (
    <>
      <span>{option.label}</span>
      {option.count !== undefined && (
        <span className="ml-auto text-xs text-muted-foreground tabular-nums">{option.count}</span>
      )}
    </>
  );
  return (
    <div className="filter-select control-recipe flex h-8 items-center rounded-lg" data-filter-active={active}>
      {searchable ? (
        <Combobox
          open={open}
          onOpenChange={(nextOpen, details) => {
            setOpen(nextOpen);
            setQuery("");
            if (nextOpen) {
              requestAnimationFrame(() => searchInput.current?.focus({ preventScroll: true }));
            } else if (
              details.reason === "escape-key" ||
              details.reason === "item-press" ||
              details.reason === "trigger-press"
            ) {
              requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
            }
          }}
          query={query}
          onQueryChange={(next, details) => {
            setQuery(details.reason === "input-change" ? next : "");
          }}
          autoHighlight="always"
          items={options.map((option) => ({ value: option.value, label: option.label }))}
          value={options.some((option) => option.value === value) ? value : null}
          onValueChange={(next) => onValueChange(next ?? allValue)}
        >
          <ComboboxTrigger ref={setTriggerRef} render={<Button variant="outline" />} aria-label={title}>
            {title}
          </ComboboxTrigger>
          <ComboboxContent anchor={triggerEl} className="filter-select-menu min-w-64" aria-label={`${label} options`}>
            <ComboboxInput
              ref={searchInput}
              autoFocus
              className="filter-select-search"
              aria-label={`Search ${label} options`}
              placeholder={`Search ${label.toLowerCase()}…`}
              showTrigger={false}
            >
              <InputGroupAddon align="inline-start">
                <Search aria-hidden="true" />
              </InputGroupAddon>
            </ComboboxInput>
            <ComboboxEmpty>
              <EmptyState title="No matching options" onClear={() => setQuery("")} />
            </ComboboxEmpty>
            <ComboboxList>
              <ComboboxGroup>
                <ComboboxLabel>{label}</ComboboxLabel>
                {options.map((option) => (
                  <ComboboxItem key={option.value} value={option.value}>
                    {rows(option)}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      ) : (
        <Select value={value} onValueChange={(next) => onValueChange(next ?? allValue)} items={[...options]}>
          <SelectTrigger ref={trigger} aria-label={title}>
            {title}
          </SelectTrigger>
          <SelectContent align="start" alignItemWithTrigger={false}>
            <SelectGroup>
              <SelectLabel>{label}</SelectLabel>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {rows(option)}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
      {active && (
        <Button
          className="filter-select-clear"
          variant="ghost"
          size="icon"
          aria-label={`Clear ${label} filter`}
          onClick={() => {
            onValueChange(allValue);
            trigger.current?.focus();
          }}
        >
          <X />
        </Button>
      )}
    </div>
  );
}
