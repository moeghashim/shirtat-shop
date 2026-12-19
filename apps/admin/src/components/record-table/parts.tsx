/* Small parts of RecordTable: icon, default cell, checkbox and cell editing. */

import { useEffect, useRef, useState } from "react";

import { Checkbox, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { Input } from "@ui-sdk/react/input";
import { Check, X } from "lucide-react";

import { DomainChip, PersonChip, TagPill } from "./cells";
import { prefersTouch, quietInput } from "./hooks";
import { cx, inputPropsFor, isEmpty, nb } from "./logic";
import type { IconT, InputKind, RecordColumn } from "./types";

export function Icon({
  icon: IconComponent,
  size = 14,
  className,
}: {
  icon: IconT;
  size?: number;
  className?: string;
}) {
  return <IconComponent size={size} strokeWidth={1.75} className={className} aria-hidden="true" />;
}

export function DefaultCell<T>({ row, col }: { row: T; col: RecordColumn<T> }) {
  if (col.cell) return <>{col.cell(row)}</>;
  const v = col.accessor(row);
  if (col.type === "boolean")
    return (
      <span className="rec-bool">
        <Icon icon={v ? Check : X} />
        {v ? "True" : "False"}
      </span>
    );
  if (isEmpty(v)) return null;
  let s: string;
  if (typeof v === "number") {
    s = col.format ? col.format(v) : nb.format(v);
  } else {
    s = String(v);
  }
  switch (col.type) {
    case "domain":
      return <DomainChip>{s}</DomainChip>;
    case "person":
      return <PersonChip name={s} />;
    case "tag": {
      const opt = col.options?.find((o) => o.value === s);
      return <TagPill tone={opt?.tone}>{opt?.label ?? s}</TagPill>;
    }
    case "number":
    case "currency":
      return <span className="rec-trunc rec-num">{s}</span>;
    default:
      return <span className="rec-trunc">{s}</span>;
  }
}

export function RowCheck({
  checked,
  onChange,
  label,
}: {
  checked: boolean | "indeterminate";
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <Checkbox className="rec-check" checked={checked} onCheckedChange={(v) => onChange(v === true)} aria-label={label}>
      <CheckboxIndicator className="rec-check-ind">
        {checked === "indeterminate" ? (
          <span className="rec-check-dash" />
        ) : (
          <svg viewBox="0 0 12 12" width="10" height="10" className="rec-check-tick" aria-hidden="true">
            <path d="M2.4 6.3 4.9 8.7 9.6 3.5" pathLength={1} />
          </svg>
        )}
      </CheckboxIndicator>
    </Checkbox>
  );
}

export function TextEditor({
  initial,
  kind,
  label,
  onDone,
}: {
  initial: string;
  kind: InputKind;
  label: string;
  onDone: (value: string | null, move?: "right", viaBlur?: boolean) => void;
}) {
  const [v, setV] = useState(initial);
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersTouch()) return;
    el.focus();
    // email/number inputs do not support selection ranges and throw InvalidStateError.
    try {
      el.setSelectionRange(el.value.length, el.value.length);
    } catch {
      // Caret placement is cosmetic; focus is enough.
    }
  }, []);
  const finish = (val: string | null, move?: "right", viaBlur?: boolean) => {
    if (done.current) return;
    done.current = true;
    onDone(val, move, viaBlur);
  };
  const numeric = kind === "decimal" || kind === "numeric";
  return (
    <form
      className="rec-editor"
      onSubmit={(e) => {
        e.preventDefault();
        finish(v);
      }}
    >
      <Input
        ref={ref}
        value={v}
        {...inputPropsFor(kind)}
        {...quietInput}
        enterKeyHint="done"
        aria-label={label}
        className={cx("rec-editor-input", numeric && "rec-num")}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Escape") {
            e.preventDefault();
            finish(null);
          } else if (e.key === "Tab") {
            e.preventDefault();
            finish(v, "right");
          }
        }}
        onBlur={() => finish(v, undefined, true)}
      />
    </form>
  );
}
