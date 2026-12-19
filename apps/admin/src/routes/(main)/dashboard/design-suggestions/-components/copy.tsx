import { createContext, type ReactNode, useContext } from "react";

export type SuggestionLocale = "ar" | "en";

const COPY = {
  en: {
    add: "Add suggestion",
    addHelp: "Phrase-only or with an image URL from arabicdesign.ai.",
    allCategories: "All categories",
    allStatuses: "All statuses",
    approve: "Approve",
    approved: "Approved",
    approvedMsg: "Design suggestion approved.",
    cancel: "Cancel",
    category: "Category",
    created: "Created",
    createdMsg: "Suggestion added to the review queue.",
    declined: "Declined",
    declinedMsg: "Design suggestion declined.",
    description: "Description",
    dialect: "Dialect / region",
    disapprove: "Disapprove",
    done: "Done",
    empty: "No design suggestions match these filters.",
    feedback: "Feedback note",
    feedbackHelp: "Optional. Picasso uses this to learn what you like and dislike.",
    feedbackPlaceholder: "What should change, or why this works.",
    filters: "Filters",
    imageUrl: "Image URL",
    language: "Language",
    listDescription:
      "Arabic calligraphy phrases and generated designs. Approve what belongs in the catalog; leave a short note when you disapprove so Picasso can learn.",
    listTitle: "Design Suggestions",
    missing: "That suggestion was not found.",
    notDone: "Not done",
    noteSaved: "Feedback note saved.",
    pending: "Pending",
    phraseAr: "Arabic phrase",
    phraseEn: "English translation",
    preview: "Preview",
    reasonLabel: "Disapprove reason (optional)",
    sample:
      "Local preview of the design suggestions queue. Approve and disapprove stay on this machine until the storefront is connected.",
    saveNote: "Save note",
    saving: "Saving…",
    source: "Source",
    status: "Status",
    style: "Style",
    tryAgain: "Could not save. Try again.",
  },
  ar: {
    add: "إضافة اقتراح",
    addHelp: "عبارة فقط أو مع رابط صورة من arabicdesign.ai.",
    allCategories: "كل التصنيفات",
    allStatuses: "كل الحالات",
    approve: "موافقة",
    approved: "موافق عليه",
    approvedMsg: "تمت الموافقة على اقتراح التصميم.",
    cancel: "إلغاء",
    category: "التصنيف",
    created: "تاريخ الإنشاء",
    createdMsg: "أُضيف الاقتراح إلى قائمة المراجعة.",
    declined: "مرفوض",
    declinedMsg: "رُفض اقتراح التصميم.",
    description: "الوصف",
    dialect: "اللهجة / المنطقة",
    disapprove: "رفض",
    done: "تم",
    empty: "لا توجد اقتراحات تصميم بهذه الفلاتر.",
    feedback: "ملاحظة التقييم",
    feedbackHelp: "اختياري. يستخدمها بيكاسو ليتعلّم ما يعجبك وما لا يعجبك.",
    feedbackPlaceholder: "ما الذي ينبغي تغييره، أو لماذا يناسب.",
    filters: "فلاتر",
    imageUrl: "رابط الصورة",
    language: "اللغة",
    listDescription:
      "عبارات بالخط العربي وتصاميم مولَّدة. وافق على ما يدخل الكتالوج، واترك ملاحظة قصيرة عند الرفض ليتعلّم بيكاسو.",
    listTitle: "اقتراحات التصميم",
    missing: "لم يُعثر على هذا الاقتراح.",
    notDone: "لم يتم",
    noteSaved: "حُفظت ملاحظة التقييم.",
    pending: "قيد المراجعة",
    phraseAr: "العبارة العربية",
    phraseEn: "الترجمة الإنجليزية",
    preview: "معاينة",
    reasonLabel: "سبب الرفض (اختياري)",
    sample: "معاينة محلية لقائمة اقتراحات التصميم. الموافقة والرفض تبقى على هذا الجهاز حتى يُوصل المتجر.",
    saveNote: "حفظ الملاحظة",
    saving: "جارٍ الحفظ…",
    source: "المصدر",
    status: "الحالة",
    style: "الأسلوب",
    tryAgain: "تعذّر الحفظ. أعد المحاولة.",
  },
} as const;

export type SuggestionCopyKey = keyof (typeof COPY)["en"];

const SuggestionLocaleContext = createContext<SuggestionLocale>("en");

export function SuggestionLocaleProvider({ children, locale }: { children: ReactNode; locale: SuggestionLocale }) {
  return <SuggestionLocaleContext.Provider value={locale}>{children}</SuggestionLocaleContext.Provider>;
}

export function useSuggestionLocale(): SuggestionLocale {
  return useContext(SuggestionLocaleContext);
}

export function suggestionText(locale: SuggestionLocale, key: SuggestionCopyKey): string {
  return COPY[locale][key];
}

export function useSuggestionText() {
  const locale = useSuggestionLocale();
  return (key: SuggestionCopyKey) => suggestionText(locale, key);
}
