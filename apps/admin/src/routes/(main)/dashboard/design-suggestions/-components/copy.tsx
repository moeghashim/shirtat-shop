import { createContext, type ReactNode, useCallback, useContext } from "react";

export type SuggestionLocale = "ar" | "en";

const COPY = {
  en: {
    add: "Add phrase",
    addHelp: "Phrase-first: Picasso adds the Arabic line here. Artwork attaches after you approve.",
    allCategories: "All categories",
    allDialects: "All dialects",
    allStatuses: "All approval statuses",
    approve: "Approve",
    approved: "Approved",
    approvedMsg: "Phrase approved. Picasso can generate the design next.",
    cancel: "Cancel",
    category: "Category",
    created: "Created",
    createdMsg: "Phrase added to the review queue.",
    declined: "Declined",
    declinedMsg: "Phrase declined.",
    description: "Description",
    designGenerated: "Generated",
    designPhraseOnly: "Phrase only",
    designPublished: "Published",
    designStatus: "Design status",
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
      "Phrase-first queue: approve or decline Arabic phrases, then Picasso generates artwork on arabicdesign.ai for approved lines.",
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
    status: "Approval",
    storeError: "The suggestion store could not be read. Reload after the storefront Blob store is available.",
    style: "Style",
    tryAgain: "Could not save. Try again.",
  },
  ar: {
    add: "إضافة عبارة",
    addHelp: "العبارة أولاً: يضيف بيكاسو السطر العربي هنا. يُرفق التصميم بعد موافقتك.",
    allCategories: "كل التصنيفات",
    allDialects: "كل اللهجات",
    allStatuses: "كل حالات الموافقة",
    approve: "موافقة",
    approved: "موافق عليه",
    approvedMsg: "وُافق على العبارة. يمكن لبيكاسو توليد التصميم بعد ذلك.",
    cancel: "إلغاء",
    category: "التصنيف",
    created: "تاريخ الإنشاء",
    createdMsg: "أُضيفت العبارة إلى قائمة المراجعة.",
    declined: "مرفوض",
    declinedMsg: "رُفضت العبارة.",
    description: "الوصف",
    designGenerated: "مولَّد",
    designPhraseOnly: "عبارة فقط",
    designPublished: "منشور",
    designStatus: "حالة التصميم",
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
      "قائمة تبدأ بالعبارة: وافق أو ارفض العبارات العربية، ثم يولّد بيكاسو التصميم على arabicdesign.ai للعبارات الموافق عليها.",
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
    status: "الموافقة",
    storeError: "تعذّر قراءة مخزن الاقتراحات. أعد التحميل بعد توفّر مخزن Blob في المتجر.",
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
  return useCallback((key: SuggestionCopyKey) => suggestionText(locale, key), [locale]);
}
