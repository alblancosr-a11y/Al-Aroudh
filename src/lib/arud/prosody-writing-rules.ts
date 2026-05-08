export interface ProsodyRuleExample {
  original: string;
  prosody: string;
  note?: string;
}

export interface ProsodyExercise {
  word: string;
  question: string;
  correctAnswer: string;
  hint: string;
}

export interface ProsodyRule {
  id: string;
  arabicTitle: string;
  order: number;
  explanation: string;
  examples: ProsodyRuleExample[];
  exercises: ProsodyExercise[];
}

export const PROSODY_WRITING_RULES: ProsodyRule[] = [
  {
    id: "intro",
    arabicTitle: "مقدمة في الكتابة العروضية",
    order: 0,
    explanation:
      "الكتابة العروضية هي طريقة كتابة خاصة يستخدمها علماء العروض لتحليل الشعر.\n\nالقاعدة الأساسية: كل حرف يُنطق يُكتب، وكل حرف لا يُنطق لا يُكتب.\n\nمثال: «كَتَبَ» تُكتب عروضياً «كتب» — لأننا ننطق الحروف الأساسية فقط.",
    examples: [
      { original: "كِتَابٌ", prosody: "كِتابُنْ", note: "التنوين يُكتب نوناً ساكنة" },
      { original: "عَلَماً", prosody: "علمن", note: "تنوين الفتح يصبح نوناً" },
    ],
    exercises: [],
  },
  {
    id: "hamza_wasl",
    arabicTitle: "همزة الوصل",
    order: 1,
    explanation:
      "همزة الوصل: هي همزة تُنطق في بدء الكلام وتسقط في درجه.\n\nفي الكتابة العروضية تُحذف همزة الوصل دائماً لأنها لا تُنطق في الوصل.\n\nتأتي همزة الوصل في:\n- أل التعريف: الرجل ← لرجل\n- الأفعال الماضية الخماسية والسداسية: انطلق ← نطلق\n- أمر الثلاثي: اكتب ← كتب",
    examples: [
      { original: "الشِّعْرُ", prosody: "شعرُ", note: "حذف أل" },
      { original: "انْطَلَقَ", prosody: "نطلق", note: "حذف همزة وصل الفعل الخماسي" },
      { original: "اكْتُبْ", prosody: "كتب", note: "حذف همزة وصل أمر الثلاثي" },
    ],
    exercises: [
      { word: "الكتابُ", question: "اكتب «الكتابُ» عروضياً", correctAnswer: "لكتابُ", hint: "أل التعريف → همزة وصل تُحذف" },
      { word: "استخرجَ", question: "اكتب «استخرجَ» عروضياً", correctAnswer: "ستخرج", hint: "همزة وصل السداسية تُحذف" },
      { word: "ابنُ", question: "اكتب «ابنُ» عروضياً", correctAnswer: "بنُ", hint: "همزة وصل في ابن" },
    ],
  },
  {
    id: "hamza_qat",
    arabicTitle: "همزة القطع",
    order: 2,
    explanation:
      "همزة القطع: هي همزة تُنطق دائماً في بدء الكلام ووسطه.\n\nفي الكتابة العروضية تُثبت همزة القطع لأنها تُنطق.\n\nتأتي همزة القطع في:\n- الأسماء: أحمد، إبراهيم\n- الأفعال الماضية الرباعية: أَرْسَلَ\n- أمر الرباعي: أَرْسِلْ\n- جميع الحروف: إنَّ، أنَّ، إلى",
    examples: [
      { original: "أَحْمَدُ", prosody: "أحمدُ", note: "همزة قطع تُثبت" },
      { original: "إِنَّ", prosody: "إنَّ", note: "همزة قطع في الحرف" },
      { original: "أَرْسَلَ", prosody: "أرسل", note: "همزة قطع في الرباعي" },
    ],
    exercises: [
      { word: "أَكَلَ", question: "اكتب «أَكَلَ» عروضياً", correctAnswer: "أكل", hint: "همزة قطع في الفعل الماضي" },
      { word: "إِبْرَاهِيمُ", question: "اكتب «إِبْرَاهِيمُ» عروضياً", correctAnswer: "إبراهيمُ", hint: "همزة قطع في الاسم" },
    ],
  },
  {
    id: "tanwin_fath",
    arabicTitle: "تنوين الفتح",
    order: 3,
    explanation:
      "تنوين الفتح يُكتب في الكتابة العروضية نوناً ساكنة مضافة إلى الكلمة.\n\nالقاعدة: التنوين بجميع أنواعه يتحول إلى نون ساكنة.\n\nأمثلة:\n- كتاباً ← كتابن\n- قلماً ← قلمن\n- رجلاً ← رجلن",
    examples: [
      { original: "كِتَاباً", prosody: "كتابن", note: "تنوين فتح → نون ساكنة" },
      { original: "عَلَماً", prosody: "علمن", note: "تنوين فتح → نون ساكنة" },
    ],
    exercises: [
      { word: "بَيْتاً", question: "اكتب «بَيْتاً» عروضياً", correctAnswer: "بيتن", hint: "تنوين الفتح يصبح نوناً" },
      { word: "قَلَماً", question: "اكتب «قَلَماً» عروضياً", correctAnswer: "قلمن", hint: "تنوين الفتح → نون" },
      { word: "نَهْراً", question: "اكتب «نَهْراً» عروضياً", correctAnswer: "نهْرن", hint: "تنوين الفتح" },
    ],
  },
  {
    id: "tanwin_damm_kasr",
    arabicTitle: "تنوين الضم والكسر",
    order: 4,
    explanation:
      "تنوين الضم والكسر يُكتبان في الكتابة العروضية نوناً ساكنة.\n\nمثل تنوين الفتح، كل أنواع التنوين تصبح نوناً ساكنة.\n\nأمثلة:\n- كتابٌ ← كتابن\n- كتابٍ ← كتابن\n- قلمٌ ← قلمُن (قد يثبت التنوين)",
    examples: [
      { original: "كِتَابٌ", prosody: "كتابن", note: "تنوين ضم → نون ساكنة" },
      { original: "كِتَابٍ", prosody: "كتابن", note: "تنوين كسر → نون ساكنة" },
    ],
    exercises: [
      { word: "قَلَمٌ", question: "اكتب «قَلَمٌ» عروضياً", correctAnswer: "قلمُن", hint: "تنوين الضم" },
      { word: "رَجُلٍ", question: "اكتب «رَجُلٍ» عروضياً", correctAnswer: "رجلِن", hint: "تنوين الكسر" },
    ],
  },
  {
    id: "shadda",
    arabicTitle: "الحرف المشدد",
    order: 5,
    explanation:
      "الحرف المشدد (الذي عليه شدة ّ) يُكتب في الكتابة العروضية حرفين:\n- الأول ساكن\n- الثاني متحرك\n\nمثال: «شَدَّ» ← «شَدْدَ» (شين فتحة، دال ساكنة، دال فتحة)\n\nمثال: «عَلَّ» ← «عَلْلَ»",
    examples: [
      { original: "شَدَّةٌ", prosody: "شدْدَتُن", note: "الدال المشددة تصبح دالين" },
      { original: "رَجَّعَ", prosody: "رجْجَعَ", note: "الجيم المشددة تصبح جيمين" },
    ],
    exercises: [
      { word: "حَقَّ", question: "اكتب «حَقَّ» عروضياً", correctAnswer: "حقْقَ", hint: "القاف المشددة = قافين" },
      { word: "مُرَتَّلٌ", question: "اكتب «مُرَتَّلٌ» عروضياً", correctAnswer: "مُرَتْتَلُن", hint: "التاء المشددة = تاءين" },
    ],
  },
  {
    id: "taa_marbouta",
    arabicTitle: "التاء المربوطة",
    order: 6,
    explanation:
      "التاء المربوطة (ة) في الكتابة العروضية:\n- إذا نُطقت تاءً (في الوقف أو الوصل) تُكتب تاءً: حياة ← حيوه (مع الإمالة) أو حياة\n- إذا نُطقت هاءً تُكتب هاءً\n\nالقاعدة العامة: التاء المربوطة تُكتب حسب النطق.",
    examples: [
      { original: "مَدْرَسَةٌ", prosody: "مدرستُن", note: "التاء المربوطة تُنطق تاءً" },
      { original: "حَيَاةُ", prosody: "حيوهُ", note: "قد تُنطق هاءً في بعض اللهجات" },
    ],
    exercises: [
      { word: "كَلِمَةٌ", question: "اكتب «كَلِمَةٌ» عروضياً", correctAnswer: "كلمتُن", hint: "التاء المربوطة → تاء" },
    ],
  },
  {
    id: "alif_maqsura",
    arabicTitle: "الألف المقصورة",
    order: 7,
    explanation:
      "الألف المقصورة (ى) تُكتب في الكتابة العروضية ألفاً ممدودة (ا).\n\nمثال: «مُوسَى» ← «مُوسَا»\nمثال: «عَلَى» ← «عَلَا»\n\nكذلك الألف اللينة في آخر الكلمة إذا وقعت بعد ياء تُكتب ياءً.",
    examples: [
      { original: "مُوسَى", prosody: "موسا", note: "الألف المقصورة ← ألف" },
      { original: "مُصْطَفَى", prosody: "مصطفى", note: "تبقى ألفاً" },
    ],
    exercises: [
      { word: "عَلَى", question: "اكتب «عَلَى» عروضياً", correctAnswer: "علا", hint: "الألف المقصورة → ألف" },
      { word: "إِلَى", question: "اكتب «إِلَى» عروضياً", correctAnswer: "إِلا", hint: "الألف المقصورة" },
    ],
  },
  {
    id: "madda",
    arabicTitle: "ألف المدّ والهمزة الممدودة",
    order: 8,
    explanation:
      "ألف المدّ تُكتب في الكتابة العروضية همزة مفتوحة بعدها ألف.\n\nمثال: «الْقُرْآنُ» ← «لقرآنُ»\nمثال: «أَوْرَاقٌ» ← «أوراقُن»",
    examples: [
      { original: "آمَنَ", prosody: "أامن", note: "ألف المد → همزة + ألف" },
      { original: "آخِرٌ", prosody: "أاخرُن", note: "ألف المد → همزة + ألف" },
    ],
    exercises: [
      { word: "آدَمُ", question: "اكتب «آدَمُ» عروضياً", correctAnswer: "أادمُ", hint: "ألف المد = همزة + ألف" },
    ],
  },
  {
    id: "tafkheem",
    arabicTitle: "إشباع الحركات",
    order: 9,
    explanation:
      "إشباع الحركة: هو إشباع حركة الحرف بحيث تنشأ حرف مدّ من جنس الحركة.\n\n- الفتحة ← ألف لينة: «لَ» ← «لا»\n- الضمة ← واو: «لُ» ← «لو»\n- الكسرة ← ياء: «لِ» ← «لي»\n\nهذا يكثر في القوافي والقصر الشعري.",
    examples: [
      { original: "مِنَ الْبَيْتِ", prosody: "من لبيتِ", note: "إشباع الكسرة → ياء" },
      { original: "فِي", prosody: "فِي", note: "الكسرة المشبعة → ياء" },
    ],
    exercises: [
      { word: "إِلَى اللَّهِ", question: "اكتب «إِلَى اللَّهِ» عروضياً", correctAnswer: "إِلا لاهِ", hint: "إشباع الكسرة في الله" },
    ],
  },
  {
    id: "review",
    arabicTitle: "مراجعة شاملة",
    order: 10,
    explanation:
      "لنراجع القواعد الأساسية للكتابة العروضية:\n\n١. همزة الوصل تُحذف: الشعرُ ← شعرُ\n٢. همزة القطع تُثبت: أحمدُ ← أحمدُ\n٣. التنوين → نون ساكنة: كتاباً ← كتابن\n٤. الشدة → حرفان: شدَّ ← شدْدَ\n٥. التاء المربوطة → حسب النطق\n٦. الألف المقصورة ← ألف: موسى ← موسا\n٧. ألف المد ← همزة + ألف: آمن ← أامن",
    examples: [
      { original: "الْمُسْتَقِرَّةُ", prosody: "لمستقرْرَتُ", note: "حذف أل + فك الشدة" },
      { original: "إِنَّ شَاءَ اللَّهُ", prosody: "إنْ شاءَ لاهُ", note: "تطبيق عدة قواعد" },
    ],
    exercises: [
      { word: "الْمُسْتَشَارُ", question: "اكتب عروضياً", correctAnswer: "لمستشارُ", hint: "حذف همزة الوصل" },
      { word: "شَدَّادَةٌ", question: "اكتب عروضياً", correctAnswer: "شدْدادَتُن", hint: "فك الشدة + تنوين + تاء مربوطة" },
      { word: "قَرَّأَ", question: "اكتب عروضياً", correctAnswer: "قرْرَأَ", hint: "فك الشدة" },
    ],
  },
];
