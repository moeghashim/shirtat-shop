import type { Guide } from "./types";

export const GIFT_GUIDE: Guide = {
  empty: {
    ar: "الروابط أدناه تفتح المجموعات وصفحة التصميم حتى لو لم تُحمَّل البطاقات.",
    en: "The links below open the collections and the design page even when the cards do not load.",
  },
  h1: { ar: "دليل هدايا الخط العربي", en: "A gift guide for Arabic calligraphy" },
  intro: [
    {
      ar: "هدايا شيرتات خط عربي على تيشيرت أو هودي أو سويتشيرت أو حقيبة أو قبعة أو كوب. السعر المعروض «يبدأ من» أقل سعر حالي في Shopify، ويتبدّل مع الكتالوج.",
      en: "Shirtat gifts are Arabic calligraphy on a t-shirt, hoodie, sweatshirt, tote, cap or mug. A price shown here is “from” the current Shopify minimum, and it changes with the catalog.",
    },
    {
      ar: "التيشيرت القياسي Bella+Canvas 3001 بقصة للجنسين، والهودي القياسي Gildan 18500، والسويتشيرت القياسي Gildan 18000. بعض القطع خامات أخرى. التيشيرت المخصص فيه قصة للرجال وقصة للنساء، فتختار القصة لمن تُهدي.",
      en: "The standard t-shirt is the unisex Bella+Canvas 3001, the standard hoodie is the unisex Gildan 18500, and the standard sweatshirt is the unisex Gildan 18000. Some pieces use other blanks. The custom t-shirt has a men's fit and a women's fit, so you can match the gift to him or to her.",
    },
    {
      ar: "تيشيرت الأطفال الذي يصفه المتجر هو Bella+Canvas 3001Y بمقاس الناشئة. مقاس العمر مكتوب في صفحة المنتج، وكذلك بدلة الرضّع.",
      en: "The kids' t-shirt the shop describes is a Bella+Canvas 3001Y youth tee. The age size is on the product page, as it is for a baby bodysuit.",
    },
  ],
  links: [
    { href: "/design", label: { ar: "هدية باسم", en: "A gift with a name" } },
    { href: "/collections/kids", label: { ar: "أطفال", en: "Kids" } },
    { href: "/collections/baby", label: { ar: "رضّع", en: "Baby" } },
    { href: "/eid-gift-t-shirt", label: { ar: "هدية العيد", en: "Eid gift" } },
    { href: "/ramadan-eid-gifts", label: { ar: "رمضان والعيد 2027", en: "Ramadan and Eid 2027" } },
    {
      href: "/collections/islamic-t-shirts",
      label: { ar: "تيشيرتات إسلامية", en: "Islamic t-shirts" },
    },
    { href: "/collections/t-shirts", label: { ar: "تيشيرتات", en: "T-shirts" } },
    { href: "/arabic-calligraphy-hoodie", label: { ar: "هوديز الخط", en: "Calligraphy hoodies" } },
  ],
  match: { kind: "gift" },
  metaDescription: {
    ar: "هدايا بخط عربي على تيشيرت أو هودي أو سويتشيرت أو حقيبة أو كوب: له، ولها، وللأطفال. اختر عبارة جاهزة أو اكتب اسمًا، مع إرشاد للشحن إلى الولايات المتحدة والمملكة المتحدة.",
    en: "Arabic gifts on a t-shirt, hoodie, sweatshirt, tote, cap or mug: for him, for her, and for kids. Pick a ready-made phrase, or a personalised name. Ships to the US and UK.",
  },
  metaTitle: {
    ar: "هدايا عربية: تيشيرت، هودي، حقيبة أو كوب هدية | شيرتات",
    en: "Arabic Gifts on Shirts, Hoodies and Mugs | Shirtat",
  },
  path: "/gift-guide",
  sections: [
    {
      heading: { ar: "له", en: "For him" },
      paragraphs: [
        {
          ar: "الهوديز والسويتشيرتات والتيشيرتات ذات المعنى هدية رجالية يومية واضحة. القطع الجاهزة بقصة للجنسين؛ إن أردت قصة رجالية أوضح فافتح صفحة التصميم على التيشيرت الرجالي، أو هوديًا بقصة واحدة.",
          en: "Hoodies, sweatshirts and meaning-led tees make a clear everyday gift for him. Ready-made pieces are unisex fits; for a clearer men's cut, open the design page on the men's tee, or a hoodie in the one unisex fit.",
        },
        {
          ar: "ابدأ من مجموعة الهوديز أو من دليل هودي الخط العربي، أو اكتب اسمًا من صفحة التصميم.",
          en: "Start from the hoodies collection or the Arabic calligraphy hoodie guide, or write a name on the design page.",
        },
      ],
    },
    {
      heading: { ar: "لها", en: "For her" },
      paragraphs: [
        {
          ar: "التيشيرت بقصة نسائية في صفحة التصميم، والحقائب القماشية، والأكواب، والتيشيرتات الجاهزة بقصة للجنسين تناسبها إن وافق المقاس. الاسم أو التحية القصيرة تُكتب من المصمّم.",
          en: "The women's-fit tee on the design page, tote bags, mugs, and ready-made unisex tees when the size works. A name or short greeting is written in the builder.",
        },
      ],
    },
    {
      heading: { ar: "للأطفال والعائلة", en: "For kids and family" },
      paragraphs: [
        {
          ar: "تيشيرتات الأطفال Bella+Canvas 3001Y بمقاس الناشئة، وبدلات الرضّع بنفس العبارات التي على قطع البالغين. مقاس العمر في صفحة المنتج. مناسبة لعيد أول أو لهدية تطابق العائلة.",
          en: "Kids' tees are Bella+Canvas 3001Y youth sizes, and baby bodysuits carry the same phrases as the adult pieces. The age size is on the product page. They suit a first Eid outfit or a gift that matches the family.",
        },
      ],
    },
    {
      heading: { ar: "اسم مخصّص", en: "A personalised name" },
      paragraphs: [
        {
          ar: "الاسم أو الجملة القصيرة تُكتب في صفحة التصميم على تيشيرت أو هودي أو كوب. السعر ظاهر قبل السلة، ولا يُطلب حساب قبل ذلك. الكوب المخصص يُشحن إلى الولايات المتحدة وأوروبا والمملكة المتحدة فقط.",
          en: "A name or a short sentence is written on the design page, on a t-shirt, hoodie or mug. The price is shown before the cart, and no account is required before that. A custom mug ships only to the United States, Europe and the UK.",
        },
      ],
    },
    {
      heading: {
        ar: "متى تطلب للشحن إلى الولايات المتحدة والمملكة المتحدة",
        en: "When to order for US and UK shipping",
      },
      paragraphs: [
        {
          ar: "من سياسة الشحن: الإنتاج عادةً 2 إلى 5 أيام عمل، ثم 3 إلى 7 للتوصيل المحلي، و7 إلى 20 للشحن الدولي. العمل المخصص يضيف يومًا إلى يومين. هذه تقديرات لا ضمانات.",
          en: "From the shipping policy: production usually takes 2–5 business days, then 3–7 for domestic delivery and 7–20 for international. A personalised piece adds 1 to 2 days. These are estimates, not guarantees.",
        },
        {
          ar: "لهدايا العيد 2027 (متوقع 9 أو 10 مارس): اطلب للولايات المتحدة في أواخر فبراير تقريبًا، وللمملكة المتحدة في أوائل فبراير أو قبله. لرمضان (متوقع من 8 فبراير) اطلب قبل ذلك بأسابيع، ولا سيما للشحن الدولي. راجع دليل رمضان والعيد للتواريخ المتوقعة.",
          en: "For Eid 2027 gifts (expected 9 or 10 March): order for the US by late February, and for the UK by early February or earlier. For Ramadan (expected from 8 February), order weeks ahead, especially for international shipping. See the Ramadan and Eid guide for expected dates.",
        },
      ],
    },
    {
      heading: {
        ar: "مواعيد الشحن المقترحة لنهاية السنة",
        en: "Suggested year-end shipping dates",
      },
      paragraphs: [
        {
          ar: "التواريخ أدناه مواعيد تقترحها Printify لتقديم الطلب ليصل قبل 24 ديسمبر 2026. الخانة الفارغة في صفحتهم تعني أن الخدمة غير معروضة. الناقل قد يتأخر. ليست وعدًا من شيرتات بيوم تسليم.",
          en: "The dates below are the ones Printify suggests for submitting an order to arrive before 24 December 2026. An empty cell on their page means that service is not offered. A carrier can still delay a parcel. They are not a Shirtat promise of a delivery day.",
        },
        {
          ar: "ملابس الولايات المتحدة وأكوابها في الأغلب من Printify Choice. الحقائب القماشية من The Print Bar، فلا ننقل إليها تواريخ Choice، وتاريخها في صف ذلك المطبّع على الصفحة نفسها ولم نثبته هنا. أكواب أوروبا والمملكة المتحدة من OPT OnDemand في ألمانيا.",
          en: "Most US apparel and US mugs are Printify Choice. Tote bags are The Print Bar, so they do not inherit the Choice dates. That provider's row is on the same page and is not quoted here. Mugs for Europe and the UK are OPT OnDemand in Germany.",
        },
        {
          ar: "Printify Choice، الاقتصاد إلى الولايات المتحدة: 7 ديسمبر 2026. والتوصيل القياسي إلى الولايات المتحدة: 9 ديسمبر 2026.",
          en: "Printify Choice, United States economy: 7 December 2026. United States standard: 9 December 2026.",
        },
        {
          ar: "Printify Choice، القياسي: كندا 3 ديسمبر 2026، أوروبا 8 ديسمبر 2026، المملكة المتحدة 10 ديسمبر 2026، ألمانيا 10 ديسمبر 2026، أستراليا 8 ديسمبر 2026، نيوزيلندا 27 نوفمبر 2026، وبقية العالم 20 نوفمبر 2026.",
          en: "Printify Choice standard: Canada 3 December 2026, Europe 8 December 2026, the UK 10 December 2026, Germany 10 December 2026, Australia 8 December 2026, New Zealand 27 November 2026, and the rest of the world 20 November 2026.",
        },
        {
          ar: "OPT OnDemand، القياسي إلى أوروبا: 7 ديسمبر 2026. هذا تاريخ أكواب أوروبا، لا تاريخ ملابس الولايات المتحدة.",
          en: "OPT OnDemand, Europe standard: 7 December 2026. That date is for European mugs, not for US apparel.",
        },
        {
          ar: "قُرئت من صفحة Printify لحالة التوريد في 11 نوفمبر 2026: https://printify.com/network-fulfillment-status/#cut-off-dates",
          en: "Read from Printify's network fulfillment page on 11 November 2026: https://printify.com/network-fulfillment-status/#cut-off-dates",
        },
      ],
    },
  ],
  seoDescription: {
    ar: "دليل هدايا الخط العربي: له ولها وللأطفال والرضّع، وبالاسم المخصّص، مع أسعار Shopify ومواعيد الشحن المقترحة.",
    en: "An Arabic calligraphy gift guide: for him, for her, kids and baby, a personalised name, live Shopify prices, and suggested shipping windows.",
  },
  seoTitle: {
    ar: "دليل هدايا الخط العربي | شيرتات",
    en: "Arabic Calligraphy Gift Guide | Shirtat",
  },
};
