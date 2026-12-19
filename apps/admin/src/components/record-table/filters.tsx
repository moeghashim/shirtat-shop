/* Filter editing for one column. */

import { useState } from "react";

import { Field, FieldError, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import { Check, ChevronDown, X } from "lucide-react";

import { PersonChip, TagPill } from "./cells";
import { quietInput } from "./hooks";
import { useRecordTableLabels } from "./labels";
import { inputPropsFor, kindOf, operatorsFor, parseNumber, valueless } from "./logic";
import { OptionPicker } from "./option-picker";
import { Icon } from "./parts";
import type { ColumnFilter, FilterOperator, RecordColumn } from "./types";

export function FilterEditor<T>({
  column,
  initial,
  onApply,
  title,
  submitLabel,
}: {
  column: RecordColumn<T>;
  initial?: Pick<ColumnFilter, "operator" | "value">;
  onApply: (op: FilterOperator, value: string) => void;
  /** The heading. Default: the column name. */
  title?: string;
  submitLabel?: string;
}) {
  const labels = useRecordTableLabels();
  const ops = operatorsFor(column.type);
  const [op, setOp] = useState<FilterOperator>(initial?.operator ?? ops[0] ?? "contains");
  const [value, setValue] = useState(initial?.value ?? "");
  const [picking, setPicking] = useState(false);
  // Validate late: first on blur/submit, then continuously once the error has shown.
  const [checked, setChecked] = useState(false);
  const needsValue = !valueless.has(op);
  const numericOp = op === "gt" || op === "lt" || op === "eq";
  const invalid = needsValue && numericOp && (value.trim() === "" || Number.isNaN(parseNumber(value)));
  const showError = checked && invalid;

  const selectedOption = column.options?.find((o) => o.value === value);

  return (
    <form
      className="rec-filter-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setChecked(true);
        if (invalid) return;
        onApply(op, value);
      }}
    >
      <span className="rec-label">{title ?? column.header}</span>
      <Select value={op} onValueChange={(v) => v && setOp(v as FilterOperator)}>
        <SelectTrigger
          aria-label={labels.operatorFor(column.header)}
          className="rec-select"
          data-autofocus={needsValue ? undefined : ""}
        >
          <SelectValue>{labels.opLabel[op]}</SelectValue>
          <Icon icon={ChevronDown} size={12} />
        </SelectTrigger>
        <SelectContent className="rec-pop" sideOffset={2}>
          {ops.map((o) => (
            <SelectItem key={o} value={o} className="rec-item">
              {labels.opLabel[o]}
              <SelectItemIndicator className="rec-item-ind">
                <Icon icon={Check} />
              </SelectItemIndicator>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {needsValue &&
        (column.options ? (
          <span className="rec-filter-pick">
            <button
              type="button"
              className="rec-select"
              data-autofocus=""
              aria-label={labels.valueFor(column.header, labels.opLabel[op])}
              onClick={() => setPicking(true)}
            >
              {value ? (
                column.type === "person" ? (
                  <PersonChip name={selectedOption?.label ?? value} />
                ) : (
                  <TagPill tone={selectedOption?.tone}>{selectedOption?.label ?? value}</TagPill>
                )
              ) : (
                <span className="rec-muted">Choose value</span>
              )}
            </button>
            {picking && (
              <OptionPicker
                options={column.options}
                value={value}
                variant={column.type === "person" ? "person" : "tag"}
                aria-label={labels.valueFor(column.header, labels.opLabel[op])}
                onValueChange={(v) => {
                  setValue(v);
                  setPicking(false);
                }}
                onDismiss={() => setPicking(false)}
              />
            )}
          </span>
        ) : (
          <Field invalid={showError} className="rec-filter-field">
            <FieldLabel className="sr-only">
              {column.header} {labels.opLabel[op]}
            </FieldLabel>
            <Input
              data-autofocus=""
              value={value}
              {...inputPropsFor(numericOp ? "decimal" : kindOf(column))}
              {...quietInput}
              enterKeyHint="done"
              placeholder={numericOp ? labels.valueExample : labels.value}
              className="rec-filter-input"
              onChange={(e) => setValue(e.target.value)}
              onBlur={() => {
                if (value.trim()) setChecked(true);
              }}
            />
            {showError && (
              <FieldError match className="rec-field-error">
                {labels.enterNumber}
              </FieldError>
            )}
          </Field>
        ))}
      <button type="submit" className="rec-filter-apply">
        {submitLabel ?? labels.applyFilter}
      </button>
    </form>
  );
}

/** Active filters as chips above the table. Click edits, × removes. */
export function FilterBar<T>({
  filters,
  columns,
  onEdit,
  onRemove,
  onClear,
}: {
  filters: ColumnFilter[];
  columns: RecordColumn<T>[];
  onEdit: (filter: ColumnFilter, anchor: HTMLElement) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  const labels = useRecordTableLabels();
  if (!filters.length) return null;
  return (
    <fieldset className="rec-filterbar">
      <legend className="sr-only">{labels.activeFilters}</legend>
      {filters.map((f) => {
        const c = columns.find((x) => x.id === f.columnId);
        if (!c) return null;
        return (
          <span key={f.id} className="rec-filter-chip">
            <button type="button" className="rec-filter-edit" onClick={(e) => onEdit(f, e.currentTarget)}>
              {c.icon && <Icon icon={c.icon} size={13} />}
              <span className="rec-filter-col">{c.header}</span>
              <span>{labels.opLabel[f.operator]}</span>
              {!valueless.has(f.operator) && <span className="rec-filter-val">{f.value || "…"}</span>}
            </button>
            <button
              type="button"
              className="rec-filter-x"
              aria-label={labels.removeFilter(c.header)}
              onClick={() => onRemove(f.id)}
            >
              <Icon icon={X} size={12} />
            </button>
          </span>
        );
      })}
      <button type="button" className="rec-filter-clear" onClick={onClear}>
        {labels.reset}
      </button>
    </fieldset>
  );
}
