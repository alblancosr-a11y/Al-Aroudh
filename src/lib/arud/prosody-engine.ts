/**
 * محرك الكتابة العروضية - Prosodic Writing Engine
 * 
 * Converts Arabic text to prosodic writing (الكتابة العروضية),
 * performs syllabification (التقطيع), and compares with meter patterns.
 */

import type { Bahr } from "./buhoor-data";

// ═══════════════════════════════════════════
//  CONSTANTS
// ═══════════════════════════════════════════

const SOLAR_LETTERS = new Set("تثدذرزسشصضطظلن".split(""));

const FATHA = "\u064E";
const DAMMA = "\u064F";
const KASRA = "\u0650";
const SHADDA = "\u0651";
const SUKUN = "\u0652";
const TANWIN_FATH = "\u064B";
const TANWIN_DAMM = "\u064C";
const TANWIN_KASR = "\u064D";
const MADDA_ABOVE = "\u0653";

const ALL_DIACRITICS = new Set([
  FATHA, DAMMA, KASRA, SHADDA, SUKUN,
  TANWIN_FATH, TANWIN_DAMM, TANWIN_KASR, MADDA_ABOVE,
]);
const TANWIN_SET = new Set([TANWIN_FATH, TANWIN_DAMM, TANWIN_KASR]);

export const TAFEELA_PATTERNS: Record<string, string> = {
  "فعولن": "/٥/٥",
  "فعولُ": "/٥//",
  "مفاعيلن": "/٥//٥/٥",
  "مفاعيلُ": "/٥//٥/",
  "مفاعلن": "/٥//٥/",
  "فاعلاتن": "/٥/٥/٥",
  "فاعلاتُ": "/٥/٥/",
  "فاعلن": "/٥/٥",
  "مستفعلن": "/٥/٥/٥/٥",
  "مستفعلُ": "/٥/٥/٥/",
  "مفتعلن": "///٥/٥",
  "متفاعلن": "//٥/٥/٥",
  "متفعلن": "///٥/٥",
  "مفاعلتن": "/٥/٥//٥",
  "فَعَلُ": "///",
  "فعِلُن": "//٥/",
  "مفعولات": "/٥//٥/",
};

const ORTHO_EXCEPTIONS: Array<[string, string]> = [
  ["هؤلاء", "هاؤلاء"],
  ["هذان", "هاذان"],
  ["هذين", "هاذين"],
  ["هذه", "هاذة"],
  ["هذا", "هاذا"],
  ["ذلكما", "ذالكما"],
  ["ذلكم", "ذالكم"],
  ["ذلكن", "ذالكن"],
  ["ذلك", "ذالك"],
  ["الرحمن", "ارحمان"],
  ["الله", "اللاه"],
  ["اللهم", "اللاهم"],
  ["إله", "إلاه"],
  ["طه", "طاها"],
  ["داود", "داوود"],
  ["طاوس", "طاووس"],
  ["لكنه", "لاكنه"],
  ["لكنها", "لاكنها"],
  ["لكنهم", "لاكنهم"],
  ["لكنك", "لاكنك"],
  ["لكن", "لاكن"],
  ["أولو", "ألو"],
  ["أولي", "ألي"],
];

// Sort longest match first
ORTHO_EXCEPTIONS.sort((a, b) => b[0].length - a[0].length);


// ═══════════════════════════════════════════
//  TYPES
// ═══════════════════════════════════════════

export interface PositionResult {
  index: number;
  userChar: string;
  meterChar: string;
  isMatch: boolean;
  type: "match" | "mismatch" | "extra" | "missing";
}

export interface LineResult {
  original: string;
  prosodyWriting: string;
  userPattern: string;
  meterPattern: string;
  positions: PositionResult[];
  isOnMeter: boolean;
  mismatchIndex: number | null;
  matchPercent: number;
  hint: string;
}

export interface ComparisonResult {
  positions: PositionResult[];
  isMatch: boolean;
  mismatchIndex: number | null;
  matchPercent: number;
  bestPattern: string;
}


// ═══════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════

function isArabicLetter(ch: string): boolean {
  const c = ch.charCodeAt(0);
  return c >= 0x0621 && c <= 0x064A;
}

function isDiacritic(ch: string): boolean {
  return ALL_DIACRITICS.has(ch);
}

function stripDiacritics(text: string): string {
  return [...text].filter((ch) => !isDiacritic(ch) && ch !== "\u0640").join("");
}

function isSolarLetter(ch: string): boolean {
  return SOLAR_LETTERS.has(ch);
}

function nextNonDiacritic(chars: string[], start: number): { char: string; index: number } | null {
  for (let i = start; i < chars.length; i++) {
    if (isArabicLetter(chars[i])) return { char: chars[i], index: i };
  }
  return null;
}

interface DiacriticInfo {
  hasVowel: boolean;
  hasSukun: boolean;
  hasShadda: boolean;
  hasTanwin: boolean;
  vowelType: "fatha" | "damma" | "kasra" | null;
  count: number;
}

function collectDiacritics(chars: string[], start: number): DiacriticInfo {
  let hasVowel = false, hasSukun = false, hasShadda = false, hasTanwin = false;
  let vowelType: "fatha" | "damma" | "kasra" | null = null;
  let count = 0;
  for (let i = start; i < chars.length; i++) {
    const ch = chars[i];
    if (!isDiacritic(ch)) break;
    count++;
    if (ch === FATHA) { hasVowel = true; vowelType = "fatha"; }
    else if (ch === DAMMA) { hasVowel = true; vowelType = "damma"; }
    else if (ch === KASRA) { hasVowel = true; vowelType = "kasra"; }
    else if (ch === SUKUN) { hasSukun = true; }
    else if (ch === SHADDA) { hasShadda = true; }
    else if (TANWIN_SET.has(ch)) {
      hasTanwin = true;
      hasVowel = true;
      if (!vowelType) vowelType = ch === TANWIN_FATH ? "fatha" : ch === TANWIN_DAMM ? "damma" : "kasra";
    }
  }
  return { hasVowel, hasSukun, hasShadda, hasTanwin, vowelType, count };
}


// ═══════════════════════════════════════════
//  PROSODIC WRITING CONVERSION
// ═══════════════════════════════════════════

function applyOrthoExceptions(word: string): string {
  const stripped = stripDiacritics(word);
  for (const [from, to] of ORTHO_EXCEPTIONS) {
    if (stripped === from) return to;
  }
  return word;
}

/**
 * Process a single word into prosodic writing.
 *
 * Handles: Madd alif, definite article ال (solar/qamari lam),
 * hamzat al-wasl, shadda, tanwīn, taa marbouta, alif maqsura,
 * waw of plural, ishbāʿ.
 */
function processWord(word: string, isFirstInSpeech: boolean): string {
  word = applyOrthoExceptions(word);

  let result = "";
  const chars = [...word];
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];

    // Skip diacritics
    if (isDiacritic(ch)) { i++; continue; }

    // Skip non-Arabic
    if (!isArabicLetter(ch)) { i++; continue; }

    // ─── 1. MADDA ALIF (آ) ───
    if (ch === "آ") {
      if (!result) {
        // At word start
        result += "أأ";
      } else {
        result += "أأ";
      }
      i++;
      if (i < chars.length && chars[i] === MADDA_ABOVE) i++;
      continue;
    }

    // ─── 2. WORD-INITIAL ALIF (definite article ال or hamzat wasl) ───
    if (ch === "ا" && !result) {
      const lamInfo = nextNonDiacritic(chars, i + 1);

      if (lamInfo && lamInfo.char === "ل") {
        // Potential definite article ال
        const followingLetter = nextNonDiacritic(chars, lamInfo.index + 1);

        if (followingLetter) {
          if (isSolarLetter(followingLetter.char)) {
            // ─── SOLAR LAM: lam drops, following letter doubles ───
            if (isFirstInSpeech) result += "أ"; // hamza at beginning of speech
            result += followingLetter.char + followingLetter.char;
            const fDiac = collectDiacritics(chars, followingLetter.index + 1);
            i = followingLetter.index + 1 + fDiac.count;
            continue;
          } else {
            // ─── QAMARI LAM: lam is pronounced ───
            if (isFirstInSpeech) {
              result += "أل"; // hamza + lam
            } else {
              result += "ل"; // hamzat wasl drops, lam stays
            }
            // Advance past the lam and its diacritics
            const lDiac = collectDiacritics(chars, lamInfo.index + 1);
            i = lamInfo.index + 1 + lDiac.count;
            continue;
          }
        }
      }

      // ─── HAMZAT AL-WASL (non-ال) ───
      if (!isFirstInSpeech) {
        // Drop hamzat wasl in connected speech
        i++;
        const d = collectDiacritics(chars, i);
        i += d.count;
        continue;
      }

      // At beginning of speech, convert to hamza
      result += "أ";
      i++;
      continue;
    }

    // ─── 3. REGULAR LETTER PROCESSING ───
    const diac = collectDiacritics(chars, i + 1);

    // SHADDA: expand to two identical letters
    if (diac.hasShadda) {
      result += ch + ch;
      i += 1 + diac.count;
      continue;
    }

    // TANWĪN: convert to noon sakin
    if (diac.hasTanwin) {
      result += ch;
      const after = i + 1 + diac.count;
      if (diac.vowelType === "fatha" && after < chars.length && chars[after] === "ا") {
        result += "ان"; // tanwīn fatha with alif
        i = after + 1;
      } else {
        result += "ن";
        i += 1 + diac.count;
      }
      continue;
    }

    // SUKŪN
    if (diac.hasSukun) {
      // Silent alif after plural waw at end of word
      if (ch === "ا" && result.endsWith("و")) {
        const nxt = nextNonDiacritic(chars, i + 1 + diac.count);
        if (!nxt) { i += 1 + diac.count; continue; } // drop silent alif
      }
      result += ch;
      i += 1 + diac.count;
      continue;
    }

    // VOWEL (fatha/damma/kasra)
    if (diac.hasVowel) {
      result += ch;
      const afterDiac = i + 1 + diac.count;
      if (afterDiac < chars.length) {
        const nextCh = chars[afterDiac];
        if (
          (diac.vowelType === "fatha" && nextCh === "ا") ||
          (diac.vowelType === "damma" && nextCh === "و") ||
          (diac.vowelType === "kasra" && nextCh === "ي")
        ) {
          result += nextCh; // long vowel
          i = afterDiac + 1;
          continue;
        }
      }
      i += 1 + diac.count;
      continue;
    }

    // ─── NO DIACRITIC: heuristics ───

    // Taa marbouta
    if (ch === "ة") {
      result += nextNonDiacritic(chars, i + 1) ? "ت" : "ه";
      i++; continue;
    }

    // Alif maqsura
    if (ch === "ى") { result += "ا"; i++; continue; }

    // Silent alif after waw at end of word (without diacritics)
    if (ch === "ا" && result.endsWith("و")) {
      const nxt = nextNonDiacritic(chars, i + 1);
      if (!nxt) { i++; continue; }
    }

    // Default: keep the letter
    result += ch;
    i++;
  }

  return result;
}

/**
 * Apply ishbāʿ (الإشباع) elongation rules.
 */
function applyIshbaa(words: string[]): string[] {
  const result = [...words];

  for (let i = 0; i < result.length; i++) {
    const w = result[i];

    // Hāʾ al-ghāʾib: هُ or هِ at end of word → elongate with matching vowel letter
    if (w.endsWith("هُ") && i + 1 < result.length) {
      result[i] = w.slice(0, -2) + "هو";
    } else if (w.endsWith("هِ") && i + 1 < result.length) {
      result[i] = w.slice(0, -2) + "هي";
    }

    // Pronoun هم → همو (optional)
    if (w.endsWith("هم") && !w.endsWith("همو")) {
      result[i] = w + "و";
    }

    // Kāf at end of hemistich → elongate
    if (w.endsWith("ك") || w.endsWith("كما")) {
      result[i] = w + "ا";
    }
  }

  return result;
}

/**
 * Main conversion: Arabic text → Prosodic Writing.
 */
export function convertToProsodyWriting(text: string): string {
  if (!text.trim()) return "";

  const words = text.split(/\s+/).filter(Boolean);
  const processed: string[] = [];

  for (let wi = 0; wi < words.length; wi++) {
    const isFirst = wi === 0;
    const converted = processWord(words[wi], isFirst);
    processed.push(converted);
  }

  // Apply ishbāʿ rules
  const withIshbaa = applyIshbaa(processed);

  return withIshbaa.join(" ");
}


// ═══════════════════════════════════════════
//  SYLLABIFICATION (التقطيع)
// ═══════════════════════════════════════════

/**
 * Convert diacritized Arabic text to / and ٥ pattern.
 * / = mutaharrik (voweled), ٥ = sakin (still/silent)
 */
export function syllabify(text: string): string {
  let pattern = "";
  const chars = [...text];
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];

    if (isDiacritic(ch)) { i++; continue; }
    if (!isArabicLetter(ch)) { i++; continue; }

    const diac = collectDiacritics(chars, i + 1);

    // SHADDA → ٥/ (sakin then mutaharrik)
    if (diac.hasShadda) {
      pattern += "٥/";
      i += 1 + diac.count;
      continue;
    }

    // TANWĪN → /(letter vowel) + ٥(noon sakin)
    if (diac.hasTanwin) {
      pattern += "/";
      const after = i + 1 + diac.count;
      if (diac.vowelType === "fatha" && after < chars.length && chars[after] === "ا") {
        pattern += "٥٥"; // alif(sakin) + noon(sakin)
        i = after + 1;
      } else {
        pattern += "٥"; // noon sakin
        i += 1 + diac.count;
      }
      continue;
    }

    // SUKŪN → ٥
    if (diac.hasSukun) {
      pattern += "٥";
      i += 1 + diac.count;
      continue;
    }

    // VOWEL → /
    if (diac.hasVowel) {
      const afterDiac = i + 1 + diac.count;
      if (afterDiac < chars.length) {
        const nextCh = chars[afterDiac];
        if (
          (diac.vowelType === "fatha" && nextCh === "ا") ||
          (diac.vowelType === "damma" && nextCh === "و" && (!chars[afterDiac + 1] || isDiacritic(chars[afterDiac + 1]) || !isArabicLetter(chars[afterDiac + 1]))) ||
          (diac.vowelType === "kasra" && nextCh === "ي" && (!chars[afterDiac + 1] || isDiacritic(chars[afterDiac + 1]) || !isArabicLetter(chars[afterDiac + 1])))
        ) {
          pattern += "/٥"; // consonant+vowel + long vowel(sakin)
          i = afterDiac + 1;
          continue;
        }
      }
      pattern += "/";
      i += 1 + diac.count;
      continue;
    }

    // NO DIACRITIC: heuristics
    if (ch === "ا" || ch === "ى") { pattern += "٥"; i++; continue; }
    if ((ch === "و" || ch === "ي") && pattern.endsWith("/")) {
      const nxt = nextNonDiacritic(chars, i + 1);
      if (!nxt) { pattern += "٥"; i++; continue; }
    }
    if (ch === "ة") { pattern += "/"; i++; continue; }

    // Default: mutaharrik
    pattern += "/";
    i++;
  }

  return pattern;
}


// ═══════════════════════════════════════════
//  METER PATTERNS
// ═══════════════════════════════════════════

export function getHemistichPattern(tafaelat: string[]): string {
  return tafaelat.map((t) => TAFEELA_PATTERNS[t] || "/٥").join("");
}

export function getBahrPatterns(bahr: Bahr): string[] {
  const patterns: string[] = [];
  const base = getHemistichPattern(bahr.tafaelat);
  patterns.push(base);

  // Zihafat variants
  for (const z of bahr.zihafat) {
    if (z.resultName && TAFEELA_PATTERNS[z.resultName]) {
      // Apply to each tafeela position
      for (let ti = 0; ti < bahr.tafaelat.length; ti++) {
        const variant = getHemistichPattern(
          bahr.tafaelat.map((t, idx) => (idx === ti ? (z.resultName || t) : t))
        );
        if (variant !== base) patterns.push(variant);
      }
    }
  }

  // Ilal variants
  for (const il of bahr.ilal) {
    if (il.resultName && TAFEELA_PATTERNS[il.resultName]) {
      const variant = getHemistichPattern(
        bahr.tafaelat.map((t, idx) =>
          idx === bahr.tafaelat.length - 1 ? (il.resultName || t) : t
        )
      );
      if (variant !== base) patterns.push(variant);
    }
  }

  // Common shortened variants
  if (base.length > 6) {
    patterns.push(base.slice(0, -1));
    patterns.push(base.slice(0, -2));
  }

  return [...new Set(patterns)];
}


// ═══════════════════════════════════════════
//  METER COMPARISON
// ═══════════════════════════════════════════

function comparePatterns(userPattern: string, meterPattern: string): ComparisonResult {
  const positions: PositionResult[] = [];
  const maxLen = Math.max(userPattern.length, meterPattern.length);
  let mismatches = 0;
  let firstMismatch: number | null = null;

  for (let j = 0; j < maxLen; j++) {
    const u = j < userPattern.length ? userPattern[j] : "";
    const m = j < meterPattern.length ? meterPattern[j] : "";

    if (u && m) {
      if (u === m) {
        positions.push({ index: j, userChar: u, meterChar: m, isMatch: true, type: "match" });
      } else {
        positions.push({ index: j, userChar: u, meterChar: m, isMatch: false, type: "mismatch" });
        mismatches++;
        if (firstMismatch === null) firstMismatch = j;
      }
    } else if (u && !m) {
      positions.push({ index: j, userChar: u, meterChar: "—", isMatch: false, type: "extra" });
      mismatches++;
      if (firstMismatch === null) firstMismatch = j;
    } else {
      positions.push({ index: j, userChar: "—", meterChar: m, isMatch: false, type: "missing" });
      mismatches++;
      if (firstMismatch === null) firstMismatch = j;
    }
  }

  const total = Math.max(userPattern.length, meterPattern.length);
  const pct = total > 0 ? Math.round(((total - mismatches) / total) * 100) : 0;

  return { positions, isMatch: mismatches === 0, mismatchIndex: firstMismatch, matchPercent: pct, bestPattern: meterPattern };
}

export function compareWithMeter(userPattern: string, meterPatterns: string[]): ComparisonResult {
  if (!userPattern || meterPatterns.length === 0) {
    return { positions: [], isMatch: false, mismatchIndex: null, matchPercent: 0, bestPattern: meterPatterns[0] || "" };
  }

  let best: ComparisonResult | null = null;
  let bestScore = -1;

  for (const mp of meterPatterns) {
    const r = comparePatterns(userPattern, mp);
    if (r.matchPercent > bestScore) {
      bestScore = r.matchPercent;
      best = r;
    }
  }

  return best!;
}


// ═══════════════════════════════════════════
//  ANALYSIS
// ═══════════════════════════════════════════

export function analyzeLine(text: string, bahr: Bahr): LineResult {
  const meterPatterns = getBahrPatterns(bahr);
  const prosodyWriting = convertToProsodyWriting(text);
  const userPattern = syllabify(text);
  const comparison = compareWithMeter(userPattern, meterPatterns);

  let hint = "";
  if (comparison.isMatch) {
    hint = "✅ على الوزن — يطابق بحر " + bahr.name;
  } else if (comparison.mismatchIndex !== null) {
    const pos = comparison.mismatchIndex + 1;
    const meterCh = comparison.bestPattern[comparison.mismatchIndex];
    const expected = meterCh === "/" ? "متحرك /" : "ساكن ٥";
    hint = `⚠️ اختلاف عند الموضع ${pos}: المتوقع ${expected}`;
    if (userPattern[comparison.mismatchIndex]) {
      const actual = userPattern[comparison.mismatchIndex] === "/" ? "متحرك" : "ساكن";
      hint += ` والموجود ${actual}`;
    }
  } else if (userPattern.length < comparison.bestPattern.length) {
    hint = "⚠️ النص أقصر من الوزن — أضف المزيد";
  } else {
    hint = "⚠️ النص أطول من الوزن — حروف زائدة";
  }

  return {
    original: text,
    prosodyWriting,
    userPattern,
    meterPattern: comparison.bestPattern,
    positions: comparison.positions,
    isOnMeter: comparison.isMatch,
    mismatchIndex: comparison.mismatchIndex,
    matchPercent: comparison.matchPercent,
    hint,
  };
}

export function analyzeText(text: string, bahr: Bahr): LineResult[] {
  return text
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0)
    .map((line) => analyzeLine(line.trim(), bahr));
}
