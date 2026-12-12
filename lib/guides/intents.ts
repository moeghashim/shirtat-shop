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
        href: "/arabic-calligraphy-hoodie",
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
            ar: "إن أردت هوديًا لا تيشيرتًا، افتح صفحة التصميم مع الهودي، أو ابدأ من دليل هوديز الخط العربي. القصة واحدة للجنسين، والسعر يظهر قبل السلة.",
            en: "If you want a hoodie rather than a tee, open the design page on the hoodie, or start from the Arabic calligraphy hoodie guide. The fit is one unisex cut, and the price shows before the cart.",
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
  {
    empty: {
      ar: "لا قطعة موسومة بمناسبة في المجموعة الآن. التحية أو الاسم يُكتبان من صفحة التصميم، والسعر يظهر قبل السلة.",
      en: "No piece is tagged for an occasion right now. A greeting or a name can be written on the design page, which shows the price before the cart.",
    },
    faqs: [
      {
        question: {
          ar: "متى يُفضَّل طلب هدية العيد للشحن إلى الولايات المتحدة أو المملكة المتحدة؟",
          en: "When should I order an Eid gift for US or UK shipping?",
        },
        answer: {
          ar: "عيد الفطر 2027 متوقع في 9 أو 10 مارس. بحسب سياسة الشحن، اطلب للولايات المتحدة في أواخر فبراير تقريبًا، وللمملكة المتحدة في أوائل فبراير أو قبله بقليل، ولا سيما للتصميم المخصص. هذه نوافذ مقترحة لا مواعيد مضمونة.",
          en: "Eid al-Fitr 2027 is expected on 9 or 10 March. From the shipping policy, order for the US by late February, and for the UK by early February or a little earlier, especially for a personalised piece. These are suggested windows, not guaranteed delivery days.",
        },
      },
      {
        question: {
          ar: "هل يمكن كتابة عيد مبارك أو اسم على التيشيرت؟",
          en: "Can I put Eid Mubarak or a name on the shirt?",
        },
        answer: {
          ar: "نعم. اكتب التحية أو الاسم من صفحة التصميم على تيشيرت أو هودي أو كوب. السعر يظهر قبل السلة.",
          en: "Yes. Write the greeting or name on the design page, on a t-shirt, hoodie or mug. The price is shown before the cart.",
        },
      },
    ],
    h1: {
      ar: "تيشيرت هدية للعيد وهدايا عيد مخصّصة",
      en: "Eid gift t-shirts and personalised Eid gifts",
    },
    intro: [
      {
        ar: "العيد عيدان: عيد الفطر بعد رمضان، وعيد الأضحى. تيشيرت به اسم أو تحية مثل «عيد مبارك» هدية تُلبس، لا بطاقة تُرمى.",
        en: "Eid is two festivals: Eid al-Fitr after Ramadan, and Eid al-Adha. A t-shirt with a name or a short greeting such as Eid Mubarak is a gift someone can wear.",
      },
      {
        ar: "مجموعة المناسبات هي مكان القطع الموسومة بالعيد والأعراس وغيرها. إن كانت الشبكة فارغة، فلا قطعة موسومة بعد، ويمكنك مع ذلك كتابة التحية من صفحة التصميم.",
        en: "The occasions collection is where pieces tagged for Eid, weddings and other celebrations live. If that grid is empty, nothing is tagged for an occasion yet, and you can still write the greeting on the design page.",
      },
      {
        ar: "يمكن كتابة التحية من صفحة التصميم على تيشيرت أو هودي أو كوب. السعر في تلك الصفحة، ولا حساب قبل السلة. للشحن إلى الولايات المتحدة أو المملكة المتحدة قبل عيد 2027، راجع مواعيد الطلب المقترحة أدناه.",
        en: "The greeting can be written on the design page, on a t-shirt, hoodie or mug. The price is on that page, and no account is required before the cart. For US or UK delivery before Eid 2027, use the suggested order-by windows below.",
      },
    ],
    links: [
      {
        href: "/collections/occasions",
        label: { ar: "مجموعة المناسبات", en: "Occasions collection" },
      },
      { href: "/design", label: { ar: "اكتب تحية", en: "Write a greeting" } },
      { href: "/gift-guide", label: { ar: "دليل الهدايا", en: "Gift guide" } },
      {
        href: "/ramadan-eid-gifts",
        label: { ar: "رمضان والعيد 2027", en: "Ramadan and Eid 2027" },
      },
    ],
    match: { kind: "occasions" },
    metaDescription: {
      ar: "هدايا العيد بخط عربي: اسم أو عيد مبارك على تيشيرت أو هودي. اطلب في أواخر فبراير للشحن إلى الولايات المتحدة قبل عيد 2027.",
      en: "An Eid gift in Arabic calligraphy: a name or Eid Mubarak on a tee or hoodie. Order by late February for Eid 2027 in the US; earlier for the UK.",
    },
    metaTitle: {
      ar: "هدايا العيد بخط عربي على تيشيرت أو هودي | شيرتات",
      en: "Eid Gift T-Shirts & Personalised Eid Gifts | Shirtat",
    },
    path: "/eid-gift-t-shirt",
    sections: [
      {
        heading: { ar: "متى تطلب لعيد 2027", en: "When to order for Eid 2027" },
        paragraphs: [
          {
            ar: "عيد الفطر متوقع الثلاثاء 9 مارس أو الأربعاء 10 مارس 2027، بحسب رؤية الهلال. هذه تواريخ متوقعة لا إعلانًا.",
            en: "Eid al-Fitr is expected on Tuesday 9 March or Wednesday 10 March 2027, depending on the moon sighting. These are expected dates, not an announcement.",
          },
          {
            ar: "من سياسة الشحن: الإنتاج عادةً 2 إلى 5 أيام عمل، ثم 3 إلى 7 للتوصيل المحلي، و7 إلى 20 للشحن الدولي. العمل المخصص يضيف يومًا إلى يومين. للوصول قبل العيد تقريبًا: الولايات المتحدة في أواخر فبراير، والمملكة المتحدة في أوائل فبراير أو قبل ذلك. ليست وعدًا بيوم تسليم.",
            en: "From the shipping policy: production usually takes 2–5 business days, then 3–7 for domestic delivery and 7–20 for international. A personalised piece adds 1 to 2 days. As a guide to arrive before Eid: order for the US by late February, and for the UK by early February or earlier. Not a promise of a delivery day.",
          },
        ],
      },
      {
        heading: { ar: "ما لا ندّعيه", en: "What this page does not claim" },
        paragraphs: [
          {
            ar: "لا نعرض قطعة على أنها «تيشيرت عيد» إلا إذا كانت في مجموعة المناسبات. الشعر والعبارات الأخرى هدايا ممكنة، لكنها ليست موسومة بالعيد لمجرد أنها عربية.",
            en: "A piece is not shown here as an “Eid t-shirt” unless it is in the occasions collection. Poetry and other phrases can still be gifts. They are not Eid pieces only because they are in Arabic.",
          },
        ],
      },
    ],
    seoDescription: {
      ar: "هدية عيد بخط عربي: اسم أو تحية على تيشيرت. إن خلت مجموعة المناسبات، فاكتب التحية من صفحة التصميم.",
      en: "An Eid gift in Arabic calligraphy: a name or a greeting on a t-shirt. If the occasions collection is empty, write the greeting on the design page.",
    },
    seoTitle: { ar: "تيشيرت هدية للعيد | شيرتات", en: "Eid Gift T-Shirt | Shirtat" },
  },
  {
    empty: {
      ar: "لا هودي جاهز في الكتالوج الآن. الهودي المخصص يُفتح من صفحة التصميم والسعر ظاهر قبل السلة.",
      en: "No ready-made hoodie is in the catalog right now. A custom hoodie opens from the design page, with the price shown before the cart.",
    },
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
    h1: {
      ar: "هوديز بالخط العربي وكتابة عربية",
      en: "Arabic calligraphy hoodies with Arabic writing",
    },
    intro: [
      {
        ar: "هودي الخط العربي هودي يحمل كتابة عربية مرسومة خطًا، لا خطًا حاسوبيًا على صورة. تُناسب عبارات البحث عن هودي عربي، أو هودي بكتابة عربية، أو هودي عربي مخصّص.",
        en: "An Arabic calligraphy hoodie is a hoodie with Arabic writing drawn as calligraphy, not a font on a mock-up. It is the page for shoppers looking for an Arabic hoodie, a hoodie with Arabic writing, or a personalised Arabic hoodie.",
      },
      {
        ar: "بعض التصاميم الجاهزة كوفي هندسي أو كوفي مربّع، كما في نص تفكّر وبيّني وبينك، والبقية بأيدٍ أخرى. يمكن أيضًا طلب الثلث أو الديواني أو الكوفي الحديث من صفحة التصميم.",
        en: "Some ready-made designs are geometric or square Kufic, which is what the Tafakkar and Bayni wa Baynak text says, and the others use different hands. You can also request Thuluth, Diwani or Modern Kufic from the design page.",
      },
      {
        ar: "السعر على البطاقة هو سعر Shopify الحالي. الهودي القياسي Gildan 18500 بقصة للجنسين، وبعض الهوديز خامات أخرى؛ صفحة المنتج هي المرجع. تُطبع عند الطلب وتُشحن إلى الولايات المتحدة والمملكة المتحدة ووجهات أخرى يغطيها شركاء الطباعة.",
        en: "The price on the card is the current Shopify price. The standard hoodie is the unisex Gildan 18500, and some hoodies use other blanks; the product page is the source. Each piece is printed on demand and ships to the United States, the UK and other destinations our print partners cover.",
      },
      {
        ar: "جملتك أو اسمك يُرسم على هودي من صفحة التصميم. أضف ?product=hoodie ليفتح الهودي مباشرة، والسعر يظهر قبل السلة.",
        en: "A sentence or name of your own is drawn on a hoodie from the design page. Adding ?product=hoodie opens the hoodie, and the price shows before the cart.",
      },
    ],
    links: [
      { href: "/collections/hoodies", label: { ar: "كل الهوديز", en: "All hoodies" } },
      {
        href: "/design?product=hoodie",
        label: { ar: "هودي باسمك", en: "A personalised Arabic hoodie" },
      },
      {
        href: "/custom-arabic-name-shirt",
        label: { ar: "تيشيرت أو هودي باسم", en: "Name shirt or hoodie" },
      },
      { href: "/scripts/kufic", label: { ar: "عن الكوفي", en: "About Kufic" } },
      { href: "/shipping", label: { ar: "الشحن", en: "Shipping" } },
    ],
    match: { kind: "type", productType: "hoodie" },
    metaDescription: {
      ar: "هوديز بكتابة عربية مرسومة خطًا، لا بخط حاسوبي. كوفي وثلث وديواني، أو جملتك. أسعار مباشرة، وشحن إلى الولايات المتحدة والمملكة المتحدة.",
      en: "Hoodies with Arabic writing drawn as calligraphy, not a font. Thuluth, Kufic and Diwani designs, or your own sentence. Live prices. Ships to the US and UK.",
    },
    metaTitle: {
      ar: "هوديز بالخط العربي وكتابة عربية | شيرتات",
      en: "Arabic Calligraphy Hoodies with Arabic Writing | Shirtat",
    },
    path: "/arabic-calligraphy-hoodie",
    sections: [
      {
        heading: { ar: "هودي بكتابة عربية جاهز", en: "A ready-made hoodie with Arabic writing" },
        paragraphs: [
          {
            ar: "الشبكة أدناه كل هودي ينشره المتجر الآن، بالسعر المباشر. اختر المقاس واللون في صفحة المنتج. إن لم تظهر بطاقات، فالمجموعة فارغة مؤقتًا، والهودي المخصص ما زال متاحًا من صفحة التصميم.",
            en: "The grid below is every hoodie the shop is publishing now, with the live price. Pick size and colour on the product page. If no cards appear, the catalog is empty for the moment, and a personalised hoodie is still available from the design page.",
          },
        ],
      },
      {
        heading: {
          ar: "هودي عربي مخصّص باسم أو جملة",
          en: "A personalised Arabic hoodie with a name or sentence",
        },
        paragraphs: [
          {
            ar: "للباحثين عن هودي عربي مخصّص أو هودي باسم: اكتب النص في المصمّم، واختر الخط، وراجع السعر قبل السلة. لا يُطلب حساب قبل ذلك. يضيف إنهاء المصمّم يومًا إلى يومين قبل الطباعة.",
            en: "For a personalised Arabic hoodie or an Arabic name hoodie: write the text in the builder, choose a script, and check the price before the cart. No account is required first. Designer finishing adds 1 to 2 days before printing.",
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
            ar: "الإنتاج عادةً خلال 2 إلى 5 أيام عمل، ثم التوصيل حسب العنوان. الهودي هدية مناسبة للشتاء وللعيد مع شحن دولي إلى المملكة المتحدة؛ اطلب مبكرًا في مواسم الذروة. التفاصيل في سياسة الشحن.",
            en: "Production usually takes 2–5 business days, then delivery depends on the address. A hoodie suits winter gifting and Eid with international shipping to the UK; order early in busy seasons. Details are on the shipping policy page.",
          },
        ],
      },
    ],
    seoDescription: {
      ar: "هوديز بخط عربي، ومنها الكوفي في بعض التصاميم. السعر مباشر، وجملتك تُرسم من صفحة التصميم.",
      en: "Hoodies in Arabic calligraphy, including Kufic on some designs. Prices are live, and your own sentence starts on the design page.",
    },
    seoTitle: { ar: "هودي بالخط العربي | شيرتات", en: "Arabic Calligraphy Hoodie | Shirtat" },
  },
];
