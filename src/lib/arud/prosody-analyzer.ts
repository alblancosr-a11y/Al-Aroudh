import { BUHOOR } from "./buhoor-data";

/** نتيجة التحليل */
export interface AnalysisResult {
  detectedBahr: string | null;
  bahrName: string | null;
  confidence: number;
  isValid: boolean;
  notes: string[];
}

/** نتيجة الفحص المباشر */
export interface LiveCheckResult {
  onTrack: boolean;
  mismatchAt: number | null;
  userPattern: string;
  bestExpected: string;
}

/** تحويل التفعيلة إلى نمط /٥ */
function tafeelaToPattern(t: string): string {
  const map: Record<string, string> = {
    "فعولن": "/٥/٥",
    "فعول": "/٥/",
    "مفاعيلن": "/٥//٥/٥",
    "مفاعلن": "/٥//٥/",
    "مفاعيلُ": "/٥//٥/",
    "فاعلاتن": "/٥/٥/٥",
    "فاعلاتُ": "/٥/٥/",
    "فاعلن": "/٥/٥",
    "مستفعلن": "/٥/٥/٥/٥",
    "مستفعلُ": "/٥/٥/٥/",
    "مفتعلن": "///٥/٥",
    "مستفْلِنُ": "/٥//٥/",
    "متفاعلن": "//٥/٥/٥",
    "متفعلن": "///٥/٥",
    "مفاعلتن": "/٥/٥//٥",
    "فَعَلُ": "///",
    "فعِلُن": "//٥/",
  };
  return map[t.trim()] || "/٥";
}

/** تحويل نمط التفعيلات إلى نمط مقارنة */
export function computeBahrPattern(tafaelat: string[]): string {
  return tafaelat.map(tafeelaToPattern).join("");
}

/** حساب الأنماط المشتقة من الزحافات والعلل */
export function computeBahrVariantPatterns(
  tafaelat: string[],
  zihafat: { effect: string; resultName?: string }[],
  _ilal: { effect: string; resultName?: string }[]
): string[] {
  const patterns: string[] = [];
  const base = computeBahrPattern(tafaelat);
  
  // Generate simple variants by applying zihafat
  for (const z of zihafat) {
    if (z.resultName) {
      // Simple approach: create a variant with slight modifications
      const variant = base.replace(/٥$/, "/");
      if (variant !== base) patterns.push(variant);
    }
  }
  
  // Add some common variants
  const shortBase = base.slice(0, -2);
  if (shortBase.length > 4) patterns.push(shortBase);
  const shorterBase = base.slice(0, -4) + "/";
  if (shorterBase.length > 4) patterns.push(shorterBase);
  
  return patterns.filter((p, i, a) => a.indexOf(p) === i);
}

/** تحويل نص عربي إلى نمط العروض */
export function syllabify(text: string): string {
  // إزالة التشكيل
  const cleaned = text.replace(/[\u064B-\u065F\u0670]/g, "");
  
  // تحديد الحروف المتحركة والساكنة
  let pattern = "";
  const chars = [...cleaned];
  
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    // تجاهل المسافات وعلامات الترقيم
    if (/[\s\-–—…·٭✦.*_,،؛:!؟?()«»\[\]{}]/.test(ch)) continue;
    
    // حرف عربي
    if (/[\u0621-\u064A]/.test(ch)) {
      // الشدة تُحسب كحرف واحد متحرك
      if (ch === "ّ") continue;
      
      // التحقق من وجود حركة على الحرف
      const next = chars[i + 1];
      if (next && /[\u064B-\u065F\u0670]/.test(next)) {
        pattern += "/"; // متحرك
      } else if (next === "ّ") {
        pattern += "/"; // مشدد = متحرك
      } else {
        // إذا كان الحرف التالي حرف عربي (وليس حركة)، فالحرف الحالي متحرك
        // إذا كان الحرف التالي مسافة أو نهاية، فالحرف الحالي ساكن
        const afterNext = i + 1 < chars.length ? chars[i + 1] : null;
        if (afterNext && /[\u0621-\u064A]/.test(afterNext) && afterNext !== "ّ") {
          pattern += "/"; // متحرك (لأن بعده حرف)
        } else if (afterNext === null || /[\s\-–—…·٭✦.*_,،؛:!؟?()«»\[\]{}]/.test(afterNext)) {
          pattern += "٥"; // ساكن (نهاية كلمة أو آخر حرف)
        } else {
          pattern += "/"; // متحرك افتراضي
        }
      }
    }
  }
  
  return pattern;
}

/** تحويل إلى الكتابة العروضية */
export function toProsodyWriting(text: string): string {
  let result = text;
  
  // إزالة التشكيل أولاً ثم إعادة تشكيل عروضياً
  result = result.replace(/[\u064B-\u065F\u0670]/g, "");
  
  // إزالة التاء المربوطة المكتوبة هاء
  result = result.replace(/ة/g, "ه");
  
  // إزالة التنوين
  result = result.replace(/[\u064B-\u0650]/g, "");
  
  // الشدة تعتبر حرفاً واحداً
  result = result.replace(/ّ/g, "");
  
  return result;
}

/** كشف البحر من النمط */
export function detectBahr(text: string): AnalysisResult {
  const pattern = syllabify(text);
  const notes: string[] = [];
  
  if (pattern.length < 4) {
    return {
      detectedBahr: null,
      bahrName: null,
      confidence: 0,
      isValid: false,
      notes: ["النص قصير جداً لتحديد البحر"],
    };
  }
  
  let bestBahr: string | null = null;
  let bestName: string | null = null;
  let bestScore = 0;
  
  for (const bahr of BUHOOR) {
    const bahrPattern = computeBahrPattern(bahr.tafaelat);
    
    // مقارنة مباشرة
    const score = comparePatterns(pattern, bahrPattern);
    if (score > bestScore) {
      bestScore = score;
      bestBahr = bahr.id;
      bestName = bahr.name;
    }
    
    // مقارنة مع نصف البحر (الشطر الأول)
    const halfPattern = bahrPattern.slice(0, Math.ceil(bahrPattern.length / 2));
    const halfScore = comparePatterns(pattern, halfPattern);
    if (halfScore > bestScore) {
      bestScore = halfScore;
      bestBahr = bahr.id;
      bestName = bahr.name;
    }
    
    // مقارنة مع المتغيرات
    const variants = computeBahrVariantPatterns(
      bahr.tafaelat,
      bahr.zihafat,
      bahr.ilal
    );
    for (const v of variants) {
      const vScore = comparePatterns(pattern, v);
      if (vScore > bestScore) {
        bestScore = vScore;
        bestBahr = bahr.id;
        bestName = bahr.name;
      }
    }
  }
  
  const confidence = Math.min(Math.round(bestScore), 100);
  const isValid = confidence >= 50;
  
  if (confidence < 30) {
    notes.push("ثقة منخفضة — تأكد من التشكيل والنص");
  }
  if (confidence >= 30 && confidence < 60) {
    notes.push("قد يكون هناك زحاف أو علة");
  }
  
  return {
    detectedBahr: bestBahr,
    bahrName: bestName,
    confidence,
    isValid,
    notes,
  };
}

/** مقارنة نمطين وإرجاع نسبة التطابق */
function comparePatterns(user: string, expected: string): number {
  const len = Math.min(user.length, expected.length);
  if (len === 0) return 0;
  
  let matches = 0;
  for (let i = 0; i < len; i++) {
    if (user[i] === expected[i]) matches++;
  }
  
  // تقليل الدرجة لاختلاف الطول
  const lengthPenalty = Math.abs(user.length - expected.length) / Math.max(user.length, expected.length);
  return Math.max(0, ((matches / Math.max(user.length, expected.length)) * 100) * (1 - lengthPenalty));
}

/** فحص مباشر: مقارنة نمط المستخدم مع الأنماط المسموحة */
export function checkLivePositional(
  userPattern: string,
  allowedPatterns: string[]
): LiveCheckResult {
  if (!userPattern || allowedPatterns.length === 0) {
    return {
      onTrack: false,
      mismatchAt: null,
      userPattern,
      bestExpected: allowedPatterns[0] || "",
    };
  }
  
  // محاولة مطابقة مع كل نمط مسموح
  let bestExpected = allowedPatterns[0];
  let bestMatch = false;
  let bestMismatchAt: number | null = null;
  
  for (const expected of allowedPatterns) {
    const result = matchPatterns(userPattern, expected);
    if (result.match && !bestMatch) {
      return {
        onTrack: true,
        mismatchAt: null,
        userPattern,
        bestExpected: expected,
      };
    }
    if (!bestMatch) {
      if (bestMismatchAt === null || (result.mismatchAt !== null && result.mismatchAt > (bestMismatchAt ?? 0))) {
        bestMismatchAt = result.mismatchAt;
        bestExpected = expected;
      }
    }
  }
  
  return {
    onTrack: false,
    mismatchAt: bestMismatchAt,
    userPattern,
    bestExpected,
  };
}

function matchPatterns(user: string, expected: string): { match: boolean; mismatchAt: number | null } {
  const len = Math.max(user.length, expected.length);
  for (let i = 0; i < len; i++) {
    const u = user[i] || "";
    const e = expected[i] || "";
    if (u !== e) {
      return { match: false, mismatchAt: i };
    }
  }
  return { match: true, mismatchAt: null };
}
