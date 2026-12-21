import type { Locale } from "@/lib/i18n";

/** Storefront copy for collections. Arabic is overlaid here because Shopify translations are not writable. Theme categories stay in CATEGORIES so product-type collections are not category tiles. */
interface CollectionCopy {
  descriptionAr: string;
  descriptionEn: string;
  id: string;
  labelAr: string;
  labelEn: string;
  leadAr: readonly string[];
  leadEn: readonly string[];
  seoDescriptionAr: string;
  seoDescriptionEn: string;
  seoTitleAr: string;
  seoTitleEn: string;
}

export interface CategoryConfig {
  descriptionAr: string;
  descriptionEn: string;
  id: string;
  labelAr: string;
  labelEn: string;
}

const POETRY: CollectionCopy = {
  descriptionAr: "تصاميم مستوحاة من الشعر العربي: أبيات قديمة وحديثة بخط عربي جميل.",
  descriptionEn: "Designs built on Arabic poetry: classic and modern verses set in calligraphy.",
  id: "poetry",
  labelAr: "شعر",
  labelEn: "Poetry",
  leadAr: [
    "مجموعة الشعر في شيرتات أبيات عربية مكتوبة بخطٍ يُلبس، على تيشيرتات وهوديز وحقائب.",
    "البيت الذي تحمله كل قطعة مذكور في صفحتها، ومعه قائله حين يسجّله التصميم.",
    "الأسعار والمقاسات في الشبكة هي كتالوج Shopify المباشر، والقطعة تُطبع بعد الطلب.",
  ],
  leadEn: [
    "Shirtat's poetry collection is Arabic verse set in calligraphy on shirts, hoodies and totes.",
    "The line on each piece is named on its product page, along with who wrote it when the design records a source.",
    "Prices and sizes in the grid are the live Shopify catalog, and the piece is printed after you order.",
  ],
  seoDescriptionAr:
    "تيشيرتات وملابس بالشعر العربي والخط: أبيات جاهزة على تيشيرتات وهوديز وحقائب، مع السعر المباشر من الكتالوج.",
  seoDescriptionEn:
    "Shop Arabic poetry t-shirts and calligraphy clothing: classic and modern verses on tees, hoodies and totes, with live catalog prices.",
  seoTitleAr: "تيشيرتات الشعر العربي وملابس الخط | شيرتات",
  seoTitleEn: "Arabic Poetry T-Shirts & Calligraphy Clothing | Shirtat",
};

const HUMOR: CollectionCopy = {
  descriptionAr: "عبارات الشارع والأمثال اليومية التي تُضحك العالم العربي.",
  descriptionEn: "Arab street slang and everyday sayings that make the Arab world laugh.",
  id: "humor",
  labelAr: "فكاهة",
  labelEn: "Humor",
  leadAr: [
    "مجموعة الفكاهة كلام الناس اليومي والنكات، بخط عربي، لا شعرًا رسميًا.",
    "ما يظهر في الشبكة هو المعروض للبيع الآن، والسعر على البطاقة هو السعر الحالي.",
    "عبارة لا تجدها هنا يمكن كتابتها على تيشيرت من صفحة التصميم، والسعر يظهر قبل الإضافة إلى السلة.",
  ],
  leadEn: [
    "The humor collection is everyday Arab speech and jokes, lettered in Arabic rather than set as formal poetry.",
    "What is in the grid is what the shop is selling now, and the price on each card is the current price.",
    "A phrase you do not see here can be written on a shirt from the design page, which shows the price before you add it to the cart.",
  ],
  seoDescriptionAr:
    "تيشيرتات عربية مضحكة وملابس فكاهة بعبارات الشارع والأمثال اليومية بخط عربي. السعر على البطاقة هو سعر الكتالوج الحالي.",
  seoDescriptionEn:
    "Shop funny Arabic t-shirts and humor apparel: everyday street phrases and jokes in Arabic script on tees and hoodies. Card prices are current.",
  seoTitleAr: "تيشيرتات عربية مضحكة وملابس فكاهة | شيرتات",
  seoTitleEn: "Funny Arabic T-Shirts & Humor Apparel | Shirtat",
};

const CULTURES: CollectionCopy = {
  descriptionAr: "تصاميم تحتفي بتنوّع الثقافات واللهجات والتقاليد في العالم العربي.",
  descriptionEn:
    "Designs celebrating the many cultures, dialects and traditions across the Arab world.",
  id: "cultures",
  labelAr: "ثقافات",
  labelEn: "Cultures",
  leadAr: [
    "مجموعة الثقافات تصاميم تستمد من ثقافات العالم العربي ولهجاته وتقاليده.",
    "قد يجتمع فيها شعر وعبارات يومية وقطع أخرى من شيرتات حين تُوسَم بهذه المجموعة.",
    "السعر على كل بطاقة هو السعر المباشر من Shopify.",
  ],
  leadEn: [
    "The cultures collection gathers designs that draw on Arab cultures, dialects and traditions.",
    "Poetry, street phrases and other Shirtat pieces share this grid when they are tagged here.",
    "The price on each card is the live Shopify price.",
  ],
  seoDescriptionAr:
    "تصاميم من ثقافات العالم العربي ولهجاته، بخط عربي. السعر على البطاقة مباشر من الكتالوج.",
  seoDescriptionEn:
    "Arabic calligraphy drawn from the cultures and dialects of the Arab world. Prices on the cards are live.",
  seoTitleAr: "ملابس بالخط العربي من ثقافات العالم العربي | شيرتات",
  seoTitleEn: "Arabic Culture Calligraphy Apparel | Shirtat",
};

const OCCASIONS: CollectionCopy = {
  descriptionAr: "للّحظات المهمة: العيد، أعياد الميلاد، ليلة الخطوبة، الأعراس، التخرّج وغيرها.",
  descriptionEn:
    "For the moments that matter: Eid, birthdays, engagement nights, weddings, graduations and more.",
  id: "occasions",
  labelAr: "مناسبات",
  labelEn: "Occasions",
  leadAr: [
    "مجموعة المناسبات للأيام التي يحتفل بها الناس: العيد، وأعياد الميلاد، والخطوبة، والأعراس، والتخرّج.",
    "إذا كانت الشبكة فارغة، فلا قطعة موسومة بمناسبة حتى الآن.",
    "يمكنك طلب تحية أو اسم على تيشيرت من صفحة التصميم، والسعر يظهر هناك قبل الإضافة إلى السلة.",
  ],
  leadEn: [
    "The occasions collection is for days people mark: Eid, birthdays, engagements, weddings and graduations.",
    "If the grid is empty, no piece is tagged for an occasion yet.",
    "You can still order a greeting or a name on a t-shirt from the design page, which shows the price before you add it to the cart.",
  ],
  seoDescriptionAr:
    "خط عربي للعيد والأعراس وأعياد الميلاد وليلة الخطوبة والتخرّج. الشبكة تعرض ما وُسم بمناسبة، والسعر على كل قطعة، والطباعة تبدأ بعد الطلب الآن.",
  seoDescriptionEn:
    "Arabic calligraphy for Eid, weddings, birthdays and graduations. This grid is what is tagged for an occasion, and the price is on each piece.",
  seoTitleAr: "هدايا العيد والأعراس والتخرّج بخط عربي أصيل | شيرتات",
  seoTitleEn: "Eid Gifts and Wedding Calligraphy Pieces | Shirtat",
};

const POLITICS: CollectionCopy = {
  descriptionAr: "تصاميم عن الحياة العامة والكلمات التي يرتديها الناس حين يعبّرون.",
  descriptionEn: "Designs about public life and the words people wear when they speak up.",
  id: "politics",
  labelAr: "سياسة",
  labelEn: "Politics",
  leadAr: [
    "مجموعة السياسة تصاميم شيرتات عن الحياة العامة.",
    "هي تعليق، لا بضاعة حملة انتخابية، ولا تحظى بتأييد سياسي أو حزب.",
    "الشبكة تعرض ما هو معروض للبيع الآن، بالسعر الحالي.",
  ],
  leadEn: [
    "The politics collection is Shirtat designs about public life.",
    "They are commentary, not campaign merchandise, and they are not endorsed by a politician or a party.",
    "The grid lists what is for sale now, at the current price.",
  ],
  seoDescriptionAr:
    "تصاميم عن الحياة العامة بخط عربي. تعليق لا بضاعة حملة، والسعر على البطاقة هو السعر الحالي.",
  seoDescriptionEn:
    "Arabic-script designs about public life. Commentary, not campaign merchandise. Prices on the cards are current.",
  seoTitleAr: "تصاميم عربية عن الحياة العامة | شيرتات",
  seoTitleEn: "Arabic Public-Life Shirts | Shirtat",
};

const KIDS: CollectionCopy = {
  descriptionAr: "تصاميم شيرتات بالخط العربي بمقاسات الأطفال.",
  descriptionEn: "Shirtat calligraphy designs in kids' sizes.",
  id: "kids",
  labelAr: "أطفال",
  labelEn: "Kids",
  leadAr: [
    "هذه تيشيرتات أطفال بتصاميم شيرتات وبالخط العربي.",
    "العبارات هي الكلمات نفسها المستخدمة في قطع الكبار، بمقاسات الأطفال.",
    "السعر على البطاقة هو السعر الحالي، ومقاس العمر مذكور في صفحة المنتج.",
  ],
  leadEn: [
    "These are Shirtat calligraphy designs cut as kids' t-shirts.",
    "The phrases are the same words used on adult pieces, in children's sizes.",
    "The price on each card is the current price, and the age size is on the product page.",
  ],
  seoDescriptionAr:
    "تيشيرتات أطفال بخط عربي، بالعبارات نفسها التي على قطع الكبار. السعر الحالي في البطاقة.",
  seoDescriptionEn:
    "Kids' t-shirts in Arabic calligraphy, with the same phrases as the adult pieces. The card price is current.",
  seoTitleAr: "تيشيرتات أطفال بالخط العربي | شيرتات",
  seoTitleEn: "Arabic Calligraphy Kids T-Shirts | Shirtat",
};

const BABY: CollectionCopy = {
  descriptionAr: "بدلات رضّع قطنية ناعمة بتصاميم شيرتات.",
  descriptionEn: "Soft cotton baby bodysuits with Shirtat designs.",
  id: "baby",
  labelAr: "رضّع",
  labelEn: "Baby",
  leadAr: [
    "هذه بدلات بودي للرضّع مطبوعة بخط شيرتات العربي.",
    "العبارات تطابق تصاميم أخرى في المتجر، بمقاس الرضّع.",
    "تأكّد من مقاس العمر في صفحة المنتج. السعر أدناه هو السعر الحالي.",
  ],
  leadEn: [
    "These are baby bodysuits printed with Shirtat's Arabic calligraphy.",
    "The phrases match designs elsewhere in the shop, sized for infants.",
    "Check the age size on the product page. The price below is the current one.",
  ],
  seoDescriptionAr:
    "بدلات رضّع بخط عربي من شيرتات. تأكّد من مقاس العمر في صفحة المنتج، والسعر هو السعر الحالي.",
  seoDescriptionEn:
    "Baby bodysuits printed with Shirtat's Arabic calligraphy. Check the age size on the product page. Prices are current.",
  seoTitleAr: "بدلات رضّع بالخط العربي | شيرتات",
  seoTitleEn: "Arabic Calligraphy Baby Bodysuits | Shirtat",
};

const EGYPTIAN: CollectionCopy = {
  descriptionAr: "عبارات وأمثال مصرية بالخط العربي على تيشيرتات وهوديز وهدايا.",
  descriptionEn: "Egyptian Arabic phrases and slang in calligraphy on t-shirts, hoodies and gifts.",
  id: "egyptian",
  labelAr: "ملابس وعبارات مصرية بالخط العربي",
  labelEn: "Egyptian Arabic Calligraphy Apparel",
  leadAr: [
    "هذه قطع شيرتات بعبارات مصرية يومية وأمثال تُكتب بالخط العربي.",
    "المجموعة الأوسع في [[/collections/cultures|الثقافات]]، وعبارات الشارع في [[/collections/humor|الفكاهة]].",
    "السعر على كل بطاقة هو السعر المباشر من Shopify، والقطعة تُطبع بعد الطلب.",
  ],
  leadEn: [
    "These Shirtat pieces carry everyday Egyptian phrases, slang and proverbs drawn in Arabic calligraphy.",
    "Browse the wider [[/collections/cultures|cultures]] collection, or the street phrases in [[/collections/humor|humor]].",
    "The price on each card is the live Shopify price, and the piece is printed after you order.",
  ],
  seoDescriptionAr:
    "تسوّق تيشيرتات وهوديز وهدايا بعبارات وأمثال مصرية بالخط العربي الأصيل. طباعة عند الطلب وبأسعار الكتالوج المباشرة.",
  seoDescriptionEn:
    "Shop Egyptian Arabic calligraphy t-shirts, hoodies and gifts featuring everyday Egyptian phrases and slang. Printed to order with live catalog prices.",
  seoTitleAr: "تيشيرتات وهوديز بعبارات مصرية بالخط العربي | شيرتات",
  seoTitleEn: "Egyptian Arabic T-Shirts & Calligraphy Apparel | Shirtat",
};

const ISLAMIC_T_SHIRTS: CollectionCopy = {
  descriptionAr:
    "تيشيرتات إسلامية بالخط العربي: آيات قرآنية، أدعية، البسملة، الحمد لله، ماشاء الله وعبارات إيمانية.",
  descriptionEn:
    "Islamic t-shirts in Arabic calligraphy: Quranic verses, duas, Bismillah, Alhamdulillah, Mashallah and phrases of faith.",
  id: "islamic-t-shirts",
  labelAr: "تيشيرتات إسلامية",
  labelEn: "Islamic t-shirts",
  leadAr: [
    "تيشيرتات إسلامية بالخط العربي: عبارات من القرآن، وأدعية، والبسملة، والحمد لله، وماشاء الله، وعبارات إيمانية أخرى.",
    "كل تيشيرت مطبوع بعد الطلب، والسعر على البطاقة هو السعر الحالي من Shopify.",
    "المقاسات والألوان مذكورة في صفحة المنتج، والعبارة الظاهرة على القطعة موضحة هناك.",
    "لكل تيشيرتات الخط العربي الجاهزة، تصفّح [[/collections/t-shirts|كل تيشيرتات الخط العربي]].",
  ],
  leadEn: [
    "Islamic t-shirts in Arabic calligraphy: phrases from the Quran, duas, Bismillah, Alhamdulillah, Mashallah, and other expressions of faith.",
    "Each shirt is printed on demand, and the price on the card is the current Shopify price.",
    "Sizes and colours are listed on the product page, and the phrase shown on the piece is explained there.",
    "For every ready-made calligraphy tee, browse [[/collections/t-shirts|all Arabic calligraphy t-shirts]].",
  ],
  seoDescriptionAr:
    "تيشيرتات إسلامية بخط عربي: آيات، أدعية، البسملة، الحمد لله، ماشاء الله. السعر على البطاقة هو سعر الكتالوج الحالي.",
  seoDescriptionEn:
    "Islamic t-shirts in Arabic calligraphy: Quranic verses, duas, Bismillah, Alhamdulillah, Mashallah. Card prices are live from the catalog.",
  seoTitleAr: "تيشيرتات إسلامية بالخط العربي | شيرتات",
  seoTitleEn: "Islamic T-Shirts in Arabic Calligraphy | Shirtat",
};

const PRODUCT_TYPE_COLLECTIONS: readonly CollectionCopy[] = [
  {
    descriptionAr: "تيشيرتات بخط عربي: كلمة، أو بيت، أو اسم.",
    descriptionEn: "T-shirts with Arabic calligraphy: a word, a verse, or a name.",
    id: "t-shirts",
    labelAr: "تيشيرتات بالخط العربي",
    labelEn: "Arabic calligraphy t-shirts",
    leadAr: [
      "هذه صفحة تيشيرتات شيرتات بالخط العربي: من كلمة واحدة إلى بيت شعر، بخط يُلبس.",
      "كل تيشيرت يُطبع عند الطلب، والسعر على البطاقة هو سعر Shopify الحالي، مع شحن إلى الولايات المتحدة والمملكة المتحدة ووجهات أخرى يغطيها شركاء الطباعة.",
      "المقاسات والألوان مذكورة في صفحة المنتج. التيشيرت المخصص في صفحة التصميم بقصة للرجال وقصة للنساء.",
      "اسمك أو عبارة قصيرة يمكن أن تُرسم على تيشيرت من أداة التصميم، والسعر يظهر قبل الإضافة إلى السلة — هدية مناسبة للأعياد وأعياد الميلاد.",
    ],
    leadEn: [
      "This page is Shirtat's Arabic calligraphy t-shirts: from a single word to a line of poetry, in a hand you can wear.",
      "Each shirt is printed on demand, and the price on the card is the current Shopify price, with shipping to the United States, the UK and other destinations our print partners cover.",
      "Sizes and colours are listed on the product page. The custom tee on the design page has a men's fit and a women's fit.",
      "Your own name or a short phrase can go on a personalised tee from the design builder, which shows its price before you add it to the cart — a gift for Eid, birthdays or everyday wear.",
    ],
    seoDescriptionAr:
      "تيشيرتات بخط عربي حقيقي، من كلمة إلى بيت شعر. قصّة رجالي ونسائي، واكتب اسمك بالعربي من صفحة التصميم. تُطبع بعد الطلب وتُشحن إلى الولايات المتحدة والمملكة المتحدة.",
    seoDescriptionEn:
      "Arabic t-shirts with real calligraphy, from one word to a line of poetry. Men's and women's fits, S–3XL. Add your own name on the design page. Ships to the US and UK.",
    seoTitleAr: "تيشيرتات بالخط العربي | شيرتات",
    seoTitleEn: "Arabic Calligraphy T-Shirts | Shirtat",
  },
  {
    descriptionAr: "هوديز بخط عربي.",
    descriptionEn: "Hoodies with Arabic calligraphy.",
    id: "hoodies",
    labelAr: "هوديز عربية",
    labelEn: "Arabic hoodies",
    leadAr: [
      "هوديز شيرتات تحمل خطًا عربيًا مرسومًا، ومنها تصاميم بالكوفي الهندسي والكوفي المربّع وأيدٍ أخرى.",
      "الشبكة كل هودي ينشره المتجر الآن، بالسعر المباشر. تُطبع عند الطلب وتُشحن إلى الولايات المتحدة والمملكة المتحدة.",
      "جملتك أو اسمك يمكن أن يُرسما على هودي مخصّص من [[/design?product=hoodie|صفحة التصميم]].",
    ],
    leadEn: [
      "Shirtat Arabic hoodies carry calligraphy drawn by Arab designers, including geometric and square Kufic on some designs and other hands on the rest.",
      "The grid is every hoodie the shop is publishing now, with the live price. Printed on demand, with shipping to the United States and the UK.",
      "A sentence or name of your own can be drawn on a personalised Arabic hoodie from the [[/design?product=hoodie|design page]].",
    ],
    seoDescriptionAr:
      "هوديز عربية بخط مرسوم، ومنها الكوفي. أو اكتب اسمك بالعربي. تُطبع بعد الطلب وتُشحن إلى الولايات المتحدة والمملكة المتحدة.",
    seoDescriptionEn:
      "Arabic hoodies with calligraphy drawn by Arab designers, including Kufic. Or write your own name in Arabic. Printed on demand, ships to the US and UK.",
    seoTitleAr: "هوديز عربية: خط وأسماء مخصّصة | شيرتات",
    seoTitleEn: "Arabic Calligraphy Hoodies & Custom Names | Shirtat",
  },
  {
    descriptionAr: "سويتشيرتات بخط عربي للارتداء اليومي.",
    descriptionEn: "Sweatshirts with Arabic calligraphy for everyday wear.",
    id: "sweatshirts",
    labelAr: "سويتشيرتات",
    labelEn: "Sweatshirts",
    leadAr: [
      "هذه سويتشيرتات شيرتات بخط عربي، للبيت والشارع على السواء.",
      "كل بطاقة تعرض السعر الحالي، وصفحة المنتج تعرض المقاس واللون.",
      "القطعة تُطبع بعد الطلب، لا تُخزَّن جاهزة على الرف.",
    ],
    leadEn: [
      "These are Shirtat sweatshirts in Arabic calligraphy, for home and for the street.",
      "Each card shows the current price, and the product page lists size and colour.",
      "The piece is printed after you order. It is not sitting pre-made on a shelf.",
    ],
    seoDescriptionAr: "سويتشيرتات بخط عربي. السعر على البطاقة حالي، والقطعة تُطبع بعد الطلب.",
    seoDescriptionEn:
      "Sweatshirts in Arabic calligraphy. The card price is current, and the piece is printed after you order.",
    seoTitleAr: "سويتشيرتات بالخط العربي | شيرتات",
    seoTitleEn: "Arabic Calligraphy Sweatshirts | Shirtat",
  },
  {
    descriptionAr: "حقائب قماشية بخط عربي.",
    descriptionEn: "Tote bags printed with Arabic calligraphy.",
    id: "tote-bags",
    labelAr: "حقائب قماشية",
    labelEn: "Tote bags",
    leadAr: [
      "حقائب شيرتات القماشية تحمل العبارة نفسها التي على الملابس، مطبوعة على قماش الحقيبة.",
      "السعر على البطاقة هو السعر الحالي.",
      "تفاصيل المقاس والقماش في صفحة المنتج.",
    ],
    leadEn: [
      "Shirtat tote bags carry the same kind of Arabic phrase as the clothing, printed on the bag.",
      "The price on the card is the current price.",
      "Size and fabric details are on the product page.",
    ],
    seoDescriptionAr: "حقائب قماشية بخط عربي. السعر على البطاقة هو سعر الكتالوج الحالي.",
    seoDescriptionEn:
      "Tote bags printed with Arabic calligraphy. The price on each card is the current catalog price.",
    seoTitleAr: "حقائب قماشية بالخط العربي | شيرتات",
    seoTitleEn: "Arabic Calligraphy Tote Bags | Shirtat",
  },
  {
    descriptionAr: "قبعات وطواقي بخط عربي.",
    descriptionEn: "Caps and beanies with Arabic calligraphy.",
    id: "caps-beanies",
    labelAr: "قبعات وطواقي",
    labelEn: "Caps & beanies",
    leadAr: [
      "القبعات والطواقي هنا تحمل خط شيرتات، وبعضها مطرّز لا مطبوع.",
      "صفحة المنتج تبيّن إن كانت العلامة تطريزًا أو طباعة، وتبيّن اللون.",
      "السعر على البطاقة هو السعر الحالي.",
    ],
    leadEn: [
      "Caps and beanies here carry Shirtat calligraphy. Some of the marks are embroidered rather than printed.",
      "The product page says whether the mark is embroidery or print, and names the colour.",
      "The price on the card is the current price.",
    ],
    seoDescriptionAr:
      "قبعات وطواقي بخط عربي، بعضها مطرّز. اللون وطريقة التنفيذ والسعر في صفحة المنتج.",
    seoDescriptionEn:
      "Caps and beanies with Arabic calligraphy, some of it embroidered. Colour, method and price are on the product page.",
    seoTitleAr: "قبعات وطواقي بالخط العربي | شيرتات",
    seoTitleEn: "Arabic Calligraphy Caps & Beanies | Shirtat",
  },
  {
    descriptionAr: "أكواب بخط عربي.",
    descriptionEn: "Mugs with Arabic calligraphy.",
    id: "mugs",
    labelAr: "أكواب",
    labelEn: "Mugs",
    leadAr: [
      "الأكواب هنا تصاميم شيرتات على فنجان، ومنها القطع الجاهزة وكوب الاسم من صفحة التصميم.",
      "السعر الظاهر هو السعر المباشر.",
      "أكواب التصميم تُشحن إلى الولايات المتحدة وأوروبا والمملكة المتحدة فقط، وصفحة التصميم تقول ذلك قبل الطلب.",
    ],
    leadEn: [
      "Mugs here are Shirtat designs on a cup, including the ready-made pieces in the grid and a custom mug from the design page.",
      "The price shown is the live price.",
      "Custom mugs ship to the United States, Europe and the UK only, which the design page states before you order.",
    ],
    seoDescriptionAr:
      "أكواب بخط عربي. السعر مباشر. أكواب التصميم تُشحن إلى أمريكا وأوروبا والمملكة المتحدة فقط.",
    seoDescriptionEn:
      "Mugs with Arabic calligraphy. Prices are live. Custom mugs ship to the US, Europe and the UK only.",
    seoTitleAr: "أكواب بالخط العربي | شيرتات",
    seoTitleEn: "Arabic Calligraphy Mugs | Shirtat",
  },
];

const THEME_COLLECTIONS: readonly CollectionCopy[] = [
  POETRY,
  HUMOR,
  CULTURES,
  OCCASIONS,
  POLITICS,
  KIDS,
  BABY,
  ISLAMIC_T_SHIRTS,
];

function asCategory(copy: CollectionCopy): CategoryConfig {
  return {
    descriptionAr: copy.descriptionAr,
    descriptionEn: copy.descriptionEn,
    id: copy.id,
    labelAr: copy.labelAr,
    labelEn: copy.labelEn,
  };
}

export const CATEGORIES: CategoryConfig[] = THEME_COLLECTIONS.map(asCategory);

const OVERLAY = new Map<string, CollectionCopy>(
  [...THEME_COLLECTIONS, ...PRODUCT_TYPE_COLLECTIONS, EGYPTIAN].map((copy) => [copy.id, copy]),
);

const ALL_PRODUCTS: Pick<
  CollectionCopy,
  "leadAr" | "leadEn" | "seoDescriptionAr" | "seoDescriptionEn" | "seoTitleAr" | "seoTitleEn"
> = {
  leadAr: [
    "هذه كل قطع شيرتات: خط عربي على تيشيرتات وهوديز وسويتشيرتات وحقائب وقبعات وغيرها.",
    "السعر والتوفّر في هذه الصفحة يأتيان من Shopify ويتبدّلان مع الكتالوج.",
    "اسم غير موجود في الكتالوج يمكن صنعه من صفحة التصميم، وتلك الصفحة تعرض السعر قبل السلة.",
  ],
  leadEn: [
    "This is Shirtat's full catalog: Arabic calligraphy on t-shirts, hoodies, sweatshirts, totes, caps and more.",
    "Price and availability on this page come from Shopify and change with the catalog.",
    "A name that is not in the catalog can be made on the design page, and that page shows the price before the cart.",
  ],
  seoDescriptionAr:
    "تسوّق ملابس وهدايا الخط العربي: تيشيرتات وهوديز وسويتشيرتات وحقائب بالخط العربي. تُطبع بعد الطلب وتُشحن إلى الولايات المتحدة والمملكة المتحدة، والاسم المخصص من صفحة التصميم.",
  seoDescriptionEn:
    "Shop Arabic calligraphy apparel, shirts and hoodies: the full Shirtat catalog of tees, sweatshirts, totes and gifts. Printed on demand, ships to the US and UK; custom names on the design page.",
  seoTitleAr: "ملابس وهدايا الخط العربي: تيشيرتات وهوديز | شيرتات",
  seoTitleEn: "Arabic Calligraphy Apparel, Shirts & Hoodies | Shirtat",
};

export function getCategory(id: string): CategoryConfig | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

/** Garment collections published in the shop. Labels are for product-page links only. */
const PRODUCT_COLLECTIONS: { id: string; labelAr: string; labelEn: string; suffixes: string[] }[] =
  [
    { id: "kids", labelAr: "أطفال", labelEn: "Kids", suffixes: ["-kids-t-shirt"] },
    { id: "baby", labelAr: "رضّع", labelEn: "Baby", suffixes: ["-baby-bodysuit"] },
    { id: "t-shirts", labelAr: "تيشيرتات", labelEn: "T-shirts", suffixes: ["-t-shirt"] },
    { id: "hoodies", labelAr: "هوديز", labelEn: "Hoodies", suffixes: ["-hoodie"] },
    { id: "sweatshirts", labelAr: "سويتشيرتات", labelEn: "Sweatshirts", suffixes: ["-sweatshirt"] },
    { id: "tote-bags", labelAr: "حقائب قماشية", labelEn: "Tote bags", suffixes: ["-tote-bag"] },
    {
      id: "caps-beanies",
      labelAr: "قبعات وطواقي",
      labelEn: "Caps & beanies",
      suffixes: ["-cap", "-beanie"],
    },
    { id: "mugs", labelAr: "أكواب", labelEn: "Mugs", suffixes: ["-mug"] },
  ];

const PRODUCT_SUFFIXES = PRODUCT_COLLECTIONS.flatMap((collection) =>
  collection.suffixes.map((suffix) => ({ id: collection.id, suffix })),
).sort((a, b) => b.suffix.length - a.suffix.length || a.suffix.localeCompare(b.suffix));

const COLLECTION_ORDER = [
  "poetry",
  "humor",
  "occasions",
  "politics",
  "cultures",
  "kids",
  "baby",
  "islamic-t-shirts",
];
const PRODUCT_ORDER = PRODUCT_COLLECTIONS.map((collection) => collection.id);

export function collectionLabel(id: string): { labelAr: string; labelEn: string } | undefined {
  const category = getCategory(id);
  if (category) return { labelAr: category.labelAr, labelEn: category.labelEn };
  const product = PRODUCT_COLLECTIONS.find((collection) => collection.id === id);
  return product ? { labelAr: product.labelAr, labelEn: product.labelEn } : undefined;
}

/** The published product-type collection for this handle, when the shop has one. */
export function productCollectionId(handle: string): string | undefined {
  return PRODUCT_SUFFIXES.find((rule) => handle.endsWith(rule.suffix))?.id;
}

/** Theme collections plus the product-type collection. Only ids the shop publishes. */
export function relatedCollectionIds(handle: string, tags: readonly string[]): string[] {
  const tagged = tags
    .filter((tag) => tag.startsWith("category:"))
    .map((tag) => tag.slice("category:".length));
  const typeId = productCollectionId(handle);
  return [...new Set([...tagged, ...(typeId ? [typeId] : [])])]
    .filter((id) => collectionLabel(id))
    .sort((a, b) => collectionSort(a) - collectionSort(b));
}

function collectionSort(id: string): number {
  const theme = COLLECTION_ORDER.indexOf(id);
  if (theme >= 0) return theme;
  const type = PRODUCT_ORDER.indexOf(id);
  return type >= 0
    ? COLLECTION_ORDER.length + type
    : PRODUCT_ORDER.length + COLLECTION_ORDER.length;
}

/** One collection for the product breadcrumb: the theme, otherwise the product type. */
export function breadcrumbCollectionId(
  handle: string,
  tags: readonly string[],
): string | undefined {
  const ids = relatedCollectionIds(handle, tags);
  const theme = ids.find((id) => {
    const category = getCategory(id);
    return category !== undefined && id !== "kids" && id !== "baby";
  });
  return theme ?? productCollectionId(handle) ?? ids[0];
}

export function collectionLeads(handle: string, locale: Locale): readonly string[] | undefined {
  if (handle === "all") return locale === "ar" ? ALL_PRODUCTS.leadAr : ALL_PRODUCTS.leadEn;
  const copy = OVERLAY.get(handle);
  if (!copy) return undefined;
  return locale === "ar" ? copy.leadAr : copy.leadEn;
}

export function collectionDocument(
  handle: string,
  locale: Locale,
): { description: string; title: string } | undefined {
  if (handle === "all") {
    return locale === "ar"
      ? { description: ALL_PRODUCTS.seoDescriptionAr, title: ALL_PRODUCTS.seoTitleAr }
      : { description: ALL_PRODUCTS.seoDescriptionEn, title: ALL_PRODUCTS.seoTitleEn };
  }
  const copy = OVERLAY.get(handle);
  if (!copy) return undefined;
  return locale === "ar"
    ? { description: copy.seoDescriptionAr, title: copy.seoTitleAr }
    : { description: copy.seoDescriptionEn, title: copy.seoTitleEn };
}

/** Turn [[/path|label]] lead markers into the visible label for plain-text description fields. */
function plainLead(sentence: string): string {
  return sentence.replace(/\[\[(?:\/[^\]|]+)\|([^\]]+)\]\]/g, "$1");
}

function presented(copy: CollectionCopy, language?: string) {
  const arabic = language === "ar" || language === "AR";
  const lead = arabic ? copy.leadAr : copy.leadEn;
  return {
    description: lead.map(plainLead).join(" "),
    seo: {
      description: arabic ? copy.seoDescriptionAr : copy.seoDescriptionEn,
      title: arabic ? copy.seoTitleAr : copy.seoTitleEn,
    },
    title: arabic ? copy.labelAr : copy.labelEn,
  };
}

/** A known collection before Shopify has published it. No product id is invented. */
export function categoryCollection(handle: string, language?: string) {
  const copy = OVERLAY.get(handle);
  if (!copy) return undefined;
  const view = presented(copy, language);
  return {
    description: view.description,
    handle,
    image: null,
    path: `/collections/${handle}`,
    seo: view.seo,
    title: view.title,
  };
}

/** English and Arabic titles, descriptions and SEO for collections we own copy for. */
export function localizeCategory<T extends { description: string; handle: string; title: string }>(
  collection: T,
  language?: string,
): T {
  const copy = OVERLAY.get(collection.handle);
  if (!copy) return collection;
  const view = presented(copy, language);
  const out = { ...collection, description: view.description, title: view.title };
  if ("seo" in out && out.seo && typeof out.seo === "object")
    (out as Record<string, unknown>).seo = view.seo;
  if ("descriptionHtml" in out)
    (out as Record<string, unknown>).descriptionHtml = (
      language === "AR" || language === "ar" ? copy.leadAr : copy.leadEn
    )
      .map((sentence) => `<p>${sentence}</p>`)
      .join("");
  return out;
}
