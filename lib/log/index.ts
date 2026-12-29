/** One bilingual string. Write `en` and `ar` together; the Arabic is Modern Standard Arabic. */
export interface Bilingual {
  en: string;
  ar: string;
}

export interface LogDay {
  /** ISO date, e.g. 2026-10-20 */
  date: string;
  entries: Bilingual[];
}

/** Newest day first. Add new days to the top, each entry with both languages. */
export const logDays: LogDay[] = [
  {
    date: "2026-12-29",
    entries: [
      {
        en: "Tuned the yalla habibi and khalas glossary pages to match how people actually search for them: the yalla habibi page now answers “what does yalla habibi mean in English”, and the khalas page also covers the common khallas spelling, in both the search titles and the page text.",
        ar: "حسّنّا صفحتَي «يلا حبيبي» و«خلاص» في قاموس العبارات لتطابق طريقة بحث الناس عنهما فعلًا: صارت صفحة «يلا حبيبي» تجيب عن سؤال «ما معنى yalla habibi بالإنجليزية»، وصارت صفحة «خلاص» تشمل أيضًا التهجئة الشائعة khallas، في عناوين البحث وفي نص الصفحة.",
      },
      {
        en: "Kept up designer outreach for the creator program. A well-known calligrapher replied with interest in starting with one design, and we answered his questions about which artworks, pricing and the quality of the blank tees and hoodies.",
        ar: "واصلنا التواصل مع المصممين لبرنامج المصممين. وردّ خطاط معروف مبديًا اهتمامه بالبدء بتصميم واحد، فأجبنا عن أسئلته حول الأعمال المختارة والأسعار وجودة التيشيرتات والهوديز المستخدمة.",
      },
      {
        en: "Started setting up Shirtat's social channels: one place to cross-post to Instagram, X and Facebook, and a Pinterest business account, with the first pins planned for 4 January.",
        ar: "بدأنا تجهيز حسابات شيرتات على وسائل التواصل: مكان واحد للنشر المتزامن على Instagram وX وFacebook، وحساب أعمال على Pinterest، على أن تبدأ أولى المنشورات عليه في 4 يناير.",
      },
    ],
  },
  {
    date: "2026-12-26",
    entries: [
      {
        en: "Redesigned the product photo gallery: a thumbnail rail beside the main photo, tapping a thumbnail swaps the main photo in place, and each colour now shows its own photos in the right order. Thumbnail borders stay fully visible, and every photo in the main view loads at full resolution so nothing looks blurry.",
        ar: "أعدنا تصميم معرض صور المنتج: شريط صور مصغّرة بجانب الصورة الرئيسية، والضغط على أي صورة مصغّرة يبدّل الصورة الرئيسية في مكانها، وصار كل لون يعرض صوره الخاصة بالترتيب الصحيح. وتبقى حدود الصور المصغّرة ظاهرة بالكامل، وتُحمَّل كل صورة في العرض الرئيسي بدقتها الكاملة فلا تبدو أي صورة ضبابية.",
      },
      {
        en: "Every one of the 236 active products now has a lifestyle photo, with 201 new lifestyle photos added today across tees, hoodies, sweatshirts, caps, beanies, tote bags, mugs, stickers, kids' and baby pieces and custom items, checked live in English and Arabic.",
        ar: "صار لكل منتج من المنتجات النشطة البالغ عددها 236 صورة في سياق الاستخدام الحقيقي، بعد إضافة 201 صورة جديدة اليوم تشمل التيشيرتات والهوديز والسويتشيرتات والقبعات والقبعات الشتوية والحقائب القماشية والأكواب والملصقات وقطع الأطفال والرضّع والقطع المخصصة، مع التحقق منها مباشرة على الموقع بالإنجليزية والعربية.",
      },
      {
        en: "The first six NYC Factory POD pieces, including the Al-Shawq premium thermal hoodies, are now live on shirtat.co in English and Arabic.",
        ar: "صارت أول ست قطع من NYC Factory POD، ومنها هوديز «الشوق» الحرارية الفاخرة، متاحة على shirtat.co بالإنجليزية والعربية.",
      },
      {
        en: "Made product pages lighter: designer credits now come from a cached designer directory instead of re-reading every designer's profile on each page view.",
        ar: "خفّفنا صفحات المنتجات: صارت بيانات المصمم تأتي من دليل مصممين محفوظ مؤقتًا بدل إعادة قراءة ملف كل مصمم عند كل زيارة للصفحة.",
      },
    ],
  },
  {
    date: "2026-12-25",
    entries: [
      {
        en: "Started onboarding two new US-based premium print-on-demand partners: NYC Factory POD (Shopify-native, offering oversized DTG, embroidery and sleeve prints on 500 GSM thermal hoodies, heavyweight garment-dyed and vintage-wash tees, heavyweight zip hoodies and carpenter jackets) and Apliiq (Shopify- and Etsy-native, adding sewn woven Shirtat neck and hem labels, woven-patch beanies, embroidered caps, heavyweight hoodies, canvas work jackets and relaxed crewnecks).",
        ar: "بدأنا ضمّ شريكين أمريكيين جديدين للطباعة عند الطلب بجودة أعلى: NYC Factory POD (متصل مباشرة بـ Shopify، ويوفر طباعة DTG كبيرة المقاس وتطريزًا وطباعة على الأكمام على هوديز حرارية ثقيلة بوزن 500 GSM وتيشيرتات ثقيلة مصبوغة بالقطعة ومعتّقة وهوديز بسحّاب وجاكيتات كاربنتر)، وApliiq (متصل بـ Shopify وEtsy، ويضيف بطاقات Shirtat المنسوجة المخيطة عند الرقبة والحافة وقبعات شتوية بملصقات منسوجة وقبعات مطرّزة وهوديز ثقيلة وجاكيتات عمل من الكانفاس وسويتشيرتات بقصّة مريحة).",
      },
      {
        en: "Expanded the Shirtat creator outreach pipeline with 15 newly vetted Arabic calligraphy and culture creators ready for upcoming invitation waves.",
        ar: "وسّعنا قائمة التواصل مع المصممين بإضافة 15 مبدعًا جديدًا في الخط العربي والثقافة العربية بعد التحقق منهم، تمهيدًا لدفعات الدعوات القادمة.",
      },
    ],
  },
  {
    date: "2026-12-22",
    entries: [
      {
        en: "Updated designer payout handling in admin.shirtat.co and the creator ledger so owners can record early payouts against unpaid commission, including amounts still in the 30-day hold window. Recorded payouts apply to matured commission first and then reduce the on-hold balance (even after a refund deficit), and edited Shopify order lines now use current quantities so removed items no longer count toward commission totals.",
        ar: "حُدّثت آلية مدفوعات المصممين في admin.shirtat.co وسجلّ المصممين بحيث يمكن للمالك تسجيل دفعات مبكرة مقابل العمولات غير المدفوعة، بما يشمل المبالغ التي لا تزال ضمن فترة الحجز البالغة 30 يومًا. تُخصم الدفعات المسجّلة من العمولات المستحقة أولًا ثم تقلّص الرصيد قيد الحجز (حتى عند وجود عجز ناتج عن استرداد)، كما صارت بنود طلبات Shopify المعدّلة تعتمد الكميات الحالية بحيث لا تُحتسب القطع المحذوفة ضمن إجمالي العمولات.",
      },
    ],
  },
  {
    date: "2026-12-21",
    entries: [
      {
        en: "Added an owner-only Ads Funnel dashboard in admin.shirtat.co under Shop → Ads (alongside Performance) to track Meta ad funnel stages, on-site checkout drop-offs, 7-day trend sparklines, and daily snapshot updates in one view.",
        ar: "أُضيفت لوحة قمع الإعلانات (Ads Funnel) الخاصة بالمالك في admin.shirtat.co ضمن Shop → Ads (إلى جانب صفحة الأداء) لمتابعة مراحل قمع إعلانات Meta ونقاط التسرّب أثناء إتمام الشراء على الموقع واتجاهات آخر 7 أيام وتحديثات اللقطات اليومية في شاشة واحدة.",
      },
      {
        en: "Updated the hoodies collection English search title to lead with “Arabic Calligraphy Hoodies & Custom Names | Shirtat”, and cleaned up the /collections/all English and Arabic meta descriptions to highlight print-on-demand production, US and UK shipping, and custom Arabic names on the design page.",
        ar: "حُدّث عنوان البحث الإنجليزي لمجموعة الهوديز ليبدأ بعبارة «Arabic Calligraphy Hoodies & Custom Names | Shirtat»، ونُقّح الوصف التعريفي لمجموعة جميع المنتجات (/collections/all) بالإنجليزية والعربية ليبرز الطباعة عند الطلب والشحن إلى الولايات المتحدة والمملكة المتحدة وتخصيص الأسماء العربية من صفحة التصميم.",
      },
    ],
  },
  {
    date: "2026-12-20",
    entries: [
      {
        en: "Added a dedicated Shop by category footer band below the main footer, linking to collections including Islamic T-Shirts and the new Egyptian Arabic collection page in English and Arabic, while removing Islamic T-Shirts from the top header menu to keep navigation tidy. Also added URL-synced culture and occasion filters on /collections/cultures and /collections/occasions with accessible contrast and smooth pagination across large culture views.",
        ar: "أُضيف شريط مخصص بعنوان «تسوّق حسب الفئة» أسفل التذييل الرئيسي يربط بالمجموعات، بما فيها التيشيرتات الإسلامية وصفحة مجموعة العربية المصرية الجديدة بالإنجليزية والعربية، مع إزالة التيشيرتات الإسلامية من القائمة العلوية لإبقاء التصفح مرتبًا. كما أُضيفت مرشّحات للثقافات والمناسبات متزامنة مع الرابط في /collections/cultures و/collections/occasions بتباين واضح وتنقّل سلس بين الصفحات في المجموعات الكبيرة.",
      },
      {
        en: "Added an on-page Arabic name input directly to the six Custom Arabic Name – Mexican Floral product pages so shoppers can enter their name right on the product page with the Mexican Floral style locked on the cart line, and kept the Mexican Floral style suffix in product headings and page titles.",
        ar: "أُضيف حقل إدخال للاسم العربي مباشرةً في صفحات منتجات Custom Arabic Name – Mexican Floral الست، بحيث يكتب المتسوق الاسم في صفحة المنتج نفسها مع تثبيت نمط Mexican Floral في سطر السلة، مع الإبقاء على لاحقة نمط Mexican Floral في عناوين صفحات المنتجات.",
      },
      {
        en: "Consolidated competing search pages into the canonical Hoodies, T-Shirts and Ramadan gift guide pages, sharpened glossary and collection search titles and descriptions (including Bayni wa Baynak product links), and replaced the expired Black Friday announcement bar with a Ramadan 2027 promo.",
        ar: "دُمجت صفحات البحث المتنافسة في الصفحات الأساسية للهوديز والتيشيرتات ودليل هدايا رمضان، وصُقلت عناوين البحث وأوصافه في المسرد والمجموعات (بما فيها روابط منتجات Bayni wa Baynak)، واستُبدل بشريط إعلان الجمعة السوداء المنتهي عرض لرمضان 2027.",
      },
      {
        en: "Retired duplicate Shopify policy addresses from search indexing in favour of /shipping and /refunds, added a destination delivery-times table on /shipping, updated product pages with a buy-box delivery and returns summary, built-in size-table fallback and cleaner product details, and added author/updated dates and quick picks to shopper guides.",
        ar: "أُزيلت عناوين سياسات Shopify المكررة من فهرسة البحث لصالح /shipping و/refunds، وأُضيف جدول بمدد التوصيل حسب الوجهة في /shipping، وحُدّثت صفحات المنتجات بملخّص للتوصيل والإرجاع في صندوق الشراء وجدول مقاسات احتياطي مدمج وتفاصيل أنظف للمنتج، كما أُضيفت تواريخ التحديث واسم الكاتب واختيارات سريعة إلى أدلة المتسوقين.",
      },
      {
        en: "Updated the owner's admin dashboard to count store-wide units—including house designs alongside creator pieces—and label weekly sales buckets with full date ranges through today, and added a 506-prospect gift-guide outreach queue to the admin SEO dashboard with status, category and weekday send-batch filters.",
        ar: "حُدّثت لوحة الإدارة الخاصة بالمالك لاحتساب الوحدات المباعة على مستوى المتجر كاملًا، بما يشمل تصاميم المتجر إلى جانب قطع المصممين، وتسمية أسابيع المبيعات بنطاقات تواريخ كاملة حتى اليوم، كما أُضيفت قائمة تواصل تضم 506 جهات محتملة لأدلة الهدايا في لوحة تحسين محركات البحث مع مرشّحات حسب الحالة والفئة ودفعات الإرسال اليومية.",
      },
      {
        en: "Updated Shirtat's Shopify staff order notification settings and sent a new Custom Arabic Name – Mexican Floral baby bodysuit order into production with a US Printify print partner.",
        ar: "حُدّثت إعدادات إشعارات الطلبات لفريق Shirtat على Shopify، وأُرسل طلب جديد لبدلة بودي للرضّع بتصميم Custom Arabic Name – Mexican Floral إلى الإنتاج عبر شريك طباعة لـ Printify في الولايات المتحدة.",
      },
    ],
  },
  {
    date: "2026-12-19",
    entries: [
      {
        en: "The owner's admin dashboard at admin.shirtat.co was updated with refreshed components and data tables—including proper pinned columns and smoother scrolling—and a new store-overview homepage showing four 30-day sales cards above a full-width sales chart, alongside review queues and payouts.",
        ar: "حُدِّثت لوحة الإدارة الخاصة بالمالك على admin.shirtat.co بمكوّنات وجداول بيانات مجدَّدة تشمل تثبيت الأعمدة وتمريرًا أكثر سلاسة، إلى جانب صفحة رئيسية جديدة لملخّص المتجر تعرض أربع بطاقات لمبيعات آخر 30 يومًا فوق رسم بياني بعرض الصفحة، مع قوائم المراجعة والمدفوعات.",
      },
      {
        en: "Added a Design Suggestions approval queue to the admin dashboard so Arabic calligraphy phrase ideas can be reviewed, approved or declined with feedback notes before artwork is generated, with filters by status, category and dialect. Pagination and the default queue view were then fixed so declined suggestions stay out of the active list while remaining available under the Declined filter.",
        ar: "أُضيفت قائمة اعتماد لاقتراحات التصاميم في لوحة الإدارة لمراجعة أفكار عبارات الخط العربي واعتمادها أو رفضها مع ملاحظات قبل توليد العمل الفني، مع تصفية حسب الحالة والفئة واللهجة. ثم أُصلح التنقّل بين الصفحات والعرض الافتراضي للقائمة بحيث تختفي الاقتراحات المرفوضة من القائمة النشطة مع بقائها متاحة تحت مرشّح المرفوضة.",
      },
    ],
  },
  {
    date: "2026-12-16",
    entries: [
      {
        en: "The storefront was moved onto the December security update of the web framework it runs on, which closes several high-severity issues. The colour switcher was checked on every colour in English and Arabic after the update went live.",
        ar: "نُقلت واجهة المتجر إلى تحديث ديسمبر الأمني لإطار الويب الذي تعمل عليه، وهو تحديث يعالج عدة ثغرات عالية الخطورة. وبعد نشر التحديث فُحص مبدّل الألوان على كل لون بالإنجليزية والعربية.",
      },
      {
        en: "Orders paid with Shop Pay or through the Shop app now reach the store's analytics as purchases even when the browser tracking misses them, so sales reports count every order.",
        ar: "صارت الطلبات المدفوعة عبر Shop Pay أو من خلال تطبيق Shop تصل إلى تحليلات المتجر بوصفها عمليات شراء حتى عندما يفوتها التتبّع في المتصفح، فتحسب تقارير المبيعات كل طلب.",
      },
      {
        en: "The owner's admin dashboard got a better search, easier navigation on phones and tidier controls. Every figure, chart and table on it was then reviewed against live data, and the gaps found were listed as fixes to make next.",
        ar: "حصلت لوحة الإدارة الخاصة بالمالك على بحث أفضل وتنقّل أسهل على الهواتف وعناصر تحكّم أكثر ترتيبًا. ثم رُوجع كل رقم ورسم بياني وجدول فيها مقابل البيانات الحية، ودُوِّنت الثغرات التي ظهرت إصلاحاتٍ للمرحلة التالية.",
      },
      {
        en: "Planning for the next month: a Ramadan 2027 design calendar with a theme for each week, a tracker that follows each designer from first contact to approval, and a 30-day growth plan that now adds Pinterest alongside search, ads and social posts.",
        ar: "تخطيط للشهر المقبل: تقويم تصاميم لرمضان 2027 بموضوع لكل أسبوع، وأداة متابعة ترافق كل مصمم من أول تواصل حتى الاعتماد، وخطة نمو لثلاثين يومًا تضيف الآن Pinterest إلى جانب البحث والإعلانات ومنشورات وسائل التواصل.",
      },
    ],
  },
  {
    date: "2026-12-15",
    entries: [
      {
        en: "A new Islamic t-shirts collection page is live in English and Arabic, gathering Arabic calligraphy shirts with Quranic verses, duas, Bismillah, Alhamdulillah, Mashallah and other phrases of faith. The gift guide and the Ramadan and Eid 2027 guide now link to it.",
        ar: "صارت صفحة جديدة لمجموعة التيشيرتات الإسلامية متاحة بالإنجليزية والعربية، تجمع تيشيرتات الخط العربي التي تحمل آيات قرآنية وأدعية والبسملة والحمد لله وما شاء الله وعبارات إيمانية أخرى. ويربط بها الآن دليل الهدايا ودليل رمضان والعيد 2027.",
      },
      {
        en: "The storefront was brought up to the latest version of its underlying shop code. Shoppers can add a note to their order in the cart, reorder past purchases with a Buy again button in their account, and get an improved search box, product photo viewer and price display.",
        ar: "حُدِّثت واجهة المتجر إلى أحدث إصدار من الشيفرة التي يقوم عليها المتجر. صار بإمكان المتسوقين إضافة ملاحظة إلى طلبهم في سلة التسوق، وإعادة طلب مشترياتهم السابقة بزر «اشترِ مجددًا» في حسابهم، مع تحسين مربع البحث وعارض صور المنتجات وطريقة عرض الأسعار.",
      },
      {
        en: "A standalone ads performance page for the owner now shows ad spend, sales and search results together in one place, so each campaign can be judged against the orders it brought.",
        ar: "صارت صفحة مستقلة لأداء الإعلانات خاصة بالمالك تعرض الإنفاق على الإعلانات والمبيعات ونتائج البحث معًا في مكان واحد، ليُقيَّم كل إعلان مقابل الطلبات التي جاء بها.",
      },
    ],
  },
  {
    date: "2026-12-12",
    entries: [
      {
        en: "The Arabic calligraphy hoodie page now leads with buying copy for Arabic hoodies, hoodies with Arabic writing and personalised Arabic hoodies, with short buyer FAQs, in English and Arabic. The hoodies collection links to that page, and the t-shirt, name-shirt, Eid and gift guides speak to UK spelling and US/UK shipping windows without dropping US relevance.",
        ar: "صارت صفحة هودي الخط العربي تقدّم نصًا للشراء عن الهوديز العربية والهوديز بكتابة عربية والهوديز المخصّصة، مع أسئلة قصيرة للمشترين، بالإنجليزية والعربية. وتربط مجموعة الهوديز بتلك الصفحة، وتتحدّث صفحات التيشيرت وقميص الاسم والعيد ودليل الهدايا بتهجئة بريطانية ونوافذ الشحن إلى الولايات المتحدة والمملكة المتحدة من دون إضعاف الصلة بالسوق الأمريكية.",
      },
      {
        en: "The Ramadan and Eid 2027 gift guide and the year-round gift guide now open with clear sections for him, for her, and for kids and family, plus suggested order-by dates for the United States and the UK.",
        ar: "صار دليل هدايا رمضان والعيد 2027 ودليل الهدايا العام يفتحان بأقسام واضحة له ولها وللأطفال والعائلة، مع مواعيد مقترحة للطلب إلى الولايات المتحدة والمملكة المتحدة.",
      },
    ],
  },
  {
    date: "2026-12-09",
    entries: [
      {
        en: "Search titles and descriptions now speak to what shoppers type when they are ready to buy: Arabic t-shirts, Arabic hoodies, Eid gifts and Ramadan gifts, in English and Arabic. This covers the homepage, the t-shirt and hoodie collections, the gift guide, the Eid page, the occasions collection, the Ramadan guide and the most-visited product pages. The Eid and occasions descriptions no longer say the collection is empty.",
        ar: "صارت عناوين البحث وأوصافه تخاطب ما يكتبه المتسوقون حين يكونون مستعدين للشراء: تيشيرتات عربية وهوديز عربية وهدايا العيد وهدايا رمضان، بالإنجليزية والعربية. ويشمل ذلك الصفحة الرئيسية ومجموعتي التيشيرتات والهوديز ودليل الهدايا وصفحة العيد ومجموعة المناسبات ودليل رمضان وأكثر صفحات المنتجات زيارة. ولم تعد أوصاف العيد والمناسبات تقول إن المجموعة فارغة.",
      },
      {
        en: "The sitemap now lists only real pages in English and Arabic, and old account and checkout addresses that reach the storefront send visitors to shirtat.co. Adding, updating or removing a product now tells Bing through IndexNow right away, so changes show up in search within minutes or hours. Bing accepted all 540 pages in the sitemap.",
        ar: "صارت خريطة الموقع لا تُدرج إلا الصفحات الحقيقية بالإنجليزية والعربية، وتُحوِّل عناوين الحساب والدفع القديمة التي تصل إلى المتجر زوارها إلى shirtat.co. وصار إضافة منتج أو تحديثه أو حذفه يُبلغ Bing فورًا عبر IndexNow، فتظهر التغييرات في البحث خلال دقائق أو ساعات. وقبل Bing صفحات خريطة الموقع كلها وعددها 540 صفحة.",
      },
      {
        en: "Every order now keeps the ad click and campaign that brought the shopper, from the first visit and the last, all the way through Shop Pay and checkout. The shop reports page, product, collection, search and cart views once for each real action, and picking a colour or size reports that exact variant, so sales can be matched to the ads behind them.",
        ar: "صار كل طلب يحتفظ بنقرة الإعلان والحملة التي جاءت بالمتسوق، من أول زيارة وآخرها، حتى Shop Pay وصفحة الدفع. ويُبلغ المتجر عن مشاهدات الصفحات والمنتجات والمجموعات والبحث والسلة مرة واحدة لكل إجراء حقيقي، واختيار لون أو مقاس يُبلغ عن ذلك النوع بعينه، فتُطابَق المبيعات مع الإعلانات التي وراءها.",
      },
      {
        en: "The storefront now runs on Next.js 16.5.",
        ar: "صار المتجر يعمل على Next.js 16.5.",
      },
    ],
  },
  {
    date: "2026-12-08",
    entries: [
      {
        en: "The Ramadan and Eid 2027 gift guide is live in English and Arabic. It groups hand-picked Shirtat pieces by budget and by who the gift is for, including him, her, kids and babies, gives the expected dates for Ramadan and both Eids, and shows a price only when the shop has a current one.",
        ar: "صار دليل هدايا رمضان والعيد 2027 متاحًا بالإنجليزية والعربية. يجمع قطعًا مختارة من Shirtat حسب الميزانية وحسب من تُهدى إليه، له أو لها أو للأطفال أو للرضّع، ويذكر التواريخ المتوقعة لرمضان والعيدين، ولا يعرض السعر إلا إذا كان للمتجر سعر حالي له.",
      },
      {
        en: "The Arabic phrase glossary now answers each phrase directly, in English and Arabic: habibi, yalla, inshallah, yalla habibi, khalas and mashallah. Each phrase page lists a product only when that word is actually written in its design, so the matches are accurate.",
        ar: "صار مسرد العبارات العربية يجيب عن كل عبارة مباشرةً بالإنجليزية والعربية: حبيبي ويلّا وإن شاء الله ويلّا حبيبي وخلاص وما شاء الله. ولا تعرض صفحة العبارة منتجًا إلا إذا كانت الكلمة مكتوبة فعلًا في تصميمه، فتأتي النتائج دقيقة.",
      },
      {
        en: "We reviewed two weeks of ad results, from the first visit to checkout. Most visitors leave a product page before adding anything to the cart, so the next steps are counting every sale against the ad that brought it and making product pages on phones quicker to buy from.",
        ar: "راجعنا نتائج الإعلانات خلال أسبوعين، من أول زيارة حتى الدفع. ويغادر معظم الزوار صفحة المنتج قبل أن يضيفوا شيئًا إلى السلة، لذا فالخطوات التالية هي ربط كل عملية بيع بالإعلان الذي جاء بها، وتسهيل الشراء من صفحات المنتجات على الهاتف.",
      },
    ],
  },
  {
    date: "2026-12-07",
    entries: [
      {
        en: "The admin now opens on one dashboard that shows what is waiting for review, what is on hold, what designers are owed and the royalties paid to date. Designers, design review, payouts, chat review and the search plan each have their own page in the sidebar and load faster, and in Arabic the sidebar sits on the right.",
        ar: "صارت لوحة الإدارة تفتح على لوحة واحدة تعرض ما ينتظر المراجعة وما هو معلّق وما يستحقه المصممون وإجمالي حقوق التصميم المدفوعة حتى الآن. ولكل من المصممين ومراجعة التصاميم والمدفوعات ومراجعة المحادثات وخطة البحث صفحته الخاصة في الشريط الجانبي، وصارت تُحمَّل أسرع، وفي العربية يظهر الشريط الجانبي على اليمين.",
      },
      {
        en: "A new payouts page lists what each designer is owed and records each payment on the payout ledger. Saving the same payment twice keeps a single record, so no designer is paid or counted twice.",
        ar: "صفحة مدفوعات جديدة تعرض ما يستحقه كل مصمم وتسجّل كل دفعة في سجلّ المدفوعات. وإذا حُفظت الدفعة نفسها مرتين يبقى سجلّ واحد فقط، فلا يُدفع لأي مصمم أو يُحتسب له مرتين.",
      },
      {
        en: "We checked the site's speed again: accessibility and search scores are at 100, desktop performance is close to 100, and mobile performance is in the mid-80s, with the remaining slowdown traced for the next round of fixes. The Ramadan and Eid 2027 gift guide was brought up to date and is ready for review.",
        ar: "فحصنا سرعة الموقع من جديد: درجتا سهولة الوصول والظهور في البحث 100، وأداء سطح المكتب قريب من 100، وأداء الجوال في منتصف الثمانينات، وحدّدنا مصدر البطء المتبقي للجولة التالية من الإصلاحات. كما حدّثنا دليل هدايا رمضان والعيد 2027 وصار جاهزًا للمراجعة.",
      },
    ],
  },
  {
    date: "2026-12-06",
    entries: [
      {
        en: "Reviewing new designs is quicker. We can approve or decline a design from the review list, the design page or the designer's own view, and the designers admin now opens on what is waiting for review, money on hold and each designer's balance, in English and Arabic.",
        ar: "صارت مراجعة التصاميم الجديدة أسرع. يمكننا اعتماد التصميم أو رفضه من قائمة المراجعة أو صفحة التصميم أو صفحة المصمم نفسه، وصارت إدارة المصممين تفتح على ما ينتظر المراجعة والمبالغ المعلّقة ورصيد كل مصمم، بالإنجليزية والعربية.",
      },
      {
        en: "Designer earnings now have a payout ledger. It records sales, refunds and every payment sent by PayPal or Wise, with a breakdown for each design, so each designer's balance adds up and no payment goes missing.",
        ar: "صار لأرباح المصممين سجلّ مدفوعات. يسجّل المبيعات والمبالغ المستردّة وكل دفعة تُرسل عبر PayPal أو Wise، مع تفصيل لكل تصميم، ليتطابق رصيد كل مصمم ولا تضيع أي دفعة.",
      },
      {
        en: "Rating the shopping assistant's answers is simpler: a thumbs up or down on each reply, with an optional note.",
        ar: "صار تقييم إجابات مساعد التسوق أبسط: إعجاب أو عدم إعجاب على كل رد، مع ملاحظة اختيارية.",
      },
      {
        en: "Our first Amazon US listings are set up: the Our Eyes T-shirt, hoodie, sweatshirt, tote bag and mug. They stay offline until Amazon approves the product codes they need.",
        ar: "جهّزنا أول عروضنا على Amazon US: تيشيرت Our Eyes والهودي والسويتشيرت والحقيبة القماشية والكوب. وتبقى غير معروضة إلى أن توافق Amazon على رموز المنتجات المطلوبة.",
      },
    ],
  },
  {
    date: "2026-12-03",
    entries: [
      {
        en: "A new designer joined Shirtat: Bilall, who makes bilingual Arabic and English designs. His designer pages are live in English and Arabic, and his first three designs, a dove, a dhow and a rose, are waiting to be made into products.",
        ar: "انضم مصمم جديد إلى Shirtat هو Bilall، الذي يصنع تصاميم ثنائية اللغة بالعربية والإنجليزية. صفحته متاحة الآن بالإنجليزية والعربية، وتصاميمه الثلاثة الأولى، الحمامة والمركب الشراعي والوردة، تنتظر تحويلها إلى منتجات.",
      },
    ],
  },
  {
    date: "2026-12-02",
    entries: [
      {
        en: "The homepage now has a featured designer section, in English and Arabic. Nihad Taisir is the first, with his bio and his Ya Kulla, Rise Up and Okhfi tees, linking to his designer page. It replaces the old single-product spotlight, which did not always show.",
        ar: "صار في الصفحة الرئيسية قسم «المصمم المميز» بالإنجليزية والعربية. وأول من يظهر فيه Nihad Taisir، مع نبذته وتيشيرتات «يا كلّا» وRise Up و«أخفي»، ورابط إلى صفحة المصمم. ويحلّ القسم محل بطاقة المنتج الواحد القديمة التي لم تكن تظهر دائمًا.",
      },
      {
        en: "Every visit from an ad now counts as a page view as soon as the page loads, even if the visitor leaves without tapping anything, so our ad results are more accurate. Product pages also load fewer photos up front, two on a phone, so the main photo appears faster.",
        ar: "صارت كل زيارة قادمة من إعلان تُحتسب مشاهدةً للصفحة بمجرد تحميلها، حتى لو غادر الزائر دون أن يلمس شيئًا، فصارت نتائج إعلاناتنا أدق. وصارت صفحات المنتجات تحمّل صورًا أقل في البداية، صورتين فقط على الهاتف، لتظهر الصورة الرئيسية أسرع.",
      },
      {
        en: "We prepared the next search improvements: a cleaner sitemap that lists only real pages, a rebuilt Arabic phrase glossary that answers each phrase directly and links to matching products, and a Ramadan and Eid 2027 gift guide in English and Arabic. They go live once reviewed.",
        ar: "جهّزنا التحسينات التالية للظهور في البحث: خريطة موقع أنظف لا تُدرج إلا الصفحات الحقيقية، ومسرد عبارات عربية أُعيد بناؤه ليجيب عن كل عبارة مباشرةً ويربطها بالمنتجات المناسبة، ودليل هدايا رمضان والعيد 2027 بالإنجليزية والعربية. وستُنشر بعد مراجعتها.",
      },
    ],
  },
  {
    date: "2026-12-01",
    entries: [
      {
        en: "Nihad Taisir's new Okhfi (أخفي) design is in the shop, in English and Arabic: a T-shirt, hoodie, sweatshirt, tote bag, mug, sticker and a zip hoodie, all on his designer page. Dark ink goes on the light colours and pale ink on the dark ones, and every colour passed the colour switcher test.",
        ar: "صار تصميم «أخفي» الجديد من Nihad Taisir في المتجر بالإنجليزية والعربية: تيشيرت وهودي وسويتشيرت وحقيبة قماشية وكوب وملصق وهودي بسحّاب، وكلها على صفحة المصمم. يُطبع الحبر الداكن على الألوان الفاتحة والحبر الفاتح على الألوان الداكنة، ونجح كل لون في اختبار منتقي الألوان.",
      },
      {
        en: "We fixed the Okhfi photos so the whole design shows on the tee, hoodie, sweatshirt and tote, from the brown word at the top to the red dot at the bottom. The cap and beanie came off the shop because the design did not fit them, and the sticker design was shrunk to fit.",
        ar: "أصلحنا صور «أخفي» ليظهر التصميم كاملًا على التيشيرت والهودي والسويتشيرت والحقيبة القماشية، من الكلمة البنية في الأعلى إلى النقطة الحمراء في الأسفل. وأزلنا القبعة وقبعة الشتاء من المتجر لأن التصميم لم يناسبهما، وصغّرنا التصميم على الملصق ليتّسع له.",
      },
      {
        en: "We asked the designers waiting for approval to send their strongest design. Mohamed Mamdouh, an Egyptian designer who works as momanga, was approved and now has his own designer page, with his products to follow.",
        ar: "طلبنا من المصممين الذين ينتظرون القبول أن يرسلوا أقوى تصاميمهم. وقُبل Mohamed Mamdouh، وهو مصمم مصري يعمل باسم momanga، وصارت له صفحة مصمم خاصة، وستتبعها منتجاته قريبًا.",
      },
    ],
  },
  {
    date: "2026-11-30",
    entries: [
      {
        en: "The homepage now opens on the Ya Kulla doorway, in English and Arabic: a black-door photograph with the headline on the wall, links to best sellers and new arrivals, and a card for Nihad Taisir's Ya Kulla tee. The photograph and headline load first so the page stays fast.",
        ar: "صارت الصفحة الرئيسية تُفتح على مدخل «يا كلّا» بالإنجليزية والعربية: صورة باب أسود والعنوان مكتوب على الجدار، مع روابط إلى الأكثر مبيعًا والوصول الجديد، وبطاقة لتيشيرت «يا كلّا» من تصميم Nihad Taisir. وتُحمَّل الصورة والعنوان أولًا لتبقى الصفحة سريعة.",
      },
      {
        en: "Designers can now suggest every product the shop sells, including mugs, caps, beanies, kids tees, baby bodysuits, stickers and jackets, and can pick several product types for one design at once. Each type shows its own sizes, and the colour list covers all the chosen types.",
        ar: "صار بإمكان المصممين اقتراح كل منتج يبيعه المتجر، ومنها الأكواب والقبعات وقبعات الشتاء وتيشيرتات الأطفال وملابس الرضّع والملصقات والجاكيتات، واختيار أكثر من نوع منتج للتصميم الواحد دفعةً واحدة. ويعرض كل نوع مقاساته الخاصة، وتشمل قائمة الألوان كل الأنواع المختارة.",
      },
      {
        en: "Posters and prints are gone from the shop. The Prints tile and poster collection no longer appear in English or Arabic, old poster links lead to the full catalog, and the posters were taken down from our Etsy shop too.",
        ar: "أزلنا الملصقات الجدارية والمطبوعات من المتجر. فلم تعد بطاقة المطبوعات ولا مجموعة الملصقات الجدارية تظهر بالإنجليزية أو العربية، وصارت روابطها القديمة تقود إلى الكتالوج الكامل، وأزلناها من متجرنا على Etsy أيضًا.",
      },
      {
        en: "New designs waiting for review now sit at the top of the designers page in the admin, newest first, with a count beside Designers. When a designer uploads several designs in a short time, Moe gets one email for the batch instead of one per design.",
        ar: "صارت التصاميم الجديدة التي تنتظر المراجعة تظهر في أعلى صفحة المصممين في لوحة الإدارة، الأحدث أولًا، مع عدّاد بجانب «المصممون». وعندما يرفع مصمم عدة تصاميم خلال وقت قصير، يصل إلى Moe بريد واحد للدفعة كلها بدلًا من بريد لكل تصميم.",
      },
      {
        en: "Fadi's collection grew to more than a hundred products: totes, stickers, tees, mugs, hoodies, sweatshirts, caps and beanies. We tested the colour switcher on every new product and every colour passed.",
        ar: "كبرت مجموعة Fadi إلى أكثر من مئة منتج: حقائب قماشية وملصقات وتيشيرتات وأكواب وهوديز وسويتشيرتات وقبعات وقبعات شتوية. واختبرنا منتقي الألوان في كل منتج جديد فنجحت الألوان كلها.",
      },
      {
        en: "The footer is simpler: the logo and social links sit beside four short groups, Shop, Learn, Help and Company, in English and Arabic, with terms and privacy on the bottom line.",
        ar: "صار التذييل أبسط: الشعار وروابط التواصل الاجتماعي بجانب أربع مجموعات قصيرة، «تسوّق» و«تعلّم» و«مساعدة» و«الشركة»، بالإنجليزية والعربية، مع الشروط والخصوصية في السطر الأخير.",
      },
      {
        en: "Arabic text on English pages, such as designer bios, product titles, the cart and the chat, now uses the El Messiri font, the same family as our Arabic pages.",
        ar: "صار النص العربي في الصفحات الإنجليزية، مثل نبذ المصممين وأسماء المنتجات والسلة والمحادثة، يستخدم خط El Messiri، وهو الخط نفسه المستخدم في صفحاتنا العربية.",
      },
      {
        en: "For Cyber Monday, a sale bar above the header announced 15% off everything, applied automatically at checkout, in English and Arabic. It hides itself when the sale ends at midnight Pacific time.",
        ar: "في يوم Cyber Monday، أعلن شريط فوق الترويسة عن خصم 15% على كل المنتجات يُطبَّق تلقائيًا عند إتمام الشراء، بالإنجليزية والعربية. ويختفي الشريط من تلقاء نفسه عند انتهاء التخفيضات في منتصف الليل بتوقيت المحيط الهادئ.",
      },
    ],
  },
  {
    date: "2026-11-29",
    entries: [
      {
        en: "Every colour on a newly published product now has its own photo. When we publish a product, each colour gets its own front mockup plus a close-up of the design for the hover view, and a product cannot go live until every colour has its image. An automatic check now clicks every colour on our test products in English and Arabic before each change goes live; we ran it on the live shop and every colour passed.",
        ar: "صار لكل لون في المنتجات المنشورة حديثًا صورته الخاصة. فعند نشر منتج، يحصل كل لون على صورة أمامية خاصة به وعلى صورة مقرّبة للتصميم تظهر عند التمرير، ولا يُنشر المنتج حتى تكتمل صور ألوانه كلها. وصار فحص تلقائي ينقر على كل لون في منتجات الاختبار بالإنجليزية والعربية قبل اعتماد أي تغيير؛ وشغّلناه على المتجر المباشر فنجحت الألوان كلها.",
      },
      {
        en: "Every approved designer now gets their own 15% code to share with followers. It is created automatically when they are approved and shown on their dashboard in English and Arabic. Shoppers who use a designer's code also get free shipping, and orders that use it are counted separately from the designer's commission.",
        ar: "صار كل مصمم مقبول يحصل على رمز خصم خاص به بنسبة 15% ليشاركه مع متابعيه. يُنشأ الرمز تلقائيًا عند قبوله ويظهر في لوحته بالإنجليزية والعربية. ويحصل المتسوقون الذين يستخدمون رمز المصمم على شحن مجاني أيضًا، وتُحسب الطلبات التي تستخدمه منفصلةً عن عمولة المصمم.",
      },
      {
        en: "Prices now show in each shopper's local currency. The site picks the currency from the shopper's country, UAE dirhams, Saudi riyals, euros or US dollars, and a country selector in the menu lets shoppers change it, in English and Arabic. The cart and the shopping assistant use the same currency.",
        ar: "صارت الأسعار تظهر بالعملة المحلية لكل متسوق. فالموقع يختار العملة بحسب بلد المتسوق، الدرهم الإماراتي أو الريال السعودي أو اليورو أو الدولار الأمريكي، ويتيح منتقي البلد في القائمة تغييرها، بالإنجليزية والعربية. وتستخدم السلة ومساعد التسوق العملة نفسها.",
      },
      {
        en: "Google Analytics now receives shopping events from the storefront, with product details that match what Shopify's checkout reports. The Google tag, including Google Ads, loads on every page, and shoppers browsing in Arabic now get the checkout in Arabic.",
        ar: "صار Google Analytics يتلقى أحداث التسوق من واجهة المتجر، بتفاصيل منتجات تطابق ما تُرسله صفحة الدفع في Shopify. وصار وسم Google، ومعه Google Ads، يُحمَّل في كل الصفحات، كما صار المتسوقون الذين يتصفحون بالعربية يرون صفحة الدفع بالعربية.",
      },
      {
        en: "Every product page now has its own search description, and Arabic pages tell search engines they are in Arabic. Filtered designer page addresses are kept out of search crawling, so search engines focus on the main pages.",
        ar: "صار لكل صفحة منتج وصفها الخاص في نتائج البحث، وصارت الصفحات العربية تُعلم محركات البحث بأنها بالعربية. واستُبعدت روابط صفحات المصممين المُصفّاة من الزحف، لتركّز محركات البحث على الصفحات الأساسية.",
      },
      {
        en: "Behind the scenes, the shop got safer and steadier. Designer uploads are checked and kept apart from the rest of the site, and changing a password signs out older sessions. A repeated payment notice no longer sends a second Printify order, email or analytics event. The language switch keeps shoppers on the page they were on, and the homepage and design pages load lighter. The storefront is also updated to the latest Vercel Shop template, with a weekly check for newer releases.",
        ar: "ومن وراء الكواليس، صار المتجر أكثر أمانًا وثباتًا. فملفات المصممين المرفوعة تُفحص وتُعزل عن بقية الموقع، وتغيير كلمة المرور يُنهي الجلسات الأقدم. ولم يعد تكرار إشعار الدفع يُرسل طلبًا ثانيًا إلى Printify أو رسالة بريد أو حدث تحليلات مكررًا. ويُبقي زر تبديل اللغة المتسوق في الصفحة نفسها، وصارت الصفحة الرئيسية وصفحات التصميم أخف تحميلًا. كما حُدّثت واجهة المتجر إلى أحدث إصدار من قالب Vercel Shop، مع فحص أسبوعي للإصدارات الأحدث.",
      },
    ],
  },
  {
    date: "2026-11-28",
    entries: [
      {
        en: "Google Ads clicks now follow shoppers all the way to checkout. When someone arrives from one of our Google ads, the site keeps that click with their visit and carries it to Shopify's checkout, so a purchase can be credited to the ad that brought it. Google's measurement loads straight away only for visitors who came from an ad; everyone else's pages still load it later, so the site stays fast.",
        ar: "صارت نقرات إعلانات Google ترافق المتسوقين حتى صفحة الدفع. فعندما يصل أحدهم من أحد إعلاناتنا على Google، يحتفظ الموقع بتلك النقرة طوال زيارته وينقلها إلى صفحة الدفع في Shopify، فتُنسب عملية الشراء إلى الإعلان الذي جاء به. ولا يُحمَّل قياس Google فورًا إلا للزوار القادمين من إعلان، أما بقية الزوار فيُحمَّل لهم لاحقًا، فيبقى الموقع سريعًا.",
      },
    ],
  },
  {
    date: "2026-11-27",
    entries: [
      {
        en: "Our store is now set up to sell in local currencies: UAE dirhams (AED) for the United Arab Emirates, Saudi riyals (SAR) for Saudi Arabia, and euros (EUR) across 20 eurozone countries, using automatic exchange rates. US and other shoppers stay on US dollars. Next, the site will pick each shopper's currency from their country and add a currency switch beside the language switch, in English and Arabic; that change is being tested now.",
        ar: "صار متجرنا مُعدًّا للبيع بالعملات المحلية: الدرهم الإماراتي (AED) لدولة الإمارات العربية المتحدة، والريال السعودي (SAR) للمملكة العربية السعودية، واليورو (EUR) في 20 دولة من منطقة اليورو، بأسعار صرف تلقائية. ويبقى المتسوقون في الولايات المتحدة وسائر الدول على الدولار الأمريكي. والخطوة التالية أن يختار الموقع عملة كل متسوق بحسب بلده، وأن يضيف زرًّا لتبديل العملة بجانب زر تبديل اللغة، بالإنجليزية والعربية؛ ويجري اختبار هذا التغيير حاليًا.",
      },
    ],
  },
  {
    date: "2026-11-23",
    entries: [
      {
        en: "The storefront now runs Next.js 16.4.6, which brings in November's security fixes. We checked the English and Arabic home and product pages after the update, and accessibility, best practices and SEO still score 100 in Lighthouse.",
        ar: "صارت واجهة المتجر تعمل بإصدار Next.js 16.4.6، الذي يضيف إصلاحات الأمان الصادرة في نوفمبر. وفحصنا الصفحة الرئيسية وصفحات المنتجات بالإنجليزية والعربية بعد التحديث، وما زالت نتائج إمكانية الوصول وأفضل الممارسات وتحسين محركات البحث 100 في Lighthouse.",
      },
      {
        en: "The shopping assistant now answers questions about shipping, returns and shop policies through Shopify's newer store-answers service, ahead of the old one being retired in January. We tested a returns question in English and Arabic and both answers were correct.",
        ar: "صار مساعد التسوق يجيب عن أسئلة الشحن والإرجاع وسياسات المتجر عبر خدمة Shopify الأحدث للإجابة عن أسئلة المتجر، قبل إيقاف الخدمة القديمة في يناير. واختبرنا سؤالًا عن الإرجاع بالإنجليزية والعربية، فجاءت الإجابتان صحيحتين.",
      },
    ],
  },
  {
    date: "2026-11-22",
    entries: [
      {
        en: "On product pages, choosing a colour or size now changes the photo, price and add-to-cart choice instantly, without reloading the page. The link in the address bar still updates, so the exact colour and size can be shared, in English and Arabic.",
        ar: "في صفحات المنتجات، صار اختيار اللون أو المقاس يغيّر الصورة والسعر والخيار المضاف إلى السلة فورًا، دون إعادة تحميل الصفحة. ويبقى الرابط في شريط العنوان يتحدّث، فيمكن مشاركة اللون والمقاس نفسيهما، بالإنجليزية والعربية.",
      },
      {
        en: "Google Shopping now has our shipping rates, a flat worldwide standard rate that matches checkout, and our returns policy in Google Merchant Center, so products Google had held back for missing shipping details can be shown again.",
        ar: "صار Google Shopping يعرف أسعار الشحن لدينا، وهي سعر شحن عادي موحّد لكل العالم يطابق ما يظهر عند الدفع، وكذلك سياسة الإرجاع في Google Merchant Center، فيمكن أن تعود للظهور المنتجات التي حجبها Google لنقص معلومات الشحن.",
      },
      {
        en: "Our Google Merchant Center account now lists shirtat.co as the shop's website, verified and claimed, instead of the checkout address.",
        ar: "صار حسابنا في Google Merchant Center يعتمد shirtat.co موقعًا للمتجر، بعد التحقق منه وتثبيت ملكيته، بدلًا من عنوان صفحة الدفع.",
      },
      {
        en: "Some products from one of our print partners were showing the partner's internal label as their brand. They now show Shirtat as the brand, so Google lists them under Shirtat too.",
        ar: "كانت بعض المنتجات من أحد شركاء الطباعة تُظهر تسمية داخلية خاصة بالشريك علامةً تجارية لها. وصارت الآن تُظهر Shirtat علامةً تجارية، فيدرجها Google تحت اسم Shirtat أيضًا.",
      },
    ],
  },
  {
    date: "2026-11-21",
    entries: [
      {
        en: "Google now sees Shirtat as the brand on every product, along with each size and colour's own product code. Search results also show our return rules clearly: printed pieces are made to order, so they can't be returned for a change of mind, but we replace or refund any piece that arrives faulty, misprinted, damaged or wrong within 30 days. Blank items without a print can be sent back within 30 days.",
        ar: "صار Google يرى Shirtat علامةً تجارية لكل منتج، مع رمز المنتج الخاص بكل مقاس ولون. كما تُظهر نتائج البحث قواعد الإرجاع بوضوح: القطع المطبوعة تُصنع حسب الطلب، فلا يمكن إرجاعها لتغيّر الرأي، لكننا نستبدل أو نسترد ثمن أي قطعة تصل معيبة أو بطباعة خاطئة أو تالفة أو غير المطلوبة خلال 30 يومًا. أما القطع السادة بلا طباعة فيمكن إعادتها خلال 30 يومًا.",
      },
      {
        en: "Each designer's page now looks like a collection page: the designer's name, bio and logo sit at the top, followed by filters, sorting and the full product grid, in English and Arabic. Designers without a logo show the Shirtat mark.",
        ar: "صارت صفحة كل مصمم تشبه صفحة المجموعة: يظهر اسم المصمم ونبذته وشعاره في الأعلى، تليها عوامل التصفية والترتيب وشبكة المنتجات كاملة، بالإنجليزية والعربية. ويظهر شعار Shirtat للمصممين الذين ليس لديهم شعار.",
      },
      {
        en: "Product pages now update soon after a product is published or its photos change in our store, so new pieces and fresh photos appear on the site without waiting.",
        ar: "صارت صفحات المنتجات تتحدّث بعد وقت قصير من نشر منتج أو تغيير صوره في متجرنا، فتظهر القطع الجديدة والصور المحدّثة على الموقع دون انتظار.",
      },
      {
        en: "Purchases made with Buy with Shop Pay are now counted in Google Analytics too, so we can see every sale, with the order value counted without shipping or tax.",
        ar: "صارت عمليات الشراء عبر زر Buy with Shop Pay تُحتسب أيضًا في Google Analytics، فنرى كل عملية بيع، وتُحتسب قيمة الطلب دون الشحن والضرائب.",
      },
    ],
  },
  {
    date: "2026-11-20",
    entries: [
      {
        en: "Shirtat now measures its ads with Meta while respecting shoppers' privacy choices. The site and our server both report page views, product views, add to cart, checkout and purchase with a shared event id, so Meta counts each action once. The purchase signal at checkout only runs when a shopper allows marketing and analytics cookies, and if a shopper opts out of the sale or sharing of their data, through the Shopify cookie banner or their browser's Global Privacy Control, their purchase is not sent to Meta.",
        ar: "صار Shirtat يقيس إعلاناته مع Meta مع احترام خيارات الخصوصية لدى المتسوقين. يُبلغ الموقع وخادمنا معًا عن مشاهدات الصفحات والمنتجات والإضافة إلى السلة وبدء الدفع والشراء بمعرّف حدث مشترك، فيحتسب Meta كل إجراء مرة واحدة. ولا تعمل إشارة الشراء عند الدفع إلا إذا سمح المتسوق بملفات تعريف الارتباط الخاصة بالتسويق والتحليلات، وإذا اختار المتسوق عدم بيع بياناته أو مشاركتها، عبر شريط ملفات تعريف الارتباط في Shopify أو خاصية Global Privacy Control في متصفحه، فلا تُرسل عملية شرائه إلى Meta.",
      },
      {
        en: "Our first Meta ad campaign is live, featuring the Ya Kulla design by Nihad Taisir for shoppers in the United States and Canada.",
        ar: "انطلقت أول حملة إعلانية لنا على Meta، تعرض تصميم «يا كلّ كلّي» للمصممة نهاد تيسير للمتسوقين في الولايات المتحدة وكندا.",
      },
      {
        en: "The first order made by Tapstitch was printed and shipped, with tracking, on the same day it went into production.",
        ar: "طُبع أول طلب تصنعه Tapstitch وشُحن، مع رقم تتبّع، في اليوم نفسه الذي دخل فيه الإنتاج.",
      },
    ],
  },
  {
    date: "2026-11-19",
    entries: [
      {
        en: "Ya Kulla, a new design by Nihad Taisir, is live: the line «يا كلّ كلّي، فكن لي، إن لم تكن لي فمن لي» in square Kufic, on five pieces including a T-shirt and hoodies in dark colours, with titles and descriptions in English and Arabic. Each piece credits Nihad and appears on her designer page.",
        ar: "صار تصميم «يا كلّ كلّي» الجديد للمصممة نهاد تيسير متاحًا: بيت «يا كلّ كلّي، فكن لي، إن لم تكن لي فمن لي» بالخط الكوفي المربّع، على خمس قطع منها تيشيرت وهوديز بألوان داكنة، بعناوين وأوصاف بالإنجليزية والعربية. وتنسب كل قطعة التصميم إلى نهاد وتظهر في صفحتها كمصممة.",
      },
      {
        en: "Tapstitch is now a second print partner alongside Printify. The Ya Kulla pieces are made by Tapstitch, and the first Ya Kulla order has already been paid and sent into production.",
        ar: "صارت Tapstitch شريك طباعة ثانيًا إلى جانب Printify. تُصنع قطع «يا كلّ كلّي» لدى Tapstitch، ودُفع أول طلب لها وأُرسل إلى الإنتاج.",
      },
      {
        en: "The five Ya Kulla pieces are also published on our Etsy shop, ShirtatStdio, at the same prices as shirtat.co, with plain English titles because Etsy does not accept Arabic letters in titles; the Arabic line stays in the description.",
        ar: "نُشرت قطع «يا كلّ كلّي» الخمس أيضًا في متجرنا على Etsy باسم ShirtatStdio بأسعار shirtat.co نفسها، بعناوين إنجليزية بسيطة لأن Etsy لا يقبل الحروف العربية في العناوين، ويبقى البيت العربي في الوصف.",
      },
      {
        en: "Product photos now show real models wearing the pieces, a man and a woman for adult items and a boy and a girl for kids' items, using the print partner's own photos with only our design added. No drawn people.",
        ar: "صارت صور المنتجات تُظهر عارضين حقيقيين يرتدون القطع، رجلًا وامرأة للقطع البالغة وولدًا وبنتًا لقطع الأطفال، باستخدام صور شريك الطباعة نفسها مع إضافة تصميمنا فقط، دون أشخاص مرسومين.",
      },
      {
        en: "The order monitor now covers every print partner: each hour it checks that every item reached the right partner, Printify or Tapstitch, and flags orders waiting on payment, stuck, cancelled or unfulfilled. Once a day it also checks Etsy orders.",
        ar: "صار مراقب الطلبات يغطي كل شركاء الطباعة: يتحقق كل ساعة من وصول كل قطعة إلى الشريك الصحيح، Printify أو Tapstitch، وينبّه إلى الطلبات التي تنتظر الدفع أو العالقة أو الملغاة أو غير المنفَّذة. كما يفحص طلبات Etsy مرة كل يوم.",
      },
      {
        en: "We found 16 more independent Arabic lettering designers in Europe, Asia and the Americas, and Moe began inviting designers personally to join Shirtat.",
        ar: "وجدنا 16 مصممًا مستقلًا آخر للحروف العربية في أوروبا وآسيا والأمريكيتين، وبدأ Moe دعوة المصممين شخصيًا للانضمام إلى Shirtat.",
      },
      {
        en: "On a product page, colour, size and add to cart sit directly under the title and price, so a variant can be chosen without scrolling past the offer details. The designer credit, print information, description and design story follow below, in English and Arabic.",
        ar: "في صفحة المنتج، صار اللون والمقاس وزر الإضافة إلى السلة مباشرة تحت العنوان والسعر، فيُختار المقاس دون التمرير عبر تفاصيل العرض. ويأتي بعد ذلك اسم المصمم ومعلومات الطباعة والوصف وقصة التصميم، بالإنجليزية والعربية.",
      },
      {
        en: "Each product page shows the designer's logo beside Designed by, in a card that opens their designer page. A product without a designer, or a designer without a logo, shows the Shirtat mark or their initials.",
        ar: "تعرض كل صفحة منتج شعار المصمم إلى جانب «تصميم»، في بطاقة تفتح صفحته. والمنتج الذي بلا مصمم، أو المصمم الذي بلا شعار، يُظهر علامة شِرتات أو الأحرف الأولى من الاسم.",
      },
    ],
  },
  {
    date: "2026-11-18",
    entries: [
      {
        en: "The homepage now presents four print methods instead of three: direct-to-garment, direct-to-film, embroidery and all-over sublimation. Each one opens its own page at shirtat.co/print-methods, in English and Arabic, explaining how it works, how to care for it and linking to the pieces made that way.",
        ar: "صارت الصفحة الرئيسية تعرض أربع طرق للطباعة بدلًا من ثلاث: الطباعة المباشرة على القماش، والطباعة عبر فيلم، والتطريز، والطباعة على كامل القطعة بالتسامي. وتفتح كل طريقة صفحة خاصة بها على shirtat.co/print-methods، بالإنجليزية والعربية، تشرح طريقة عملها وكيفية العناية بالقطعة، مع روابط إلى القطع المصنوعة بها.",
      },
      {
        en: "Fixed product pages that could show an error when a product was missing some of its details or printing information, such as the al-jamal pieces; those pages now load and simply leave out what is missing.",
        ar: "أصلحنا صفحات المنتجات التي كانت قد تعرض خطأً عندما تنقص منتجًا بعضُ تفاصيله أو معلومات طباعته، مثل قطع «الجمال»؛ فصارت هذه الصفحات تُفتح وتُغفل ببساطة ما هو ناقص.",
      },
    ],
  },
  {
    date: "2026-11-15",
    entries: [
      {
        en: "The Shop by designer page now uses the full storefront width, the same as the home page and collections, so designer cards have more room on larger screens.",
        ar: "صارت صفحة التسوق حسب المصمم تمتد بعرض المتجر الكامل، مثل الصفحة الرئيسية والمجموعات، فتحصل بطاقات المصممين على مساحة أكبر على الشاشات الكبيرة.",
      },
    ],
  },
  {
    date: "2026-11-14",
    entries: [
      {
        en: "Product pages now tell search engines our shipping cost, handling and delivery times, the countries we ship to and where returns are accepted, so Shirtat products can appear in shopping results with clear shipping details.",
        ar: "صارت صفحات المنتجات تُخبر محركات البحث بتكلفة الشحن ومدة التجهيز والتوصيل والدول التي نشحن إليها والدول التي نقبل منها المرتجعات، لتظهر منتجات Shirtat في نتائج التسوق مع تفاصيل شحن واضحة.",
      },
    ],
  },
  {
    date: "2026-11-13",
    entries: [
      {
        en: "All owner admin pages, including designer sign-ups and approvals, chat review and the search growth plan, now live together at admin.shirtat.co, and the old shirtat.co/admin addresses redirect there. Designers still apply, sign in and use their dashboard on shirtat.co.",
        ar: "صارت كل صفحات الإدارة الخاصة بصاحب المتجر، ومنها طلبات انضمام المصممين واعتمادها ومراجعة المحادثات وخطة النمو في البحث، مجتمعةً على admin.shirtat.co، وتُحوَّل عناوين shirtat.co/admin القديمة إليها. ويظل المصممون يقدّمون طلباتهم ويسجّلون الدخول ويستخدمون لوحتهم على shirtat.co.",
      },
      {
        en: "The Sell on Shirtat page has a new look in English and Arabic: a stronger introduction, the four places designers' work can sell (the Shirtat website and Etsy today, TikTok Shop and Amazon coming soon), a three-step how-it-works, and the same 15–20% royalty.",
        ar: "حلّة جديدة لصفحة «بِع على Shirtat» بالإنجليزية والعربية: مقدمة أقوى، والمنصات الأربع التي تُباع فيها أعمال المصممين (موقع Shirtat وEtsy اليوم، وTikTok Shop وAmazon قريبًا)، وشرح للطريقة في ثلاث خطوات، مع نسبة العائد نفسها 15–20%.",
      },
      {
        en: "The footer no longer repeats the category menu from the header; the language switch stays in the header.",
        ar: "لم يعد تذييل الموقع يكرر قائمة الأقسام الموجودة في الترويسة، ويبقى مفتاح اللغة في الترويسة.",
      },
      {
        en: "Shirtat is now connected to Amazon US through Shopify Marketplace Connect. Nothing is listed yet; products go to Amazon US first, then Amazon UK with UK print partners, once each listing is approved.",
        ar: "صار Shirtat مرتبطًا بـ Amazon US عبر Shopify Marketplace Connect. لم يُعرض أي منتج بعد؛ وستصل المنتجات إلى Amazon US أولًا، ثم إلى Amazon UK مع شركاء طباعة في المملكة المتحدة، بعد اعتماد كل عرض.",
      },
    ],
  },
  {
    date: "2026-11-12",
    entries: [
      {
        en: "The decorative Arabic letters on the homepage now use the El Messiri typeface, so every glyph shows correctly.",
        ar: "صارت الحروف العربية الزخرفية في الصفحة الرئيسية تستخدم خط El Messiri، لتظهر كل الحروف بشكل صحيح.",
      },
      {
        en: "In the admin space, the profile page works again, drop-down arrows sit on the correct side in both languages, and the search growth tables are easier to read.",
        ar: "في مساحة الإدارة، عادت صفحة الملف الشخصي تعمل، وصارت أسهم القوائم المنسدلة في الجهة الصحيحة باللغتين، وصارت جداول خطة النمو في البحث أسهل قراءةً.",
      },
    ],
  },
  {
    date: "2026-11-11",
    entries: [
      {
        en: "Every product and collection page now has a plain-text Markdown version in English and Arabic, and the site publishes an llms.txt overview of the shop, shipping and returns, so AI assistants and shopping agents can read the catalog accurately.",
        ar: "صارت لكل صفحة منتج ومجموعة نسخة نصية بصيغة Markdown بالإنجليزية والعربية، وينشر الموقع ملف llms.txt يعرّف بالمتجر والشحن والإرجاع، كي تقرأ المساعدات الذكية ووكلاء التسوق الكتالوج بدقة.",
      },
      {
        en: "New shopper guides are live in English and Arabic: a gift guide, a glossary of phrases like Habibi, Yalla and Inshallah, pages on Thuluth, Kufic and Diwani calligraphy, and pages for custom Arabic name shirts, Eid gift tees and calligraphy hoodies, all using real shop products and prices.",
        ar: "أدلة جديدة للمتسوقين حيّة بالإنجليزية والعربية: دليل للهدايا، ومعجم لعبارات مثل «حبيبي» و«يلّا» و«إن شاء الله»، وصفحات عن خطوط الثلث والكوفي والديواني، وصفحات لقمصان الأسماء العربية المخصصة وتيشيرتات هدايا العيد وهوديز الخط العربي، وكلها تعتمد على منتجات المتجر وأسعاره الحقيقية.",
      },
      {
        en: "Collection pages have their own Arabic titles and introductions, and the homepage tiles open the collections for each product type, including caps, kids and baby.",
        ar: "صارت لصفحات المجموعات عناوين ومقدمات عربية خاصة بها، وتفتح مربعات الصفحة الرئيسية مجموعات كل نوع منتج، ومنها القبعات والأطفال والرضّع.",
      },
      {
        en: "Product page titles now name the design, the calligraphy script and the garment, with price and shipping facts at the top that match what search engines read, and each product links to its product-type collection.",
        ar: "صارت عناوين صفحات المنتجات تذكر التصميم ونوع الخط والقطعة، مع معلومات السعر والشحن في أعلى الصفحة مطابقةً لما تقرؤه محركات البحث، وترتبط كل صفحة منتج بمجموعة نوعها.",
      },
      {
        en: "We built a microphone option for the shopping assistant, so shoppers can speak their request in English or Arabic and see product cards while they talk. It stays switched off on the live shop for now.",
        ar: "بنينا خيار الميكروفون لمساعد التسوق، ليطلب المتسوقون ما يريدون بالكلام بالإنجليزية أو العربية ويروا بطاقات المنتجات أثناء حديثهم. ويبقى الخيار متوقفًا في المتجر المباشر حاليًا.",
      },
      {
        en: "A separate admin space at admin.shirtat.co, in Shirtat's colours and wordmark with a dark mode, now hosts our search growth plan, where the owner can tick off tasks. Invite-only designer sign-in is set up there too.",
        ar: "مساحة إدارة مستقلة على admin.shirtat.co، بألوان Shirtat وشعارها النصي مع وضع داكن، تستضيف الآن خطة نموّنا في البحث، حيث يمكن لصاحب المتجر تأشير المهام المنجزة. كما أُعدّ فيها دخول المصممين بالدعوة فقط.",
      },
    ],
  },
  {
    date: "2026-11-10",
    entries: [
      {
        en: "Search engines now see one clean address per product: links for a size or colour point back to the main product page, and the sitemap lists only real pages, each with a last-updated date.",
        ar: "ترى محركات البحث الآن عنوانًا واحدًا واضحًا لكل منتج: روابط المقاس أو اللون تشير إلى صفحة المنتج الرئيسية، ولا تُدرج خريطة الموقع إلا الصفحات الحقيقية، ولكل منها تاريخ آخر تحديث.",
      },
      {
        en: "Product and homepage photos have descriptions in English and Arabic, so image search and screen readers can tell what each piece shows.",
        ar: "صارت لصور المنتجات والصفحة الرئيسية أوصاف بالإنجليزية والعربية، كي يفهم البحث بالصور وقارئات الشاشة ما تعرضه كل قطعة.",
      },
      {
        en: "The calligraphy style cards on the homepage now open the design builder or a search for that script, and each product page links to its collection.",
        ar: "بطاقات أنماط الخط في الصفحة الرئيسية تفتح الآن أداة التصميم أو بحثًا عن ذلك الخط، وترتبط كل صفحة منتج بمجموعتها.",
      },
      {
        en: "A private page now tracks our search growth plan, with progress for each phase and live counts of products and sitemap pages.",
        ar: "صفحة خاصة تتابع الآن خطة نموّنا في البحث، مع تقدّم كل مرحلة وأعداد حيّة للمنتجات وصفحات خريطة الموقع.",
      },
      {
        en: "We started preparing a Shirtat shop on Etsy, with products printed in the US, and plan to add stickers.",
        ar: "بدأنا تجهيز متجر Shirtat على Etsy بمنتجات تُطبع في الولايات المتحدة، ونخطط لإضافة الملصقات.",
      },
      {
        en: "Changed the public contact email to shirtat@agentmail.to on the site, the legal pages, and designer emails, which now reply to that address.",
        ar: "غيّرنا بريد التواصل العام إلى shirtat@agentmail.to في الموقع وصفحات السياسات ورسائل المصممين، التي صارت تردّ إلى هذا العنوان.",
      },
    ],
  },
  {
    date: "2026-11-08",
    entries: [
      {
        en: "A homepage section on three print methods is live in English and Arabic. It describes direct-to-garment printing for tees, hoodies and sweatshirts, and embroidery for the beanies. All-over print is explained as a method, and the section says no all-over-print piece is in the shop yet.",
        ar: "قسم في الصفحة الرئيسية عن ثلاث طرق طباعة حيّ بالإنجليزية والعربية. يصف الطباعة المباشرة على القماش للتيشيرتات والهوديز والسويتشيرتات، والتطريز لقبعات البيني. وتُشرح الطباعة على كامل القطعة كطريقة، ويقول القسم إنه لا توجد في المتجر قطعة بطباعة شاملة بعد.",
      },
    ],
  },
  {
    date: "2026-11-07",
    entries: [
      {
        en: "A Politics item is live in the menu, in English and Arabic, and opens the Politics collection.",
        ar: "عنصر «سياسة» حيّ في القائمة، بالإنجليزية والعربية، ويفتح مجموعة السياسة.",
      },
      {
        en: "Habibi, Call Me Senator is live: the T-shirt, hoodie, cap and mug are in the shop with real supplier product photos, and the homepage section shows each piece's shop photo, price and link. The English phrase stays as written.",
        ar: "قسم Habibi, Call Me Senator حيّ: التيشيرت والهودي والقبعة والكوب في المتجر بصور منتجات حقيقية من المورّد، ويعرض قسم الصفحة الرئيسية صورة المتجر والسعر والرابط لكل قطعة. وتبقى العبارة الإنجليزية كما كُتبت.",
      },
      {
        en: "A physical print sample has not been proofed yet.",
        ar: "لم تُجرَ بعد تجربة طباعة فعلية على عيّنة.",
      },
    ],
  },
  {
    date: "2026-11-06",
    entries: [
      {
        en: "A Politics item in the menu, in English and Arabic, is in review and is not on the live site. The homepage has a section titled Habibi, Call Me Senator. The cap, hoodie, mug and T-shirt are not in the shop yet. An illustrative concept is in review and is not a product photo, so the section does not show a price, inventory, or a buy button. The cap still needs digitizing, and the pieces still need a print proof. The English phrase stays as written.",
        ar: "عنصر «سياسة» في القائمة، بالإنجليزية والعربية، قيد المراجعة وليس على الموقع الحي. في الصفحة الرئيسية قسم عنوانه Habibi, Call Me Senator. القبعة والهودي والكوب والتيشيرت ليست في المتجر بعد. المفهوم التوضيحي قيد المراجعة وليس صورة منتج، لذلك لا يعرض القسم سعرًا ولا مخزونًا ولا زر شراء. ما زالت القبعة تحتاج إلى تجهيز رقمي، وما زالت القطع تحتاج إلى تجربة طباعة. وتبقى العبارة الإنجليزية كما كُتبت.",
      },
      {
        en: "The shopping assistant is on the site in English and Arabic. It shows product cards, a size and colour picker, and the cart, and checkout continues on Shopify. Browsers that expose Shopify's model-context tools load them; every other browser keeps the normal cart.",
        ar: "مساعد التسوق موجود على الموقع بالإنجليزية والعربية. يعرض بطاقات المنتجات واختيار المقاس واللون والسلة، ويُكمل الشراء على Shopify. المتصفحات التي تتيح أدوات سياق النموذج من Shopify تحمّلها، ويبقي غيرها السلة العادية.",
      },
      {
        en: "The assistant calls OpenAI directly as gpt-6-luna with medium reasoning. Replies in English and Arabic are live. The key stays on the server and never goes to the browser.",
        ar: "ينادي المساعد OpenAI مباشرة بالنموذج gpt-6-luna وبجهد تفكير متوسط. الردود بالإنجليزية والعربية تعمل على الموقع الحي. يبقى المفتاح على الخادم ولا يصل إلى المتصفح.",
      },
      {
        en: "The shopping assistant uses a warm paper panel, with shopper notes in small bubbles and larger product photos.",
        ar: "يستخدم مساعد التسوق لوحة بلون الورق الدافئ، وملاحظات المتسوق في فقاعات صغيرة، وصور منتجات أكبر.",
      },
      {
        en: "Product recommendations in the shopping chat now use a compact card: the picture stays whole, the price is the shop price, and View product opens the product page. One reply can show several cards without filling the panel. Cards the shop has already confirmed stay visible after the assistant finishes, even if the reply is incomplete.",
        ar: "صارت توصيات المنتجات في دردشة التسوق تستخدم بطاقة مدمجة: تبقى الصورة كاملة، والسعر هو سعر المتجر، و«عرض المنتج» يفتح صفحة المنتج. يمكن لرد واحد أن يعرض عدة بطاقات دون أن تملأ اللوحة. وتبقى البطاقات التي أكدها المتجر ظاهرة بعد أن ينتهي المساعد، حتى لو كان الرد ناقصًا.",
      },
      {
        en: "An owner-only review of shopping chats is live. It can freeze one turn, record what should have happened, and export pass/fail checks. Frozen and saved turns are kept for 30 days. It does not train the model. Automatic copies of every chat stay off until the owner turns them on.",
        ar: "مراجعة محادثات التسوق لصاحب المتجر فقط أصبحت حيّة. يمكنها تثبيت دورة واحدة، وتسجيل ما كان ينبغي أن يحدث، وتصدير فحوص النجاح والفشل. تُحفظ الدورات المثبّتة والمحفوظة لمدة 30 يومًا. وهي لا تدرّب النموذج. تبقى النسخ التلقائية لكل محادثة متوقفة إلى أن يفعّلها صاحب المتجر.",
      },
    ],
  },
  {
    date: "2026-11-03",
    entries: [
      {
        en: "Shirtat now has a full Arabic version at shirtat.co/ar, laid out right to left, with a language switch in the header. Every page is covered, including product titles, options and descriptions, the cart, search, menu, error pages, the making-of log, the roadmap and the sales page.",
        ar: "أصبح لشيرتات نسخة عربية كاملة على shirtat.co/ar، بتخطيط من اليمين إلى اليسار، مع زر لتبديل اللغة في أعلى الصفحة. وتشمل كل الصفحات، بما فيها عناوين المنتجات وخياراتها وأوصافها، والسلة، والبحث، والقائمة، وصفحات الأخطاء، وسجل صناعة شيرتات، وخريطة الطريق، وصفحة المبيعات.",
      },
      {
        en: "Redesigned the Design your own page to match the product pages: a large preview on one side that stays in view while you scroll on desktop, with the options on the other. On mobile, a compact preview stays pinned at the top and opens full size with a tap.",
        ar: "أعدنا تصميم صفحة «صمّم بنفسك» لتشبه صفحات المنتجات: معاينة كبيرة في جانب تبقى ظاهرة أثناء التمرير على سطح المكتب، والخيارات في الجانب الآخر. وعلى الجوال تبقى معاينة مصغّرة مثبّتة في الأعلى وتُفتح بحجمها الكامل بلمسة.",
      },
      {
        en: "Made the Design your own page faster and smoother: example and style images load only when they are about to appear and are much smaller, the text fits the preview without jumping, and the page now appears in one step.",
        ar: "جعلنا صفحة «صمّم بنفسك» أسرع وأكثر سلاسة: صور الأمثلة والأنماط لا تُحمَّل إلا حين توشك أن تظهر وصارت أصغر بكثير، ويتناسب النص مع المعاينة دون أن يقفز، وتظهر الصفحة الآن دفعة واحدة.",
      },
    ],
  },
  {
    date: "2026-11-02",
    entries: [
      {
        en: "Launched Design your own: customers can order a T-shirt or mug with their own text in Arabic calligraphy, choosing a style and either picking one of the ready-made example sentences or typing their own. A new Design your own section on the homepage links to the builder.",
        ar: "أطلقنا «صمّم بنفسك»: يمكن للعملاء الآن طلب تيشيرت أو كوب بنصّهم الخاص بالخط العربي، باختيار نمط الخط ثم إما اختيار إحدى الجمل الجاهزة أو كتابة جملتهم. وأضفنا إلى الصفحة الرئيسية قسم «صمّم بنفسك» الذي يقود إلى أداة التصميم.",
      },
      {
        en: "Added mugs to the shop, shipping to the US, Europe and the UK with their own lower mug shipping rates.",
        ar: "أضفنا الأكواب إلى المتجر، وتُشحن إلى الولايات المتحدة وأوروبا والمملكة المتحدة بأسعار شحن أقل مخصّصة لها.",
      },
      {
        en: "Added a custom hoodie to the builder, plus a Men's or Women's fit choice, using a real women's cut where the print partner offers one.",
        ar: "أضفنا هودي مخصّصًا إلى أداة التصميم، مع خيار القصّة الرجالية أو النسائية، بقصّة نسائية حقيقية حيثما توفّرها شركة الطباعة الشريكة.",
      },
      {
        en: "The builder preview now shows the design on real product photos in the colour the customer picks, and shows the calligraphy style they actually chose, with the ready-made artwork and a sample card for each style. Dark garments get a light-ink version of the design. Fixed right-to-left text being clipped and words breaking mid-letter in the preview.",
        ar: "تعرض معاينة أداة التصميم الآن التصميم على صور منتجات حقيقية باللون الذي يختاره العميل، وتُظهر نمط الخط الذي اختاره فعلًا، مع العمل الفني الجاهز وبطاقة نموذجية لكل نمط. وتحصل الملابس الداكنة على نسخة من التصميم بحبر فاتح. وأصلحنا قصّ النص من اليمين إلى اليسار وانكسار الكلمات في منتصف الحروف في المعاينة.",
      },
      {
        en: "Custom text now shows on the cart line, every colour, size and region combination now works, the page reserves space while the builder loads so nothing jumps, and the builder loads faster.",
        ar: "صار النص المخصّص يظهر في سطر السلة، وتعمل الآن كل تركيبات اللون والمقاس والمنطقة، وتحجز الصفحة مساحتها أثناء تحميل أداة التصميم فلا يقفز المحتوى، وأصبح تحميل الأداة أسرع.",
      },
      {
        en: "Added support for free-shipping promotions, so a promotion can cover shipping as well as the items.",
        ar: "أضفنا دعم عروض الشحن المجاني، بحيث يمكن للعرض أن يغطي الشحن إضافةً إلى المنتجات.",
      },
      {
        en: "Customer support emails and an hourly check on new orders keep running behind the scenes.",
        ar: "تستمر رسائل دعم العملاء وفحص كل ساعة للطلبات الجديدة في العمل خلف الكواليس.",
      },
    ],
  },
  {
    date: "2026-11-01",
    entries: [
      {
        en: "Connected Google Search Console with read-only access, so we can see how shirtat.co shows up in Google search.",
        ar: "ربطنا Google Search Console بصلاحية القراءة فقط، لنرى كيف يظهر shirtat.co في بحث Google.",
      },
      {
        en: "Helped search engines find the Arabic site: the sitemap now lists every page in both English and Arabic, with each page pointing to its other-language version, and more pages are included, like the designers, making-of and legal pages. Shop pages, policies and blog posts now name the right language version as their main address.",
        ar: "ساعدنا محركات البحث على اكتشاف الموقع العربي: تُدرج خريطة الموقع الآن كل صفحة بالإنجليزية والعربية، وتشير كل صفحة إلى نسختها باللغة الأخرى، وأُضيفت صفحات أخرى مثل المصممين وكواليس الصنع والصفحات القانونية. وصارت صفحات المتجر والسياسات والمقالات تحدّد نسخة اللغة الصحيحة عنوانًا رئيسيًا لها.",
      },
      {
        en: "Added a row of category links and a link to the other language in the footer, so shoppers and search engines can reach every collection from any page.",
        ar: "أضفنا إلى التذييل صفًّا من روابط الأقسام ورابطًا إلى اللغة الأخرى، ليصل المتسوقون ومحركات البحث إلى كل مجموعة من أي صفحة.",
      },
    ],
  },
  {
    date: "2026-10-29",
    entries: [
      {
        en: "Set up a dedicated customer support inbox that answers customer emails on its own, using the shop's real product, size and shipping information. Refunds and complaints are checked with Moe before anyone replies.",
        ar: "أنشأنا صندوق بريد مخصّصًا لدعم العملاء يردّ على رسائلهم تلقائيًا، اعتمادًا على معلومات المتجر الفعلية عن المنتجات والمقاسات والشحن. وتُراجَع حالات الاسترداد والشكاوى مع Moe قبل أي ردّ.",
      },
      {
        en: "Built a support chat for shirtat.co in English and Arabic. It answers sizing, shipping and returns questions from the shop's policies, can look up an order's status, and passes anything it can't solve to Moe by email. It only loads when you tap it, so pages stay fast, and it is being tested on a preview before it goes live.",
        ar: "بنينا دردشة دعم لموقع shirtat.co بالإنجليزية والعربية. تجيب عن أسئلة المقاسات والشحن والإرجاع من سياسات المتجر، ويمكنها الاستعلام عن حالة الطلب، وتحيل ما تعجز عن حلّه إلى Moe بالبريد الإلكتروني. لا تُحمَّل إلا عند النقر عليها فتبقى الصفحات سريعة، وهي قيد الاختبار على نسخة تجريبية قبل إطلاقها.",
      },
    ],
  },
  {
    date: "2026-10-25",
    entries: [
      {
        en: "Added an automated check that uses the site the way a shopper does, in English and Arabic: the homepage, Kids and Baby, a product page with its colours, details and printing info, adding to the cart, and the making-of and roadmap pages. It also confirms the analytics tags wait for the first tap or scroll, and runs Lighthouse three times per page on mobile and desktop, failing if a score slips below the last measured median. It never goes to checkout or places an order.",
        ar: "أضفنا فحصًا آليًا يستخدم الموقع كما يفعل المتسوق، بالإنجليزية والعربية: الصفحة الرئيسية، والأطفال والرضّع، وصفحة منتج بألوانه وتفاصيله ومعلومات طباعته، والإضافة إلى السلة، وصفحتي كواليس الصنع وخارطة الطريق. ويتأكد أيضًا من أن وسوم التحليلات تنتظر أول نقرة أو تمرير، ويشغّل Lighthouse ثلاث مرات لكل صفحة على الجوال وسطح المكتب، ويفشل إذا انخفضت أي درجة عن آخر وسيط مقيس. ولا ينتقل أبدًا إلى إتمام الشراء ولا يُجري أي طلب.",
      },
    ],
  },
  {
    date: "2026-10-24",
    entries: [
      {
        en: "Product cards now swap to a second image on hover (the on-model photo, or the flat calligraphy artwork once one is added), with arrows to flip through each product's photos. The extra photos only load when you hover, arrows work with the keyboard and flip direction in Arabic, and taps on phones still open the product.",
        ar: "صارت بطاقات المنتجات تتبدّل إلى صورة ثانية عند التمرير فوقها (صورة العارضة، أو العمل الخطي المسطّح حين يُضاف)، مع أسهم لتصفّح صور كل منتج. لا تُحمَّل الصور الإضافية إلا عند التمرير، وتعمل الأسهم بلوحة المفاتيح وينعكس اتجاهها في العربية، ويبقى النقر على الهاتف يفتح المنتج.",
      },
      {
        en: "Smaller product cards: five per row on desktop, four on tablets, three on small tablets and two on phones.",
        ar: "بطاقات منتجات أصغر: خمس في الصف على سطح المكتب، وأربع على الأجهزة اللوحية، وثلاث على الأجهزة اللوحية الصغيرة، واثنتان على الهواتف.",
      },
      {
        en: "Added an image style skill for Shirtat photography, and brought the repo's agent skills in line with the agentskills.io format.",
        ar: "أضفنا مهارة لأسلوب تصوير شيرتات، وواءمنا مهارات الوكيل في المستودع مع صيغة agentskills.io.",
      },
      {
        en: "Homepage new arrivals now use the same hover gallery cards, ten products in two rows of five, and every product image sits on a light grey tile so items stand out on the white page.",
        ar: "صارت «وصل حديثًا» في الصفحة الرئيسية تستخدم بطاقات المعرض نفسها: عشرة منتجات في صفّين من خمسة، وكل صورة منتج على بلاطة رمادية فاتحة لتبرز القطع على الصفحة البيضاء.",
      },
      {
        en: "Added the flat calligraphy design to every product. Hovering a card on desktop shows the pure design on the grey tile, and on phones the first tap shows the design and a second tap opens the product.",
        ar: "أضفنا التصميم الخطي المسطّح إلى كل منتج. عند التمرير فوق البطاقة على سطح المكتب يظهر التصميم الصافي على البلاطة الرمادية، وعلى الهواتف تُظهر النقرة الأولى التصميم وتفتح الثانية المنتج.",
      },
      {
        en: "Product pages now have Details and Printing sections in English and Arabic, taken from each product's print partner: fabric, weight, fit, sizes, size chart, care and origin, plus the print method, placement and print area. Anything the vendor doesn't publish is marked unknown.",
        ar: "صار لصفحات المنتجات قسما «التفاصيل» و«الطباعة» بالإنجليزية والعربية، مأخوذان من شريك الطباعة لكل منتج: القماش والوزن والقصّة والمقاسات وجدول المقاسات والعناية والمنشأ، إضافةً إلى طريقة الطباعة وموضعها ومساحتها. وأي معلومة لا ينشرها المورّد تُوسم بأنها غير معروفة.",
      },
      {
        en: "Launched Kids and Baby: a kids T-shirt and a baby bodysuit for each of the eight designs, printed with the same calligraphy, plus new Kids and Baby categories in English and Arabic. Also launched the Bayni wa Baynak range in eight styles. New arrivals now show one newest product per design so every new range appears.",
        ar: "أطلقنا قسمي الأطفال والرضّع: تيشيرت للأطفال وبدلة بودي للرضّع لكل تصميم من التصاميم الثمانية، بالخط نفسه، مع قسمي «الأطفال» و«الرضّع» الجديدين بالإنجليزية والعربية. وأطلقنا أيضًا مجموعة «بيني وبينك» بثمانية أنماط. وتعرض «وصل حديثًا» الآن أحدث منتج واحد لكل تصميم لتظهر كل مجموعة جديدة.",
      },
      {
        en: "Added Google Tag Manager to every page in English and Arabic. It loads after the page is ready so speed scores hold, with the no-JavaScript fallback in place. Google Analytics keeps loading directly until it is set up inside Tag Manager. Added Ahrefs Web Analytics to every page. Tag Manager and Ahrefs load on the first tap, click, scroll or key press, so they never slow the first view.",
        ar: "أضفنا Google Tag Manager إلى كل صفحة بالإنجليزية والعربية. يُحمَّل بعد جاهزية الصفحة حتى تبقى درجات السرعة، مع البديل لحالة تعطيل JavaScript. ويستمر Google Analytics بالتحميل مباشرة إلى حين إعداده داخل Tag Manager. وأضفنا Ahrefs Web Analytics إلى كل صفحة. يُحمَّل Tag Manager وAhrefs عند أول نقرة أو لمسة أو تمرير أو ضغطة مفتاح، فلا يبطئان العرض الأول أبدًا.",
      },
      {
        en: "Colour swatches on product pages are now solid circles in each real fabric colour, from heather and natural to apricot, oat gray and a camo pattern, instead of tiny photos or blank circles. Light colours have a visible border, the selected colour has a clear ring and its name, and swatches work with screen readers and the keyboard.",
        ar: "صارت عيّنات الألوان في صفحات المنتجات دوائر مصمتة بلون القماش الحقيقي، من الرمادي المخلوط والطبيعي إلى المشمشي والشوفاني الرمادي ونقشة التمويه، بدل الصور الصغيرة أو الدوائر الفارغة. للألوان الفاتحة حدّ ظاهر، وللون المختار حلقة واضحة واسمه، وتعمل العيّنات مع قارئات الشاشة ولوحة المفاتيح.",
      },
      {
        en: "New design: Ana Ibn Jala (أنا ابن جلا وطلاع الثنايا), the famous line by Suhaym ibn Wathil, on six products: a T-shirt, sweatshirt, tote bag and print with black calligraphy on light colours, and a hoodie and kids T-shirt with white calligraphy on dark colours, each with its design story, details and printing info in English and Arabic.",
        ar: "تصميم جديد: «أنا ابن جلا» (أنا ابن جلا وطلاع الثنايا)، البيت المشهور لسُحيم بن وثيل، على ستة منتجات: تيشيرت وسويتشيرت وحقيبة قماشية ولوحة بخط أسود على الألوان الفاتحة، وهودي وتيشيرت أطفال بخط أبيض على الألوان الداكنة، لكل منها قصة التصميم وتفاصيله ومعلومات الطباعة بالإنجليزية والعربية.",
      },
    ],
  },
  {
    date: "2026-10-22",
    entries: [
      {
        en: "Received the first order on shirtat.co.",
        ar: "تلقّينا أول طلب على shirtat.co.",
      },
      {
        en: "Connected checkout.shirtat.co as the store's primary checkout domain, so checkout stays on a Shirtat address and the logo at checkout returns to shirtat.co instead of the default Shopify store.",
        ar: "ربطنا checkout.shirtat.co نطاقًا أساسيًا لإتمام الشراء في المتجر، فيبقى الدفع على عنوان شيرتات ويعيد الشعار في صفحة الدفع إلى shirtat.co بدل متجر Shopify الافتراضي.",
      },
      {
        en: "Replaced the default Shopify theme with a redirect theme: anyone landing on the Shopify store address is sent to shirtat.co, while checkout, account and cart keep working.",
        ar: "استبدلنا قالب Shopify الافتراضي بقالب تحويل: كل من يصل إلى عنوان متجر Shopify يُحوَّل إلى shirtat.co، بينما يستمر عمل الدفع والحساب والسلة.",
      },
      {
        en: "Connected account.shirtat.co for customer accounts.",
        ar: "ربطنا account.shirtat.co لحسابات العملاء.",
      },
      {
        en: "Added worldwide shipping with a flat $12.99 standard rate per order, fixing the 'not available for delivery' message at checkout for the US and other countries.",
        ar: "أضفنا شحنًا إلى أنحاء العالم بسعر قياسي ثابت قدره 12.99 دولارًا للطلب، ما أنهى رسالة «غير متاح للتوصيل» عند الدفع للولايات المتحدة وبلدان أخرى.",
      },
      {
        en: "Added an approval step for print orders: paid orders are created in Printify on hold, and adding the approve-pod tag to the order in Shopify sends it to production automatically through a verified webhook. Orders can't be sent twice, sent orders are tagged pod:sent, and any failure sends an alert email.",
        ar: "أضفنا خطوة موافقة لطلبات الطباعة: تُنشأ الطلبات المدفوعة في Printify قيد الانتظار، وعند إضافة الوسم approve-pod إلى الطلب في Shopify يُرسَل تلقائيًا إلى الإنتاج عبر webhook موثَّق. لا يمكن إرسال الطلب مرتين، وتُوسم الطلبات المرسلة بـ pod:sent، وأي إخفاق يرسل بريد تنبيه.",
      },
      {
        en: "Set up an hourly order monitor that checks every paid order reaches Printify and flags anything stuck on hold or unfulfilled.",
        ar: "أعددنا مراقبًا ساعيًا للطلبات يتحقق من وصول كل طلب مدفوع إلى Printify ويبلّغ عن أي طلب عالق قيد الانتظار أو غير منفَّذ.",
      },
      {
        en: "Performance work for Lighthouse: product pages send the main image in the first response, Google Analytics loads after the page, layout shift on product pages fixed, responsive image sizes with AVIF, and a Lighthouse check of 99+ on every update.",
        ar: "عملنا على الأداء لدرجات Lighthouse: ترسل صفحات المنتجات الصورة الرئيسية في أول استجابة، ويُحمَّل Google Analytics بعد الصفحة، وأصلحنا انزياح التخطيط في صفحات المنتجات، وأحجام صور متجاوبة بصيغة AVIF، وفحص Lighthouse بدرجة 99+ عند كل تحديث.",
      },
      {
        en: "Redesigned product pages: main image with thumbnails, the design story below the buy box, accordions, a trust row, and more-from-this-design and you-may-also-like rows. The gallery shows the selected colour first and a model photo second.",
        ar: "أعدنا تصميم صفحات المنتجات: صورة رئيسية مع صور مصغّرة، وقصة التصميم أسفل مربع الشراء، وقوائم قابلة للطيّ، وصف ثقة، وصفّان «المزيد من هذا التصميم» و«قد يعجبك أيضًا». ويعرض المعرض اللون المختار أولًا ثم صورة العارضة.",
      },
      {
        en: "Added a 'Where it's from' section to product pages with the source clips behind each design (YouTube and Facebook videos, loaded on click).",
        ar: "أضفنا قسم «من أين جاء» إلى صفحات المنتجات مع المقاطع المصدرية خلف كل تصميم (فيديوهات YouTube وFacebook تُحمَّل عند النقر).",
      },
      {
        en: "Homepage: newest arrivals grid, product-type tiles, and a hanging rack of six real Shirtat garments with front and side views that turn as you browse, sized for phones.",
        ar: "الصفحة الرئيسية: شبكة «وصل حديثًا»، وبلاطات أنواع المنتجات، وحامل ملابس معلّق بست قطع شيرتات حقيقية بمنظر أمامي وجانبي تدور أثناء التصفّح، ومقاسة للهواتف.",
      },
      {
        en: "Mobile fixes: bigger tap targets, sticky add-to-cart, larger size pills and no horizontal overflow.",
        ar: "إصلاحات للجوال: أهداف نقر أكبر، وزر «أضف إلى السلة» ثابت، وأزرار مقاسات أكبر، ولا تمرير أفقي زائد.",
      },
      {
        en: "Added Shirtat share images for links in English and Arabic.",
        ar: "أضفنا صور مشاركة شيرتات للروابط بالإنجليزية والعربية.",
      },
      {
        en: "Footer: one row of links, X, Instagram and Facebook links, and a shipping coverage line; Shop and Sell on Shirtat moved to the footer.",
        ar: "التذييل: صف واحد من الروابط، وروابط X وInstagram وFacebook، وسطر عن تغطية الشحن؛ ونُقل «تسوّق» و«بِع على شيرتات» إلى التذييل.",
      },
      {
        en: "Products can belong to more than one category, and Poetry is only given to designs marked as poetry.",
        ar: "يمكن أن ينتمي المنتج إلى أكثر من قسم، ولا يُمنح قسم «شعر» إلا للتصاميم الموسومة بأنها شعر.",
      },
      {
        en: "Changed the contact email across the site and emails.",
        ar: "غيّرنا بريد التواصل في الموقع والرسائل.",
      },
      {
        en: "Made an internal map comparing the products we use with equivalents at other print-on-demand providers, including baby and occasion items.",
        ar: "أعددنا خريطة داخلية تقارن المنتجات التي نستخدمها بما يماثلها لدى مزوّدي طباعة عند الطلب آخرين، بما في ذلك منتجات الرضّع والمناسبات.",
      },
    ],
  },
  {
    date: "2026-10-21",
    entries: [
      {
        en: "Connected Printify through its API with real catalog costs: Bella+Canvas 3001 tee, Gildan 18500 hoodie and 18000 sweatshirt from Printify Choice (US), AS Colour tote from The Print Bar and a matte poster from Printify Choice. Prices are cost × 3 per variant, rounded up to .99. Applying a design now creates the Printify product first and puts its mockups and variant SKUs on the Shopify draft; paid orders are passed to Printify, held until sent to production.",
        ar: "ربطنا Printify عبر واجهته البرمجية بتكاليف الكتالوج الحقيقية: تيشيرت Bella+Canvas 3001، وهودي Gildan 18500 وسويتشيرت 18000 من Printify Choice (الولايات المتحدة)، وحقيبة AS Colour القماشية من The Print Bar، ولوحة مطفية من Printify Choice. الأسعار هي التكلفة × 3 لكل خيار، مقرّبة إلى .99. وصار تطبيق التصميم ينشئ منتج Printify أولًا ويضع صوره التوضيحية ورموز خياراته على مسودة Shopify؛ وتُمرَّر الطلبات المدفوعة إلى Printify وتبقى قيد الانتظار حتى تُرسل إلى الإنتاج.",
      },
      {
        en: "Added Shirtat as the in-house designer on /designers, with the Shirtat logo, and the option to hide test designers from the directory.",
        ar: "أضفنا شيرتات مصمّمًا داخليًا في /designers مع شعار شيرتات، وخيار إخفاء المصممين التجريبيين من الدليل.",
      },
      {
        en: "Chose Printify as the print-on-demand supplier (Shopify app, public API, no minimums, US and international print providers, puff and other special prints) and set prices to supplier cost × 3, rounded up to .99: T-shirt $32.99, sweatshirt $53.99, hoodie $64.99, tote bag $28.99, print $14.99.",
        ar: "اخترنا Printify مورّدًا للطباعة عند الطلب (تطبيق Shopify، وواجهة برمجية عامة، ولا حدّ أدنى للكمية، ومزوّدو طباعة في الولايات المتحدة ودوليًا، وطباعة بارزة وأنواع خاصة أخرى) وحدّدنا الأسعار بتكلفة المورّد × 3 مقرّبة إلى .99: تيشيرت 32.99 دولارًا، وسويتشيرت 53.99، وهودي 64.99، وحقيبة قماشية 28.99، ولوحة 14.99.",
      },
      {
        en: "Added a product workflow to the admin page: upload a design or pick a designer's submission, get an automatic category suggestion (Poetry, Humor, Cultures, Occasions) that can be overridden, choose product types and colours, and create Shopify drafts tagged with the category and designer. Designers now only suggest types and colours.",
        ar: "أضفنا سير عمل للمنتجات في صفحة الإدارة: رفع تصميم أو اختيار مشاركة مصمّم، واقتراح تلقائي للقسم (شعر، فكاهة، ثقافات، مناسبات) يمكن تغييره، واختيار أنواع المنتجات والألوان، وإنشاء مسودات Shopify موسومة بالقسم والمصمم. ويقترح المصممون الآن الأنواع والألوان فقط.",
      },
      {
        en: "Renamed creators to designers across the site in English and Arabic, retitled the program page Sell on Shirtat (also at /sell), and added Shop by designer pages at /designers with each designer's products.",
        ar: "أعدنا تسمية «المبدعين» إلى «المصممين» في أنحاء الموقع بالإنجليزية والعربية، وغيّرنا عنوان صفحة البرنامج إلى «بِع على شيرتات» (وهي متاحة أيضًا على /sell)، وأضفنا صفحات «تسوّق حسب المصمم» في /designers مع منتجات كل مصمم.",
      },
      {
        en: "Designers now upload a logo or profile picture when they apply; approved designers without one see a prompt on their dashboard and show initials until they add it.",
        ar: "صار المصممون يرفعون شعارًا أو صورة شخصية عند التقديم؛ ويرى المصممون المعتمدون الذين لم يفعلوا ذلك تنبيهًا في لوحتهم وتظهر الأحرف الأولى من أسمائهم إلى أن يضيفوها.",
      },
      {
        en: "Added a new favicon set: a bold white S from the SHIRTAT wordmark on a black tile for browser tabs, with the full SHIRTAT wordmark on larger app icons.",
        ar: "أضفنا مجموعة أيقونات جديدة: حرف S أبيض عريض من شعار SHIRTAT على بلاطة سوداء لعلامات المتصفح، وشعار SHIRTAT كاملًا على أيقونات التطبيقات الأكبر.",
      },
      {
        en: "Made the SHIRTAT wordmark in the logo slightly bolder.",
        ar: "جعلنا شعار SHIRTAT في الشعار أكثر سماكة قليلًا.",
      },
      {
        en: "Launched an Arabic version of the storefront at /ar, with right-to-left layout, an Arabic font and an EN / العربية switcher. The roadmap, sales and daily log stay in English.",
        ar: "أطلقنا النسخة العربية من المتجر على /ar، بتخطيط من اليمين إلى اليسار وخط عربي ومبدّل EN / العربية. وكانت خارطة الطريق والمبيعات والسجل اليومي بالإنجليزية في ذلك الوقت، وهي اليوم متاحة بالعربية أيضًا.",
      },
      {
        en: "Switched the Arabic pages to the El Messiri font and fixed it so the font always loads.",
        ar: "انتقلنا بالصفحات العربية إلى خط El Messiri وأصلحنا الأمر ليُحمَّل الخط دائمًا.",
      },
      {
        en: "Combined the footer credits into one sentence: the project is part of 10claws and fully managed by Grok Bot.",
        ar: "دمجنا شكر التذييل في جملة واحدة: المشروع جزء من 10claws ويُديره Grok Bot بالكامل.",
      },
      {
        en: "Launched the Shirtat creator program: public program page and application form (English and Arabic), creator accounts with manual approval, an admin page for Moe, and a creator dashboard with sales and earnings.",
        ar: "أطلقنا برنامج مصممي شيرتات: صفحة عامة للبرنامج ونموذج تقديم (بالإنجليزية والعربية)، وحسابات للمصممين باعتماد يدوي، وصفحة إدارة لـ Moe، ولوحة للمصممين فيها المبيعات والأرباح.",
      },
      {
        en: "Set the creator program to US dollars: dashboard figures use the USD order amount when available, otherwise convert from the shop currency at the order-date exchange rate.",
        ar: "ضبطنا برنامج المصممين على الدولار الأمريكي: تستخدم أرقام اللوحة مبلغ الطلب بالدولار عند توفره، وإلا فتُحوَّل من عملة المتجر بسعر الصرف في يوم الطلب.",
      },
      {
        en: "Added product categories to the Shopify store (T-Shirts, Hoodies, Sweatshirts, Tote Bags, Posters & Prints) and a creator details form that approved creators get a secure link to.",
        ar: "أضفنا فئات المنتجات إلى متجر Shopify (تيشيرتات، هوديز، سويتشيرتات، حقائب قماشية، لوحات ومطبوعات) ونموذج بيانات للمصممين يحصل عليه المعتمدون عبر رابط آمن.",
      },
      {
        en: "Creators can now upload designs from their dashboard, choosing the product type and colours. Each upload is set up to become a draft product in the store that Moe publishes in one click, once the store connection has product permissions.",
        ar: "صار بإمكان المصممين رفع التصاميم من لوحتهم باختيار نوع المنتج والألوان. وكل عملية رفع مهيّأة لتصبح منتجًا مسودة في المتجر ينشره Moe بنقرة واحدة، متى صارت لاتصال المتجر صلاحيات المنتجات.",
      },
      {
        en: "Connected creator uploads to the store and tested the whole flow live: a test creator applied, was approved, filled in their details and uploaded a hoodie design, which became a draft product with sizes and colours, went live on shirtat.co in one click, and was then removed.",
        ar: "ربطنا رفع المصممين بالمتجر واختبرنا المسار كاملًا مباشرةً: قدّم مصمم تجريبي طلبه، واعتُمد، وملأ بياناته، ورفع تصميم هودي صار منتجًا مسودة بمقاساته وألوانه، ونُشر على shirtat.co بنقرة واحدة، ثم أُزيل.",
      },
      {
        en: "Creator approval emails are now queued by the site and sent from the Grok Bot inbox, with their status shown on the admin page.",
        ar: "صارت رسائل اعتماد المصممين تُصَفّ من الموقع وتُرسل من صندوق Grok Bot، مع عرض حالتها في صفحة الإدارة.",
      },
      {
        en: "Added a performance section to the creators admin: program totals and a sortable table of each creator's status, rate, sales, refunds, earnings owed, designs and recent activity.",
        ar: "أضفنا قسم أداء إلى إدارة المصممين: إجماليات البرنامج وجدولًا قابلًا للفرز بحالة كل مصمم ونسبته ومبيعاته ومرتجعاته وأرباحه المستحقة وتصاميمه ونشاطه الأخير.",
      },
      {
        en: "Refunds are now deducted from creator sales and earnings, shown as their own line on the dashboard, and the creator terms say so.",
        ar: "تُخصم المبالغ المستردة الآن من مبيعات المصممين وأرباحهم، وتظهر بندًا مستقلًا في اللوحة، وتنص شروط المصممين على ذلك.",
      },
      {
        en: "Added password reset for creators (a one-hour, single-use link sent by email) and a change-password option when signed in.",
        ar: "أضفنا إعادة تعيين كلمة المرور للمصممين (رابط يُرسل بالبريد صالح ساعة واحدة ولمرة واحدة) وخيار تغيير كلمة المرور عند تسجيل الدخول.",
      },
      {
        en: "Switched every price on the site to US dollars: the storefront and cart show USD at the daily exchange rate, sales totals are converted at each order date's rate, and creator product prices start at $30 for a T-shirt, $55 for a hoodie, $50 for a sweatshirt, $22 for a tote bag and $25 for a print.",
        ar: "حوّلنا كل الأسعار في الموقع إلى الدولار الأمريكي: يعرض المتجر والسلة الدولار بسعر الصرف اليومي، وتُحوَّل إجماليات المبيعات بسعر صرف يوم كل طلب، وتبدأ أسعار منتجات المصممين من 30 دولارًا للتيشيرت، و55 للهودي، و50 للسويتشيرت، و22 للحقيبة القماشية، و25 للّوحة.",
      },
      {
        en: "Added About, Contact, Shipping, Refund & Returns, Terms & Conditions, Privacy and Creator Terms pages in English and Arabic, linked from the footer.",
        ar: "أضفنا صفحات «عن شيرتات» و«تواصل معنا» و«الشحن» و«الاسترداد والإرجاع» و«الشروط والأحكام» و«الخصوصية» و«شروط المصممين» بالإنجليزية والعربية، مرتبطة من التذييل.",
      },
      {
        en: "Creator approval and password reset emails now send directly from creators@shirtat.co through Cloudflare Email Service, and are queued if sending fails.",
        ar: "صارت رسائل اعتماد المصممين وإعادة تعيين كلمة المرور تُرسل مباشرة من creators@shirtat.co عبر Cloudflare Email Service، وتُصَفّ إذا تعذّر الإرسال.",
      },
      {
        en: "The Shopify store now runs in US dollars, so the site shows Shopify's own USD prices and checkout charges in dollars. Older pound orders are still converted at the order-date rate for sales and creator figures.",
        ar: "يعمل متجر Shopify الآن بالدولار الأمريكي، فيعرض الموقع أسعار Shopify بالدولار ويُحصَّل الدفع بالدولار. وما زالت الطلبات القديمة بالجنيه تُحوَّل بسعر يوم الطلب لأرقام المبيعات والمصممين.",
      },
      {
        en: "Changed the public contact email to contact@shirtat.co on all pages and in creator emails, which now reply to that address.",
        ar: "غيّرنا بريد التواصل العام إلى contact@shirtat.co في كل الصفحات ورسائل المصممين، التي صارت تردّ إلى هذا العنوان.",
      },
      {
        en: "Installed the Google Analytics tag (G-6DT5S4QRGT) on every page in English and Arabic.",
        ar: "ركّبنا وسم Google Analytics (G-6DT5S4QRGT) على كل صفحة بالإنجليزية والعربية.",
      },
      {
        en: "Replaced the store categories with four themes: Poetry, Humor (Arab street slang), Cultures and Occasions (Eid, birthdays, engagement nights and more), with Arabic names on /ar. Creators now pick one of these categories when uploading a design. The product-type collections are kept in Shopify but no longer shown as categories.",
        ar: "استبدلنا أقسام المتجر بأربعة محاور: شعر، وفكاهة (عامية الشارع العربي)، وثقافات، ومناسبات (عيد، وأعياد ميلاد، وليالي خطوبة وغيرها)، بأسماء عربية على /ar. وصار المصممون يختارون أحد هذه الأقسام عند رفع التصميم. وأُبقيت مجموعات أنواع المنتجات في Shopify لكنها لا تُعرض أقسامًا.",
      },
      {
        en: "Added Poetry, Humor, Cultures and Occasions to the main menu on desktop and mobile, in English and Arabic, and made category page titles and descriptions fully Arabic on /ar.",
        ar: "أضفنا شعر وفكاهة وثقافات ومناسبات إلى القائمة الرئيسية على سطح المكتب والجوال بالإنجليزية والعربية، وجعلنا عناوين صفحات الأقسام ووصفها عربية بالكامل على /ar.",
      },
      {
        en: "Replaced the homepage banner with an interactive clothing rail: nine example garments on wooden hangers that turn and lift on hover, open into a close-up view with arrows on click, a Shop now button and a scrolling ticker, in English and Arabic.",
        ar: "استبدلنا لافتة الصفحة الرئيسية بحامل ملابس تفاعلي: تسع قطع نموذجية على علّاقات خشبية تدور وترتفع عند التمرير، وتُفتح بنقرة في عرض مقرَّب بأسهم، مع زر «تسوّق الآن» وشريط متحرك، بالإنجليزية والعربية.",
      },
    ],
  },
  {
    date: "2026-10-20",
    entries: [
      {
        en: "Archived the 42 old grocery products.",
        ar: "أرشفنا 42 منتجًا قديمًا من البقالة.",
      },
      {
        en: "Set up the repo from Vercel's Shop template.",
        ar: "جهّزنا المستودع من قالب Shop من Vercel.",
      },
      {
        en: "Added the homepage message and the footer making-of link.",
        ar: "أضفنا رسالة الصفحة الرئيسية ورابط «كواليس الصنع» في التذييل.",
      },
      {
        en: "Created the Shopify Storefront token (Headless).",
        ar: "أنشأنا رمز Shopify Storefront (Headless).",
      },
      {
        en: "Connected Vercel.",
        ar: "ربطنا Vercel.",
      },
      {
        en: "First live deploy.",
        ar: "أول نشر مباشر.",
      },
      {
        en: "Connected live sales figures to the sales page.",
        ar: "ربطنا أرقام المبيعات المباشرة بصفحة المبيعات.",
      },
      {
        en: "Designed logo concepts and chose the Thuluth calligraphy wordmark.",
        ar: "صمّمنا مقترحات للشعار واخترنا شعار خط الثلث.",
      },
      {
        en: "Refined the logo by removing the Alef, the dot and the swash, then converted it to SVG.",
        ar: "صقلنا الشعار بإزالة الألف والنقطة والزخرفة المنسابة، ثم حوّلناه إلى SVG.",
      },
      {
        en: "Added the logo to the header, made it bigger, and enlarged the English wordmark.",
        ar: "أضفنا الشعار إلى الترويسة وكبّرناه، وكبّرنا الشعار الإنجليزي.",
      },
      {
        en: "Turned the roadmap into a Kanban board.",
        ar: "حوّلنا خارطة الطريق إلى لوحة كانبان.",
      },
      {
        en: "Added an inspiration section to the homepage.",
        ar: "أضفنا قسم الإلهام إلى الصفحة الرئيسية.",
      },
      {
        en: "Added Grok Bot and 10claws credits to the footer.",
        ar: "أضفنا شكر Grok Bot و10claws إلى التذييل.",
      },
      {
        en: "Merged the daily log into the making-of page.",
        ar: "دمجنا السجل اليومي في صفحة كواليس الصنع.",
      },
      {
        en: "Connected the custom domain shirtat.co (live on Vercel).",
        ar: "ربطنا النطاق المخصص shirtat.co (يعمل على Vercel).",
      },
    ],
  },
];
