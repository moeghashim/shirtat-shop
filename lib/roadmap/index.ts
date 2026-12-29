import type { Bilingual } from "@/lib/log";

export type RoadmapStatus = "done" | "in-progress" | "next";

export interface RoadmapPhase {
  title: Bilingual;
  status: RoadmapStatus;
  summary: Bilingual;
}

/** Each phase carries its title and summary in English and Arabic. */
export const roadmapPhases: RoadmapPhase[] = [
  {
    title: { en: "Store setup", ar: "إعداد المتجر" },
    status: "done",
    summary: {
      en: "Connected the Shopify store and cleared out the old products to start fresh.",
      ar: "ربطنا متجر Shopify وأفرغناه من المنتجات القديمة لنبدأ من جديد.",
    },
  },
  {
    title: { en: "Storefront", ar: "الواجهة" },
    status: "done",
    summary: {
      en: "Built the site from Vercel's Shop template and deployed it live on Vercel, kept current with security updates (now Next.js 16.5.2).",
      ar: "بنينا الموقع من قالب Shop من Vercel ونشرناه مباشرةً على Vercel، ونحدّثه بإصلاحات الأمان أولًا بأول (الإصدار الحالي Next.js 16.5.2).",
    },
  },
  {
    title: { en: "Branding", ar: "الهوية البصرية" },
    status: "in-progress",
    summary: {
      en: "Calligraphy logo added; next comes the colours, fonts, and overall look of the brand.",
      ar: "أُضيف شعار الخط العربي؛ والخطوة التالية هي الألوان والخطوط والمظهر العام للعلامة.",
    },
  },
  {
    title: { en: "Products", ar: "المنتجات" },
    status: "done",
    summary: {
      en: "Arabic calligraphy and poetry shirts, hoodies, zip hoodies, sweatshirts, tote bags, mugs, caps, beanies and stickers are live (posters and prints were retired), with redesigned product pages where colour and size switch instantly, solid fabric-colour swatches and new designs like Ana Ibn Jala. Every colour of a new product has its own photo, checked automatically in English and Arabic.",
      ar: "تيشيرتات وهوديز وهوديز بسحّاب وسويتشيرتات وحقائب قماشية وأكواب وقبعات وقبعات شتوية وملصقات بالخط العربي والشعر متاحة الآن (وأوقفنا الملصقات الجدارية والمطبوعات)، مع صفحات منتجات مُعاد تصميمها يتبدّل فيها اللون والمقاس فورًا، وعيّنات ألوان مصمتة بلون القماش الحقيقي وتصاميم جديدة مثل «أنا ابن جلا». ولكل لون في المنتجات الجديدة صورته الخاصة، ويُفحص ذلك تلقائيًا بالإنجليزية والعربية.",
    },
  },
  {
    title: { en: "Supplier and product workflow", ar: "المورّد وسير عمل المنتجات" },
    status: "done",
    summary: {
      en: "Printify connected with prices at cost × 3. Designs become Printify products with mockups and Shopify drafts; paid orders go to Printify on hold and are sent to production when the order is tagged approve-pod.",
      ar: "ربطنا Printify بأسعار التكلفة × 3. تتحول التصاميم إلى منتجات Printify بصورها التوضيحية ومسودات Shopify؛ وتذهب الطلبات المدفوعة إلى Printify قيد الانتظار وتُرسل إلى الإنتاج عند وسم الطلب بـ approve-pod.",
    },
  },
  {
    title: { en: "Shop by designer", ar: "تسوّق حسب المصمم" },
    status: "done",
    summary: {
      en: "Designer pages at /designers in English and Arabic, with each designer's logo or photo, bio and products, laid out like a collection page with filters and sorting. The homepage now has a featured designer section, starting with Nihad Taisir.",
      ar: "صفحات المصممين في /designers بالإنجليزية والعربية، مع شعار كل مصمم أو صورته ونبذته ومنتجاته، بتخطيط يشبه صفحة المجموعة مع عوامل التصفية والترتيب. وصار في الصفحة الرئيسية قسم «المصمم المميز»، وأول من يظهر فيه Nihad Taisir.",
    },
  },
  {
    title: { en: "Payments and launch", ar: "الدفع والإطلاق" },
    status: "done",
    summary: {
      en: "Checkout on checkout.shirtat.co, worldwide shipping at $12.99, and the first order received.",
      ar: "إتمام الشراء على checkout.shirtat.co، وشحن إلى أنحاء العالم بسعر 12.99 دولارًا، واستلام أول طلب.",
    },
  },
  {
    title: { en: "Creator program", ar: "برنامج المصممين" },
    status: "done",
    summary: {
      en: "Creators apply with their designs, Moe approves them, and approved creators earn 15–20% of net sales with a dashboard to track it.",
      ar: "يقدّم المصممون تصاميمهم ويعتمدهم Moe، ويحصل المعتمدون على 15–20% من صافي المبيعات مع لوحة لمتابعتها.",
    },
  },
  {
    title: { en: "Custom domain", ar: "النطاق المخصص" },
    status: "done",
    summary: {
      en: "shirtat.co now points at the live store.",
      ar: "يشير shirtat.co الآن إلى المتجر المباشر.",
    },
  },
  {
    title: { en: "Approval email", ar: "رسالة الاعتماد" },
    status: "done",
    summary: {
      en: "When Moe approves a creator, they automatically get an email with a link to their creator details form.",
      ar: "عندما يعتمد Moe مصممًا، يصله تلقائيًا بريد برابط إلى نموذج بياناته.",
    },
  },
  {
    title: { en: "Design uploads", ar: "رفع التصاميم" },
    status: "done",
    summary: {
      en: "Creators upload designs that go to the store as drafts, which Moe publishes in one click.",
      ar: "يرفع المصممون تصاميم تصل إلى المتجر مسودات ينشرها Moe بنقرة واحدة.",
    },
  },
  {
    title: { en: "Product types", ar: "أنواع المنتجات" },
    status: "done",
    summary: {
      en: "Creators pick a T-shirt, hoodie, sweatshirt, tote bag or print, plus colours. Categories are set up in Shopify, and each draft carries its type, sizes and colours.",
      ar: "يختار المصممون تيشيرتًا أو هوديًا أو سويتشيرتًا أو حقيبة قماشية أو لوحة، مع الألوان. تُعدّ الأقسام في Shopify، وتحمل كل مسودة نوعها ومقاساتها وألوانها.",
    },
  },
  {
    title: { en: "Creators admin performance", ar: "أداء إدارة المصممين" },
    status: "done",
    summary: {
      en: "A performance section in the creators admin showing sales, activity and status for each creator.",
      ar: "قسم أداء في إدارة المصممين يعرض المبيعات والنشاط والحالة لكل مصمم.",
    },
  },
  {
    title: { en: "Creator payouts", ar: "مدفوعات المصممين" },
    status: "in-progress",
    summary: {
      en: "A payout ledger now records each designer's sales, refunds and PayPal or Wise payments, with a breakdown per design, and a payouts page in the admin shows what each designer is owed and records payments—including early payouts against on-hold commission—while counting current Shopify line quantities after order edits. Next: automated or half-automated payouts at 15% or 20%, with a $25 minimum, in USD at the order-day exchange rate.",
      ar: "صار سجلّ المدفوعات يسجّل مبيعات كل مصمم والمبالغ المستردّة ودفعات PayPal أو Wise، مع تفصيل لكل تصميم، وتعرض صفحة المدفوعات في لوحة الإدارة ما يستحقه كل مصمم وتسجّل الدفعات — بما في ذلك الدفعات المبكرة مقابل العمولات قيد الحجز — مع احتساب الكميات الحالية لبنود طلبات Shopify بعد تعديل الطلبات. والخطوة التالية: مدفوعات آلية أو شبه آلية بنسبة 15% أو 20%، بحدّ أدنى 25 دولارًا، بالدولار الأمريكي بسعر الصرف في يوم الطلب.",
    },
  },
  {
    title: { en: "Order monitoring", ar: "مراقبة الطلبات" },
    status: "done",
    summary: {
      en: "An hourly check that every item in a paid order reaches the right print partner, Printify or Tapstitch, with alerts for orders waiting on payment, stuck, cancelled or unfulfilled, plus a daily check of Etsy orders.",
      ar: "فحص كل ساعة يتأكد من وصول كل قطعة في الطلب المدفوع إلى شريك الطباعة الصحيح، Printify أو Tapstitch، مع تنبيهات للطلبات التي تنتظر الدفع أو العالقة أو الملغاة أو غير المنفَّذة، وفحص يومي لطلبات Etsy.",
    },
  },
  {
    title: { en: "Mobile performance", ar: "أداء الجوال" },
    status: "in-progress",
    summary: {
      en: "Desktop Lighthouse is near 100; pushing the mobile performance score higher. Product pages now load only two photos up front on phones, so the main photo appears faster.",
      ar: "درجة Lighthouse على سطح المكتب قريبة من 100؛ ونعمل على رفع درجة الجوال. وصارت صفحات المنتجات تحمّل صورتين فقط في البداية على الهاتف لتظهر الصورة الرئيسية أسرع.",
    },
  },
  {
    title: { en: "Kids and Baby", ar: "الأطفال والرضّع" },
    status: "done",
    summary: {
      en: "A kids T-shirt and a baby bodysuit for every design, with their own Kids and Baby categories in English and Arabic.",
      ar: "تيشيرت للأطفال وبدلة بودي للرضّع لكل تصميم، مع قسمي «الأطفال» و«الرضّع» بالإنجليزية والعربية.",
    },
  },
  {
    title: { en: "Product details and printing", ar: "تفاصيل المنتج والطباعة" },
    status: "done",
    summary: {
      en: "Every product page shows fabric, fit, sizes, care, origin and how it is printed, in English and Arabic, taken from the print partner.",
      ar: "تعرض كل صفحة منتج القماش والقصّة والمقاسات والعناية والمنشأ وطريقة الطباعة، بالإنجليزية والعربية، مأخوذة من شريك الطباعة.",
    },
  },
  {
    title: { en: "Hover gallery cards", ar: "بطاقات المعرض عند التمرير" },
    status: "done",
    summary: {
      en: "Product cards show the calligraphy design on hover with arrows to flip through photos, five per row on desktop.",
      ar: "تعرض بطاقات المنتجات التصميم الخطي عند التمرير مع أسهم لتصفّح الصور، خمس بطاقات في الصف على سطح المكتب.",
    },
  },
  {
    title: { en: "Product photo gallery", ar: "معرض صور المنتج" },
    status: "done",
    summary: {
      en: "Product pages have a thumbnail rail that swaps the main photo in place, each colour shows its own photos in order, and every photo in the main view loads at full resolution.",
      ar: "تضم صفحات المنتجات شريط صور مصغّرة يبدّل الصورة الرئيسية في مكانها، ويعرض كل لون صوره الخاصة بالترتيب، وتُحمَّل كل صورة في العرض الرئيسي بدقتها الكاملة.",
    },
  },
  {
    title: { en: "Analytics", ar: "التحليلات" },
    status: "done",
    summary: {
      en: "Google Tag Manager and Ahrefs Web Analytics on every page, loaded on first interaction so speed scores hold, plus the Meta pixel and Conversions API with shared event ids so each action counts once. Google Analytics counts every purchase, including Buy with Shop Pay. Storefront shopping events reach Google Analytics with the same product details as checkout, and the Google tag, including Ads, is on every page.",
      ar: "Google Tag Manager وAhrefs Web Analytics على كل صفحة، يُحمَّلان عند أول تفاعل لتبقى درجات السرعة، إضافة إلى بكسل Meta وواجهة Conversions API بمعرّفات أحداث مشتركة ليُحتسب كل إجراء مرة واحدة. ويحتسب Google Analytics كل عملية شراء، بما فيها الشراء عبر Buy with Shop Pay. وتصل أحداث التسوق من واجهة المتجر إلى Google Analytics بتفاصيل المنتجات نفسها التي تظهر عند الدفع، ووسم Google، ومعه الإعلانات، موجود في كل الصفحات.",
    },
  },
  {
    title: { en: "More print partners", ar: "شركاء طباعة إضافيون" },
    status: "in-progress",
    summary: {
      en: "Tapstitch is live alongside Printify, starting with the Ya Kulla pieces, and the first six NYC Factory POD pieces, including the Al-Shawq 500 GSM thermal hoodies, are now live. Next up: more NYC Factory POD heavyweight tees, zip hoodies and carpenter jackets, and onboarding Apliiq (sewn woven Shirtat neck and hem labels, woven-patch beanies, embroidered caps and canvas work jackets), alongside comparing Wearform to pick the best partner for each product.",
      ar: "صارت Tapstitch تعمل إلى جانب Printify، بدءًا بقطع «يا كلّ كلّي»، كما صارت أول ست قطع من NYC Factory POD متاحة، ومنها هوديز «الشوق» الحرارية بوزن 500 GSM. والخطوة التالية: المزيد من تيشيرتات NYC Factory POD الثقيلة والهوديز بسحّاب وجاكيتات كاربنتر، وضمّ Apliiq (بطاقات Shirtat المنسوجة المخيطة عند الرقبة والحافة وقبعات شتوية بملصقات منسوجة وقبعات مطرّزة وجاكيتات عمل من الكانفاس)، إلى جانب مقارنة Wearform لاختيار أفضل شريك لكل منتج.",
    },
  },
  {
    title: { en: "Saudi Arabia shipping", ar: "الشحن إلى السعودية" },
    status: "next",
    summary: {
      en: "Getting shipping options to show at checkout for Saudi Arabia.",
      ar: "إظهار خيارات الشحن عند إتمام الشراء للمملكة العربية السعودية.",
    },
  },
  {
    title: { en: "Customer account link", ar: "رابط حساب العميل" },
    status: "next",
    summary: {
      en: "An Account link on the site for customers to sign in and see their orders.",
      ar: "رابط «الحساب» في الموقع ليسجّل العملاء الدخول ويروا طلباتهم.",
    },
  },
  {
    title: { en: "Shopping assistant", ar: "مساعد التسوق" },
    status: "in-progress",
    summary: {
      en: "A shopping chat in English and Arabic is live, with product cards (including compact cards that stay on screen after the reply), the cart, and Shopify checkout. It calls OpenAI directly as gpt-6-luna with medium reasoning. Questions about shipping, returns and policies are answered through Shopify's newer store-answers service. A voice option is built and stays off until we switch it on.",
      ar: "دردشة تسوّق بالإنجليزية والعربية حيّة، مع بطاقات المنتجات (بما فيها البطاقات المدمجة التي تبقى ظاهرة بعد الرد)، والسلة، وإتمام الشراء على Shopify. تنادي OpenAI مباشرة بالنموذج gpt-6-luna وبجهد تفكير متوسط. وتُجاب أسئلة الشحن والإرجاع والسياسات عبر خدمة Shopify الأحدث للإجابة عن أسئلة المتجر. وخيار الحديث الصوتي جاهز ويبقى متوقفًا حتى نفعّله.",
    },
  },
  {
    title: { en: "Chat review", ar: "مراجعة المحادثات" },
    status: "in-progress",
    summary: {
      en: "An owner-only page is live for reading a shopping chat, freezing a turn, and exporting pass/fail checks. Automatic copies of every chat stay off until the owner turns them on. The export does not train the model. Each assistant reply can now be rated with a thumbs up or down and an optional note.",
      ar: "صفحة لصاحب المتجر فقط حيّة لقراءة محادثة تسوّق وتثبيت دورة وتصدير فحوص النجاح والفشل. تبقى النسخ التلقائية لكل محادثة متوقفة إلى أن يفعّلها صاحب المتجر. التصدير لا يدرّب النموذج. وصار بالإمكان تقييم كل رد للمساعد بإعجاب أو عدم إعجاب مع ملاحظة اختيارية.",
    },
  },
  {
    title: { en: "Customer support", ar: "دعم العملاء" },
    status: "in-progress",
    summary: {
      en: "Customer emails are answered automatically, with refunds and complaints checked by Moe; a support chat in English and Arabic is in testing.",
      ar: "تُجاب رسائل العملاء تلقائيًا، مع مراجعة Moe لحالات الاسترداد والشكاوى؛ ودردشة الدعم بالإنجليزية والعربية قيد الاختبار.",
    },
  },
  {
    title: { en: "Designer discount codes", ar: "رموز خصم المصممين" },
    status: "done",
    summary: {
      en: "Every approved designer gets a 15% follower code, created when they are approved and shown on their dashboard in English and Arabic. A shopper who uses it also gets free shipping. Commission still comes from the designer's own products, and orders that use the code are counted on their own.",
      ar: "يحصل كل مصمم مقبول على رمز خصم 15٪ لمتابعيه، يُنشأ عند القبول ويظهر في لوحة المصمم بالإنجليزية والعربية. ويحصل المتسوق الذي يستخدمه على شحن مجاني أيضًا. وتُحسب العمولة من منتجات المصمم نفسه، وتُحسب الطلبات التي استخدمت الرمز على حدة.",
    },
  },
  {
    title: { en: "Creator video ads", ar: "إعلانات الفيديو مع صنّاع المحتوى" },
    status: "next",
    summary: {
      en: "A small group of hand-picked creators making video ads, starting with free shirts and a fixed fee, then moving to a share of sales.",
      ar: "مجموعة صغيرة من صنّاع المحتوى المختارين بعناية يصنعون إعلانات فيديو، بدءًا بقمصان مجانية وأجر ثابت، ثم الانتقال إلى حصة من المبيعات.",
    },
  },
  {
    title: { en: "Ramadan and Eid gift guide", ar: "دليل هدايا رمضان والعيد" },
    status: "done",
    summary: {
      en: "The Ramadan and Eid 2027 gift guide is live in English and Arabic, with hand-picked Shirtat gifts grouped by budget and by who they are for (him, her, kids and family), expected dates for Ramadan and both Eids, and suggested US and UK order-by windows.",
      ar: "دليل هدايا رمضان والعيد 2027 متاح الآن بالإنجليزية والعربية، مع هدايا مختارة من Shirtat مرتّبة حسب الميزانية وحسب من تُهدى إليه (له، ولها، وللأطفال والعائلة)، والتواريخ المتوقعة لرمضان والعيدين، ونوافذ مقترحة للطلب إلى الولايات المتحدة والمملكة المتحدة.",
    },
  },
  {
    title: { en: "Search visibility", ar: "الظهور في البحث" },
    status: "in-progress",
    summary: {
      en: "Google Search Console is connected, the sitemap lists every real page in English and Arabic with one clean address per product, and product photos have bilingual descriptions. Product pages carry clear design, script and garment titles, name Shirtat as the brand with each variant's product code and the return rules, and shopper guides, Arabic collection pages and Markdown versions for AI shopping agents are live. Google Merchant Center now uses shirtat.co as the website, with shipping rates and a returns policy set for Google Shopping; next is watching search results and growing search traffic. Each product page has its own search description, and Arabic pages declare their language to search engines. The Arabic phrase glossary now answers habibi, yalla, inshallah, yalla habibi, khalas and mashallah directly and links only to products whose design carries the phrase. The sitemap now lists only real pages, product changes reach Bing within minutes through IndexNow, and search titles target Arabic t-shirts, Arabic hoodies, Eid gifts and Ramadan gifts. Competing hoodie and Eid gift pages are now consolidated into the canonical Hoodies, T-Shirts and Ramadan gift guide pages, duplicate Shopify policy URLs are retired in favour of /shipping and /refunds, and product pages and shopper guides carry clearer shipping, size, author and update details. An Islamic t-shirts collection and an Egyptian Arabic collection are live in English and Arabic under a dedicated Shop by category footer, and an admin SEO outreach queue tracks 506 gift-guide prospects. Next: watching how these titles rank and running gift-guide outreach before Ramadan.",
      ar: "ربطنا Google Search Console، وتُدرج خريطة الموقع كل صفحة حقيقية بالإنجليزية والعربية بعنوان واحد واضح لكل منتج، وصارت لصور المنتجات أوصاف بلغتين. وتحمل صفحات المنتجات عناوين واضحة بالتصميم ونوع الخط والقطعة، وتذكر Shirtat علامةً تجارية مع رمز كل نوع وقواعد الإرجاع، وصارت أدلة المتسوقين وصفحات المجموعات العربية ونسخ Markdown لوكلاء التسوق الذكية حيّة. وصار Google Merchant Center يعتمد shirtat.co موقعًا للمتجر، مع ضبط أسعار الشحن وسياسة الإرجاع في Google Shopping؛ والخطوة التالية متابعة نتائج البحث وزيادة الزيارات منه. ولكل صفحة منتج وصفها الخاص في البحث، وتُعلن الصفحات العربية لغتها لمحركات البحث. وصار مسرد العبارات العربية يجيب مباشرةً عن حبيبي ويلّا وإن شاء الله ويلّا حبيبي وخلاص وما شاء الله، ولا يربط إلا بالمنتجات التي تحمل العبارة في تصميمها. وصارت خريطة الموقع لا تُدرج إلا الصفحات الحقيقية، وتصل تغييرات المنتجات إلى Bing خلال دقائق عبر IndexNow، وتستهدف عناوين البحث التيشيرتات العربية والهوديز العربية وهدايا العيد وهدايا رمضان. ودُمجت صفحات الهودي وهدايا العيد المتنافسة في الصفحات الأساسية للهوديز والتيشيرتات ودليل هدايا رمضان، وأُزيلت عناوين سياسات Shopify المكررة من الفهرسة لصالح /shipping و/refunds، وصارت صفحات المنتجات وأدلة المتسوقين تحمل تفاصيل أوضح للشحن والمقاسات والكاتب وتاريخ التحديث. وصارت مجموعتا التيشيرتات الإسلامية والعربية المصرية متاحتين بالإنجليزية والعربية ضمن شريط «تسوّق حسب الفئة» في التذييل، وتتابع قائمة تواصل في لوحة الإدارة 506 جهات محتملة لأدلة الهدايا. والخطوة التالية: متابعة ترتيب هذه العناوين وتنفيذ حملات التواصل مع أدلة الهدايا قبل رمضان.",
    },
  },
  {
    title: { en: "Design your own", ar: "صمّم بنفسك" },
    status: "done",
    summary: {
      en: "Customers order a T-shirt, hoodie or mug with their own text in Arabic calligraphy, picking a style and a ready-made sentence or typing their own, linked from the homepage. The page follows the product-page layout, with a large preview that stays in view on desktop and mobile.",
      ar: "يطلب العملاء تيشيرتًا أو هوديًا أو كوبًا بنصّهم الخاص بالخط العربي، باختيار نمط وجملة جاهزة أو كتابة جملتهم، مع رابط من الصفحة الرئيسية. وتتبع الصفحة تخطيط صفحات المنتجات، بمعاينة كبيرة تبقى ظاهرة على سطح المكتب والجوال.",
    },
  },
  {
    title: { en: "Mugs", ar: "الأكواب" },
    status: "done",
    summary: {
      en: "Mugs in the shop, shipping to the US, Europe and the UK with their own lower shipping rates.",
      ar: "أكواب في المتجر، تُشحن إلى الولايات المتحدة وأوروبا والمملكة المتحدة بأسعار شحن أقل خاصة بها.",
    },
  },
  {
    title: { en: "Custom hoodie and women's fit", ar: "الهودي المخصص والقصّة النسائية" },
    status: "done",
    summary: {
      en: "A custom hoodie in the builder and a Men's or Women's fit choice, with a real women's cut where the print partner offers one.",
      ar: "هودي مخصص في أداة التصميم وخيار القصّة الرجالية أو النسائية، بقصّة نسائية حقيقية حيثما توفّرها شركة الطباعة الشريكة.",
    },
  },
  {
    title: { en: "Real product previews", ar: "معاينات منتجات حقيقية" },
    status: "done",
    summary: {
      en: "The builder previews the design on real product photos in the chosen colour and in the calligraphy style picked, with light ink on dark garments.",
      ar: "تعاين الأداة التصميم على صور منتجات حقيقية باللون المختار وبنمط الخط الذي اختاره العميل، مع حبر فاتح على الملابس الداكنة.",
    },
  },
  {
    title: { en: "Free-shipping promotions", ar: "عروض الشحن المجاني" },
    status: "done",
    summary: {
      en: "Promotions can now cover shipping as well as the items.",
      ar: "يمكن للعروض الآن أن تغطي الشحن إضافةً إلى المنتجات.",
    },
  },
  {
    title: { en: "Marketplace expansion", ar: "التوسّع في الأسواق" },
    status: "in-progress",
    summary: {
      en: "Selling on marketplaces in Europe, the US and Asia to reach more shoppers before the end of the year. Shirtat is connected to Amazon US; products launch there first, then on Amazon UK with UK print partners. The first five Our Eyes products are set up as Amazon US listings and go live once Amazon approves their product codes.",
      ar: "البيع في أسواق إلكترونية في أوروبا والولايات المتحدة وآسيا للوصول إلى مزيد من المتسوقين قبل نهاية العام. صار Shirtat مرتبطًا بـ Amazon US، وستُطرح المنتجات فيه أولًا ثم في Amazon UK مع شركاء طباعة في المملكة المتحدة. وجُهّزت أول خمسة منتجات من Our Eyes عروضًا على Amazon US، وستُعرض بعد موافقة Amazon على رموزها.",
    },
  },
  {
    title: { en: "Ads", ar: "الإعلانات" },
    status: "in-progress",
    summary: {
      en: "Paid ads toward the end-of-year sales goal, tracked daily and weekly and adjusted based on results. Meta ad measurement is live on the site and at checkout, respecting cookie and opt-out choices, and the first Meta campaign, for Ya Kulla in the US and Canada, is running. Google Ads clicks are now carried through to checkout, so sales can be matched to the ads that brought them. Every ad visit now counts as a page view as soon as the page loads, even without a tap. Every order now keeps the ad click and campaign that brought the shopper, through Shop Pay and checkout. A standalone ads performance page for the owner shows ad spend, sales and search results together. Next: confirming it end to end with a test order, and making product pages on phones quicker to buy from.",
      ar: "إعلانات مدفوعة نحو هدف مبيعات نهاية العام، تُتابَع يوميًا وأسبوعيًا وتُعدَّل وفق النتائج. صار قياس إعلانات Meta يعمل على الموقع وعند الدفع مع احترام خيارات ملفات تعريف الارتباط وطلبات عدم المشاركة، وتعمل أول حملة على Meta لتصميم «يا كلّ كلّي» في الولايات المتحدة وكندا. وصارت نقرات إعلانات Google تُنقل حتى صفحة الدفع، فتُطابَق المبيعات مع الإعلانات التي جاءت بها. وصارت كل زيارة من إعلان تُحتسب مشاهدةً للصفحة بمجرد تحميلها، حتى دون أي لمسة. وصار كل طلب يحتفظ بنقرة الإعلان والحملة التي جاءت بالمتسوق حتى Shop Pay وصفحة الدفع. وتعرض صفحة مستقلة لأداء الإعلانات خاصة بالمالك الإنفاق على الإعلانات والمبيعات ونتائج البحث معًا. والخطوة التالية: التحقق من ذلك من البداية إلى النهاية بطلب تجريبي، وتسهيل الشراء من صفحات المنتجات على الهاتف.",
    },
  },
  {
    title: { en: "Local currencies", ar: "العملات المحلية" },
    status: "done",
    summary: {
      en: "Prices in UAE dirhams, Saudi riyals and euros for shoppers in those countries, with everyone else on US dollars. The site picks each shopper's currency from their country, with a country selector in English and Arabic, and the cart and shopping assistant use the same currency.",
      ar: "أسعار بالدرهم الإماراتي والريال السعودي واليورو للمتسوقين في تلك الدول، وبالدولار الأمريكي لغيرهم. يختار الموقع عملة كل متسوق بحسب بلده، مع منتقٍ للبلد بالإنجليزية والعربية، وتستخدم السلة ومساعد التسوق العملة نفسها.",
    },
  },
  {
    title: { en: "Affiliates and influencers", ar: "الشركاء والمؤثرون" },
    status: "next",
    summary: {
      en: "Working with affiliates and influencers to bring new customers to Shirtat.",
      ar: "العمل مع الشركاء والمؤثرين لجلب عملاء جدد إلى شيرتات.",
    },
  },
  {
    title: { en: "Arabic website", ar: "الموقع بالعربية" },
    status: "done",
    summary: {
      en: "A full right-to-left Arabic version of every page at shirtat.co/ar, with a language switch in the header.",
      ar: "نسخة عربية كاملة من اليمين إلى اليسار لكل صفحة على shirtat.co/ar، مع زر لتبديل اللغة في أعلى الصفحة.",
    },
  },
  {
    title: { en: "New designs every day", ar: "تصاميم جديدة كل يوم" },
    status: "next",
    summary: {
      en: "Many new designs added daily across every category, such as humour from different cultures, with more product styles like stylish tees and jackets, so there is always something new.",
      ar: "إضافة تصاميم جديدة كثيرة يوميًا في كل الأقسام، مثل الفكاهة من ثقافات مختلفة، مع أنواع منتجات أكثر كالتيشيرتات الأنيقة والجاكيتات، ليكون هناك دائمًا ما هو جديد.",
    },
  },
  {
    title: { en: "Politics", ar: "سياسة" },
    status: "done",
    summary: {
      en: "The Politics menu, Politics collection, and Habibi, Call Me Senator homepage section are live, with the T-shirt, hoodie, cap and mug in the shop and real shop photos, prices and links.",
      ar: "قائمة «سياسة» ومجموعة السياسة وقسم Habibi, Call Me Senator في الصفحة الرئيسية حيّة، والتيشيرت والهودي والقبعة والكوب في المتجر مع صور المتجر الحقيقية والأسعار والروابط.",
    },
  },
  {
    title: { en: "Print methods", ar: "طرق الطباعة" },
    status: "done",
    summary: {
      en: "Four print methods on the homepage, in English and Arabic: direct-to-garment, direct-to-film, embroidery and all-over sublimation. Each has its own page at /print-methods with how it works, care notes and the pieces made that way.",
      ar: "أربع طرق للطباعة في الصفحة الرئيسية، بالإنجليزية والعربية: الطباعة المباشرة على القماش، والطباعة عبر فيلم، والتطريز، والطباعة على كامل القطعة بالتسامي. ولكل طريقة صفحتها في /print-methods تشرح طريقة عملها وإرشادات العناية والقطع المصنوعة بها.",
    },
  },
  {
    title: { en: "Launch posts and videos", ar: "منشورات وفيديوهات الإطلاق" },
    status: "next",
    summary: {
      en: "Every new product announced on each Shirtat social channel with a post and a creative product video. Cross-posting to Instagram, X and Facebook from one place is being set up now.",
      ar: "الإعلان عن كل منتج جديد على كل حسابات شيرتات في وسائل التواصل بمنشور وفيديو إبداعي للمنتج. ويجري الآن إعداد النشر المتزامن على Instagram وX وFacebook من مكان واحد.",
    },
  },
  {
    title: { en: "Etsy shop", ar: "متجر Etsy" },
    status: "in-progress",
    summary: {
      en: "Our Etsy shop, ShirtatStdio, has its first listings: the five Ya Kulla pieces at shirtat.co prices. Next come more designs, with products printed in the US so they reach US buyers faster.",
      ar: "صارت في متجرنا على Etsy، ShirtatStdio، أولى القوائم: قطع «يا كلّ كلّي» الخمس بأسعار shirtat.co. وتأتي بعدها تصاميم أخرى بمنتجات تُطبع في الولايات المتحدة لتصل إلى المشترين هناك أسرع.",
    },
  },
  {
    title: { en: "Stickers", ar: "الملصقات" },
    status: "in-progress",
    summary: {
      en: "Arabic calligraphy stickers are live on the shop, starting with Fadi's designs. Playful Arabic-phrase stickers, printed in the US, come next on Etsy.",
      ar: "ملصقات الخط العربي متاحة الآن في المتجر، بدءًا بتصاميم Fadi. وتأتي بعدها على Etsy ملصقات مرحة بعبارات عربية تُطبع في الولايات المتحدة.",
    },
  },
  {
    title: { en: "Admin dashboard", ar: "لوحة الإدارة" },
    status: "done",
    summary: {
      en: "A separate admin space at admin.shirtat.co in Shirtat's colours, with a dark mode. Its overview homepage brings together 30-day sales cards, a full-width sales chart, review queues and payouts, alongside designer sign-ups and approvals, the design suggestions queue, chat review, the ads performance and funnel dashboard, and the search growth plan with task check-offs. The old shirtat.co/admin pages redirect to it.",
      ar: "مساحة إدارة مستقلة على admin.shirtat.co بألوان Shirtat مع وضع داكن. تجمع صفحتها الرئيسية لملخّص المتجر بطاقات مبيعات آخر 30 يومًا ورسمًا بيانيًا للمبيعات بعرض الصفحة وقوائم المراجعة والمدفوعات، إلى جانب طلبات انضمام المصممين واعتمادها وقائمة اقتراحات التصاميم ومراجعة المحادثات ولوحة أداء وقمع الإعلانات وخطة النمو في البحث مع تأشير المهام، وتُحوَّل صفحات shirtat.co/admin القديمة إليها.",
    },
  },
  {
    title: { en: "Four print types", ar: "أربعة أنواع للطباعة" },
    status: "next",
    summary: {
      en: "Showing four print types instead of three, each linking to its own page that explains how that print is made, so shoppers can choose with confidence.",
      ar: "عرض أربعة أنواع للطباعة بدلًا من ثلاثة، يرتبط كل منها بصفحة خاصة تشرح طريقة تنفيذه، كي يختار المتسوقون عن معرفة.",
    },
  },
  {
    title: { en: "Real model photos", ar: "صور عارضين حقيقيين" },
    status: "in-progress",
    summary: {
      en: "Every product shown worn by real models, a man and a woman for adult pieces and a boy and a girl for kids' pieces, using the print partner's own photos with only our design added. Every active product now also has a lifestyle photo. Next is adding a model in hijab and keeping every look modest, with no shorts.",
      ar: "عرض كل منتج على عارضين حقيقيين، رجل وامرأة للقطع البالغة وولد وبنت لقطع الأطفال، باستخدام صور شريك الطباعة نفسها مع إضافة تصميمنا فقط. وصار لكل منتج نشط أيضًا صورة في سياق الاستخدام الحقيقي. والخطوة التالية إضافة عارضة محجبة والحفاظ على إطلالات محتشمة دون سراويل قصيرة.",
    },
  },
  {
    title: { en: "Ramadan 2027 designs", ar: "تصاميم رمضان 2027" },
    status: "next",
    summary: {
      en: "A week-by-week design sprint so new Ramadan and Eid al-Fitr pieces are in the shop well before Ramadan starts in early February 2027.",
      ar: "سباق تصميم أسبوعًا بأسبوع لتكون قطع رمضان وعيد الفطر الجديدة في المتجر قبل بداية رمضان مطلع فبراير 2027 بوقت كافٍ.",
    },
  },
  {
    title: { en: "Pinterest", ar: "Pinterest" },
    status: "next",
    summary: {
      en: "Pinning Shirtat designs on Pinterest each week as a fourth growth track next to search, ads and social posts. A Pinterest business account for Shirtat is being set up, with the first pins planned for 4 January.",
      ar: "نشر تصاميم Shirtat على Pinterest كل أسبوع بوصفه مسارًا رابعًا للنمو إلى جانب البحث والإعلانات ومنشورات وسائل التواصل. ويجري إعداد حساب أعمال لشيرتات على Pinterest، على أن تبدأ أولى المنشورات في 4 يناير.",
    },
  },
  {
    title: { en: "Culture and occasion filters", ar: "تصفية الثقافات والمناسبات" },
    status: "done",
    summary: {
      en: "Shoppers can filter /collections/cultures and /collections/occasions by culture or occasion directly from the URL, browse a dedicated Egyptian Arabic collection page, and jump to key categories from the new Shop by category footer.",
      ar: "يمكن للمتسوقين تصفية /collections/cultures و/collections/occasions حسب الثقافة أو المناسبة مباشرةً من الرابط، وتصفح صفحة مخصصة لمجموعة العربية المصرية، والانتقال إلى الفئات الرئيسية من شريط «تسوّق حسب الفئة» الجديد في التذييل.",
    },
  },
];
