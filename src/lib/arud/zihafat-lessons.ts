/**
 * بيانات دروس الزحافات والعلل
 * Zihāfāt & ʿIlal Lesson Data
 *
 * Every rule includes: tafʿīlah transformation, real word examples,
 * rhythmic symbol mapping, and interactive exercises.
 * No poetic fragments — only tafʿīlah-level transformations.
 */

// ═══════════════════════════════════════════
//  TYPES
// ═══════════════════════════════════════════

export interface TafeelahExample {
  name: string;
  pattern: string;
  letters: string;
}

export interface TransformHighlight {
  position: number;
  type: "deleted" | "changed" | "added";
  beforeSymbol?: string;
  afterSymbol?: string;
  description: string;
}

export interface WordExample {
  before: string;
  after: string;
  explanation: string;
}

export interface ZihafExercise {
  type: "multiple_choice" | "fill_pattern" | "identify_name" | "true_false";
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface ZihafLesson {
  id: string;
  name: string;
  type: "intro_zihaf" | "intro_ilal" | "zihaf" | "ilal" | "review";
  order: number;
  shortExplanation: string;
  fullExplanation: string;
  beforeTafeelah?: TafeelahExample;
  afterTafeelah?: TafeelahExample;
  highlights?: TransformHighlight[];
  wordExample?: WordExample;
  exercises: ZihafExercise[];
}

// ═══════════════════════════════════════════
//  LESSON DATA
// ═══════════════════════════════════════════

export const ZIHAFAT_ILAL_LESSONS: ZihafLesson[] = [

  // ─── INTRODUCTION TO ZIHAFAT ───
  {
    id: "intro_zihaf",
    name: "مقدمة الزحافات",
    type: "intro_zihaf",
    order: 0,
    shortExplanation: "الزحافات هي تغييرات تطرأ على التفعيلة بخصوص الأسباب",
    fullExplanation: `الزحاف هو كل تغيير يطرأ على التفعيلة بإسقاط حرف أو إسكان متحرك أو غير ذلك مما يختص بالأسباب (مقاطع /0 أو //).

أنواع الزحاف:
• زحاف مفرد: تغيير واحد في التفعيلة (الخبن، الطي، القبض، الكف، الإضمار، العصب)
• زحاف مزدوج: تغييران معاً (الخبل = خبن + طي)

الفرق بين الزحاف والعلة:
• الزحاف: يختص بالأسباب (مقاطع قصيرة)
• العلة: تختص بالأوتاد (مقاطع طويلة)

الزحاف قد يحدث أو لا يحدث — الشاعر حر في استخدامه.
لكن إذا استُخدم الزحاف في تفعيلة واحدة، يجب استخدامه في كل التفعيلات المماثلة في نفس البيت.`,
    exercises: [
      {
        type: "multiple_choice",
        question: "ما الفرق الأساسي بين الزحاف والعلة؟",
        options: ["الزحاف يختص بالأسباب والعلة بالأوتاد", "الزحاف يختص بالأوتاد والعلة بالأسباب", "لا فرق بينهما", "الزحاف يزيد حروفاً والعلة تحذفها"],
        correctAnswer: "الزحاف يختص بالأسباب والعلة بالأوتاد",
        explanation: "الزحاف يختص بالمقاطع القصيرة (الأسباب) بينما العلة تختص بالمقاطع الطويلة (الأوتاد)",
      },
      {
        type: "true_false",
        question: "الزحاف إلزامي في كل بيت شعر",
        correctAnswer: "خطأ",
        explanation: "الزحاف جائز وليس واجباً — الشاعر حر في استخدامه",
      },
    ],
  },

  // ─── 1. الخَبْن (Khabn) ───
  {
    id: "khabn",
    name: "الخَبْن",
    type: "zihaf",
    order: 1,
    shortExplanation: "حذف الثاني الساكن من التفعيلة",
    fullExplanation: `الخَبْن هو حذف الحرف الثاني الساكن من السبب الخفيف (مقطع /0) فيتحول إلى وتد مفروق (مقطع //).

يُسمّى خبناً لأنه يُخبّن (يُضعّف) التفعيلة بحذف أحد حروفها.

مثال التحول:
مستفعلن ← متفعلن
/0/0//0 ← //0//0

الحرف المحذوف هو السين (الثاني الساكن) من «مُسْتَفْعِلُن» فتصبح «مُتَفْعِلُن».

الخبن يحدث في:
• مستفعلن → متفعلن (بحر البسيط، الرجز)
• فاعلاتن → فاعاتن (بحر الرمل، المديد)
• فاعلن → فعِلن (بحر المتدارك)`,
    beforeTafeelah: { name: "مستفعلن", pattern: "/0/0//0", letters: "مُسْتَفْعِلُن" },
    afterTafeelah: { name: "متفعلن", pattern: "//0//0", letters: "مُتَفْعِلُن" },
    highlights: [
      { position: 1, type: "deleted", beforeSymbol: "0", description: "السين الساكنة محذوفة" },
    ],
    wordExample: {
      before: "مُسْتَخْرَجٌ",
      after: "مُتَخْرَجٌ",
      explanation: "حُذفت السين الساكنة (الثاني الساكن) فتحول المستخرج إلى المتخرج",
    },
    exercises: [
      {
        type: "multiple_choice",
        question: "ما نتيجة الخبن على مستفعلن؟",
        options: ["متفعلن", "مفتعلن", "فاعلن", "مستفعلُ"],
        correctAnswer: "متفعلن",
        explanation: "الخبن يحذف الثاني الساكن (السين) من مستفعلن فتصبح متفعلن",
      },
      {
        type: "fill_pattern",
        question: "أكمل نمط متفعلن بعد الخبن:",
        correctAnswer: "//0//0",
        explanation: "الحرف الثاني (0) حُذف فأصبح النمط //0//0 بدلاً من /0/0//0",
      },
      {
        type: "identify_name",
        question: "مستفعلن ← مفتعلن: ما اسم هذه الزحافة؟",
        options: ["الخبن", "الطي", "القبض", "الكف"],
        correctAnswer: "الطي",
        explanation: "هذا الطي وليس الخبن — الطي يحذف الرابع الساكن، الخبن يحذف الثاني",
      },
      {
        type: "true_false",
        question: "الخبن يحذف الحرف الأول من التفعيلة",
        correctAnswer: "خطأ",
        explanation: "الخبن يحذف الحرف الثاني الساكن وليس الأول",
      },
    ],
  },

  // ─── 2. الطيّ (Tayy) ───
  {
    id: "tayy",
    name: "الطيّ",
    type: "zihaf",
    order: 2,
    shortExplanation: "حذف الرابع الساكن من التفعيلة",
    fullExplanation: `الطيّ هو حذف الحرف الرابع الساكن من التفعيلة.

سُمّي طياً لأنه يطوي (يخفي) الحرف الرابع.

مثال التحول:
مستفعلن ← مفتعلن
/0/0//0 ← /0///0

الحرف المحذوف هو التاء (الرابع الساكن) من «مُسْتَفْعِلُن» فتصبح «مُفْتَعِلُن».

الطي يحدث في:
• مستفعلن → مفتعلن (بحر البسيط، الرجز، السريع)
• متفاعلن ← متفاعلن (بحر الكامل - طي مختلف)
• فعولن ← فعولُ (في بحر الطويل)`,
    beforeTafeelah: { name: "مستفعلن", pattern: "/0/0//0", letters: "مُسْتَفْعِلُن" },
    afterTafeelah: { name: "مفتعلن", pattern: "/0///0", letters: "مُفْتَعِلُن" },
    highlights: [
      { position: 3, type: "deleted", beforeSymbol: "0", description: "التاء الساكنة (الرابع) محذوفة" },
    ],
    wordExample: {
      before: "مُسْتَفْتِحٌ",
      after: "مُفْتِحٌ",
      explanation: "حُذفت التاء الساكنة (الرابع) فتحول المستفتح إلى المفتح",
    },
    exercises: [
      {
        type: "multiple_choice",
        question: "ما نتيجة الطي على مستفعلن؟",
        options: ["مفتعلن", "متفعلن", "فاعلن", "مستفعلُ"],
        correctAnswer: "مفتعلن",
        explanation: "الطي يحذف الرابع الساكن (التاء) من مستفعلن فتصبح مفتعلن",
      },
      {
        type: "fill_pattern",
        question: "أكمل نمط مفتعلن بعد الطي:",
        correctAnswer: "/0///0",
        explanation: "الحرف الرابع (0) حُذف من /0/0//0 فأصبح /0///0",
      },
      {
        type: "multiple_choice",
        question: "الفرق بين الخبن والطي هو:",
        options: ["الخبن يحذف الثاني والطي يحذف الرابع", "الخبن يحذف الأول والطي يحذف الآخر", "لا فرق بينهما", "الخبن يزيد والطي ينقص"],
        correctAnswer: "الخبن يحذف الثاني والطي يحذف الرابع",
        explanation: "الخبن يحذف الثاني الساكن والطي يحذف الرابع الساكن — كلاهما من التفعيلة",
      },
    ],
  },

  // ─── 3. القبض (Qabd) ───
  {
    id: "qabd",
    name: "القَبْض",
    type: "zihaf",
    order: 3,
    shortExplanation: "حذف الخامس الساكن من التفعيلة",
    fullExplanation: `القَبْض هو حذف الحرف الخامس الساكن من التفعيلة السباعية.

سُمّي قبضاً لأنه يقبض (يأخذ) الحرف الخامس.

مثال التحول:
مفاعيلن ← مفاعلن
//0/0/0 ← //0//0

الحرف المحذوف هو الياء (الخامس الساكن) من «مُفَاعِيلُن» فتصبح «مُفَاعِلُن».

كذلك:
فعولن ← فعولُ
//0/0 ← //0/`,
    beforeTafeelah: { name: "مفاعيلن", pattern: "//0/0/0", letters: "مُفَاعِيلُن" },
    afterTafeelah: { name: "مفاعلن", pattern: "//0//0", letters: "مُفَاعِلُن" },
    highlights: [
      { position: 4, type: "deleted", beforeSymbol: "0", description: "الياء الساكنة (الخامس) محذوفة" },
    ],
    wordExample: {
      before: "قَتُولُنْ",
      after: "قَتُولُ",
      explanation: "حُذف الخامس الساكن (النون) من فعولن فصارت فعولُ",
    },
    exercises: [
      {
        type: "multiple_choice",
        question: "ما نتيجة القبض على مفاعيلن؟",
        options: ["مفاعلن", "مفاعيلُ", "فاعلن", "فعولن"],
        correctAnswer: "مفاعلن",
        explanation: "القبض يحذف الخامس الساكن من مفاعيلن فتصبح مفاعلن",
      },
      {
        type: "fill_pattern",
        question: "فعولن بعد القبض تصبح فعولُ. ما النمط؟",
        correctAnswer: "//0/",
        explanation: "الخامس الساكن حُذف من //0/0 فأصبح //0/",
      },
    ],
  },

  // ─── 4. الكفّ (Kaff) ───
  {
    id: "kaff",
    name: "الكفّ",
    type: "zihaf",
    order: 4,
    shortExplanation: "حذف السابع الساكن من التفعيلة",
    fullExplanation: `الكفّ هو حذف الحرف السابع الساكن من التفعيلة السباعية.

سُمّي كفاً لأنه يكفّ (يمنع) الحرف الأخير من الظهور.

مثال التحول:
مفاعيلن ← مفاعيلُ
//0/0/0 ← //0/0/

الحرف المحذوف هو النون (السابع الساكن) من «مُفَاعِيلُن» فتصبح «مُفَاعِيلُ».

الفرق بين القبض والكف:
• القبض: يحذف الخامس
• الكف: يحذف السابع`,
    beforeTafeelah: { name: "مفاعيلن", pattern: "//0/0/0", letters: "مُفَاعِيلُن" },
    afterTafeelah: { name: "مفاعيلُ", pattern: "//0/0/", letters: "مُفَاعِيلُ" },
    highlights: [
      { position: 6, type: "deleted", beforeSymbol: "0", description: "النون الساكنة (السابع) محذوفة" },
    ],
    wordExample: {
      before: "مَقَاتِيلُنْ",
      after: "مَقَاتِيلُ",
      explanation: "حُذف السابع الساكن (النون) من المقاتيلن فصارت المقاتيلُ",
    },
    exercises: [
      {
        type: "multiple_choice",
        question: "ما نتيجة الكف على مفاعيلن؟",
        options: ["مفاعيلُ", "مفاعلن", "فاعيلن", "مفاعلُ"],
        correctAnswer: "مفاعيلُ",
        explanation: "الكف يحذف السابع الساكن من مفاعيلن فتصبح مفاعيلُ",
      },
      {
        type: "true_false",
        question: "القبض يحذف السابع والكف يحذف الخامس",
        correctAnswer: "خطأ",
        explanation: "العكس: القبض يحذف الخامس والكف يحذف السابع",
      },
    ],
  },

  // ─── 5. الإضمار (Idhmar) ───
  {
    id: "idhmar",
    name: "الإضمار",
    type: "zihaf",
    order: 5,
    shortExplanation: "إسكان الثاني المتحرك من التفعيلة",
    fullExplanation: `الإضمار هو إسكان الحرف الثاني المتحرك من التفعيلة.

سُمّي إضماراً لأنه يُضمر (يُخفي) حركة الحرف الثاني بإسكانه.

مثال التحول:
متفاعلن ← مُتْفاعلن (يُنطق كمستفعلن)
///0//0 ← /0/0//0

التحويل: الحرف الثاني (ت) كان متحركاً (/) فيصبح ساكناً (0).

النتيجة: متفاعلن المضمورة == مستفعلن في النمط الإيقاعي!`,
    beforeTafeelah: { name: "متفاعلن", pattern: "///0//0", letters: "مُتَفاعِلُن" },
    afterTafeelah: { name: "مُتْفاعلن", pattern: "/0/0//0", letters: "مُتْفاعِلُن" },
    highlights: [
      { position: 1, type: "changed", beforeSymbol: "/", afterSymbol: "0", description: "التاء: من متحرك إلى ساكن" },
    ],
    wordExample: {
      before: "مُتَجَمْعِرٌ",
      after: "مُتْجَمْعِرٌ",
      explanation: "سُكّنت التاء (الثاني المتحرك) فتحول المتجمعر إلى المتجمعر",
    },
    exercises: [
      {
        type: "multiple_choice",
        question: "ماذا يفعل الإضمار؟",
        options: ["يسكّن الثاني المتحرك", "يحذف الثاني الساكن", "يسكّن الخامس المتحرك", "يحذف الرابع الساكن"],
        correctAnswer: "يسكّن الثاني المتحرك",
        explanation: "الإضمار يُسكن الحرف الثاني المتحرك من التفعيلة",
      },
      {
        type: "fill_pattern",
        question: "متفاعلن ///0//0 بعد الإضمار تصبح:",
        correctAnswer: "/0/0//0",
        explanation: "الموضع الثاني تغير من / إلى 0 فأصبح النمط /0/0//0",
      },
    ],
  },

  // ─── 6. العصب (Asab) ───
  {
    id: "asab",
    name: "العصب",
    type: "zihaf",
    order: 6,
    shortExplanation: "إسكان الخامس المتحرك من التفعيلة",
    fullExplanation: `العصب هو إسكان الحرف الخامس المتحرك من التفعيلة.

مثال التحول:
مفاعلتن ← مفاعَلُن
//0///0 ← //0//0

التحويل: الحرف الخامس كان متحركاً (/) فيصبح ساكناً (0).

يحدث في بحر الوافر:
مفاعلتن مفاعلتن فعولن ← مفاعلتن مفاعَلُن فعولن`,
    beforeTafeelah: { name: "مفاعلتن", pattern: "//0///0", letters: "مُفَاعَلَتُن" },
    afterTafeelah: { name: "مفاعَلُن", pattern: "//0//0", letters: "مُفَاعَلُن" },
    highlights: [
      { position: 4, type: "changed", beforeSymbol: "/", afterSymbol: "0", description: "الخامس: من متحرك إلى ساكن" },
    ],
    wordExample: {
      before: "مُفَاعَلَتُنْ",
      after: "مُفَاعَلُنْ",
      explanation: "سُكّن الخامس المتحرك فتحولت مفاعلتن إلى مفاعلن",
    },
    exercises: [
      {
        type: "multiple_choice",
        question: "ما نتيجة العصب على مفاعلتن؟",
        options: ["مفاعَلُن", "مفاعلن", "مفاعيلن", "فاعلتن"],
        correctAnswer: "مفاعَلُن",
        explanation: "العصب يسكن الخامس المتحرك من مفاعلتن فتصبح مفاعلن",
      },
      {
        type: "identify_name",
        question: "إسكان الخامس المتحرك يسمّى:",
        options: ["العصب", "الإضمار", "القبض", "الكف"],
        correctAnswer: "العصب",
        explanation: "العصب هو إسكان الخامس المتحرك، بينما الإضمار هو إسكان الثاني المتحرك",
      },
    ],
  },

  // ─── 7. الخبل (Khabal) = خبن + طي ───
  {
    id: "khabal",
    name: "الخَبَل",
    type: "zihaf",
    order: 7,
    shortExplanation: "الخبن والطي معاً: حذف الثاني والرابع الساكنين",
    fullExplanation: `الخبل هو زحاف مزدوج يجمع بين الخبن والطي:
• الخبن: حذف الثاني الساكن
• الطي: حذف الرابع الساكن

مثال التحول:
مستفعلن ← فتعلن
/0/0//0 ← ///0/0

الحرفان المحذوفان: السين (الثاني) والتاء (الرابع).`,
    beforeTafeelah: { name: "مستفعلن", pattern: "/0/0//0", letters: "مُسْتَفْعِلُن" },
    afterTafeelah: { name: "فتعلن", pattern: "//0/0", letters: "فُتَعِلُن" },
    highlights: [
      { position: 1, type: "deleted", beforeSymbol: "0", description: "السين (الثاني) محذوفة — خبن" },
      { position: 3, type: "deleted", beforeSymbol: "0", description: "التاء (الرابع) محذوفة — طي" },
    ],
    wordExample: {
      before: "مُسْتَفْتِحٌ",
      after: "فُتَحٌ",
      explanation: "حُذف الثاني (خبن) والرابع (طي) معاً — خبل",
    },
    exercises: [
      {
        type: "multiple_choice",
        question: "الخبل هو اجتماع أي زحافتين؟",
        options: ["الخبن والطي", "القبض والكف", "الإضمار والعصب", "الخبن والقبض"],
        correctAnswer: "الخبن والطي",
        explanation: "الخبل = خبن (حذف الثاني) + طي (حذف الرابع)",
      },
      {
        type: "true_false",
        question: "الخبل يحذف حرفاً واحداً فقط",
        correctAnswer: "خطأ",
        explanation: "الخبل يحذف حرفين: الثاني (خبن) والرابع (طي)",
      },
    ],
  },

  // ─── INTRODUCTION TO ILAL ───
  {
    id: "intro_ilal",
    name: "مقدمة العلل",
    type: "intro_ilal",
    order: 8,
    shortExplanation: "العلل هي تغييرات تطرأ على التفعيلة بخصوص الأوتاد",
    fullExplanation: `العلة هي كل تغيير يطرأ على التفعيلة في آخرها بزيادة أو نقصان أو إسكان.

أنواع العلل:
• علل بالنقص: حذف وتد أو سبب (القطع، البتر، الحذف)
• علل بالزيادة: إضافة حرف (الترفيل، التذييل)
• علل بالتبديل: تغيير حركة (التسبيغ، أعلال التقاء الساكنين)

الفرق الجوهري بين الزحاف والعلة:
• الزحاف: تغيير في السبب — جائز (اختياري)
• العلة: تغيير في الوتد — لازم (إذا حدثت يجب أن تستمر)

العلة تحدث في العروض (آخر الشطر الأول) أو الضرب (آخر الشطر الثاني).`,
    exercises: [
      {
        type: "multiple_choice",
        question: "أين تحدث العلة في البيت الشعري؟",
        options: ["في العروض والضرب", "في أي مكان", "في أول البيت فقط", "في الوسط فقط"],
        correctAnswer: "في العروض والضرب",
        explanation: "العلة تحدث في العروض (نهاية الشطر الأول) أو الضرب (نهاية الشطر الثاني)",
      },
      {
        type: "true_false",
        question: "العلة اختيارية مثل الزحاف",
        correctAnswer: "خطأ",
        explanation: "العلة إذا وقعت في عروض البيت لزمت في كل أبيات القصيدة",
      },
    ],
  },

  // ─── 8. القطع (Qat') ───
  {
    id: "qat",
    name: "القَطْع",
    type: "ilal",
    order: 9,
    shortExplanation: "إسكان المتحرك الأخير وحذف ما بعده",
    fullExplanation: `القطع هو إسكان الحرف المتحرك الأخير من التفعيلة وحذف ما بعده.

مثال التحول:
مفاعلن ← مفاعلْ
//0//0 ← //0/0

كذلك:
فاعلن ← فاعلْ
/0//0 ← /0/0

يحدث في عروض وضرب:
• بحر الطويل: مفاعلن ← مفاعلْ
• بحر البسيط: فاعلن ← فاعلْ
• بحر الرجز: مستفعلن ← مستفعلْ`,
    beforeTafeelah: { name: "مفاعلن", pattern: "//0//0", letters: "مُفَاعِلُن" },
    afterTafeelah: { name: "مفاعلْ", pattern: "//0/0", letters: "مُفَاعِلْ" },
    highlights: [
      { position: 5, type: "deleted", beforeSymbol: "0", description: "آخر الساكن محذوف — قطع" },
    ],
    wordExample: {
      before: "مُفَاعِلُن",
      after: "مُفَاعِلْ",
      explanation: "سُكّن آخر حرف وحُذف النون — قطع",
    },
    exercises: [
      {
        type: "multiple_choice",
        question: "ماذا يفعل القطع؟",
        options: ["يسكّن الأخير ويحذف ما بعده", "يحذف الثاني الساكن", "يسكّن الخامس المتحرك", "يحذف الأول"],
        correctAnswer: "يسكّن الأخير ويحذف ما بعده",
        explanation: "القطع يُسكن المتحرك الأخير ويحذف الساكن الذي يليه",
      },
      {
        type: "identify_name",
        question: "فاعلن ← فاعلْ: ما اسم هذه العلة؟",
        options: ["القطع", "البتر", "الحذف", "القصر"],
        correctAnswer: "القطع",
        explanation: "إسكان آخر المتحرك وحذف ما بعده = قطع",
      },
    ],
  },

  // ─── 9. البتر (Batr) ───
  {
    id: "batr",
    name: "البَتْر",
    type: "ilal",
    order: 10,
    shortExplanation: "القطع + حذف وتد مجموع من التفعيلة",
    fullExplanation: `البتر هو القطع ثم حذف الوتد المجموع الذي قبله.

مثال التحول:
مفاعلن ← فعولن
//0//0 ← //0/0

التحليل:
1. القطع: مفاعلن ← مفاعلْ (إسكان الأخير وحذف ما بعده)
2. حذف الوتد: مفاعلْ ← فعولن

البتر أقوى من القطع لأنه يحذف جزءاً أكبر من التفعيلة.`,
    beforeTafeelah: { name: "مفاعلن", pattern: "//0//0", letters: "مُفَاعِلُن" },
    afterTafeelah: { name: "فعولن", pattern: "//0/0", letters: "فَعُولُن" },
    highlights: [
      { position: 0, type: "deleted", beforeSymbol: "/", description: "جزء محذوف مع الوتد" },
      { position: 1, type: "deleted", beforeSymbol: "0", description: "جزء محذوف مع الوتد" },
    ],
    wordExample: {
      before: "مُفَاعِلُن",
      after: "فَعُولُن",
      explanation: "قُطعت التفعيلة ثم حُذف الوتد المجموع — بتر",
    },
    exercises: [
      {
        type: "multiple_choice",
        question: "البتر هو اجتماع:",
        options: ["القطع + حذف وتد", "الخبن + الطي", "القبض + الكف", "الإضمار + العصب"],
        correctAnswer: "القطع + حذف وتد",
        explanation: "البتر = قطع (إسكان الأخير وحذف ما بعده) + حذف الوتد المجموع",
      },
      {
        type: "true_false",
        question: "البتر أضعف من القطع",
        correctAnswer: "خطأ",
        explanation: "البتر أقوى من القطع لأنه يحذف جزءاً أكبر (قطع + حذف وتد)",
      },
    ],
  },

  // ─── 10. الحذف (Hadhf) ───
  {
    id: "hadhf",
    name: "الحَذْف",
    type: "ilal",
    order: 11,
    shortExplanation: "حذف سبب خفيف من آخر التفعيلة",
    fullExplanation: `الحذف هو إزالة السبب الخفيف (مقطع /0) من آخر التفعيلة.

مثال التحول:
متفاعلن ← متفاعِلُن
///0//0 ← ///0//

السبب الخفيف الأخير (لُن = /0) يُحذف فتبقى التفعيلة أقصر.`,
    beforeTafeelah: { name: "متفاعلن", pattern: "///0//0", letters: "مُتَفاعِلُن" },
    afterTafeelah: { name: "متفاعِلُن", pattern: "///0//", letters: "مُتَفاعِلُ" },
    highlights: [
      { position: 6, type: "deleted", beforeSymbol: "0", description: "السبب الخفيف الأخير محذوف" },
    ],
    wordExample: {
      before: "مُتَجَاوِرُنْ",
      after: "مُتَجَاوِرُ",
      explanation: "حُذف السبب الخفيف الأخير (نون) — حذف",
    },
    exercises: [
      {
        type: "multiple_choice",
        question: "ماذا يحذف «الحذف» من التفعيلة؟",
        options: ["سبب خفيف من الآخر", "الوتد المجموع", "الحرف الأول", "السبب الثقيل"],
        correctAnswer: "سبب خفيف من الآخر",
        explanation: "الحذف يزيل السبب الخفيف (مقطع /0) من نهاية التفعيلة",
      },
    ],
  },

  // ─── 11. القصر (Qasr) ───
  {
    id: "qasr",
    name: "القَصْر",
    type: "ilal",
    order: 12,
    shortExplanation: "إسكان آخر المتحرك في التفعيلة",
    fullExplanation: `القصر هو إسكان الحرف المتحرك الأخير من التفعيلة.

مثال التحول:
مستفعلن ← مستفعلْ (إسكان اللام بدلاً من تحريكها)

القصر يحوّل:
مستفعلُن /0/0/// ← مستفعلْ /0/0//0`,
    beforeTafeelah: { name: "مستفعلن", pattern: "/0/0//0", letters: "مُسْتَفْعِلُن" },
    afterTafeelah: { name: "مستفعلْ", pattern: "/0/0//0", letters: "مُسْتَفْعِلْ" },
    highlights: [
      { position: 6, type: "changed", beforeSymbol: "0", afterSymbol: "0", description: "اللام سُكّنت (قصر)" },
    ],
    wordExample: {
      before: "مُسْتَفْعِلُن",
      after: "مُسْتَفْعِلْ",
      explanation: "سُكّن الأخير — قصر",
    },
    exercises: [
      {
        type: "multiple_choice",
        question: "القصر يعني:",
        options: ["إسكان الأخير", "حذف الثاني", "إسكان الخامس", "حذف الآخر"],
        correctAnswer: "إسكان الأخير",
        explanation: "القصر يُسكن الحرف المتحرك الأخير من التفعيلة",
      },
    ],
  },

  // ─── REVIEW ───
  {
    id: "review",
    name: "مراجعة شاملة",
    type: "review",
    order: 13,
    shortExplanation: "اختبر معرفتك بالزحافات والعلل",
    fullExplanation: `مراجعة شاملة لجميع الزحافات والعلل:

الزحافات المفردة:
• الخبن: حذف الثاني الساكن — مستفعلن ← متفعلن
• الطي: حذف الرابع الساكن — مستفعلن ← مفتعلن
• القبض: حذف الخامس الساكن — مفاعيلن ← مفاعلن
• الكف: حذف السابع الساكن — مفاعيلن ← مفاعيلُ
• الإضمار: إسكان الثاني المتحرك — متفاعلن ← مستفعلن
• العصب: إسكان الخامس المتحرك — مفاعلتن ← مفاعلن

الزحافات المزدوجة:
• الخبل: خبن + طي — مستفعلن ← فتعلن

العلل:
• القطع: إسكان الأخير وحذف ما بعده
• البتر: قطع + حذف وتد
• الحذف: حذف سبب خفيف من الآخر
• القصر: إسكان الأخير`,
    exercises: [
      {
        type: "identify_name",
        question: "مستفعلن ← متفعلن: ما اسم التغيير؟",
        options: ["الخبن", "الطي", "القبض", "القطع"],
        correctAnswer: "الخبن",
        explanation: "حذف الثاني الساكن (السين) = خبن",
      },
      {
        type: "identify_name",
        question: "مستفعلن ← مفتعلن: ما اسم التغيير؟",
        options: ["الطي", "الخبن", "الكف", "الحذف"],
        correctAnswer: "الطي",
        explanation: "حذف الرابع الساكن (التاء) = طي",
      },
      {
        type: "identify_name",
        question: "مفاعيلن ← مفاعلن: ما اسم التغيير؟",
        options: ["القبض", "الكف", "الإضمار", "القصر"],
        correctAnswer: "القبض",
        explanation: "حذف الخامس الساكن = قبض",
      },
      {
        type: "identify_name",
        question: "مفاعيلن ← مفاعيلُ: ما اسم التغيير؟",
        options: ["الكف", "القبض", "الخبن", "الطي"],
        correctAnswer: "الكف",
        explanation: "حذف السابع الساكن = كف",
      },
      {
        type: "identify_name",
        question: "متفاعلن ← /0/0//0 (مستفعلن): ما اسم التغيير؟",
        options: ["الإضمار", "العصب", "القبض", "الطي"],
        correctAnswer: "الإضمار",
        explanation: "إسكان الثاني المتحرك = إضمار",
      },
      {
        type: "identify_name",
        question: "مفاعلتن ← مفاعلن: ما اسم التغيير؟",
        options: ["العصب", "الإضمار", "القبض", "الطي"],
        correctAnswer: "العصب",
        explanation: "إسكان الخامس المتحرك = عصب",
      },
      {
        type: "true_false",
        question: "الخبل = الخبن + الطي",
        correctAnswer: "صحيح",
        explanation: "الخبل هو اجتماع الخبن (حذف الثاني) والطي (حذف الرابع)",
      },
      {
        type: "true_false",
        question: "الزحاف لازم إذا وقع في بيت واحد",
        correctAnswer: "خطأ",
        explanation: "الزحاف جائز — أما العلة فهي اللازمة",
      },
    ],
  },
];
