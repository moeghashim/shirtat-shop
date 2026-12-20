"use client";

import { cn } from "cn";
import { useId, useState } from "react";

import { checkCustomText } from "@/lib/custom/moderation";
import {
  CUSTOM_PROPERTY,
  MAX_CUSTOM_TEXT,
  MEXICAN_FLORAL_STYLE_LABEL,
} from "@/lib/custom/products";
import { useT } from "@/lib/i18n/client";

export interface MexicanFloralNameValue {
  attributes: ReadonlyArray<{ key: string; value: string }>;
  canAdd: boolean;
  hint: string | null;
}

export function useMexicanFloralName(): MexicanFloralNameValue & {
  field: {
    id: string;
    message: string | null;
    onChange: (value: string) => void;
    text: string;
  };
} {
  const t = useT();
  const id = useId();
  const [text, setText] = useState("");
  const check = checkCustomText(text);
  const message =
    text.trim() === "" || check.ok
      ? null
      : {
          abuse: t("This text can't be printed. Please change it."),
          chars: t("Use Arabic or English letters, numbers and basic punctuation only."),
          empty: t("Enter an Arabic name to continue."),
          link: t("Links, handles and phone numbers can't be printed."),
          long: t("Keep it under {max} characters.", { max: MAX_CUSTOM_TEXT }),
        }[check.reason];

  return {
    attributes: check.ok
      ? [
          { key: CUSTOM_PROPERTY.text, value: check.text },
          { key: CUSTOM_PROPERTY.style, value: MEXICAN_FLORAL_STYLE_LABEL },
        ]
      : [],
    canAdd: check.ok,
    field: { id, message, onChange: setText, text },
    hint: check.ok ? null : t("Enter an Arabic name to continue."),
  };
}

export function MexicanFloralNameField({
  id,
  message,
  onChange,
  text,
}: {
  id: string;
  message: string | null;
  onChange: (value: string) => void;
  text: string;
}) {
  const t = useT();
  const helpId = `${id}-help`;
  return (
    <div className="grid gap-2">
      <label className="text-sm font-medium text-foreground/70" htmlFor={id}>
        {t("Your Arabic name")}
      </label>
      <input
        id={id}
        aria-describedby={helpId}
        aria-invalid={message ? true : undefined}
        autoComplete="off"
        className={cn(
          "border-input h-12 w-full min-w-0 rounded-lg border bg-transparent px-3.5 text-lg outline-none",
          "placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        )}
        dir="auto"
        maxLength={MAX_CUSTOM_TEXT + 20}
        name="custom-arabic-name"
        placeholder={t("e.g. مريم")}
        type="text"
        value={text}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className="grid gap-1 text-xs" id={helpId}>
        <p className="text-muted-foreground">
          {t("Handcrafted in the Mexican Floral embroidery style (إنسيابي عمودي + تطريز مكسيكي).")}
        </p>
        <div className="flex justify-between gap-4">
          <p
            aria-live="polite"
            className={cn("min-h-4", message ? "text-destructive" : "text-muted-foreground")}
          >
            {message}
          </p>
          <p className="shrink-0 tabular-nums text-muted-foreground">
            {t("{n} of {max}", { max: MAX_CUSTOM_TEXT, n: text.trim().length })}
          </p>
        </div>
      </div>
    </div>
  );
}
