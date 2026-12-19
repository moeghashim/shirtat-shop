import { useState } from "react";

import { DashboardCard, SectionHeader } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import { CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

import {
  categoryLabel,
  DESIGN_SUGGESTION_CATEGORIES,
  DESIGN_SUGGESTION_DIALECTS,
  DESIGN_SUGGESTION_SOURCES,
  dialectLabel,
  sourceLabel,
} from "../../../../../../../../lib/design-suggestions/index.ts";
import { useSuggestionLocale, useSuggestionText } from "./copy";
import type { ActionNotice } from "./use-suggestion-action";
import { useSuggestionAction } from "./use-suggestion-action";

export function AddSuggestion({ notify }: { notify: (notice: ActionNotice) => void }) {
  const locale = useSuggestionLocale();
  const t = useSuggestionText();
  const { pending, submit } = useSuggestionAction(notify);
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <div>
        <Button onClick={() => setOpen(true)} type="button" variant="outline">
          {t("add")}
        </Button>
      </div>
    );
  }
  return (
    <DashboardCard>
      <SectionHeader description={t("addHelp")} title={t("add")} />
      <CardContent>
        <form className="grid max-w-xl gap-3" onSubmit={submit("create")}>
          <label className="grid gap-1 text-sm" htmlFor="phraseAr">
            {t("phraseAr")}
            <Input dir="rtl" id="phraseAr" lang="ar" name="phraseAr" required />
          </label>
          <label className="grid gap-1 text-sm" htmlFor="phraseEn">
            {t("phraseEn")}
            <Input dir="ltr" id="phraseEn" lang="en" name="phraseEn" required />
          </label>
          <label className="grid gap-1 text-sm" htmlFor="description">
            {t("description")}
            <Textarea id="description" name="description" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm" htmlFor="category">
              {t("category")}
              <NativeSelect defaultValue="cultures" id="category" name="category">
                {DESIGN_SUGGESTION_CATEGORIES.map((id) => (
                  <NativeSelectOption key={id} value={id}>
                    {categoryLabel(id, locale)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <label className="grid gap-1 text-sm" htmlFor="dialect">
              {t("dialect")}
              <NativeSelect defaultValue="pan-arab" id="dialect" name="dialect">
                {DESIGN_SUGGESTION_DIALECTS.map((id) => (
                  <NativeSelectOption key={id} value={id}>
                    {dialectLabel(id, locale)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm" htmlFor="source">
              {t("source")}
              <NativeSelect defaultValue="phrase-suggestion" id="source" name="source">
                {DESIGN_SUGGESTION_SOURCES.map((id) => (
                  <NativeSelectOption key={id} value={id}>
                    {sourceLabel(id)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <label className="grid gap-1 text-sm" htmlFor="imageUrl">
              {t("imageUrl")}
              <Input dir="ltr" id="imageUrl" name="imageUrl" placeholder="https://" type="url" />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button disabled={pending} type="submit">
              {pending ? t("saving") : t("add")}
            </Button>
            <Button onClick={() => setOpen(false)} type="button" variant="ghost">
              {t("cancel")}
            </Button>
          </div>
        </form>
      </CardContent>
    </DashboardCard>
  );
}
