import type { Guide } from "./types";

export const PHRASE_GUIDES: Guide[] = [
  {
    empty: {
      ar: "المعجم يشرح العبارة. المنتجات تظهر في صفحة كل كلمة.",
      en: "The glossary explains each phrase. Products are listed on that phrase's page.",
    },
    h1: { ar: "عبارات عربية تُلبس، ومعانيها", en: "Arabic phrases people wear, and what they mean" },
    intro: [
      {
        ar: "شروح قصيرة وواضحة لست عبارات عربية يومية: حبيبي، ويلا، ويلا حبيبي، وإن شاء الله، وما شاء الله، وخلاص. في كل صفحة المعنى والنطق والكتابة العربية، وكيف يستعملها الناس فعلًا، وطريقة لكتابة العبارة على قطعة تلبسها.",
        en: "Short, plain explanations of six everyday Arabic phrases: habibi, yalla, yalla habibi, inshallah, mashallah and khalas. Each page gives the meaning, the pronunciation, the Arabic spelling and how people really use the phrase, plus a way to put it on something you can wear.",
      },
      {
        ar: "المنتج الجاهز يُدرج في صفحة العبارة فقط إذا كان عنوانه أو رابطه أو وصفه يحمل الكلمة. فإن لم توجد قطعة جاهزة، فصفحة التصميم تكتب العبارة بالخط العربي على تيشيرت أو هودي أو كوب، والسعر يظهر قبل السلة.",
        en: "A ready-made product is listed on a phrase page only when its title, handle or description contains the word. If none does, the design page writes the phrase in Arabic calligraphy on a t-shirt, hoodie or mug, and shows the price before the cart.",
      },
    ],
    links: [
      { href: "/glossary/habibi", label: { ar: "حبيبي", en: "Habibi" } },
      { href: "/glossary/yalla", label: { ar: "يلا", en: "Yalla" } },
      { href: "/glossary/inshallah", label: { ar: "إن شاء الله", en: "Inshallah" } },
      { href: "/glossary/yalla-habibi", label: { ar: "يلا حبيبي", en: "Yalla habibi" } },
      { href: "/glossary/khalas", label: { ar: "خلاص", en: "Khalas" } },
      { href: "/glossary/mashallah", label: { ar: "ما شاء الله", en: "Mashallah" } },
      { href: "/design", label: { ar: "اكتب عبارتك بالخط العربي", en: "Write your own phrase" } },
    ],
    match: { kind: "none" },
    path: "/glossary",
    sections: [
      {
        heading: { ar: "العبارات في سطر واحد", en: "The phrases at a glance" },
        paragraphs: [
          {
            ar: "حبيبي: «عزيزي» أو «محبوبي»، للمذكّر، وللمؤنث حبيبتي.",
            en: "Habibi (حبيبي): “my dear” or “my love”, said to a man; to a woman it is habibti.",
          },
          {
            ar: "يلا: «هيّا» أو «لنذهب»، وأصلها يا الله لكنها في الكلام اليومي ليست دعاء.",
            en: "Yalla (يلا): “let’s go” or “come on”. It comes from ya Allah but is not a prayer in daily speech.",
          },
          {
            ar: "يلا حبيبي: «هيّا يا عزيزي»، حثّ ودود بين الأصدقاء والأهل.",
            en: "Yalla habibi (يلا حبيبي): “come on, my dear”, a friendly nudge between friends and family.",
          },
          {
            ar: "إن شاء الله: «إذا أراد الله»، تُقال للمستقبل: عزمًا صادقًا أو «سنرى».",
            en: "Inshallah (إن شاء الله): “if God wills”, said about the future, either as a sincere intention or a soft “we’ll see”.",
          },
          {
            ar: "ما شاء الله: «ما أراده الله»، تُقال لشيء حسن قائم الآن.",
            en: "Mashallah (ما شاء الله): “what God has willed”, said about something good that is already there.",
          },
          {
            ar: "خلاص: «كفى» أو «انتهى» أو «اتفقنا»، والنبرة تحدد المعنى.",
            en: "Khalas (خلاص): “enough”, “it’s done” or “okay, settled”. Tone decides which.",
          },
        ],
      },
    ],
    seoDescription: {
      ar: "معاني حبيبي ويلا وإن شاء الله وما شاء الله وخلاص ويلا حبيبي، مع النطق والكتابة العربية، وكيف تلبس العبارة على قطعة بالخط العربي.",
      en: "What habibi, yalla, inshallah, mashallah, khalas and yalla habibi mean in Arabic, with pronunciation, Arabic spelling and how to wear them.",
    },
    seoTitle: {
      ar: "معاني العبارات العربية: حبيبي ويلا وغيرها | شيرتات",
      en: "Arabic Phrase Meanings: Habibi, Yalla, Inshallah | Shirtat",
    },
  },
  {
    empty: {
      ar: "لا قطعة جاهزة تحمل «حبيبي» الآن. صفحة التصميم تكتبها بالخط العربي على تيشيرت أو هودي أو كوب.",
      en: "No ready-made piece uses “habibi” right now. The design page can write it in Arabic calligraphy on a t-shirt, hoodie or mug.",
    },
    h1: { ar: "ماذا تعني كلمة حبيبي؟", en: "What does habibi mean?" },
    intro: [
      {
        ar: "حبيبي كلمة تحبّب عربية معناها «عزيزي» أو «محبوبي» أو «صديقي العزيز». تُقال للمذكّر، وللمؤنث «حبيبتي». يقولها الأصدقاء والأهل والأزواج في اللهجات العربية المختلفة، فهي ليست للغزل وحده، وتتبع دلالتها النبرة والعلاقة بين المتكلمَين. وكثيرًا ما تأتي بعد النداء: يا حبيبي.",
        en: "Habibi, حَبيبي, is an Arabic word of affection that means “my dear”, “my love” or “my friend”. It is said to a man or a boy; the feminine is habibti, حبيبتي. Friends, family and couples all use it, so it is not only romantic: the warmth depends on tone and relationship.",
      },
      {
        ar: "النطق: ها-بي-بي، مع مدّ على المقطع الأوسط، وha-BEE-bee باللاتينية. وتُكتب habibi أو habeebi، وفي الدردشة 7abibi حيث يقوم الرقم 7 مقام الحاء.",
        en: "Pronunciation: ha-BEE-bee, with the stress on the middle syllable. It is also written habeebi, ya habibi (ya means “O”) and, in chat, 7abibi, where the 7 stands for the Arabic letter ح.",
      },
    ],
    links: [
      {
        href: "/design",
        label: { ar: "اكتب «حبيبي» بالخط العربي", en: "Write habibi in Arabic calligraphy" },
      },
      { href: "/glossary/yalla-habibi", label: { ar: "يلا حبيبي", en: "Yalla habibi" } },
      { href: "/collections/t-shirts", label: { ar: "تيشيرتات جاهزة", en: "Ready-made t-shirts" } },
      { href: "/glossary", label: { ar: "معجم العبارات", en: "Phrase glossary" } },
    ],
    match: { kind: "needles", needles: ["habibi", "حبيبي", "حبيبتي"] },
    path: "/glossary/habibi",
    sections: [
      {
        heading: { ar: "المعنى والأصل", en: "Meaning and origin" },
        paragraphs: [
          {
            ar: "أصل الكلمة الجذر (ح ب ب) الدالّ على الودّ والمحبة. الحبيب هو المحبوب، والياء في آخرها ياء المتكلم، فحبيبي أي «محبوبي». ومن الجذر نفسه جاءت كلمة الحُب.",
            en: "Habibi comes from the Arabic root ح-ب-ب (ḥ-b-b), the root of love and liking. Habib (حبيب) means “beloved” or “dear one”, and the ending -i (ـي) adds “my”. So habibi is literally “my beloved”, and the same root gives hubb (حب), love.",
          },
        ],
      },
      {
        heading: { ar: "هل حبيبي للرجال أم للنساء؟", en: "Is habibi for men or women?" },
        paragraphs: [
          {
            ar: "«حبيبي» للمذكّر و«حبيبتي» للمؤنث. تتغير الكلمة بحسب المخاطَب، كما تتغير الضمائر والأفعال في العربية. فإذا خاطبت امرأة أو بنتًا فقل حبيبتي.",
            en: "Habibi is the masculine form, for a man or a boy. To a woman or a girl you say habibti (حبيبتي). The word changes with the person you are speaking to, the way pronouns and verbs do in Arabic.",
          },
        ],
      },
      {
        heading: { ar: "هل هي كلمة غزل فقط؟", en: "Is habibi only romantic?" },
        paragraphs: [
          {
            ar: "لا. في اللهجات الشامية والمصرية والخليجية وغيرها تُقال بدفء بين الأصدقاء والإخوة والآباء والأبناء، وقد تُقال بلطف لمن لا يعرفه المتكلم جيدًا. وبين الزوجين هي كلمة حب. أما كونها حنانًا أو مزاحًا أو مجرد ودّ فتحدده النبرة والسياق.",
            en: "No. In Levantine, Egyptian and Gulf speech alike it is everyday warmth between friends, siblings, parents and children, and it can be said kindly to someone you barely know. Between partners it is an endearment. Whether it sounds tender, teasing or simply friendly is decided by tone and context.",
          },
        ],
      },
      {
        heading: { ar: "حبيبي على قطعة ملابس", en: "Habibi on a shirt" },
        paragraphs: [
          {
            ar: "كلمة «حبيبي» بالخط العربي تصلح هدية لصديق أو رسالة ودّ تلبسها. إن لم تجد قطعة جاهزة أدناه، فصفحة التصميم تكتبها لك على تيشيرت أو هودي أو كوب، والسعر يظهر قبل إضافتها إلى السلة.",
            en: "Habibi in Arabic calligraphy makes an easy gift for a friend, or a warm message to wear. If no ready-made piece appears below, the design page writes it for you on a t-shirt, hoodie or mug, with the price shown before you add it to the cart.",
          },
          {
            ar: "وإذا ظهرت قطعة من خط «Habibi, Call Me Senator» فهي محاكاة ساخرة بطابع جامعي، وليست حملة ولا تأييدًا لسياسي أو حزب.",
            en: "If a Habibi, Call Me Senator piece appears below, it is a collegiate parody. It is not a campaign and it is not an endorsement of a politician or a party.",
          },
        ],
      },
    ],
    seoDescription: {
      ar: "حبيبي تعني عزيزي أو محبوبي. اعرف النطق، والفرق بين حبيبي وحبيبتي، ومتى تكون غزلًا ومتى مجرد ودّ بين الأصدقاء.",
      en: "Habibi (حبيبي) means “my dear” or “my love” in Arabic. Learn how to say it, habibi vs habibti, and when it is romantic or just friendly.",
    },
    seoTitle: {
      ar: "معنى كلمة حبيبي بالعربي والإنجليزي | شيرتات",
      en: "Habibi Meaning in Arabic & English, Explained | Shirtat",
    },
  },
  {
    empty: {
      ar: "لا قطعة جاهزة تحمل «يلا» الآن. صفحة التصميم تكتبها بالخط العربي على تيشيرت أو هودي أو كوب.",
      en: "No ready-made piece uses “yalla” right now. The design page can write it in Arabic calligraphy on a t-shirt, hoodie or mug.",
    },
    h1: { ar: "ماذا تعني كلمة يلا؟", en: "What does yalla mean?" },
    intro: [
      {
        ar: "يلا، وتُكتب أيضًا ياللا، كلمة عامية معناها «هيّا» أو «لنذهب» أو «أسرع». شائعة في بلاد الشام ومصر والخليج بين الأصدقاء والزملاء والأهل، وأصلها «يا الله». لكنها في الكلام اليومي للحثّ والتشجيع لا للدعاء، وقد تعني أيضًا «حسنًا، لنفعل ذلك».",
        en: "Yalla, يلا, is an Arabic word that means “let’s go”, “come on” or “hurry up”. It is everyday speech across the Levant, Egypt and the Gulf, and it comes from يا الله (ya Allah, “O God”). In daily use it is a nudge, not a prayer, and it can also mean “okay, let’s do it”.",
      },
      {
        ar: "النطق: يالّا، وYAH-lah باللاتينية. وتُكتب yalla أو yallah أو yala. وإذا كُررت «يلا يلا» فمعناها: أسرع.",
        en: "Pronunciation: YAH-lah. In Latin letters it is spelled yalla, yallah, yala or yella; in Arabic script يلا or ياللا. Said twice, “yalla yalla”, it means “hurry up”.",
      },
    ],
    links: [
      {
        href: "/design",
        label: { ar: "اكتب «يلا» بالخط العربي", en: "Write yalla in Arabic calligraphy" },
      },
      { href: "/glossary/yalla-habibi", label: { ar: "يلا حبيبي", en: "Yalla habibi" } },
      {
        href: "/collections/humor",
        label: { ar: "تيشيرتات وهوديز مرحة", en: "Funny Arabic shirts and hoodies" },
      },
      { href: "/glossary", label: { ar: "معجم العبارات", en: "Phrase glossary" } },
    ],
    match: { kind: "needles", needles: ["yalla", "yallah", "يلا", "ياللا"] },
    path: "/glossary/yalla",
    sections: [
      {
        heading: { ar: "من أين جاءت كلمة يلا؟", en: "Where does yalla come from?" },
        paragraphs: [
          {
            ar: "أصل «يلا» نداء «يا الله» اختُصر على الألسنة حتى فقد في الكلام العادي معناه الديني، فلا يقصد قائلها الدعاء، وإنما تحريك الأمر وبدؤه. ودخلت الكلمة إلى العبرية العامية أيضًا.",
            en: "Yalla is a shortened form of يا الله (ya Allah), “O God”. Over time the call wore down and, in ordinary speech, lost its religious weight: the speaker is not praying, just getting things moving. The word has also been borrowed into Hebrew slang.",
          },
        ],
      },
      {
        heading: { ar: "كيف تُستعمل يلا؟", en: "How do you use yalla?" },
        paragraphs: [
          {
            ar: "للبدء: «يلا نمشي». للحثّ: «يلا يلا!». للموافقة: «يلا، تمام». ولإنهاء مكالمة أو محادثة: «يلا، مع السلامة» أو «يلا باي». ونبرتها تتراوح بين المرح والاستعجال.",
            en: "To start: “Yalla, let’s go” (يلا نمشي). To hurry someone: “Yalla yalla!”. To agree: “Yalla, okay” (يلا، تمام). To end a call or chat: “Yalla, bye” (يلا باي). The tone ranges from playful to impatient.",
          },
        ],
      },
      {
        heading: { ar: "يلا ويا الله", en: "Yalla and ya Allah" },
        paragraphs: [
          {
            ar: "«يا الله» وحدها نداء أوسع: دعاء أو استغاثة أو تعجّب. وهذه الصفحة تعدّ «يلا» العامية وحدها.",
            en: "Ya Allah (يا الله) on its own is a wider invocation: a prayer, a plea or an exclamation of surprise. This page covers only the colloquial yalla.",
          },
        ],
      },
      {
        heading: { ar: "يلا على قطعة ملابس", en: "Yalla on a shirt" },
        paragraphs: [
          {
            ar: "«يلا» كلمة قصيرة وحادّة المعنى، وتبدو جميلة بالخط العربي على تيشيرت أو هودي أو كوب. إن لم تجد قطعة جاهزة أدناه، فصفحة التصميم تكتبها لك، والسعر يظهر قبل السلة.",
            en: "Yalla is short and punchy, and it reads well in Arabic calligraphy on a t-shirt, hoodie or mug. If no ready-made piece appears below, the design page writes it for you, with the price shown before the cart.",
          },
        ],
      },
    ],
    seoDescription: {
      ar: "يلا تعني هيّا أو لنذهب. أصلها «يا الله» لكنها في الكلام اليومي ليست دعاء. اعرف النطق والاستعمال وأمثلة من الحياة اليومية.",
      en: "Yalla means “let’s go” or “come on” in Arabic. It comes from ya Allah but is not a prayer in daily speech. Pronunciation, examples and how to use it.",
    },
    seoTitle: {
      ar: "معنى كلمة يلا بالعربي: هيّا ولنذهب | شيرتات",
      en: "Yalla Meaning in Arabic: “Let’s Go” Explained | Shirtat",
    },
  },
  {
    empty: {
      ar: "لا قطعة جاهزة تحمل «إن شاء الله» الآن. صفحة التصميم تكتبها بالخط العربي على تيشيرت أو هودي أو كوب.",
      en: "No ready-made piece uses “inshallah” right now. The design page can write it in Arabic calligraphy on a t-shirt, hoodie or mug.",
    },
    h1: { ar: "ماذا تعني إن شاء الله؟", en: "What does inshallah mean?" },
    intro: [
      {
        ar: "إن شاء الله تعني «إذا أراد الله». تُقال عند الحديث عن المستقبل من خطة أو وعد أو أمل، إقرارًا بأن النتائج ليست بيد المتكلم وحده. وقد تكون عزمًا صادقًا، وقد تكون «سنرى» بلطف بحسب النبرة. يقولها المسلمون، ويقولها مسيحيون عرب أيضًا.",
        en: "Inshallah, إن شاء الله, means “if God wills”. People say it about the future, such as plans, promises or hopes, to acknowledge that the outcome is not entirely in their hands. Depending on tone it can be a sincere commitment or a polite “we’ll see”. Muslims say it, and so do Arab Christians.",
      },
      {
        ar: "النطق: إن شاء الله، وin-SHAA-allah باللاتينية. وتُكتب inshallah أو insha’Allah أو in sha Allah. وتعليق الأمر بالمشيئة ورد في سورة الكهف، الآيتان 23 و24.",
        en: "Pronunciation: in-SHAA-allah. It is written inshallah, insha’Allah or in sha Allah. Leaving a plan to God’s will is in Quran 18:23–24. The Arabic is إن شاء الله.",
      },
    ],
    links: [
      {
        href: "/design",
        label: {
          ar: "اكتب «إن شاء الله» بالخط العربي",
          en: "Write inshallah in Arabic calligraphy",
        },
      },
      { href: "/glossary/mashallah", label: { ar: "ما شاء الله", en: "Mashallah" } },
      { href: "/collections/t-shirts", label: { ar: "تيشيرتات جاهزة", en: "Ready-made t-shirts" } },
      { href: "/glossary", label: { ar: "معجم العبارات", en: "Phrase glossary" } },
    ],
    match: {
      kind: "needles",
      needles: ["inshallah", "insha'allah", "in sha allah", "إن شاء الله", "ان شاء الله"],
    },
    path: "/glossary/inshallah",
    sections: [
      {
        heading: { ar: "متى تُقال إن شاء الله؟", en: "When do you say inshallah?" },
        paragraphs: [
          {
            ar: "في المواعيد: «نلتقي غدًا إن شاء الله». وفي الآمال: «ستنجح في الامتحان إن شاء الله». وفي الجواب عن سؤال عن المستقبل: «هل ستأتي؟ إن شاء الله».",
            en: "About plans: “See you tomorrow, inshallah” (نلتقي غدًا إن شاء الله). About hopes: “She will pass the exam, inshallah”. In answer to a question about the future: “Will you come? Inshallah”.",
          },
        ],
      },
      {
        heading: { ar: "هل تعني إن شاء الله نعم أم لا؟", en: "Does inshallah mean yes or no?" },
        paragraphs: [
          {
            ar: "لا تعني هذا ولا ذاك بذاتها. قد تكون عزمًا صادقًا، وقد تكون «سنرى» بلطف. السياق ونبرة الصوت هما اللذان يفرّقان.",
            en: "On its own it means neither. It can be a firm intention or a gentle “we’ll see”. Context and tone of voice tell them apart.",
          },
        ],
      },
      {
        heading: { ar: "إن شاء الله وما شاء الله", en: "Inshallah and mashallah" },
        paragraphs: [
          {
            ar: "ليست ما شاء الله. تلك للشيء الحسن الذي وقع، وهذه لما لم يقع بعد.",
            en: "It is not mashallah. That phrase is for something good that is already there. Inshallah is for what has not happened yet.",
          },
        ],
      },
      {
        heading: { ar: "كيف تُكتب بالعربية؟", en: "How is it written in Arabic?" },
        paragraphs: [
          {
            ar: "تُكتب ثلاث كلمات منفصلة: إن شاء الله. أما «إنشاء الله» ملتصقة فهي كلمة أخرى، لأن الإنشاء معناه التكوين والتأسيس، فيتغير المعنى.",
            en: "In Arabic it is three separate words: إن شاء الله. Written joined as إنشاء الله it becomes a different word, because إنشاء means creation or establishment, and the meaning changes.",
          },
        ],
      },
      {
        heading: { ar: "من العربية إلى الإسبانية", en: "From Arabic into Spanish" },
        paragraphs: [
          {
            ar: "كلمة ojalá الإسبانية ومعناها «ليت» أو «آمل» يُرجعها اللغويون عمومًا إلى عبارة عربية من الأسرة نفسها هي «لو شاء الله».",
            en: "The Spanish word ojalá, “hopefully”, is widely traced to a related Arabic phrase, law shāʾ Allāh (لو شاء الله), “if God had willed”.",
          },
        ],
      },
      {
        heading: { ar: "إن شاء الله على قطعة ملابس", en: "Inshallah on a shirt" },
        paragraphs: [
          {
            ar: "«إن شاء الله» عبارة مألوفة تُلبس بالخط العربي أو تُهدى. إن لم تجد قطعة جاهزة أدناه، فصفحة التصميم تكتبها لك على تيشيرت أو هودي أو كوب، والسعر يظهر قبل السلة.",
            en: "Inshallah is a familiar phrase to wear in Arabic calligraphy, or to give as a gift. If no ready-made piece appears below, the design page writes it for you on a t-shirt, hoodie or mug, with the price shown before the cart.",
          },
        ],
      },
    ],
    seoDescription: {
      ar: "إن شاء الله تعني إذا أراد الله، وتُقال للمستقبل. اعرف متى تُقال، وهل هي نعم أم «سنرى»، وكيف تُنطق وتُكتب، والفرق عن ما شاء الله.",
      en: "Inshallah means “if God wills” and is said about the future. When to say it, yes or “we’ll see”, how to pronounce it, and mashallah vs inshallah.",
    },
    seoTitle: {
      ar: "معنى إن شاء الله وكيف تُقال وتُكتب | شيرتات",
      en: "Inshallah Meaning: “If God Wills” Explained | Shirtat",
    },
  },
  {
    empty: {
      ar: "لا قطعة جاهزة تجمع «يلا» و«حبيبي» الآن. صفحة التصميم تكتب العبارتين بالخط العربي على تيشيرت أو هودي أو كوب.",
      en: "No ready-made piece has both “yalla” and “habibi” right now. The design page can write the two words in Arabic calligraphy on a t-shirt, hoodie or mug.",
    },
    h1: { ar: "ماذا تعني يلا حبيبي؟", en: "What does yalla habibi mean?" },
    intro: [
      {
        ar: "يلا حبيبي تعني «هيّا يا عزيزي» أو «لنذهب يا صديقي». هي جمع بين «يلا» بمعنى هيّا و«حبيبي» بمعنى عزيزي، فتخرج حثًّا ودودًا بين الأصدقاء والأهل والأزواج. وللمؤنث «يلا حبيبتي». تُسمع في اللهجات الشامية والمصرية والخليجية، وهي كلام يومي دافئ، وليست عبارة جامدة لها حكاية مخفية.",
        en: "Yalla habibi, يلا حبيبي, means “come on, my dear” or “let’s go, my friend”. It joins yalla (“let’s go”) and habibi (“my dear”) into a friendly nudge between friends, family or partners. To a woman you say yalla habibti, يلا حبيبتي. It is warm everyday Arabic, not a fixed saying with a hidden story.",
      },
      {
        ar: "النطق: يالّا حَبيبي، وYAH-lah ha-BEE-bee باللاتينية. وتُكتب أيضًا yallah habibi أو yala habibi.",
        en: "Pronunciation: YAH-lah ha-BEE-bee. It is also written yallah habibi or yala habibi. The Arabic is يلا حبيبي.",
      },
    ],
    links: [
      {
        href: "/design",
        label: {
          ar: "اكتب «يلا حبيبي» بالخط العربي",
          en: "Write yalla habibi in Arabic calligraphy",
        },
      },
      { href: "/glossary/yalla", label: { ar: "يلا", en: "Yalla" } },
      { href: "/glossary/habibi", label: { ar: "حبيبي", en: "Habibi" } },
      { href: "/collections/hoodies", label: { ar: "هوديز جاهزة", en: "Ready-made hoodies" } },
      { href: "/glossary", label: { ar: "معجم العبارات", en: "Phrase glossary" } },
    ],
    match: {
      groups: [
        ["yalla", "yallah", "يلا", "ياللا"],
        ["habibi", "حبيبي", "حبيبتي"],
      ],
      kind: "all",
    },
    path: "/glossary/yalla-habibi",
    sections: [
      {
        heading: { ar: "متى تُقال يلا حبيبي؟", en: "When do you say yalla habibi?" },
        paragraphs: [
          {
            ar: "للتشجيع: «يلا حبيبي، أنت تقدر». وللاستعجال: «يلا حبيبي، تأخرنا». وللموافقة: «يلا حبيبي، لنبدأ». وقد تُقال لإنهاء الحديث بمعنى «حسنًا، إلى اللقاء». ونبرتها بين المرح والحنان بحسب المتكلم.",
            en: "To encourage: “Yalla habibi, you can do it”. To hurry someone: “Yalla habibi, we’re late”. To agree: “Yalla habibi, let’s start”. In a chat it can also wrap things up, like “okay then, see you”. The tone runs from playful to affectionate, depending on the speaker.",
          },
        ],
      },
      {
        heading: { ar: "معنى الكلمتين وحدهما", en: "What the two words mean on their own" },
        paragraphs: [
          {
            ar: "«يلا» بمعنى هيّا ولنذهب، وأصلها «يا الله». و«حبيبي» بمعنى عزيزي، وأصلها من الحب. شرح كل كلمة في صفحتها، ومنها تفهم العبارة كاملة.",
            en: "Yalla means “let’s go” and comes from ya Allah. Habibi means “my dear” and comes from the Arabic root for love. Each word has its own page, and together they give you the whole phrase.",
          },
        ],
      },
      {
        heading: { ar: "لا تخلطها بـ«والله حبيبي»", en: "Not the same as “wallah habibi”" },
        paragraphs: [
          {
            ar: "«والله» كلمة أخرى معناها القسم: «أقسم بالله». فـ«والله حبيبي» معناها «أقسم يا عزيزي». وقد يكتبها بعضهم valla أو wallah بالحروف اللاتينية، فيلتبس الأمر مع yalla.",
            en: "Wallah (والله) is a different word that means “by God” or “I swear”. So wallah habibi is “I swear, my friend”. In Latin letters it is sometimes typed valla, which is easy to mix up with yalla.",
          },
        ],
      },
      {
        heading: { ar: "كيف تردّ على يلا حبيبي؟", en: "How do you reply to yalla habibi?" },
        paragraphs: [
          {
            ar: "لا ردّ ثابتًا. يكفي أن تقول «يلا» أو «يا حبيبي»، أو أن تفعل ما طُلب منك.",
            en: "There is no fixed reply. People usually answer with “yalla” or “ya habibi”, or just do what was suggested.",
          },
        ],
      },
      {
        heading: { ar: "يلا حبيبي على قطعة ملابس", en: "Yalla habibi on a shirt" },
        paragraphs: [
          {
            ar: "عبارة دافئة ومرحة تناسب هدية لصديق. إن لم تجد قطعة جاهزة أدناه، فصفحة التصميم تكتبها لك بالخط العربي على تيشيرت أو هودي أو كوب، والسعر يظهر قبل السلة.",
            en: "A warm, playful phrase that suits a gift for a friend. If no ready-made piece appears below, the design page writes it for you in Arabic calligraphy on a t-shirt, hoodie or mug, with the price shown before the cart.",
          },
        ],
      },
    ],
    seoDescription: {
      ar: "يلا حبيبي تعني هيّا يا عزيزي أو لنذهب يا صديقي. اعرف النطق، ومتى تُقال، والفرق عن «والله حبيبي»، وكيف تردّ عليها.",
      en: "Yalla habibi means “come on, my dear” or “let’s go, my friend”. Pronunciation, when to say it, yalla habibi vs wallah habibi, and how to reply.",
    },
    seoTitle: {
      ar: "معنى يلا حبيبي بالعربي والإنجليزي | شيرتات",
      en: "Yalla Habibi Meaning in English & Arabic | Shirtat",
    },
  },
  {
    empty: {
      ar: "لا قطعة جاهزة تحمل «خلاص» الآن. صفحة التصميم تكتبها بالخط العربي على تيشيرت أو هودي أو كوب.",
      en: "No ready-made piece uses “khalas” right now. The design page can write it in Arabic calligraphy on a t-shirt, hoodie or mug.",
    },
    h1: { ar: "ماذا تعني كلمة خلاص؟", en: "What does khalas mean?" },
    intro: [
      {
        ar: "خلاص تعني «كفى» أو «انتهى» أو «تمّ الأمر». تُقال في العامية لإنهاء جدال («كفى»)، وللإعلان عن انتهاء شيء («انتهيت»)، وللحسم («اتفقنا»). وفي الفصحى الخلاص هو النجاة والتحرّر. وتُسمع كثيرًا في الشام ومصر والخليج. والمعنى في كل ذلك تحدده النبرة وسياق الجملة.",
        en: "Khalas, خلاص, means “enough”, “it’s done” or “that’s it”. In everyday Arabic it can end an argument (“stop it”), announce that something is finished (“I’m done”) or settle a decision (“okay, agreed”). In formal Arabic, al-khalas means salvation or deliverance. Tone and context decide which meaning is meant.",
      },
      {
        ar: "النطق: خَلاص، والخاء صوت احتكاكي خشن كالـch في كلمة loch الاسكتلندية، وليست كافًا. وباللاتينية kha-LAAS، مع التشديد على المقطع الثاني الطويل. وتُكتب khalas أو khalass، وفي الدردشة 5alas حيث يقوم الرقم 5 مقام الخاء.",
        en: "Pronunciation: kha-LAAS, with the stress on the long second syllable. The kh is the rough sound at the end of Scottish “loch”, not an English k. It is written khalas, khalass or khalaas, and in chat 5alas, where the 5 stands for the letter خ.",
      },
    ],
    links: [
      {
        href: "/design",
        label: { ar: "اكتب «خلاص» بالخط العربي", en: "Write khalas in Arabic calligraphy" },
      },
      {
        href: "/collections/humor",
        label: { ar: "تيشيرتات وهوديز مرحة", en: "Funny Arabic shirts and hoodies" },
      },
      { href: "/glossary", label: { ar: "معجم العبارات", en: "Phrase glossary" } },
    ],
    match: { kind: "needles", needles: ["khalas", "khalaas", "خلاص"] },
    path: "/glossary/khalas",
    sections: [
      {
        heading: {
          ar: "ماذا تعني خلاص في المواقف المختلفة؟",
          en: "What does khalas mean in different situations?",
        },
        paragraphs: [
          {
            ar: "كفى: «خلاص! كفى». انتهى: «خلاص، خلّصت». حسم: «خلاص، اتفقنا». وقد تكون ارتياحًا لأن الأمر انتهى أخيرًا، وقد تكون طلبًا بالتوقف. ما يفرّق بينها نبرة الصوت وسياق الجملة، لا رسم الكلمة.",
            en: "Enough: “Khalas! That’s enough”. Finished: “Khalas, I’m done” (خلاص، خلّصت). Settled: “Khalas, we agreed”. It can be relief that something is finally over, or a request to stop. Tone and the sentence around it carry the difference, not the spelling.",
          },
        ],
      },
      {
        heading: { ar: "من أين جاءت كلمة خلاص؟", en: "Where does khalas come from?" },
        paragraphs: [
          {
            ar: "جذر الكلمة (خ ل ص) يدل على الصفاء والتخلّص من الشيء وانتهائه. ومنه الخالص أي النقيّ الذي لا شائبة فيه، والإخلاص أي صدق النية، والخلاص أي النجاة. وفي العامية يُقال «خلّص» بمعنى أنهى.",
            en: "The root خ-ل-ص (kh-l-ṣ) carries the sense of being pure, being free of something, or finishing. It gives khalis (خالص, pure), ikhlas (إخلاص, sincerity) and khalas (خلاص, deliverance). In colloquial speech khallas (خلّص) means “to finish”.",
          },
        ],
      },
      {
        heading: { ar: "مرادفات خلاص", en: "Synonyms for khalas" },
        paragraphs: [
          {
            ar: "من مرادفات «خلاص» بمعنى انتهى: كفى، وانتهى الأمر، وتمّ، وحسنًا. ومن مرادفات «الخلاص» بمعنى النجاة: النجاة، والفكاك، والتحرّر.",
            en: "In standard Arabic, the “it’s done” sense can be said انتهى (it ended), كفى (enough) or تمّ (it is complete). The “deliverance” sense is closer to النجاة (rescue) or التحرّر (liberation).",
          },
        ],
      },
      {
        heading: { ar: "خلاص على قطعة ملابس", en: "Khalas on a shirt" },
        paragraphs: [
          {
            ar: "كلمة واحدة تقول الكثير، وتبدو قوية بالخط العربي. إن لم تجد قطعة جاهزة أدناه، فصفحة التصميم تكتبها لك على تيشيرت أو هودي أو كوب، والسعر يظهر قبل السلة.",
            en: "One word that says a lot, and looks strong in Arabic calligraphy. If no ready-made piece appears below, the design page writes it for you on a t-shirt, hoodie or mug, with the price shown before the cart.",
          },
        ],
      },
    ],
    seoDescription: {
      ar: "خلاص تعني كفى أو انتهى أو اتفقنا، وفي الفصحى النجاة. اعرف النطق، والمرادفات، وأمثلة، وكيف تفرّق النبرة بين المعاني.",
      en: "Khalas means “enough”, “it’s done” or “okay, settled”; formally, deliverance. Pronunciation, synonyms, examples and how tone changes the meaning.",
    },
    seoTitle: {
      ar: "معنى كلمة خلاص ومرادفاتها | شيرتات",
      en: "Khalas Meaning in Arabic: Enough, Done, Stop | Shirtat",
    },
  },
  {
    empty: {
      ar: "لا قطعة جاهزة تحمل «ما شاء الله» الآن. صفحة التصميم تكتبها بالخط العربي على تيشيرت أو هودي أو كوب.",
      en: "No ready-made piece uses “mashallah” right now. The design page can write it in Arabic calligraphy on a t-shirt, hoodie or mug.",
    },
    h1: { ar: "ماذا تعني ما شاء الله؟", en: "What does mashallah mean?" },
    intro: [
      {
        ar: "ما شاء الله تعني «ما أراده الله». تُقال عند الإعجاب بشيء حسن قائم، كطفل أو بيت جديد أو نجاح أو تخرّج، نسبةً للفضل إلى الله، وفي العرف دفعًا للعين. هي لما هو موجود الآن، لا لما سيأتي، ويقولها كثيرون في أحاديثهم اليومية.",
        en: "Mashallah, ما شاء الله, means “what God has willed”. People say it when they admire something good that already exists, such as a baby, a new home, a graduation or someone’s success, to credit God and, by custom, to guard against the evil eye. It is for what is here now, not for the future.",
      },
      {
        ar: "النطق: ما شاء الله، وmaa-SHAA-allah باللاتينية. وتُكتب mashallah أو masha’Allah أو ma sha Allah، وبالفرنسية machallah. وردت العبارة في سورة الكهف، الآية 39: «ما شاء الله لا قوة إلا بالله».",
        en: "Pronunciation: maa-SHAA-allah. It is written mashallah, masha’Allah, ma sha Allah, and machallah in French. The phrase is in Quran 18:39: “what God has willed; there is no power but with God”.",
      },
    ],
    links: [
      {
        href: "/design",
        label: {
          ar: "اكتب «ما شاء الله» بالخط العربي",
          en: "Write mashallah in Arabic calligraphy",
        },
      },
      { href: "/glossary/inshallah", label: { ar: "إن شاء الله", en: "Inshallah" } },
      { href: "/collections/baby", label: { ar: "ملابس الرضّع", en: "Baby pieces" } },
      {
        href: "/collections/occasions",
        label: { ar: "قطع للمناسبات", en: "Occasion and celebration pieces" },
      },
      { href: "/glossary", label: { ar: "معجم العبارات", en: "Phrase glossary" } },
    ],
    match: { kind: "needles", needles: ["mashallah", "masha'allah", "ما شاء الله", "ماشاء الله"] },
    path: "/glossary/mashallah",
    sections: [
      {
        heading: { ar: "متى تُقال ما شاء الله؟", en: "When do you say mashallah?" },
        paragraphs: [
          {
            ar: "عند رؤية طفل جميل، أو بيت جديد، أو سماع خبر نجاح أو تخرّج، أو الإعجاب بإنجاز أحد. ويُقال معها أحيانًا «تبارك الله» بالمعنى القريب نفسه.",
            en: "When you see a lovely baby, visit a new home, hear news of a graduation or a success, or admire someone’s achievement. Tabarak Allah (تبارك الله) is sometimes said alongside it, with a close meaning.",
          },
        ],
      },
      {
        heading: {
          ar: "هل ما شاء الله عبارة عربية أم إسلامية؟",
          en: "Is mashallah Arabic or Muslim?",
        },
        paragraphs: [
          {
            ar: "هي عبارة عربية استعمالها إسلامي في الأصل، وأكثر من يقولها المسلمون. وانتقلت إلى لغات المسلمين الأخرى، كالتركية (maşallah) والأردية والفارسية.",
            en: "It is an Arabic phrase with Islamic roots, and Muslims are the ones who say it most. It has also passed into the languages of Muslim communities, such as Turkish (maşallah), Urdu and Persian.",
          },
        ],
      },
      {
        heading: { ar: "ما شاء الله وإن شاء الله", en: "Mashallah and inshallah" },
        paragraphs: [
          {
            ar: "إن شاء الله لما سيأتي. ما شاء الله لما هو حسن الآن.",
            en: "Inshallah is for what is coming. Mashallah is for what is already good.",
          },
        ],
      },
      {
        heading: { ar: "العين وعبارة ما شاء الله", en: "The evil eye, and mashallah" },
        paragraphs: [
          {
            ar: "في العادة تُقال أيضًا لنسبة الفضل إلى الله، ودفعًا للإصابة بالعين. هذا عرف واسع، لا حكمًا نفتي به هنا.",
            en: "In custom it is also said to credit God for the good thing, and against the evil eye. That is a widespread custom, not a ruling given on this page.",
          },
        ],
      },
      {
        heading: { ar: "كيف تردّ على ما شاء الله؟", en: "How do you reply to mashallah?" },
        paragraphs: [
          {
            ar: "من الردود المألوفة: «الله يبارك فيك» أو «جزاك الله خيرًا».",
            en: "Common replies are “Allah yubarik feek” (الله يبارك فيك, “may God bless you”) or “jazak Allah khayran” (جزاك الله خيرًا, “may God reward you”).",
          },
        ],
      },
      {
        heading: { ar: "ما شاء الله على قطعة ملابس", en: "Mashallah on a gift" },
        paragraphs: [
          {
            ar: "عبارة تصلح هدية لمولود جديد أو بيت جديد أو متخرّج، وتبدو أنيقة بالخط العربي. إن لم تجد قطعة جاهزة أدناه، فصفحة التصميم تكتبها لك على تيشيرت أو هودي أو كوب، والسعر يظهر قبل السلة.",
            en: "A fitting phrase for a new baby, a new home or a graduate, and elegant in Arabic calligraphy. If no ready-made piece appears below, the design page writes it for you on a t-shirt, hoodie or mug, with the price shown before the cart.",
          },
        ],
      },
    ],
    seoDescription: {
      ar: "ما شاء الله تعني ما أراده الله، وتُقال لشيء حسن قائم. اعرف متى تُقال، والفرق عن إن شاء الله، وعلاقتها بالعين، وكيف تردّ عليها.",
      en: "Mashallah means “what God has willed” and is said about something already good. When to say it, how it differs from inshallah, and how to reply.",
    },
    seoTitle: {
      ar: "معنى ما شاء الله ومتى تُقال | شيرتات",
      en: "Mashallah Meaning & When to Say It | Shirtat",
    },
  },
];
