/**
 * Ramadan & Eid 2027 gift guide.
 *
 * Prices were read from live product markdown on 2 December 2026
 * (Europe/London). They are Shopify "from" figures and will change.
 * Every product href was HTTP 200 on that date.
 */

import type { Guide, GuideFaq, LocalText } from "./types";

export type { GuideFaq };

export interface GuidePick {
  blurb: LocalText;
  /** Recipient or budget group, used to place the card under a section. */
  group:
    | "baby"
    | "budget-mid"
    | "budget-over"
    | "budget-under"
    | "custom"
    | "him-her"
    | "kids"
    | "meaning";
  /** Shopify handle, omitted for the design page. */
  handle?: string;
  /** Root-relative path. Locale prefix is added by the existing Link helper. */
  href: string;
  /**
   * Price snapshot, USD, 2 December 2026 (Europe/London).
   * Omit for /design, where the price is shown on that page.
   */
  priceFrom?: string;
  title: LocalText;
}

export interface DateFacts {
  checked: string;
  disclaimer: LocalText;
  eidAlAdhaExpected: LocalText;
  eidAlFitrExpected: LocalText;
  ramadanExpected: LocalText;
  sources: { label: string; url: string }[];
}

export const PATH = "/ramadan-eid-gifts";

export const PRICE_SNAPSHOT =
  "Prices below are the live Shopify figures read on 2 December 2026 (Europe/London). They are “from” amounts and change with the catalog. The product page is the source.";

export const DATE_FACTS: DateFacts = {
  checked: "2026-12-02",
  disclaimer: {
    ar: "هذه تواريخ متوقعة، لا إعلانًا. يبدأ الشهر برؤية الهلال في بلدك، وقد يتقدّم التاريخ أو يتأخّر يومًا. اتبع إعلان المحكمة أو دار الإفتاء أو المسجد في بلدك.",
    en: "These are expected dates, not an announcement. The month begins with the moon sighting in your country, and the date can move by a day. Follow the announcement from the authority or mosque you rely on.",
  },
  eidAlAdhaExpected: {
    ar: "عيد الأضحى، في التقويم المدني لأم القرى: الأحد 16 مايو 2027 (10 ذو الحجة 1448)، وهو أيضًا رهن الرؤية.",
    en: "Eid al-Adha, on the Umm al-Qura civil calendar: Sunday 16 May 2027 (10 Dhu al-Hijjah 1448), also subject to sighting.",
  },
  eidAlFitrExpected: {
    ar: "عيد الفطر متوقع الثلاثاء 9 مارس أو الأربعاء 10 مارس 2027، بحسب رؤية هلال شوّال.",
    en: "Eid al-Fitr is expected on Tuesday 9 March or Wednesday 10 March 2027, depending on the Shawwal crescent.",
  },
  ramadanExpected: {
    ar: "رمضان 1448 متوقع أن يبدأ الاثنين 8 فبراير 2027. يُتحرّى الهلال بعد مغرب الأحد 7 فبراير. إن لم يُرَ، يبدأ رمضان الثلاثاء 9 فبراير.",
    en: "Ramadan 1448 is expected to begin on Monday 8 February 2027. The crescent is sought after sunset on Sunday 7 February. If it is not seen, Ramadan begins on Tuesday 9 February.",
  },
  sources: [
    {
      label:
        "Umm al-Qura civil calendar (1 Ramadan 1448 = 8 February 2027; 1 Shawwal 1448 = 9 March 2027). Religious dates follow the official sighting and can differ by a day.",
      url: "https://hasebio.com/guides/umm-al-qura-calendar-1448",
    },
    {
      label:
        "Independent Umm al-Qura 2027 reference (KACST Umm al-Qura data; not a government site): same civil dates, with the sighting caveat.",
      url: "https://ummalquracalendar.org/umm-al-qura-calendar-2027.pdf",
    },
    {
      label:
        "Egypt’s NRIAG astronomical calculation, reported by SEE News: first fast expected 8 February; crescent sought on the evening of 7 February; otherwise 9 February. Eid expected 9 March, and may move a day.",
      url: "https://see.news/when-does-ramadan-2027-begin",
    },
    {
      label:
        "Gulf News, 10 October 2026: UAE astronomers expect Ramadan to begin on 8 February 2027, and Eid al-Fitr on 9 or 10 March, subject to confirmation.",
      url: "https://gulfnews.com/uae/when-will-ramadan-2027-begin-uae-astronomers-share-latest-moon-sighting-forecasts-1.500705567",
    },
    {
      label:
        "Malaysia, official important Islamic dates 2027 (JAKIM data, published by the Federal Territories Mufti’s Office): 1 Ramadan 8 February 2027; 1 Syawal 10 March 2027, to be declared by the Keeper of the Rulers’ Seal.",
      url: "https://muftiwp.gov.my/images/falak/takwim/tarikh_penting/TARIKH_PENTING_DALAM_ISLAM_2027.pdf",
    },
  ],
};

export const RAMADAN_EID_GUIDE: Guide = {
  empty: {
    ar: "الروابط أدناه تفتح المتجر وصفحة التصميم حتى لو لم تُحمَّل البطاقات.",
    en: "The links below open the shop and the design page even when the cards do not load.",
  },
  h1: {
    ar: "هدايا رمضان والعيد بخط عربي",
    en: "Ramadan and Eid gifts in Arabic calligraphy",
  },
  intro: [
    {
      ar: "هدايا شيرتات لرمضان والعيد خط عربي على تيشيرت أو هودي أو سويتشيرت أو حقيبة أو قبعة أو كوب. يمكنك إهداء عبارة جاهزة، أو كتابة اسم أو تحية قصيرة من صفحة التصميم.",
      en: "Shirtat gifts for Ramadan and Eid are Arabic calligraphy on a t-shirt, hoodie, sweatshirt, tote, cap or mug. You can give a ready-made phrase, or write a name or a short greeting on the design page.",
    },
    {
      ar: "رمضان 1448 متوقع أن يبدأ الاثنين 8 فبراير 2027، وعيد الفطر الثلاثاء 9 مارس أو الأربعاء 10 مارس 2027، بحسب رؤية الهلال في بلدك. هذه تواريخ متوقعة، لا إعلانًا. للشحن إلى الولايات المتحدة اطلب قبل العيد بأسابيع، وإلى المملكة المتحدة أبكر من ذلك.",
      en: "Ramadan 1448 is expected to begin on Monday 8 February 2027, and Eid al-Fitr on Tuesday 9 March or Wednesday 10 March 2027, depending on the moon sighting in your country. These are expected dates, not an announcement. For US shipping order weeks before Eid; for the UK, order earlier still.",
    },
    {
      ar: "لا نعرض قطعة جاهزة على أنها «تيشيرت عيد» إلا إذا كانت في مجموعة المناسبات. العبارات الأخرى هدايا ممكنة لمعناها، لا لوسم الموسم. يمكنك مع ذلك كتابة «عيد مبارك» أو اسمًا من صفحة التصميم. السعر المعروض «يبدأ من» أقل سعر حالي في Shopify في 2 ديسمبر 2026 (منطقة أوروبا/لندن)، ويتبدّل مع الكتالوج. صفحة المنتج هي المرجع.",
      en: "A ready-made piece is not shown here as an “Eid t-shirt” unless it is in the occasions collection. Other phrases can still be gifts, because of what they say, not because they are tagged for the season. You can still write “Eid Mubarak” or a name on the design page. A price shown here is “from” the current Shopify minimum, read on 2 December 2026 (Europe/London), and it changes with the catalog. The product page is the source.",
    },
  ],
  links: [
    { href: "/design", label: { ar: "اكتب اسمًا أو تحية", en: "Write a name or a greeting" } },
    {
      href: "/collections/occasions",
      label: { ar: "مجموعة المناسبات", en: "Occasions collection" },
    },
    {
      href: "/collections/islamic-t-shirts",
      label: { ar: "تيشيرتات إسلامية", en: "Islamic t-shirts" },
    },
    { href: "/collections/kids", label: { ar: "أطفال", en: "Kids" } },
    { href: "/collections/baby", label: { ar: "رضّع", en: "Baby" } },
    { href: "/gift-guide", label: { ar: "دليل الهدايا العام", en: "Year-round gift guide" } },
    {
      href: "/collections/t-shirts",
      label: { ar: "كل تيشيرتات الخط العربي", en: "All Arabic calligraphy t-shirts" },
    },
    { href: "/shipping", label: { ar: "سياسة الشحن", en: "Shipping policy" } },
  ],
  // Do not use kind: "gift": that rails the whole catalog, including designs this page does not pick.
  // Render the `picks` array. kind "none" keeps GuideArticle from inventing a product grid.
  match: { kind: "none" },
  path: PATH,
  sections: [
    {
      heading: { ar: "متى رمضان والعيد في 2027", en: "When Ramadan and Eid fall in 2027" },
      paragraphs: [
        {
          ar: "رمضان 1448 متوقع أن يبدأ الاثنين 8 فبراير 2027. يُتحرّى الهلال بعد مغرب الأحد 7 فبراير. إن لم يُرَ، يُكمل شعبان ثلاثين يومًا ويبدأ رمضان الثلاثاء 9 فبراير.",
          en: "Ramadan 1448 is expected to begin on Monday 8 February 2027. The crescent is sought after sunset on Sunday 7 February. If it is not seen, Shaʿban is completed as 30 days and Ramadan begins on Tuesday 9 February.",
        },
        {
          ar: "عيد الفطر متوقع الثلاثاء 9 مارس أو الأربعاء 10 مارس 2027، بحسب رؤية هلال شوّال. عيد الأضحى، في التقويم المدني لأم القرى، الأحد 16 مايو 2027، وهو أيضًا رهن الرؤية. هذا الدليل لرمضان وعيد الفطر.",
          en: "Eid al-Fitr is expected on Tuesday 9 March or Wednesday 10 March 2027, depending on the Shawwal crescent. Eid al-Adha, on the Umm al-Qura civil calendar, is Sunday 16 May 2027, also subject to sighting. This guide is for Ramadan and Eid al-Fitr.",
        },
        {
          ar: "التقويم المدني لأم القرى يضع 1 رمضان 1448 في 8 فبراير و1 شوّال في 9 مارس. حسابات المعهد القومي المصري للبحوث الفلكية توافق 8 فبراير، مع احتمال 9 فبراير. فلكيو الإمارات، كما نقلت غلف نيوز في 10 أكتوبر 2026، يتوقعون البداية في 8 فبراير والعيد في 9 أو 10 مارس. تقويم ماليزيا الرسمي لتواريخ 2027 (بيانات جاكم) يتوقع العيد في 10 مارس، على أن يُعلن لاحقًا. اتبع إعلان بلدك.",
          en: "The Umm al-Qura civil calendar puts 1 Ramadan 1448 on 8 February and 1 Shawwal on 9 March. Egypt’s NRIAG calculation agrees on 8 February, with 9 February possible. UAE astronomers, as reported by Gulf News on 10 October 2026, expect the start on 8 February and Eid on 9 or 10 March. Malaysia’s official 2027 Islamic dates (JAKIM data) expect Eid on 10 March, to be declared later. Follow the announcement in your country.",
        },
      ],
    },
    {
      heading: { ar: "اسم أو تحية من عندك", en: "A name or a greeting of your own" },
      paragraphs: [
        {
          ar: "الاسم أو التحية القصيرة تُكتب في صفحة التصميم على تيشيرت أو هودي أو كوب. السعر ظاهر قبل السلة، ولا يُطلب حساب قبل ذلك. ينهي مصمّم العمل قبل الطباعة، وهذا يضيف يومًا إلى يومين إلى الإنتاج.",
          en: "A name or a short greeting is written on the design page, on a t-shirt, hoodie or mug. The price is shown before the cart, and no account is required before that. A designer finishes the artwork before it is printed, which adds 1 to 2 days to production.",
        },
        {
          ar: "التيشيرت المخصص فيه قصة للرجال وقصة للنساء. الهودي قصة واحدة. الكوب المخصص يُشحن إلى الولايات المتحدة وأوروبا والمملكة المتحدة فقط.",
          en: "The custom t-shirt has a men's fit and a women's fit. The hoodie is one fit. A custom mug ships only to the United States, Europe and the UK.",
        },
      ],
    },
    {
      heading: { ar: "له", en: "For him" },
      paragraphs: [
        {
          ar: "الهوديز والسويتشيرتات والتيشيرتات ذات المعنى هدية واضحة له في رمضان أو العيد. القطع الجاهزة بقصة للجنسين؛ للقصة الرجالية الأوضح افتح التيشيرت الرجالي في صفحة التصميم، أو هوديًا بقصة واحدة.",
          en: "Hoodies, sweatshirts and meaning-led tees are a clear Ramadan or Eid gift for him. Ready-made pieces are unisex fits; for a clearer men's cut, open the men's tee on the design page, or a hoodie in the one unisex fit.",
        },
        {
          ar: "للمعنى: «الأدب» و«تفكّر» و«قيمة الإنسان ما يحسنه» وبيت «قوت الروح أرواح المعاني» من التيشيرتات الجاهزة. هودي «الأدب» وهودي «قوت الروح» إن أردت قطعة أثقل.",
          en: "For meaning: Al Adab, Tafakkar, “a person's worth is in what they do well,” and the “nourishment of the soul” line are ready-made tees. The Al Adab hoodie and the “nourishment of the soul” hoodie if you want a heavier piece.",
        },
      ],
    },
    {
      heading: { ar: "لها", en: "For her" },
      paragraphs: [
        {
          ar: "التيشيرت بقصة نسائية في صفحة التصميم، والحقائب القماشية، والأكواب، والتيشيرتات الجاهزة بقصة للجنسين حين يوافق المقاس. «الحب والسلام» و«يا كلّ كلّي» وحقيبة «الأدب» هدايا واضحة.",
          en: "The women's-fit tee on the design page, tote bags, mugs, and ready-made unisex tees when the size works. Al Hubb wal Salam, Ya Kulla and the Al Adab tote are clear gifts.",
        },
      ],
    },
    {
      heading: { ar: "له أو لها — قطع جاهزة", en: "For him or for her" },
      paragraphs: [
        {
          ar: "القطع الجاهزة في المتجر ليست مقسومة إلى رجالي ونسائي. التيشيرت القياسي Bella+Canvas 3001 بقصة للجنسين، والهودي القياسي Gildan 18500، والسويتشيرت القياسي Gildan 18000. بعض القطع خامات أخرى، وصفحة المنتج هي المرجع.",
          en: "Ready-made pieces in the shop are not divided into men's and women's. The standard t-shirt is the unisex Bella+Canvas 3001, the standard hoodie is the unisex Gildan 18500, and the standard sweatshirt is the unisex Gildan 18000. Some pieces use other blanks, and the product page is the source.",
        },
        {
          ar: "«الأدب» و«الحب والسلام» و«تفكّر» تيشيرتات جاهزة يبدأ سعرها من 21.99 دولارًا. «قيمة الإنسان ما يحسنه» وبيت «قوت الروح أرواح المعاني» لأبي إسحاق الإلبيري من 33.99 دولارًا. في مجموعة المناسبات الآن تيشيرت «يا كلّ كلّي» بسعر 20.99 دولارًا، وهو شطر صوفي، لا عبارة عيد مكتوبة على القطعة.",
          en: "Al Adab, Al Hubb wal Salam and Tafakkar are ready-made t-shirts from $21.99. “A person's worth is in what they do well,” and the line “the nourishment of the soul lies in the essence of meaning” from Abu Ishaq al-Ilbiri, start from $33.99. The occasions collection currently includes the Ya Kulla t-shirt at $20.99, a Sufi line, not a greeting printed as an Eid slogan.",
        },
      ],
    },
    {
      heading: { ar: "للأطفال", en: "For kids" },
      paragraphs: [
        {
          ar: "تيشيرتات الأطفال في المتجر Bella+Canvas 3001Y بمقاس الناشئة، والعبارات هي نفسها التي على قطع البالغين. السعر الحالي 22.99 دولارًا. مقاس العمر مكتوب في صفحة المنتج. مناسبة لعيد أول أو لهدية تطابق العائلة.",
          en: "The kids' t-shirts in the shop are Bella+Canvas 3001Y youth tees, with the same phrases as the adult pieces. The current price is $22.99. The age size is on the product page. They suit a first Eid outfit or a gift that matches the family.",
        },
      ],
    },
    {
      heading: { ar: "للرضّع", en: "For a baby" },
      paragraphs: [
        {
          ar: "بدلات الرضّع تحمل العبارات نفسها، بمقاس الرضيع. السعر الحالي 19.99 دولارًا. راجع مقاس العمر في صفحة المنتج قبل الطلب.",
          en: "The baby bodysuits carry the same phrases, in an infant size. The current price is $19.99. Check the age size on the product page before you order.",
        },
      ],
    },
    {
      heading: { ar: "حسب الميزانية", en: "By budget" },
      paragraphs: [
        {
          ar: "أقل من 35 دولارًا: الملصقات من 4.99 دولارًا، والأكواب من 15.99، وبدلات الرضّع 19.99، وتيشيرت «يا كلّ كلّي» 20.99، وتيشيرتات البالغين من 21.99، وتيشيرتات الأطفال 22.99.",
          en: "Under $35: stickers from $4.99, mugs from $15.99, baby bodysuits at $19.99, the Ya Kulla t-shirt at $20.99, adult t-shirts from $21.99, and kids' t-shirts at $22.99.",
        },
        {
          ar: "من 35 إلى 60 دولارًا: حقيبة «الأدب» 39.99 دولارًا، وهودي «الأدب» من 51.99، وسويتشيرت «يا كلّ كلّي» بياقة عالية 53.99.",
          en: "From $35 to $60: the Al Adab tote at $39.99, the Al Adab hoodie from $51.99, and the Ya Kulla mock-neck sweatshirt at $53.99.",
        },
        {
          ar: "60 دولارًا فأكثر: هودي «قوت الروح أرواح المعاني» من 64.99 دولارًا، وهودي «يا كلّ كلّي» المغسول ثلجيًا 71.99.",
          en: "$60 and over: the “nourishment of the soul” hoodie from $64.99, and the Ya Kulla snow-wash hoodie at $71.99.",
        },
      ],
    },
    {
      heading: { ar: "معنى يناسب الشهر", en: "Phrases that suit the month" },
      paragraphs: [
        {
          ar: "كوب «ومن يتوكل على الله فهو حسبه» وكوب «من كان في نعمة ولم يشكر» من 15.99 دولارًا. كلاهما تصميم لفادي عمروش، ويُباع أيضًا ملصقًا من 4.99 دولارًا. لا يتوفر هذان التصميمان تيشيرتًا جاهزًا في الكتالوج اليوم؛ لكتابتهما على ملابس استخدم صفحة التصميم.",
          en: "The mug “Whoever trusts in God, God is enough for them” and the mug “whoever is in a blessing and does not give thanks” start from $15.99. Both are designs by Fadi Amroush, and each is also sold as a sticker from $4.99. Neither design is a ready-made t-shirt in the catalog today; to put the line on apparel, use the design page.",
        },
      ],
    },
    {
      heading: {
        ar: "متى تطلب للولايات المتحدة والمملكة المتحدة",
        en: "When to order for the US and the UK",
      },
      paragraphs: [
        {
          ar: "شيرتات لم تنشر موعدًا نهائيًا خاصًا برمضان أو العيد. ما يلي نوافذ مقترحة من صفحة سياسة الشحن، وهي تقديرات لا ضمانات ليوم التسليم.",
          en: "Shirtat has not published a Ramadan or Eid cutoff date. What follows are suggested windows from the shipping policy page. The times are estimates, not a promise of a delivery day.",
        },
        {
          ar: "تُطبع الطلبات وتُشحن عادةً خلال 2 إلى 5 أيام عمل، وقد تطول المدة قليلًا في أوقات الذروة. بعد الشحن، يستغرق التوصيل عادةً من 3 إلى 7 أيام عمل للمسارات المحلية، ومن 7 إلى 20 يوم عمل للوجهات الدولية. العمل المخصص يضيف يومًا إلى يومين قبل الطباعة. الطلبات الدولية قد تخضع لرسوم جمركية يتحملها المستلم ما لم يُذكر خلاف ذلك عند الدفع.",
          en: "Orders are usually printed and dispatched within 2–5 business days. Busy periods may take a little longer. After dispatch, delivery usually takes 3–7 business days for domestic routes and 7–20 business days for international destinations. A personalised piece adds 1 to 2 days before printing. International orders may be subject to import duties, which are the recipient’s responsibility unless stated otherwise at checkout.",
        },
        {
          ar: "لهدايا رمضان (متوقع من 8 فبراير 2027): اطلب للولايات المتحدة في منتصف يناير تقريبًا، وللمملكة المتحدة في أوائل يناير أو أواخر ديسمبر. لعيد الفطر (متوقع 9 أو 10 مارس 2027): اطلب للولايات المتحدة في أواخر فبراير، وللمملكة المتحدة في أوائل فبراير أو قبله. راجع سياسة الشحن عند الطلب، فالنصوص هناك هي المعتمدة.",
          en: "For Ramadan gifts (expected from 8 February 2027): order for the US by mid-January, and for the UK by early January or late December. For Eid al-Fitr (expected 9 or 10 March 2027): order for the US by late February, and for the UK by early February or earlier. Re-read the shipping policy when you order; that page is the source.",
        },
      ],
    },
  ],
  metaDescription: {
    ar: "هدايا رمضان والعيد 2027 بخط عربي له ولها وللأطفال. اطلب للولايات المتحدة في أواخر فبراير للعيد؛ وللمملكة المتحدة أبكر. التواريخ رهن الهلال.",
    en: "Ramadan gifts & Eid gifts 2027 in Arabic calligraphy for him, her and kids. Order by late Feb (US) or early Feb (UK) for Eid. Dates follow the moon.",
  },
  metaTitle: {
    ar: "هدايا رمضان والعيد 2027 بخط عربي | شيرتات",
    en: "Ramadan Gifts & Eid Gifts 2027: Arabic Calligraphy | Shirtat",
  },
  seoDescription: {
    ar: "هدايا بخط عربي لرمضان والعيد 2027: اسم أو تحية من صفحة التصميم، وقطع جاهزة، وملابس للأطفال والرضّع. التواريخ المتوقعة رهن رؤية الهلال.",
    en: "Arabic calligraphy gifts for Ramadan and Eid 2027: a custom name or greeting, ready-made shirts and hoodies, and kids and baby sizes. Expected dates depend on the moon sighting.",
  },
  seoTitle: {
    ar: "دليل هدايا رمضان والعيد 2027 | شيرتات",
    en: "Ramadan & Eid 2027 Gift Guide | Shirtat",
  },
};

export const FAQ: GuideFaq[] = [
  {
    question: {
      ar: "متى يبدأ رمضان 2027 ومتى عيد الفطر؟",
      en: "When does Ramadan 2027 start, and when is Eid al-Fitr?",
    },
    answer: {
      ar: "رمضان 1448 متوقع أن يبدأ الاثنين 8 فبراير 2027. يُتحرّى الهلال بعد مغرب الأحد 7 فبراير، وإن لم يُرَ يبدأ الثلاثاء 9 فبراير. عيد الفطر متوقع الثلاثاء 9 مارس أو الأربعاء 10 مارس 2027، بحسب رؤية هلال شوّال. هذه تواريخ متوقعة؛ اتبع إعلان بلدك.",
      en: "Ramadan 1448 is expected to begin on Monday 8 February 2027. The crescent is sought after sunset on Sunday 7 February; if it is not seen, Ramadan begins on Tuesday 9 February. Eid al-Fitr is expected on Tuesday 9 March or Wednesday 10 March 2027, depending on the Shawwal crescent. These are expected dates; follow the announcement in your country.",
    },
  },
  {
    question: {
      ar: "ما الهدايا التي يمكن طلبها من شيرتات لرمضان أو العيد؟",
      en: "What Ramadan or Eid gifts can I order from Shirtat?",
    },
    answer: {
      ar: "خط عربي على تيشيرت أو هودي أو سويتشيرت أو حقيبة أو قبعة أو كوب. يمكنك اختيار عبارة جاهزة من المتجر، أو كتابة اسم أو تحية قصيرة من صفحة التصميم. السعر يظهر قبل السلة.",
      en: "Arabic calligraphy on a t-shirt, hoodie, sweatshirt, tote, cap or mug. You can choose a ready-made phrase in the shop, or write a name or a short greeting on the design page. The price is shown before the cart.",
    },
  },
  {
    question: {
      ar: "هل يمكن كتابة اسم أو تحية على التيشيرت؟",
      en: "Can I put a name or a greeting on a shirt?",
    },
    answer: {
      ar: "نعم. تُكتب من صفحة التصميم على تيشيرت أو هودي أو كوب. يراجع مصمّم العمل النهائي، وهذا يضيف يومًا إلى يومين إلى الإنتاج. الكوب المخصص يُشحن إلى الولايات المتحدة وأوروبا والمملكة المتحدة فقط.",
      en: "Yes. It is written on the design page, on a t-shirt, hoodie or mug. A designer reviews the final art, which adds 1 to 2 days to production. A custom mug ships only to the United States, Europe and the UK.",
    },
  },
  {
    question: {
      ar: "هل عندكم هدايا للأطفال والرضّع؟",
      en: "Do you have gifts for kids and for a baby?",
    },
    answer: {
      ar: "نعم. تيشيرتات الأطفال، وهي Bella+Canvas 3001Y، بسعر 22.99 دولارًا في 2 ديسمبر 2026، وبدلات الرضّع بسعر 19.99 دولارًا. العبارات تطابق تصاميم البالغين. مقاس العمر في صفحة المنتج.",
      en: "Yes. Kids' t-shirts, the Bella+Canvas 3001Y, were $22.99 on 2 December 2026, and baby bodysuits were $19.99. The phrases match the adult designs. The age size is on the product page.",
    },
  },
  {
    question: {
      ar: "كم يستغرق الشحن ومتى يُفضَّل الطلب؟",
      en: "How long does shipping take, and when should I order?",
    },
    answer: {
      ar: "حسب سياسة الشحن: الإنتاج والشحن عادةً خلال 2 إلى 5 أيام عمل، ثم 3 إلى 7 أيام عمل للتوصيل المحلي، و7 إلى 20 يوم عمل للدولي. هذه تقديرات لا ضمانات. العمل المخصص يضيف يومًا إلى يومين. للعيد المتوقع في 9 أو 10 مارس 2027: اطلب للولايات المتحدة في أواخر فبراير، وللمملكة المتحدة في أوائل فبراير أو قبله. لرمضان اطلب أبكر.",
      en: "From the shipping policy: production and dispatch usually take 2–5 business days, then 3–7 business days for domestic delivery and 7–20 for international. These are estimates, not guarantees. A personalised piece adds 1 to 2 days. For Eid expected on 9 or 10 March 2027: order for the US by late February, and for the UK by early February or earlier. For Ramadan, order earlier still.",
    },
  },
  {
    question: {
      ar: "هل القطع الجاهزة رجالية أم نسائية؟",
      en: "Are the ready-made pieces men's or women's?",
    },
    answer: {
      ar: "ليست مقسومة كذلك. التيشيرت والهودي والسويتشيرت القياسية بقصة للجنسين. التيشيرت المخصص في صفحة التصميم له قصتان: للرجال وللنساء.",
      en: "They are not divided that way. The standard t-shirt, hoodie and sweatshirt are unisex fits. The custom t-shirt on the design page has a men's fit and a women's fit.",
    },
  },
  {
    question: {
      ar: "هل تبيعون تيشيرتات موسومة للعيد؟",
      en: "Do you sell t-shirts tagged as Eid gifts?",
    },
    answer: {
      ar: "القطع الموسومة للمناسبات تظهر في مجموعة المناسبات. في 2 ديسمبر 2026 كانت المجموعة تضم تصاميم منها «يا كلّ كلّي» و«خارج السرب». لا نعرض عبارة أخرى على أنها تيشيرت عيد لمجرد أنها بالعربية. يمكنك مع ذلك كتابة تحية من صفحة التصميم.",
      en: "Pieces tagged for occasions appear in the occasions collection. On 2 December 2026 that collection included designs such as Ya Kulla and Kharij al-Sarb. Another phrase is not shown as an Eid t-shirt only because it is in Arabic. You can still write a greeting on the design page.",
    },
  },
  {
    question: {
      ar: "إلى أين يُشحن الكوب المخصص؟",
      en: "Where does a custom mug ship?",
    },
    answer: {
      ar: "الكوب المخصص يُشحن إلى الولايات المتحدة وأوروبا والمملكة المتحدة فقط، كما هو مذكور في صفحة التصميم. أكواب التصاميم الجاهزة تُطلب من صفحاتها، وتظهر خيارات الشحن عند الدفع إن كان عنوانك ضمن التغطية.",
      en: "A custom mug ships only to the United States, Europe and the UK, as the design page states. Ready-made mugs are ordered from their product pages, and shipping options appear at checkout if your address is covered.",
    },
  },
];

export const PICKS: GuidePick[] = [
  {
    group: "custom",
    href: "/design",
    title: { ar: "تيشيرت أو هودي أو كوب باسمك", en: "A t-shirt, hoodie or mug with a name" },
    blurb: {
      ar: "تكتب الاسم أو التحية، وتختار الخط، وترى السعر قبل السلة. يراجع مصمّم العمل، فيضيف يومًا إلى يومين. الكوب المخصص إلى الولايات المتحدة وأوروبا والمملكة المتحدة فقط.",
      en: "You write the name or greeting, choose a script, and see the price before the cart. A designer reviews the art, which adds 1 to 2 days. A custom mug ships only to the United States, Europe and the UK.",
    },
  },
  {
    group: "meaning",
    handle: "wa-man-yatawakkal-ala-allah-fa-huwa-hasbuhu-mug",
    href: "/products/wa-man-yatawakkal-ala-allah-fa-huwa-hasbuhu-mug",
    title: {
      ar: "كوب «ومن يتوكل على الله فهو حسبه»",
      en: "“Whoever trusts in God, God is enough for them” mug",
    },
    priceFrom: "15.99–18.99 USD",
    blurb: {
      ar: "بخط فادي عمروش. معنى العبارة كما تذكره صفحة المنتج: من يتوكل على الله فالله حسبه. متوفر بمقاسي 11 و15 أونصة.",
      en: "Calligraphy by Fadi Amroush. The product page gives the meaning as: whoever trusts in God, God is enough for them. Available in 11 oz and 15 oz.",
    },
  },
  {
    group: "meaning",
    handle: "man-kana-fi-nima-wa-lam-yashkur-mug",
    href: "/products/man-kana-fi-nima-wa-lam-yashkur-mug",
    title: {
      ar: "كوب «من كان في نعمة ولم يشكر»",
      en: "“Whoever is in a blessing and does not give thanks” mug",
    },
    priceFrom: "15.99–18.99 USD",
    blurb: {
      ar: "بخط فادي عمروش. تذكّر صفحة المنتج أن النعمة التي لا تُشكر نعمة في خطر. يناسب معنى الشكر في رمضان.",
      en: "Calligraphy by Fadi Amroush. The product page calls it a reminder that a blessing unnoticed is a blessing at risk. It fits the month’s emphasis on thanks.",
    },
  },
  {
    group: "budget-under",
    handle: "wa-man-yatawakkal-ala-allah-fa-huwa-hasbuhu-sticker",
    href: "/products/wa-man-yatawakkal-ala-allah-fa-huwa-hasbuhu-sticker",
    title: {
      ar: "ملصق «ومن يتوكل على الله فهو حسبه»",
      en: "“Whoever trusts in God, God is enough for them” sticker",
    },
    priceFrom: "4.99–6.99 USD",
    blurb: {
      ar: "نفس العبارة على ملصق، إن أردت هدية صغيرة أو أن تُرفق مع قطعة أخرى.",
      en: "The same line on a sticker, if you want a small gift or something to include with another piece.",
    },
  },
  {
    group: "him-her",
    handle: "al-adab-t-shirt",
    href: "/products/al-adab-t-shirt",
    title: { ar: "تيشيرت الأدب", en: "Al Adab t-shirt" },
    priceFrom: "21.99–29.99 USD",
    blurb: {
      ar: "كلمة «الأدب»: الآداب والأخلاق، والأدب بمعنى الكتابة. خط ذهبي طويل على تيشيرت للجنسين.",
      en: "The word “Al Adab”: manners, and literature. Tall gold calligraphy on a unisex t-shirt.",
    },
  },
  {
    group: "him-her",
    handle: "al-hubb-wal-salam-t-shirt",
    href: "/products/al-hubb-wal-salam-t-shirt",
    title: { ar: "تيشيرت الحب والسلام", en: "Al Hubb wal Salam t-shirt" },
    priceFrom: "21.99–29.99 USD",
    blurb: {
      ar: "«الحب والسلام» بخط أسود سيّال. عبارة واضحة تُهدى في العيد من دون أن ندّعي أنها موسومة للعيد.",
      en: "“Love and peace” in flowing black calligraphy. A clear phrase to give at Eid, without this page calling it an Eid-tagged piece.",
    },
  },
  {
    group: "him-her",
    handle: "tafakkar-t-shirt",
    href: "/products/tafakkar-t-shirt",
    title: { ar: "تيشيرت تفكّر", en: "Tafakkar t-shirt" },
    priceFrom: "21.99–29.99 USD",
    blurb: {
      ar: "«تفكّر»: فكّر وتأمّل، بخط كوفي هندسي. يناسب جو التفكّر في رمضان.",
      en: "“Tafakkar”: reflect, think, in geometric Kufic. It suits the reflective tone of the month.",
    },
  },
  {
    group: "him-her",
    handle: "qut-al-ruh-arwah-al-maani-t-shirt",
    href: "/products/qut-al-ruh-arwah-al-maani-t-shirt",
    title: { ar: "تيشيرت قوت الروح أرواح المعاني", en: "“Nourishment of the soul” t-shirt" },
    priceFrom: "33.99–41.99 USD",
    blurb: {
      ar: "بيت لأبي إسحاق الإلبيري، كما تذكر صفحة المنتج: قوت الروح في جوهر المعنى، لا في الأكل والشرب وحدهما.",
      en: "A verse by Abu Ishaq al-Ilbiri. The product page gives the sense: the nourishment of the soul lies in the essence of meaning, not merely in eating and drinking.",
    },
  },
  {
    group: "him-her",
    handle: "qimat-al-insan-ma-yuhsinuhu-t-shirt",
    href: "/products/qimat-al-insan-ma-yuhsinuhu-t-shirt",
    title: {
      ar: "تيشيرت قيمة الإنسان ما يحسنه",
      en: "“A person's worth is in what they do well” t-shirt",
    },
    priceFrom: "33.99–41.99 USD",
    blurb: {
      ar: "«قيمةُ الإنسانِ ما يحسِنُهُ»، كما تترجمها صفحة المنتج: قيمة المرء فيما يحسنه.",
      en: "The line “qīmat al-insān mā yuḥsinuhu.” The product page translates it: a person's worth is in what they do well.",
    },
  },
  {
    group: "him-her",
    handle: "la-ghina-kal-aql-t-shirt",
    href: "/products/la-ghina-kal-aql-t-shirt",
    title: { ar: "تيشيرت لا غنى كالعقل ولا فقر كالجهل", en: "“No wealth like the mind” t-shirt" },
    priceFrom: "21.99–29.99 USD",
    blurb: {
      ar: "«لا غنى كالعقل ولا فقر كالجهل». يناسب طالبًا أو معلّمًا أو من يُقدَّر عقله.",
      en: "“No wealth like the mind, no poverty like ignorance.” A fit for a student, a teacher, or anyone whose mind you want to honour.",
    },
  },
  {
    group: "him-her",
    handle: "ya-kulla-t-shirt",
    href: "/products/ya-kulla-t-shirt",
    title: { ar: "تيشيرت يا كلّ كلّي", en: "Ya Kulla t-shirt" },
    priceFrom: "20.99 USD",
    blurb: {
      ar: "في مجموعة المناسبات الآن. شطر صوفي بخط كوفي مربع، ومعناه كما تذكر الصفحة: «يا كلّ كلّي، فكن لي، إن لم تكن لي فمن لي». ليس شعار عيد مطبوعًا على القطعة.",
      en: "Currently in the occasions collection. A Sufi line in square Kufic. The product page gives the sense: “O all of my all, be mine; if you are not mine, then who is?” It is not an Eid slogan printed on the shirt.",
    },
  },
  {
    group: "kids",
    handle: "al-adab-kids-t-shirt",
    href: "/products/al-adab-kids-t-shirt",
    title: { ar: "تيشيرت الأدب للأطفال", en: "Al Adab kids' t-shirt" },
    priceFrom: "22.99 USD",
    blurb: {
      ar: "الكلمة نفسها على مقاس الناشئة. راجع مقاس العمر في صفحة المنتج.",
      en: "The same word, in a youth size. Check the age size on the product page.",
    },
  },
  {
    group: "kids",
    handle: "al-hubb-wal-salam-kids-t-shirt",
    href: "/products/al-hubb-wal-salam-kids-t-shirt",
    title: { ar: "تيشيرت الحب والسلام للأطفال", en: "Al Hubb wal Salam kids' t-shirt" },
    priceFrom: "22.99 USD",
    blurb: {
      ar: "«الحب والسلام» بمقاس الأطفال. عبارة هادئة لهدية العيد.",
      en: "“Love and peace” in a kids' size. A gentle phrase for an Eid gift.",
    },
  },
  {
    group: "kids",
    handle: "sa-ateer-yawman-kids-t-shirt",
    href: "/products/sa-ateer-yawman-kids-t-shirt",
    title: { ar: "تيشيرت سأطير يومًا للأطفال", en: "“I will fly one day” kids' t-shirt" },
    priceFrom: "22.99 USD",
    blurb: {
      ar: "«سأطير يومًا» بخط أخضر زيتوني بلمسات حمراء. عبارة أمل على مقاس الناشئة.",
      en: "“I will fly one day,” in olive-green calligraphy with red accents. A hopeful line in a youth size.",
    },
  },
  {
    group: "baby",
    handle: "al-hubb-wal-salam-baby-bodysuit",
    href: "/products/al-hubb-wal-salam-baby-bodysuit",
    title: { ar: "بدلة الحب والسلام للرضّع", en: "Al Hubb wal Salam baby bodysuit" },
    priceFrom: "19.99 USD",
    blurb: {
      ar: "«الحب والسلام» على بدلة رضيع. راجع مقاس العمر قبل الطلب.",
      en: "“Love and peace” on a baby bodysuit. Check the age size before you order.",
    },
  },
  {
    group: "baby",
    handle: "al-adab-baby-bodysuit",
    href: "/products/al-adab-baby-bodysuit",
    title: { ar: "بدلة الأدب للرضّع", en: "Al Adab baby bodysuit" },
    priceFrom: "19.99 USD",
    blurb: {
      ar: "كلمة «الأدب» على بدلة رضيع. المقاس في صفحة المنتج.",
      en: "The word “Al Adab” on a baby bodysuit. The size is on the product page.",
    },
  },
  {
    group: "budget-mid",
    handle: "al-adab-tote-bag",
    href: "/products/al-adab-tote-bag",
    title: { ar: "حقيبة الأدب القماشية", en: "Al Adab tote bag" },
    priceFrom: "39.99 USD",
    blurb: {
      ar: "الكلمة نفسها على حقيبة تُستخدم بعد العيد. ليست ملابس، إن أردت هدية لا تحتاج مقاسًا.",
      en: "The same word on a tote that can be used after Eid. Not apparel, if you want a gift that does not need a size.",
    },
  },
  {
    group: "budget-mid",
    handle: "al-adab-hoodie",
    href: "/products/al-adab-hoodie",
    title: { ar: "هودي الأدب", en: "Al Adab hoodie" },
    priceFrom: "51.99–58.99 USD",
    blurb: {
      ar: "«الأدب» على هودي للجنسين. الهودي القياسي في الكتالوج Gildan 18500، وبعض الهوديز خامات أخرى؛ صفحة المنتج هي المرجع.",
      en: "“Al Adab” on a unisex hoodie. The standard hoodie in the catalog is the Gildan 18500, and some hoodies use other blanks; the product page is the source.",
    },
  },
  {
    group: "budget-mid",
    handle: "ya-kulla-mock-neck-sweatshirt",
    href: "/products/ya-kulla-mock-neck-sweatshirt",
    title: { ar: "سويتشيرت يا كلّ كلّي بياقة عالية", en: "Ya Kulla mock-neck sweatshirt" },
    priceFrom: "53.99 USD",
    blurb: {
      ar: "الشطر نفسه على سويتشيرت بياقة عالية، من القطع الموجودة في مجموعة المناسبات.",
      en: "The same line on a mock-neck sweatshirt, one of the pieces currently in the occasions collection.",
    },
  },
  {
    group: "budget-over",
    handle: "qut-al-ruh-arwah-al-maani-hoodie",
    href: "/products/qut-al-ruh-arwah-al-maani-hoodie",
    title: { ar: "هودي قوت الروح أرواح المعاني", en: "“Nourishment of the soul” hoodie" },
    priceFrom: "64.99–71.99 USD",
    blurb: {
      ar: "البيت نفسه لأبي إسحاق الإلبيري على هودي. من 64.99 دولارًا.",
      en: "The same verse by Abu Ishaq al-Ilbiri, on a hoodie, from $64.99.",
    },
  },
  {
    group: "budget-over",
    handle: "ya-kulla-snow-wash-hoodie",
    href: "/products/ya-kulla-snow-wash-hoodie",
    title: { ar: "هودي يا كلّ كلّي المغسول ثلجيًا", en: "Ya Kulla snow-wash hoodie" },
    priceFrom: "71.99 USD",
    blurb: {
      ar: "الشطر الصوفي على هودي مغسول ثلجيًا، من مجموعة المناسبات. خامة مختلفة عن الهودي القياسي؛ التفاصيل في صفحة المنتج.",
      en: "The Sufi line on a snow-wash hoodie, from the occasions collection. It is a different blank from the standard hoodie; the details are on the product page.",
    },
  },
];

const PICK_GROUPS_BY_HEADING: Record<string, readonly GuidePick["group"][]> = {
  "A name or a greeting of your own": ["custom"],
  "By budget": ["budget-mid", "budget-over", "budget-under"],
  "For a baby": ["baby"],
  "For him or for her": ["him-her"],
  "For kids": ["kids"],
  "Phrases that suit the month": ["meaning"],
};

/** Picks that belong under a section, in the order they are listed. Empty for every other guide heading. */
export function picksForHeading(headingEn: string): GuidePick[] {
  const groups = PICK_GROUPS_BY_HEADING[headingEn];
  if (!groups) return [];
  return PICKS.filter((pick) => groups.includes(pick.group));
}
