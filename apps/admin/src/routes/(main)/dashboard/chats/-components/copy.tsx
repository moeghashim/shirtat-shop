import { createContext, type ReactNode, useContext } from "react";

export type ChatLocale = "en" | "ar";

const COPY = {
  en: {
    all: "All conversations",
    assistant: "Assistant",
    deleteCopy: "Delete stored copy",
    deleted: "The stored copy was deleted.",
    details: "Details",
    down: "Needs work",
    export: "Export this reply",
    language: "Language",
    listDescription: "Each assistant reply gets a thumbs up or thumbs down. A thumbs down can say what went wrong.",
    listTitle: "Chat review",
    model: "Model",
    noteLabel: "What went wrong, and how should the reply improve? (optional)",
    replyId: "Reply id",
    sample: "This sample is not a shopper conversation. Ratings stay on this machine.",
    save: "Save",
    saved: "Saved. This rating is kept so it can be used later to improve the assistant.",
    saving: "Saving…",
    session: "Session",
    shopper: "Shopper",
    up: "Good reply",
    version: "Version",
  },
  ar: {
    all: "كل المحادثات",
    assistant: "المساعد",
    deleteCopy: "حذف النسخة المحفوظة",
    deleted: "حُذفت النسخة المحفوظة.",
    details: "التفاصيل",
    down: "يحتاج تحسينًا",
    export: "تصدير هذا الرد",
    language: "اللغة",
    listDescription: "كل رد من المساعد يأخذ إعجابًا أو عدم إعجاب. وعند عدم الإعجاب يمكن كتابة ما الذي لم ينجح.",
    listTitle: "مراجعة المحادثات",
    model: "النموذج",
    noteLabel: "ما الذي لم ينجح، وكيف يتحسّن الرد؟ (اختياري)",
    replyId: "معرّف الرد",
    sample: "هذه عينة وليست محادثة زبون. التقييمات تبقى على هذا الجهاز.",
    save: "حفظ",
    saved: "تم الحفظ. يُحفظ هذا التقييم ليُستخدم لاحقًا في تحسين المساعد.",
    saving: "جارٍ الحفظ…",
    session: "الجلسة",
    shopper: "المتسوق",
    up: "رد جيد",
    version: "الإصدار",
  },
} as const;

export type ChatCopyKey = keyof typeof COPY.en;

const LocaleContext = createContext<ChatLocale>("en");

export function ChatLocaleProvider({ children, locale }: { children: ReactNode; locale: ChatLocale }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useChatLocale(): ChatLocale {
  return useContext(LocaleContext);
}

export function chatText(locale: ChatLocale, key: ChatCopyKey): string {
  return COPY[locale][key];
}

export function useChatText(): (key: ChatCopyKey) => string {
  const locale = useChatLocale();
  return (key) => chatText(locale, key);
}
