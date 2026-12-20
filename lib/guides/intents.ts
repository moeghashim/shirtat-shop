import type { Guide } from "./types";

export const INTENT_GUIDES: Guide[] = [
  {
    empty: {
      ar: "الاسم يُرسم من صفحة التصميم، والسعر يظهر هناك قبل السلة.",
      en: "The name is drawn on the design page, which shows the price before the cart.",
    },
    faqs: [
      {
        question: {
          ar: "هل يمكن كتابة اسم على تيشيرت أو هودي؟",
          en: "Can I put a name on a t-shirt or a personalised hoodie?",
        },
        answer: {
          ar: "نعم. تكتب الاسم أو جملة قصيرة في صفحة التصميم، وتختار الخط، وترى السعر قبل السلة. التيشيرت بقصتين، والهودي بقصة واحدة. يراجع مصمّم العمل قبل الطباعة.",
          en: "Yes. You write the name or a short sentence on the design page, pick a script, and see the price before the cart. The t-shirt has two fits; the hoodie has one. A designer reviews the art before printing.",
        },
      },
      {
        question: {
          ar: "هل تشحنون إلى المملكة المتحدة والولايات المتحدة؟",
          en: "Do you ship to the UK and the United States?",
        },
        answer: {
          ar: "نعم. تُطبع القطعة عند الطلب وتُشحن مع التتبع. خيارات الشحن تظهر عند الدفع إن كان عنوانك ضمن التغطية. الكوب المخصص إلى الولايات المتحدة وأوروبا والمملكة المتحدة فقط.",
          en: "Yes. Each piece is printed to order and ships with tracking. Shipping options appear at checkout if your address is covered. A custom mug ships only to the United States, Europe and the UK.",
        },
      },
    ],
    h1: {
      ar: "تيشيرت أو هودي باسمك بالخط العربي",
      en: "An Arabic name shirt or personalised hoodie",
    },
    intro: [
      {
        ar: "تيشيرت الاسم العربي يُصنع من صفحة التصميم: تكتب الاسم أو جملة قصيرة، وتختار الخط، وترى السعر قبل الإضافة إلى السلة. الهودي المخصص بنفس الطريقة إن أردت هوديًا باسم عربي.",
        en: "A custom Arabic name shirt is made on the design page: you write the name or a short sentence, choose a script, and see the price before you add it to the cart. The same builder makes a personalised Arabic hoodie when you open it with the hoodie selected.",
      },
      {
        ar: "لا حاجة إلى حساب لرؤية السعر أو للإضافة. التيشيرت المخصص فيه قصة للرجال وقصة للنساء. الهودي قصة واحدة، والكوب يُشحن إلى الولايات المتحدة وأوروبا والمملكة المتحدة فقط.",
        en: "No account is required to see the price or to add it. The custom t-shirt has a men's fit and a women's fit. The hoodie is one fit, and the mug ships only to the United States, Europe and the UK.",
      },
      {
        ar: "ينهي مصمّم العمل قبل الطباعة، وهذا يضيف يومًا إلى يومين إلى الإنتاج. الشحن مع التتبع إلى الولايات المتحدة والمملكة المتحدة ووجهات أخرى يغطيها شركاء الطباعة.",
        en: "A designer finishes the artwork before it is printed, which adds 1 to 2 days to production. Shipping with tracking reaches the United States, the UK and other destinations our print partners cover.",
      },
    ],
    links: [
      { href: "/design", label: { ar: "افتح المصمّم", en: "Open the design builder" } },
      {
        href: "/design?product=hoodie",
        label: { ar: "هودي باسمك", en: "A personalised Arabic hoodie" },
      },
      { href: "/collections/t-shirts", label: { ar: "تيشيرتات جاهزة", en: "Ready-made t-shirts" } },
      {
        href: "/collections/hoodies",
        label: { ar: "هوديز الخط العربي", en: "Arabic calligraphy hoodies" },
      },
      { href: "/glossary", label: { ar: "معجم العبارات", en: "Phrase glossary" } },
    ],
    match: { kind: "none" },
    metaDescription: {
      ar: "اكتب اسمك بالخط العربي على تيشيرت أو هودي أو كوب. اختر الخط، واطّلع على السعر قبل السلة، والشحن إلى الولايات المتحدة والمملكة المتحدة.",
      en: "Your name in Arabic calligraphy on a t-shirt, personalised hoodie or mug. Pick a script, see the price, no account needed. Ships to the US and UK.",
    },
    metaTitle: {
      ar: "تيشيرت وهودي باسمك بالعربي | شيرتات",
      en: "Arabic Name Shirt & Hoodie: Your Name in Arabic | Shirtat",
    },
    path: "/custom-arabic-name-shirt",
    sections: [
      {
        heading: { ar: "ما الذي يُطبع", en: "What gets printed" },
        paragraphs: [
          {
            ar: "الاسم يُرسم بالخط الذي تختاره، لا يُلصق بخط حاسوبي على صورة جاهزة ثم يُشحن كما هو. المعاينة في الصفحة تقريب للخط، والعمل النهائي يراجعه مصمّم.",
            en: "The name is drawn in the style you pick. It is not a computer font pasted onto a finished photo and shipped as-is. The preview on the page approximates the hand, and a designer reviews the final art.",
          },
        ],
      },
      {
        heading: { ar: "هودي باسم عربي", en: "A personalised Arabic hoodie" },
        paragraphs: [
          {
            ar: "إن أردت هوديًا لا تيشيرتًا، افتح صفحة التصميم مع الهودي، أو ابدأ من مجموعة الهوديز. القصة واحدة للجنسين، والسعر يظهر قبل السلة.",
            en: "If you want a hoodie rather than a tee, open the design page on the hoodie, or start from the hoodies collection. The fit is one unisex cut, and the price shows before the cart.",
          },
        ],
      },
    ],
    seoDescription: {
      ar: "اكتب اسمك بالخط العربي على تيشيرت أو هودي أو كوب. السعر في الصفحة، ولا حساب قبل السلة.",
      en: "Put your name in Arabic calligraphy on a t-shirt, hoodie or mug. The price is on the page, and no account is required before the cart.",
    },
    seoTitle: {
      ar: "تيشيرت باسمك بالخط العربي | شيرتات",
      en: "Custom Arabic Name Shirt | Shirtat",
    },
  },
];
