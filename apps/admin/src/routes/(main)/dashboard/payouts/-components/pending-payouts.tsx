import { useState } from "react";

import { SectionHeader } from "@/components/blocks";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

import type { DesignerLedgerView } from "../../../../../../../../lib/admin-api/types.ts";
import { money, useDesignLocale, useText } from "../../designers/-components/copy";
import type { ActionNotice } from "../../designers/-components/use-designer-action";
import { useDesignerAction } from "../../designers/-components/use-designer-action";

function cents(value: number): number {
  return Math.round(value * 100);
}

function unpaidUsd(ledger: DesignerLedgerView): number {
  return Math.max(0, ledger.unpaidUsd);
}

function dueLedgers(ledgers: readonly DesignerLedgerView[]): DesignerLedgerView[] {
  return ledgers
    .filter((ledger) => ledger.salesKnown && unpaidUsd(ledger) > 0)
    .sort((a, b) => unpaidUsd(b) - unpaidUsd(a) || a.name.localeCompare(b.name));
}

function quietLedgers(ledgers: readonly DesignerLedgerView[]): DesignerLedgerView[] {
  return ledgers
    .filter((ledger) => !ledger.salesKnown || unpaidUsd(ledger) <= 0)
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function PendingPayouts({
  ledgers,
  notify,
}: {
  ledgers: readonly DesignerLedgerView[];
  notify: (notice: ActionNotice) => void;
}) {
  const locale = useDesignLocale();
  const t = useText();
  const due = dueLedgers(ledgers);
  const quiet = quietLedgers(ledgers);
  return (
    <section aria-labelledby="pending-payouts-heading" className="grid gap-3" id="pending-payouts">
      <SectionHeader description={t("pendingPayoutsHelp")} id="pending-payouts-heading" title={t("pendingPayouts")} />
      {due.length === 0 ? (
        <p className="text-muted-foreground text-sm">{t("noPendingPayouts")}</p>
      ) : (
        <ul className="grid gap-2">
          {due.map((ledger) => (
            <PendingRow key={ledger.creatorId} ledger={ledger} notify={notify} />
          ))}
        </ul>
      )}
      {quiet.length > 0 ? (
        <details className="rounded-lg border px-3 py-2">
          <summary className="cursor-pointer text-sm font-medium">{t("nothingDue", { count: quiet.length })}</summary>
          <p className="text-muted-foreground mt-2 text-sm">{t("nothingDueHelp")}</p>
          <ul className="mt-2 grid gap-1">
            {quiet.map((ledger) => (
              <li className="flex items-center justify-between gap-3 text-sm" key={ledger.creatorId}>
                <span dir="auto">
                  {ledger.name}
                  {ledger.handle ? ` (@${ledger.handle})` : ""}
                </span>
                <span dir="ltr">{ledger.salesKnown ? money(locale, unpaidUsd(ledger)) : "—"}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}

function PendingRow({ ledger, notify }: { ledger: DesignerLedgerView; notify: (notice: ActionNotice) => void }) {
  const locale = useDesignLocale();
  const t = useText();
  const [open, setOpen] = useState(false);
  const label = `${ledger.name}${ledger.handle ? ` (@${ledger.handle})` : ""}`;
  const unpaid = unpaidUsd(ledger);
  return (
    <li className="flex items-center gap-3 rounded-lg border px-3 py-2">
      <div className="grid min-w-0 flex-1 gap-0.5">
        <span className="truncate font-medium" dir="auto">
          {label}
        </span>
        <span className="text-muted-foreground text-sm">
          {t("unpaidNow")} <span dir="ltr">{money(locale, unpaid)}</span>
          {" · "}
          {t("dueNow")} <span dir="ltr">{money(locale, Math.max(0, ledger.balanceUsd))}</span>
          {" · "}
          {t("payoutHold")} <span dir="ltr">{money(locale, ledger.pendingUsd)}</span>
          {ledger.rollsOver ? ` · ${t("rollover")}` : ""}
        </span>
      </div>
      <Button
        aria-label={t("payoutFor", { name: ledger.name })}
        className="shrink-0"
        onClick={() => setOpen(true)}
        type="button"
      >
        {t("payoutAction")}
      </Button>
      {open ? <PayoutDialog ledger={ledger} notify={notify} onOpenChange={setOpen} /> : null}
    </li>
  );
}

function PayoutDialog({
  ledger,
  notify,
  onOpenChange,
}: {
  ledger: DesignerLedgerView;
  notify: (notice: ActionNotice) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const locale = useDesignLocale();
  const t = useText();
  const unpaid = unpaidUsd(ledger);
  const [amount, setAmount] = useState(unpaid.toFixed(2));
  const [error, setError] = useState<string | null>(null);
  const [payoutId] = useState(() => crypto.randomUUID());
  const { pending, submit } = useDesignerAction((notice) => {
    notify(notice);
    if (notice.ok) onOpenChange(false);
    else setError(notice.text);
  });
  const today = new Date().toISOString().slice(0, 10);
  const parsed = Number(amount);
  const tooMuch = Number.isFinite(parsed) && cents(parsed) > cents(unpaid);
  const badAmount = amount.trim() !== "" && (!Number.isFinite(parsed) || parsed <= 0);
  const field = (name: string) => `${name}-${ledger.creatorId}`;
  return (
    <Dialog onOpenChange={onOpenChange} open>
      <DialogContent className="sm:max-w-md" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            if (tooMuch || badAmount) {
              event.preventDefault();
              setError(tooMuch ? t("overMsg", { amount: unpaid.toFixed(2) }) : t("amountMsg"));
              return;
            }
            setError(null);
            submit("payout", { id: ledger.creatorId })(event);
          }}
        >
          <DialogHeader className="pr-8">
            <DialogTitle>{t("recordPayment")}</DialogTitle>
            <DialogDescription>
              <span dir="auto">{ledger.name}</span>
              {" · "}
              {t("unpaidNow")} <span dir="ltr">{money(locale, unpaid)}</span>
            </DialogDescription>
          </DialogHeader>
          <p className="text-muted-foreground text-sm">
            {t("dueNow")} <span dir="ltr">{money(locale, Math.max(0, ledger.balanceUsd))}</span>
            {" · "}
            {t("payoutHold")} <span dir="ltr">{money(locale, ledger.pendingUsd)}</span>
          </p>
          <p className="text-muted-foreground text-sm">{t("recordOnly")}</p>
          {error ? (
            <p className="text-destructive text-sm" role="alert">
              {error}
            </p>
          ) : null}
          <input name="payoutId" type="hidden" value={payoutId} />
          <label className="grid gap-1 text-sm" htmlFor={field("payout-amount")}>
            {t("amount")}
            <Input
              id={field("payout-amount")}
              inputMode="decimal"
              max={unpaid}
              min="0.01"
              name="amount"
              onChange={(event) => setAmount(event.currentTarget.value)}
              required
              step="0.01"
              type="number"
              value={amount}
            />
          </label>
          {tooMuch ? (
            <p className="text-destructive text-sm" role="alert">
              {t("overMsg", { amount: unpaid.toFixed(2) })}
            </p>
          ) : null}
          {badAmount ? (
            <p className="text-destructive text-sm" role="alert">
              {t("amountMsg")}
            </p>
          ) : null}
          <label className="grid gap-1 text-sm" htmlFor={field("payout-date")}>
            {t("date")}
            <Input defaultValue={today} id={field("payout-date")} max={today} name="paidAt" required type="date" />
          </label>
          <label className="grid gap-1 text-sm" htmlFor={field("payout-method")}>
            {t("method")}
            <NativeSelect className="w-full" defaultValue="" id={field("payout-method")} name="method" required>
              <NativeSelectOption disabled value="">
                {t("chooseMethod")}
              </NativeSelectOption>
              <NativeSelectOption value="paypal">{t("paypal")}</NativeSelectOption>
              <NativeSelectOption value="wise">{t("wise")}</NativeSelectOption>
              <NativeSelectOption value="bank">{t("bank")}</NativeSelectOption>
              <NativeSelectOption value="other">{t("other")}</NativeSelectOption>
            </NativeSelect>
          </label>
          <label className="grid gap-1 text-sm" htmlFor={field("payout-reference")}>
            {t("reference")}
            <Textarea id={field("payout-reference")} name="reference" />
          </label>
          <DialogFooter>
            <Button disabled={pending || tooMuch || badAmount} type="submit">
              {pending ? t("saving") : t("savePayment")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
