export type OverviewLocale = "ar" | "en";

const COPY = {
  en: {
    applications: "Applications pending",
    applicationsHelp: "Designers waiting for a decision.",
    attention: "Needs attention",
    balance: "Balance owed",
    balanceHelp: "Available commission minus payments.",
    chatsHelp: "Open a conversation to rate each reply. Thumbs up or thumbs down, on that conversation.",
    chatsTitle: "Conversations",
    chatsUnavailable: "Chat review did not load.",
    description: "What is waiting, what is on hold, and what is owed.",
    designersUnavailable: "Designer records did not load.",
    hold: "On hold",
    holdHelp: "Commission still inside the 30-day hold.",
    holdLine: "On hold",
    noApplications: "No applications are pending.",
    noChats: "No conversations yet.",
    noMoney: "Nothing is on hold or ready to pay.",
    noWaiting: "No designs are waiting for review.",
    openChats: "Open chat review",
    openDesigners: "Open designers",
    openDesigns: "Open design review",
    openPayouts: "Open payouts",
    openSeo: "Open the SEO plan",
    paid: "Royalties paid",
    paidHelp: "Recorded payments to designers, to date.",
    payable: "Eligible to pay",
    payableHelp: "Balances at or above $25.",
    payableLine: "Payable",
    replies: "replies",
    reply: "reply",
    royalties: "Royalties, 30 days",
    salesHelp:
      "From orders already on the ledger. New orders come from the last 60 days Shopify returns. There is no separate orders page.",
    salesUnavailable:
      "Shopify sales could not be read. Payments are still listed on Payouts. Balances need those sales.",
    sample: "Sample data on this machine. Not a live Shopify read.",
    seoHelp: "The plan lives on its own page. This dashboard does not call Search Console.",
    seoTitle: "SEO plan",
    title: "Dashboard",
    units: "Units, 30 days",
    waiting: "Designs waiting",
    waitingHelp: "Submitted designs that are not on a product yet.",
  },
  ar: {
    applications: "طلبات بانتظار القرار",
    applicationsHelp: "مصممون بانتظار قبول أو رفض.",
    attention: "يحتاج متابعة",
    balance: "الرصيد المستحق",
    balanceHelp: "العمولة المتاحة ناقص المدفوعات.",
    chatsHelp: "افتح المحادثة لتقييم كل رد. إبهام للأعلى أو للأسفل، داخل تلك المحادثة.",
    chatsTitle: "المحادثات",
    chatsUnavailable: "تعذّر تحميل مراجعة المحادثات.",
    description: "ما ينتظر المراجعة، وما هو قيد الحجز، وما هو مستحق.",
    designersUnavailable: "تعذّر تحميل سجلات المصممين.",
    hold: "قيد الحجز",
    holdHelp: "عمولة ما زالت داخل فترة الحجز البالغة 30 يومًا.",
    holdLine: "قيد الحجز",
    noApplications: "لا طلبات معلّقة.",
    noChats: "لا محادثات بعد.",
    noMoney: "لا مبلغ قيد الحجز ولا مبلغ جاهز للدفع.",
    noWaiting: "لا تصاميم بانتظار المراجعة.",
    openChats: "افتح مراجعة المحادثات",
    openDesigners: "افتح المصممين",
    openDesigns: "افتح مراجعة التصاميم",
    openPayouts: "افتح المدفوعات",
    openSeo: "افتح خطة البحث",
    paid: "العوائد المدفوعة",
    paidHelp: "دفعات مسجّلة للمصممين، حتى اليوم.",
    payable: "جاهز للدفع",
    payableHelp: "أرصدة بلغت 25 دولارًا أو أكثر.",
    payableLine: "قابل للدفع",
    replies: "ردود",
    reply: "رد",
    royalties: "العوائد، 30 يومًا",
    salesHelp:
      "من الطلبات المسجّلة في السجل. الطلبات الجديدة تأتي من آخر 60 يومًا يعيدها شوبيفاي. لا توجد صفحة طلبات مستقلة.",
    salesUnavailable: "تعذّرت قراءة مبيعات شوبيفاي. المدفوعات ما زالت في صفحة المدفوعات. الأرصدة تحتاج تلك المبيعات.",
    sample: "بيانات عينة على هذا الجهاز. ليست قراءة حية من شوبيفاي.",
    seoHelp: "الخطة في صفحتها. هذه اللوحة لا تتصل بـ Search Console.",
    seoTitle: "خطة البحث",
    title: "لوحة المتابعة",
    units: "الوحدات، 30 يومًا",
    waiting: "تصاميم بانتظار المراجعة",
    waitingHelp: "تصاميم مُرسلة ولم تُربط بمنتج بعد.",
  },
} as const;

export type OverviewKey = keyof typeof COPY.en;

export function overviewText(locale: OverviewLocale, key: OverviewKey): string {
  return COPY[locale][key];
}

export function paidSummary(locale: OverviewLocale, payments: number, designers: number): string {
  if (locale === "ar") {
    const payment = payments === 1 ? "دفعة" : "دفعات";
    const designer = designers === 1 ? "مصمم" : "مصممين";
    return `${payments} ${payment} · ${designers} ${designer}`;
  }
  const payment = payments === 1 ? "payment" : "payments";
  const designer = designers === 1 ? "designer" : "designers";
  return `${payments} ${payment} · ${designers} ${designer}`;
}
