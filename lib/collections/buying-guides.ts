import type { Locale } from "@/lib/i18n";

export interface BuyingGuideFaq {
  answer: { ar: string; en: string };
  question: { ar: string; en: string };
}

export interface BuyingGuideSection {
  heading: { ar: string; en: string };
  paragraphs: { ar: string; en: string }[];
}

export interface CollectionBuyingGuide {
  faqs?: BuyingGuideFaq[];
  heading: { ar: string; en: string };
  sections: BuyingGuideSection[];
}

const HOODIES: CollectionBuyingGuide = {
  faqs: [
    {
      question: {
        ar: "ما هودي الخط العربي؟",
        en: "What is an Arabic calligraphy hoodie?",
      },
      answer: {
        ar: "هودي مطبوع بخط عربي مرسوم، لا بخط حاسوبي ملصوق على صورة. بعض التصاميم الجاهزة كوفي هندسي أو مربّع، ويمكنك كتابة جملتك من صفحة التصميم.",
        en: "A hoodie printed with Arabic writing drawn as calligraphy, not a computer font pasted onto a photo. Some ready-made designs are geometric or square Kufic, and you can write your own sentence on the design page.",
      },
    },
    {
      question: {
        ar: "هل يمكن طلب هودي عربي مخصّص باسمي؟",
        en: "Can I order a personalised Arabic hoodie with my name?",
      },
      answer: {
        ar: "نعم. افتح صفحة التصميم مع الهودي، واكتب الاسم أو جملة قصيرة، واختر الخط، واطّلع على السعر قبل السلة. يراجع مصمّم العمل قبل الطباعة، وهذا يضيف يومًا إلى يومين.",
        en: "Yes. Open the design page on the hoodie, write the name or a short sentence, pick a script, and see the price before the cart. A designer reviews the art before printing, which adds 1 to 2 days.",
      },
    },
    {
      question: {
        ar: "هل الخط مطرّز أم مطبوع؟",
        en: "Is the writing embroidered or printed?",
      },
      answer: {
        ar: "هوديز المتجر تُطبع على القماش (طباعة مباشرة أو الطريقة المذكورة في صفحة المنتج). التطريز في شيرتات للقبعات الشتوية حين يُذكر هناك، لا للهوديز الجاهزة.",
        en: "Shop hoodies are printed on the fleece (direct-to-garment or the method named on the product page). Embroidery at Shirtat is for beanies when that page says so, not for ready-made hoodies.",
      },
    },
    {
      question: {
        ar: "هل تشحنون الهوديز إلى المملكة المتحدة والولايات المتحدة؟",
        en: "Do you ship Arabic hoodies to the UK and the United States?",
      },
      answer: {
        ar: "نعم. كل هودي يُطبع عند الطلب ويُشحن مع التتبع. خيارات الشحن وتكلفتها تظهر عند الدفع حسب العنوان. راجع سياسة الشحن لأوقات الإنتاج والتوصيل.",
        en: "Yes. Each hoodie is printed to order and ships with tracking. Shipping options and cost appear at checkout for your address. See the shipping policy for production and delivery windows.",
      },
    },
    {
      question: {
        ar: "ما القصة والمقاسات؟",
        en: "What fit and sizes do the hoodies use?",
      },
      answer: {
        ar: "الهودي القياسي في الكتالوج Gildan 18500 بقصة للجنسين، وبعض الهوديز خامات أخرى. المقاسات والألوان في صفحة كل منتج.",
        en: "The standard hoodie in the catalog is the unisex Gildan 18500 fleece, and some hoodies use other blanks. Sizes and colours are on each product page.",
      },
    },
  ],
  heading: {
    ar: "شراء هودي بخط عربي",
    en: "Buying an Arabic calligraphy hoodie",
  },
  sections: [
    {
      heading: {
        ar: "الكوفي والثلث والديواني",
        en: "Kufic, Thuluth and Diwani",
      },
      paragraphs: [
        {
          ar: "بعض التصاميم الجاهزة كوفي هندسي أو كوفي مربّع، كما في نص تفكّر وبيّني وبينك، والبقية بأيدٍ أخرى. يمكن طلب الثلث أو الديواني أو الكوفي الحديث من [[/design?product=hoodie|صفحة التصميم]].",
          en: "Some ready-made designs are geometric or square Kufic, which is what the Tafakkar and Bayni wa Baynak text says, and the others use different hands. You can request Thuluth, Diwani or Modern Kufic from the [[/design?product=hoodie|design page]].",
        },
        {
          ar: "لمعرفة كل خط: [[/scripts/kufic|الكوفي]]، [[/scripts/thuluth|الثلث]]، و[[/scripts/diwani|الديواني]].",
          en: "Read more about [[/scripts/kufic|Kufic]], [[/scripts/thuluth|Thuluth]] and [[/scripts/diwani|Diwani]].",
        },
      ],
    },
    {
      heading: { ar: "القصة والمقاسات", en: "Fit and sizing" },
      paragraphs: [
        {
          ar: "الهودي القياسي Gildan 18500 بقصة للجنسين. بعض الهوديز خامات أخرى؛ صفحة المنتج هي المرجع للمقاس واللون.",
          en: "The standard hoodie is the unisex Gildan 18500. Some hoodies use other blanks; the product page is the source for size and colour.",
        },
      ],
    },
    {
      heading: {
        ar: "هودي باسم أو جملة من عندك",
        en: "A custom-name hoodie",
      },
      paragraphs: [
        {
          ar: "جملتك أو اسمك يُرسم على هودي من [[/design?product=hoodie|صفحة التصميم]]. السعر يظهر قبل السلة، ولا يُطلب حساب قبل ذلك. يضيف إنهاء المصمّم يومًا إلى يومين قبل الطباعة.",
          en: "A sentence or name of your own is drawn on a hoodie from the [[/design?product=hoodie|design page]]. The price shows before the cart, and no account is required first. Designer finishing adds 1 to 2 days before printing.",
        },
      ],
    },
    {
      heading: {
        ar: "الشحن إلى الولايات المتحدة والمملكة المتحدة",
        en: "Shipping to the US and the UK",
      },
      paragraphs: [
        {
          ar: "الإنتاج عادةً خلال 2 إلى 5 أيام عمل، ثم التوصيل حسب العنوان. الهودي هدية مناسبة للشتاء وللعيد مع شحن دولي إلى المملكة المتحدة؛ اطلب مبكرًا في مواسم الذروة. التفاصيل في [[/shipping|سياسة الشحن]].",
          en: "Production usually takes 2–5 business days, then delivery depends on the address. A hoodie suits winter gifting and Eid with international shipping to the UK; order early in busy seasons. Details are on the [[/shipping|shipping policy]] page.",
        },
      ],
    },
  ],
};

const T_SHIRTS: CollectionBuyingGuide = {
  heading: {
    ar: "شراء تيشيرت بخط عربي",
    en: "Buying an Arabic calligraphy t-shirt",
  },
  sections: [
    {
      heading: { ar: "القماش والقصة", en: "Fabric and fit" },
      paragraphs: [
        {
          ar: "التيشيرت القياسي في الكتالوج Bella+Canvas 3001 بقصة للجنسين. المقاسات والألوان في صفحة كل منتج. التيشيرت المخصص في [[/design|صفحة التصميم]] بقصة للرجال وقصة للنساء.",
          en: "The standard tee in the catalog is the unisex Bella+Canvas 3001. Sizes and colours are on each product page. The custom tee on the [[/design|design page]] has a men's fit and a women's fit.",
        },
      ],
    },
    {
      heading: { ar: "أساليب الخط", en: "Calligraphy scripts" },
      paragraphs: [
        {
          ar: "التصاميم الجاهزة بأيدٍ عربية مختلفة؛ بعضها كوفي هندسي أو مربّع. لكتابة اسم أو جملة بالثلث أو الديواني أو الكوفي الحديث، افتح [[/design|المصمّم]].",
          en: "Ready-made designs use different Arab hands; some are geometric or square Kufic. To write a name or sentence in Thuluth, Diwani or Modern Kufic, open the [[/design|design builder]].",
        },
        {
          ar: "تعرّف على [[/scripts/kufic|الكوفي]] و[[/scripts/thuluth|الثلث]] و[[/scripts/diwani|الديواني]].",
          en: "Learn about [[/scripts/kufic|Kufic]], [[/scripts/thuluth|Thuluth]] and [[/scripts/diwani|Diwani]].",
        },
      ],
    },
    {
      heading: {
        ar: "تيشيرت باسم عربي مخصّص",
        en: "Custom-name Arabic tees",
      },
      paragraphs: [
        {
          ar: "اسمك أو عبارة قصيرة تُرسم على تيشيرت من [[/design|صفحة التصميم]]. السعر يظهر قبل السلة، ولا حساب قبل ذلك.",
          en: "Your name or a short phrase is drawn on a tee from the [[/design|design page]]. The price shows before the cart, and no account is required first.",
        },
      ],
    },
  ],
};

const BY_HANDLE = new Map<string, CollectionBuyingGuide>([
  ["hoodies", HOODIES],
  ["t-shirts", T_SHIRTS],
]);

export function collectionBuyingGuide(handle: string): CollectionBuyingGuide | undefined {
  return BY_HANDLE.get(handle);
}

export function pickBuyingText(text: { ar: string; en: string }, locale: Locale): string {
  return locale === "ar" ? text.ar : text.en;
}
