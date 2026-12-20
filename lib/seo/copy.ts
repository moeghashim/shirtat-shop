import type { Locale } from "@/lib/i18n";

interface PageMeta {
  description: string;
  title: string;
}

const PRODUCT_PAGE_META: Record<string, Record<Locale, PageMeta>> = {
  "al-adab-t-shirt": {
    ar: {
      description:
        "تيشيرت بلوحة خطية ذهبية طويلة لكلمة «الأدب»، أي حُسن الخُلق وفنّ القول. السعر الحالي والألوان في صفحة هذا التيشيرت، والطباعة بعد الطلب. تصميم شيرتات.",
      title: "تيشيرت «الأدب» بلوحة خطية ذهبية طويلة للبس | شيرتات",
    },
    en: {
      description:
        "An Arabic t-shirt with tall gold calligraphy of Al Adab, which names manners and the art of words. The price and the colours are on this page.",
      title: "Shop Al Adab Gold Arabic Calligraphy Tee | Shirtat",
    },
  },
  "al-hubb-wal-salam-sweatshirt": {
    ar: {
      description:
        "سويتشيرت بخط عربي أسود منساب يقرأ «الحب والسلام». تُطبع القطعة بعد الطلب، والسعر على البطاقة هو سعر هذا السويتشيرت الآن. المقاس في الصفحة. تصميم شيرتات.",
      title: "سويتشيرت «الحب والسلام» بخط أسود منساب طويل | شيرتات",
    },
    en: {
      description:
        "An Arabic sweatshirt in flowing black calligraphy of Al Hubb wal Salam, love and peace. The price on the card is the price you pay for this.",
      title: "Love and Peace Arabic Calligraphy Sweatshirt | Shirtat",
    },
  },
  "al-hubb-wal-salam-t-shirt": {
    ar: {
      description:
        "تيشيرت بخط عربي أسود منساب يقرأ «الحب والسلام». اختر المقاس واللون من الصفحة، والسعر هو السعر الحالي، والطباعة تتم بعد الطلب الآن. تصميم شيرتات.",
      title: "تيشيرت «الحب والسلام» بخط أسود منساب يُلبس | شيرتات",
    },
    en: {
      description:
        "An Arabic t-shirt in flowing black calligraphy that reads Al Hubb wal Salam: love and peace. The sizes and colours are on this shirt's page.",
      title: "Love and Peace Arabic Calligraphy T-Shirt | Shirtat",
    },
  },
  "al-kiram-qaleel-sweatshirt": {
    ar: {
      description:
        "سويتشيرت بخط أسود جريء لبيت السموأل «تعيّرنا أنّا قليل عديدنا» وجوابه «إن الكرام قليل». يُطبع بعد الطلب، والسعر على البطاقة. والمقاس في الصفحة. تصميم شيرتات.",
      title: "سويتشيرت «إن الكرام قليل» من بيت السموأل الشهير | شيرتات",
    },
    en: {
      description:
        "An Arabic sweatshirt in bold black calligraphy of al-Samaw'al's couplet: she says we are few, and the noble are always few. Printed after you order.",
      title: "Al-Samaw'al “The Noble Are Few” Sweatshirt | Shirtat",
    },
  },
  "al-zulm-kids-t-shirt": {
    ar: {
      description:
        "تيشيرت أطفال بخط ذهبي لقول «الظلم وضع الشيء في غير محله». مقاس الناشئة مكتوب في الصفحة، والسعر هو سعر القطعة الحالي، وتُطبع بعد أن تطلبها. تصميم شيرتات.",
      title: "تيشيرت أطفال بخط ذهبي: الظلم في غير موضعه | شيرتات",
    },
    en: {
      description:
        "A kids' Arabic t-shirt in gold calligraphy of the saying that injustice is putting a thing where it does not belong. Youth sizes are listed on the page.",
      title: "Al Zulm Kids' Arabic T-Shirt in Gold Ink | Shirtat",
    },
  },
  "ana-ibn-jala-hoodie": {
    ar: {
      description:
        "هودي بخط عربي جريء لبيت سحيم بن وثيل «أنا ابن جلا وطلّاع الثنايا». تفاصيل الفليس والسعر الحالي في صفحة الهودي، ويُطبع بعد الطلب. تصميم شيرتات.",
      title: "هودي «أنا ابن جلا وطلّاع الثنايا» بخط جريء | شيرتات",
    },
    en: {
      description:
        "An Arabic hoodie in bold calligraphy of Suhaym ibn Wathil's line, “I am the son of the clear dawn.” The fleece details and price are on this page.",
      title: "Ana Ibn Jala Bold Arabic Calligraphy Hoodie | Shirtat",
    },
  },
  "bayni-wa-baynak-camo-panel-hoodie": {
    ar: {
      description:
        "هودي بألواح تمويه وخط كوفي مربّع لبيت «ليت الذي بيني وبينك عامر». المقاسات والسعر الحالي في الصفحة، والطباعة بعد الطلب. تصميم شيرتات.",
      title: "هودي تمويه «بيني وبينك» بخط كوفي مربع | شيرتات",
    },
    en: {
      description:
        "A camo-panel hoodie in square Kufic of Bayni wa Baynak — the line wishing what lies between you and me were whole. Sizes and the live price are on this page.",
      title: "Bayni wa Baynak Camo Hoodie in Square Kufic | Shirtat",
    },
  },
  "bayni-wa-baynak-mock-neck-sweatshirt": {
    ar: {
      description:
        "سويتشيرت بياقة عالية بخط كوفي مربّع وخطوط ذهبية لبيت «ليت الذي بيني وبينك عامر». السعر الحالي والمقاس في صفحة القطعة قبل الشراء. تصميم شيرتات.",
      title: "سويتشيرت بياقة عالية «بيني وبينك» كوفي مربع | شيرتات",
    },
    en: {
      description:
        "A mock-neck sweatshirt in square Kufic of Bayni wa Baynak, with gold bars on the line wishing that bond were whole. The live price and sizes are on this page.",
      title: "Bayni wa Baynak Mock-Neck Sweatshirt | Square Kufic | Shirtat",
    },
  },
  "habibi-call-me-senator-mug": {
    ar: {
      description:
        "كوب سيراميك لامع بعبارة HABIBI, CALL ME SENATOR بالكريمي والأحمر الطوبي. تصميم ساخر لا يتبع سياسيًا ولا حزبًا، بسعة 11 أو 15 أونصة. تصميم شيرتات.",
      title: "كوب سيراميك لامع: Habibi, Call Me Senator | شيرتات",
    },
    en: {
      description:
        "A glossy ceramic mug in cream and brick reading “Habibi, Call Me Senator.” Parody lettering, not tied to any politician, in an 11oz or a 15oz.",
      title: "Habibi, Call Me Senator Glossy Ceramic Mug | Shirtat",
    },
  },
  "sa-ateer-yawman-t-shirt": {
    ar: {
      description:
        "تيشيرت بخط زيتوني ولمسات حمراء يقرأ «سأطير يومًا». اختر المقاس واللون من صفحة التيشيرت، والسعر المعروض هو السعر الحالي، والطباعة بعد الطلب. تصميم شيرتات.",
      title: "تيشيرت «سأطير يومًا» بخط زيتوني ولمسة من أحمر | شيرتات",
    },
    en: {
      description:
        "An Arabic t-shirt in olive calligraphy with small red accents, reading “I will fly one day.” Choose the size and colour on this shirt's page.",
      title: "Arabic Calligraphy Tee: I Will Fly One Day | Shirtat",
    },
  },
  "sa-ateer-yawman-tote-bag": {
    ar: {
      description:
        "حقيبة قماشية بخط زيتوني ولمسات حمراء تقرأ «سأطير يومًا». السعر على البطاقة هو سعر هذه الحقيبة الآن، وتُطبع العبارة بعد الطلب لتُهدى. تصميم شيرتات.",
      title: "حقيبة «سأطير يومًا» بخط زيتوني ولمسة من أحمر | شيرتات",
    },
    en: {
      description:
        "An Arabic tote bag in olive calligraphy with red accents, reading “I will fly one day.” The price on the card is this bag's current catalog price.",
      title: "Arabic Calligraphy Tote: I Will Fly One Day | Shirtat",
    },
  },
  "tafakkar-sweatshirt": {
    ar: {
      description:
        "سويتشيرت بخط كوفي هندسي عريض لكلمة «تفكّر»، بمعنى تأمّل ثم فكّر. المقاسات والسعر الحالي في صفحة السويتشيرت، والطباعة تتم بعد الطلب. تصميم شيرتات.",
      title: "سويتشيرت «تفكّر» بخط كوفي هندسي عريض للبس | شيرتات",
    },
    en: {
      description:
        "An Arabic sweatshirt in bold geometric Kufic of the word Tafakkar: reflect, and think. Sizes and the current price are on the sweatshirt's page.",
      title: "Tafakkar Kufic Arabic Calligraphy Sweatshirt | Shirtat",
    },
  },
  "tafakkar-t-shirt": {
    ar: {
      description:
        "تيشيرت بخط كوفي هندسي عريض يقرأ «تفكّر»، بمعنى تأمّل ثم فكّر. الألوان والمقاس والسعر الحالي في صفحة التيشيرت، والطباعة بعد الطلب. تصميم شيرتات.",
      title: "تيشيرت «تفكّر» بخط كوفي هندسي عريض للشراء | شيرتات",
    },
    en: {
      description:
        "An Arabic t-shirt in bold geometric Kufic that reads Tafakkar: pause, and think. The colours, the sizes and the current price are on this page.",
      title: "Tafakkar Kufic Arabic Calligraphy T-Shirt | Shirtat",
    },
  },
};

/** Buying-intent title and description for a product page. Shopify SEO fields stay untouched. */
export function productPageMeta(handle: string, locale: Locale): PageMeta | undefined {
  return PRODUCT_PAGE_META[handle]?.[locale];
}
