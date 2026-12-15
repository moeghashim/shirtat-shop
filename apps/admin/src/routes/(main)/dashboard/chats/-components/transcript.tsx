import type { ChatTurnView } from "../../../../../../../../lib/admin-api/types.ts";
import { useChatText } from "./copy";

function direction(text: string): "ltr" | "rtl" {
  const arabic = text.match(/[\u0600-\u06FF]/g)?.length ?? 0;
  const latin = text.match(/[A-Za-z]/g)?.length ?? 0;
  return arabic > latin ? "rtl" : "ltr";
}

function Message({ label, shopper, text }: { label: string; shopper?: boolean; text: string }) {
  const dir = direction(text);
  return (
    <div className={shopper ? "grid justify-items-end gap-1" : "grid gap-1"}>
      <p className="text-muted-foreground text-xs">{label}</p>
      <p
        className={
          shopper
            ? "bg-secondary text-secondary-foreground max-w-prose rounded-2xl px-4 py-3 text-sm leading-7 whitespace-pre-wrap"
            : "text-sm leading-7 whitespace-pre-wrap"
        }
        dir={dir}
        lang={dir === "rtl" ? "ar" : "en"}
      >
        {text || "—"}
      </p>
    </div>
  );
}

export function Transcript({ view }: { view: ChatTurnView }) {
  const t = useChatText();
  return (
    <div className="grid gap-4">
      <Message label={t("shopper")} shopper text={view.turn.shopper} />
      <Message label={t("assistant")} text={view.turn.assistant} />
    </div>
  );
}
