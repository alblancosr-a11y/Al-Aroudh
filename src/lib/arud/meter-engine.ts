/**
 * محرك التقطيع العروضي - Metrical Scanning Engine
 *
 * 7-layer architecture:
 *  1. Arabic normalization
 *  2. Prosodic writing conversion
 *  3. Rhythmic symbol generation (/0)
 *  4. Tafʿīlah recognition & segmentation
 *  5. Meter comparison engine
 *  6. Real-time validation
 *  7. UI visualization types
 */

import type { Bahr } from "./buhoor-data";

// ═══════════════════════════════════════════
//  LAYER 1: ARABIC NORMALIZATION
// ═══════════════════════════════════════════

const SOLAR = new Set("تثدذرزسشصضطظلن".split(""));

const FATHA = "\u064E", DAMMA = "\u064F", KASRA = "\u0650";
const SHADDA = "\u0651", SUKUN = "\u0652";
const TW_F = "\u064B", TW_D = "\u064C", TW_K = "\u064D", MADDA = "\u0653";

const ALL_DIAG = new Set([FATHA,DAMMA,KASRA,SHADDA,SUKUN,TW_F,TW_D,TW_K,MADDA]);
const TANWIN = new Set([TW_F, TW_D, TW_K]);

const isAr = (c: string) => { const n = c.charCodeAt(0); return n >= 0x0621 && n <= 0x064A; };
const isDiag = (c: string) => ALL_DIAG.has(c);

function stripDiag(t: string): string {
  return [...t].filter(c => !isDiag(c) && c !== "\u0640").join("");
}

function nextAr(chars: string[], start: number) {
  for (let i = start; i < chars.length; i++) if (isAr(chars[i])) return { c: chars[i], i };
  return null;
}

interface DiagInfo { hasV: boolean; hasS: boolean; hasSh: boolean; hasTw: boolean; vType: "a"|"u"|"i"|null; count: number; }

function getDiag(chars: string[], start: number): DiagInfo {
  let hasV=false, hasS=false, hasSh=false, hasTw=false, vType:"a"|"u"|"i"|null=null, count=0;
  for (let i = start; i < chars.length; i++) {
    const c = chars[i];
    if (!isDiag(c)) break;
    count++;
    if (c===FATHA){hasV=true;vType="a";}
    else if(c===DAMMA){hasV=true;vType="u";}
    else if(c===KASRA){hasV=true;vType="i";}
    else if(c===SUKUN) hasS=true;
    else if(c===SHADDA) hasSh=true;
    else if(TANWIN.has(c)){hasTw=true;hasV=true;if(!vType) vType=c===TW_F?"a":c===TW_D?"u":"i";}
  }
  return {hasV,hasS,hasSh,hasTw,vType,count};
}

// Orthographic exceptions (longest match first)
const ORTHO: Array<[string,string]> = ([
  ["هؤلاء","هاؤلاء"],["هذان","هاذان"],["هذين","هاذين"],
  ["هذه","هاذة"],["هذا","هاذا"],
  ["ذلكما","ذالكما"],["ذلكم","ذالكم"],["ذلكن","ذالكن"],["ذلك","ذالك"],
  ["الرحمن","ارحمان"],["الله","اللاه"],["اللهم","اللاهم"],
  ["إله","إلاه"],["طه","طاها"],["داود","داوود"],
  ["طاوس","طاووس"],["لكن","لاكن"],["أولو","ألو"],["أولي","ألي"],
] as Array<[string,string]>).sort((a,b) => b[0].length - a[0].length);

function applyOrtho(word: string): string {
  const s = stripDiag(word);
  for (const [from, to] of ORTHO) if (s === from) return to;
  return word;
}

// Ishbāʿ exceptions
const ISHBAA_FINAL: Record<string, string> = {
  "هم": "همو", "هن": "هني", "هما": "هما", "كم": "كمو",
  "كن": "كني", "تم": "تمو", "تن": "تني",
  "نا": "نا", "همو": "همو", "كمو": "كمو", "تمو": "تمو",
};


// ═══════════════════════════════════════════
//  LAYER 2+3: PROSODIC WRITING + RHYTHMIC SYMBOLS
// ═══════════════════════════════════════════

interface WordResult {
  prosody: string;       // prosodic writing text
  rhythm: string;        // /0 pattern string
  chars: CharResult[];   // per-character detail
}

interface CharResult {
  prosodyChar: string;   // output character in prosodic writing
  symbol: string;        // "/" or "0"
  source: string;        // description of why (educational)
}

/**
 * Process one word into prosodic writing + rhythmic symbols.
 * Each Arabic letter → exactly one / or 0 in the rhythm.
 *
 * Shadda is expanded FIRST: صَّ → صْ + صَ → 0 + /
 * Then every resulting character gets one rhythmic symbol.
 */
function processWord(word: string, isFirstInSpeech: boolean): WordResult {
  word = applyOrtho(word);

  let prosody = "";
  let rhythm = "";
  const chars: CharResult[] = [];
  const c = [...word];
  let i = 0;

  // ─── آ (madd alif) ───
  if (i < c.length && c[i] === "آ") {
    prosody += "أ"; rhythm += "/"; chars.push({ prosodyChar: "أ", symbol: "/", source: "همزة قطع" });
    prosody += "أ"; rhythm += "0"; chars.push({ prosodyChar: "أ", symbol: "0", source: "ألف ممدودة" });
    i++; if (i < c.length && c[i] === MADDA) i++;
  }

  // ─── Initial ا (definite article ال OR hamzat wasl) ───
  if (i < c.length && c[i] === "ا" && prosody === "") {
    const lam = nextAr(c, i + 1);
    if (lam && lam.c === "ل") {
      const afterLam = nextAr(c, lam.i + 1);
      if (afterLam) {
        if (SOLAR.has(afterLam.c)) {
          // ─── SOLAR LAM ─── ا+ل dropped, following letter doubled
          if (isFirstInSpeech) {
            prosody += "أ"; rhythm += "/"; chars.push({ prosodyChar: "أ", symbol: "/", source: "همزة وصل (بداية)" });
          }
          const dAfter = getDiag(c, afterLam.i + 1);
          // First of the doubled pair: sakin
          prosody += afterLam.c; rhythm += "0"; chars.push({ prosodyChar: afterLam.c, symbol: "0", source: "لام شمسية: أول حرفين مزدوجين ساكن" });
          // Second of the doubled pair: mutaharrik
          prosody += afterLam.c; rhythm += "/"; chars.push({ prosodyChar: afterLam.c, symbol: "/", source: "لام شمسية: ثاني الحرفين المزدوجين متحرك" });
          i = afterLam.i + 1 + dAfter.count;
        } else {
          // ─── QAMARI LAM ───
          if (isFirstInSpeech) {
            prosody += "أ"; rhythm += "/"; chars.push({ prosodyChar: "أ", symbol: "/", source: "همزة وصل" });
            prosody += "ل"; rhythm += "0"; chars.push({ prosodyChar: "ل", symbol: "0", source: "لام قمرية ساكنة" });
          } else {
            prosody += "ل"; rhythm += "0"; chars.push({ prosodyChar: "ل", symbol: "0", source: "لام قمرية (همزة وصل محذوفة)" });
          }
          i = lam.i + 1;
          const ld = getDiag(c, i); i += ld.count;
        }
      }
    } else if (!isFirstInSpeech) {
      // ─── HAMZAT AL-WASL (non-ال, not beginning) → skip ───
      i++; const d = getDiag(c, i); i += d.count;
    } else {
      prosody += "أ"; rhythm += "/"; chars.push({ prosodyChar: "أ", symbol: "/", source: "همزة بداية" });
      i++;
    }
  }

  // ─── Process remaining characters ───
  while (i < c.length) {
    const ch = c[i];
    if (isDiag(ch)) { i++; continue; }
    if (!isAr(ch)) { i++; continue; }

    // Madd alif inside word
    if (ch === "آ") {
      prosody += "أ"; rhythm += "/"; chars.push({ prosodyChar: "أ", symbol: "/", source: "همزة قطع" });
      prosody += "أ"; rhythm += "0"; chars.push({ prosodyChar: "أ", symbol: "0", source: "ألف ممدودة" });
      i++; if (i < c.length && c[i] === MADDA) i++;
      continue;
    }

    const d = getDiag(c, i + 1);

    // ─── SHADDA: expand → first sakin (0) + second mutaharrik (/) ───
    if (d.hasSh) {
      prosody += ch; rhythm += "0"; chars.push({ prosodyChar: ch, symbol: "0", source: "شدة: الحرف الأول ساكن" });
      prosody += ch; rhythm += "/"; chars.push({ prosodyChar: ch, symbol: "/", source: "شدة: الحرف الثاني متحرك" });
      i += 1 + d.count;
      continue;
    }

    // ─── TANWĪN: letter(/) + noon(0) ───
    if (d.hasTw) {
      prosody += ch; rhythm += "/"; chars.push({ prosodyChar: ch, symbol: "/", source: "تنوين: حرف متحرك" });
      const after = i + 1 + d.count;
      if (d.vType === "a" && after < c.length && c[after] === "ا") {
        prosody += "ا"; rhythm += "0"; chars.push({ prosodyChar: "ا", symbol: "0", source: "ألف تنوين الفتح" });
        prosody += "ن"; rhythm += "0"; chars.push({ prosodyChar: "ن", symbol: "0", source: "نون التنوين الساكنة" });
        i = after + 1;
      } else {
        prosody += "ن"; rhythm += "0"; chars.push({ prosodyChar: "ن", symbol: "0", source: "نون التنوين الساكنة" });
        i += 1 + d.count;
      }
      continue;
    }

    // ─── SUKŪN → 0 ───
    if (d.hasS) {
      // Silent alif after waw at end of word (واو الجماعة)
      if (ch === "ا" && rhythm.endsWith("/")) {
        const prevProsody = prosody[prosody.length - 1];
        if (prevProsody === "و") {
          const nxt = nextAr(c, i + 1 + d.count);
          if (!nxt) { i += 1 + d.count; continue; } // drop silent alif
        }
      }
      prosody += ch; rhythm += "0"; chars.push({ prosodyChar: ch, symbol: "0", source: "ساكن" });
      i += 1 + d.count;
      continue;
    }

    // ─── VOWEL → / ───
    if (d.hasV) {
      prosody += ch; rhythm += "/"; chars.push({ prosodyChar: ch, symbol: "/", source: "متحرك" });
      const afterD = i + 1 + d.count;
      // Check long vowel: fatha+ا, damma+و, kasra+ي
      if (afterD < c.length) {
        const nc = c[afterD];
        const nxtAr = nextAr(c, afterD + 1);
        const isLongVowel =
          (d.vType === "a" && nc === "ا") ||
          (d.vType === "u" && nc === "و" && (!nxtAr || nxtAr.i > afterD + 1)) ||
          (d.vType === "i" && nc === "ي" && (!nxtAr || nxtAr.i > afterD + 1));
        if (isLongVowel) {
          prosody += nc; rhythm += "0"; chars.push({ prosodyChar: nc, symbol: "0", source: "حرف مدّ ساكن" });
          i = afterD + 1;
          continue;
        }
      }
      i += 1 + d.count;
      continue;
    }

    // ─── NO DIACRITIC: heuristics ───
    if (ch === "ا" || ch === "ى") {
      prosody += (ch === "ى" ? "ا" : ch); rhythm += "0"; chars.push({ prosodyChar: ch === "ى" ? "ا" : ch, symbol: "0", source: "ألف ساكنة" });
      i++; continue;
    }
    if (ch === "ة") {
      const nxt = nextAr(c, i + 1);
      const pChar = nxt ? "ت" : "ه";
      const pSym: "0" | "/" = nxt ? "/" : "0";
      prosody += pChar; rhythm += pSym; chars.push({ prosodyChar: pChar, symbol: pSym, source: nxt ? "تاء مربوطة متحركة" : "هاء ساكنة" });
      i++; continue;
    }
    // Silent alif after waw at end of word
    if (ch === "ا" && rhythm.endsWith("/") && prosody[prosody.length - 1] === "و") {
      const nxt = nextAr(c, i + 1);
      if (!nxt) { i++; continue; }
    }
    // Default: mutaharrik
    prosody += ch; rhythm += "/"; chars.push({ prosodyChar: ch, symbol: "/", source: "متحرك (افتراضي)" });
    i++;
  }

  return { prosody, rhythm, chars };
}


// ═══════════════════════════════════════════
//  LAYER 4: TAFʿĪLAH DATABASE
// ═══════════════════════════════════════════

export interface TafeelaDef {
  name: string;
  pattern: string;
  length: number;
  base: string;    // which base form this derives from
  isVariant: boolean;
}

const TAFEELA_DB: TafeelaDef[] = [
  // ─── 7-position base forms ───
  { name: "متفاعلن",  pattern: "///0//0", length: 7, base: "متفاعلن",  isVariant: false },
  { name: "مستفعلن",  pattern: "/0/0//0", length: 7, base: "مستفعلن",  isVariant: false },
  { name: "مفاعيلن",  pattern: "//0/0/0", length: 7, base: "مفاعيلن",  isVariant: false },
  { name: "مفاعلتن",  pattern: "//0///0", length: 7, base: "مفاعلتن",  isVariant: false },
  { name: "مفعولاتُ", pattern: "/0/0/0/", length: 7, base: "مفعولاتُ", isVariant: false },
  { name: "فاعلاتن",  pattern: "/0//0/0", length: 7, base: "فاعلاتن",  isVariant: false },
  // ─── 5-position base forms ───
  { name: "فعولن", pattern: "//0/0", length: 5, base: "فعولن", isVariant: false },
  { name: "فاعلن", pattern: "/0//0", length: 5, base: "فاعلن", isVariant: false },
  // ─── 6-position variants (zihāfāt) ───
  { name: "متفاعلُ",  pattern: "///0//",  length: 6, base: "متفاعلن",  isVariant: true },
  { name: "مستفعلُ",  pattern: "/0/0//",  length: 6, base: "مستفعلن",  isVariant: true },
  { name: "مفاعيلُ",  pattern: "//0/0/",  length: 6, base: "مفاعيلن",  isVariant: true },
  { name: "مفاعلن",   pattern: "//0//0",  length: 6, base: "مفاعيلن",  isVariant: true },
  { name: "فاعلاتُ",  pattern: "/0//0/",  length: 6, base: "فاعلاتن",  isVariant: true },
  { name: "متفعلن",   pattern: "//0//0",  length: 6, base: "متفاعلن",  isVariant: true },
  { name: "مفتعلن",   pattern: "/0///0",  length: 6, base: "مستفعلن",  isVariant: true },
  { name: "فاعلاتِ",  pattern: "/0///0",  length: 6, base: "فاعلاتن",  isVariant: true },
  // ─── 5-position variants ───
  { name: "فعولُ",  pattern: "//0/",  length: 4, base: "فعولن", isVariant: true },
  { name: "فعول",   pattern: "//0/",  length: 4, base: "فعولن", isVariant: true },
  { name: "فاعلُ",  pattern: "/0//",  length: 4, base: "فاعلن", isVariant: true },
  { name: "فاعل",   pattern: "/0//",  length: 4, base: "فاعلن", isVariant: true },
  // ─── Odd variants ───
  { name: "فعِلُن",  pattern: "//0/", length: 4, base: "فعولن", isVariant: true },
  { name: "فَعَلُ",  pattern: "///",  length: 3, base: "فاعلن",  isVariant: true },
];

// Quick lookup by pattern
const PATTERN_TO_NAMES = new Map<string, string[]>();
for (const t of TAFEELA_DB) {
  const existing = PATTERN_TO_NAMES.get(t.pattern) || [];
  if (!existing.includes(t.name)) existing.push(t.name);
  PATTERN_TO_NAMES.set(t.pattern, existing);
}

// Sorted longest first for greedy matching
const TAFEELA_BY_LENGTH = [...TAFEELA_DB].sort((a, b) => b.length - a.length);


// ═══════════════════════════════════════════
//  LAYER 5: METER TEMPLATES & COMPARISON
// ═══════════════════════════════════════════

export interface MeterSlot {
  tafeelaName: string;
  basePattern: string;
  allowedPatterns: string[];
}

function getTafeelaPatternFromDB(name: string): string {
  const found = TAFEELA_DB.find(t => t.name === name && !t.isVariant);
  return found ? found.pattern : TAFEELA_DB.find(t => t.name === name)?.pattern || "";
}

/** Get all variant patterns for a base tafeela name */
function getVariantsFor(baseName: string): string[] {
  const basePat = getTafeelaPatternFromDB(baseName);
  const variants: string[] = [basePat];
  for (const t of TAFEELA_DB) {
    if (t.base === baseName && t.pattern !== basePat && !variants.includes(t.pattern)) {
      variants.push(t.pattern);
    }
  }
  return variants;
}

/** Build meter template: ordered tafeela slots with allowed patterns */
export function getMeterSlots(bahr: Bahr): MeterSlot[] {
  return bahr.tafaelat.map(name => ({
    tafeelaName: name,
    basePattern: getTafeelaPatternFromDB(name),
    allowedPatterns: getVariantsFor(name),
  }));
}

export interface PositionCmp {
  index: number;
  expected: string;
  actual: string;
  isMatch: boolean;
  type: "match" | "mismatch" | "pending" | "extra";
}

export interface SlotCmp {
  slotIndex: number;
  tafeelaName: string;
  basePattern: string;
  matchedPattern: string;
  actualPattern: string;
  startIdx: number;
  endIdx: number;
  positions: PositionCmp[];
  isMatch: boolean;
  isVariant: boolean;
  matchPercent: number;
}

// ═══════════════════════════════════════════
//  LAYER 6: REAL-TIME VALIDATION
// ═══════════════════════════════════════════

export interface LineAnalysis {
  original: string;
  prosodyWriting: string;
  rhythmicPattern: string;
  charDetails: CharResult[];
  slotComparisons: SlotCmp[];
  isOnMeter: boolean;
  matchPercent: number;
  mismatchSlotIndex: number | null;
  status: "perfect" | "partial" | "mismatch" | "empty";
  hint: string;
}

/**
 * Compare user pattern against meter template, slot by slot.
 * Tries each slot's allowed patterns to find best match.
 */
function compareSlots(userPattern: string, slots: MeterSlot[]): SlotCmp[] {
  const results: SlotCmp[] = [];
  let pos = 0;

  for (let si = 0; si < slots.length; si++) {
    const slot = slots[si];
    const slotStart = pos;

    // Try each allowed pattern, pick the best match
    let bestCmp: SlotCmp | null = null;
    let bestScore = -1;

    for (const allowed of slot.allowedPatterns) {
      const pLen = allowed.length;
      const userSlice = userPattern.slice(pos, pos + pLen);
      const positions: PositionCmp[] = [];
      let matches = 0;
      let allMatch = true;

      for (let j = 0; j < pLen; j++) {
        const u = j < userSlice.length ? userSlice[j] : "";
        const e = allowed[j];

        if (!u) {
          positions.push({ index: pos + j, expected: e, actual: "", isMatch: false, type: "pending" });
          allMatch = false;
        } else if (u === e) {
          positions.push({ index: pos + j, expected: e, actual: u, isMatch: true, type: "match" });
          matches++;
        } else {
          positions.push({ index: pos + j, expected: e, actual: u, isMatch: false, type: "mismatch" });
          allMatch = false;
        }
      }

      const score = matches / pLen;
      if (score > bestScore) {
        bestScore = score;
        const isVariant = allowed !== slot.basePattern;
        bestCmp = {
          slotIndex: si,
          tafeelaName: isVariant ? (PATTERN_TO_NAMES.get(allowed)?.[0] || slot.tafeelaName) : slot.tafeelaName,
          basePattern: slot.basePattern,
          matchedPattern: allowed,
          actualPattern: userSlice,
          startIdx: slotStart,
          endIdx: slotStart + pLen,
          positions,
          isMatch: allMatch && userSlice.length === pLen,
          isVariant,
          matchPercent: Math.round(score * 100),
        };
      }
    }

    if (bestCmp) {
      results.push(bestCmp);
      pos = bestCmp.endIdx;
    } else {
      // No pattern matched (shouldn't happen, but safety)
      const pLen = slot.basePattern.length;
      results.push({
        slotIndex: si, tafeelaName: slot.tafeelaName, basePattern: slot.basePattern,
        matchedPattern: slot.basePattern, actualPattern: userPattern.slice(pos, pos + pLen),
        startIdx: pos, endIdx: pos + pLen,
        positions: [...slot.basePattern].map((e, j) => ({
          index: pos + j, expected: e,
          actual: j < (userPattern.length - pos) ? userPattern[pos + j] : "",
          isMatch: false, type: "pending" as const,
        })),
        isMatch: false, isVariant: false, matchPercent: 0,
      });
      pos += pLen;
    }
  }

  // Check for extra positions beyond the template
  if (pos < userPattern.length && results.length > 0) {
    const last = results[results.length - 1];
    for (let j = pos; j < userPattern.length; j++) {
      last.positions.push({
        index: j, expected: "", actual: userPattern[j],
        isMatch: false, type: "extra",
      });
    }
    last.endIdx = userPattern.length;
    last.actualPattern = userPattern.slice(last.startIdx);
    last.isMatch = false;
  }

  return results;
}

/** Main analysis: process one line of diacritized Arabic against a meter */
export function analyzeLine(text: string, bahr: Bahr): LineAnalysis {
  const slots = getMeterSlots(bahr);
  const words = text.split(/\s+/).filter(Boolean);
  let fullProsody = "";
  let fullRhythm = "";
  const allCharDetails: CharResult[] = [];

  for (let wi = 0; wi < words.length; wi++) {
    if (wi > 0) { fullProsody += " "; }
    const result = processWord(words[wi], wi === 0);
    fullProsody += result.prosody;
    fullRhythm += result.rhythm;
    allCharDetails.push(...result.chars);
  }

  // Apply ishbāʿ to the last word
  // (simplified: just extend rhythm if needed for meter match)
  if (words.length > 0) {
    const lastWord = words[words.length - 1];
    const lastWordStripped = stripDiag(lastWord);
    for (const [suffix, replacement] of Object.entries(ISHBAA_FINAL)) {
      if (lastWordStripped.endsWith(suffix) && suffix !== replacement) {
        // Add the ishbāʿ symbols
        const extraChars = replacement.slice(suffix.length);
        for (const ec of extraChars) {
          fullProsody += ec;
          fullRhythm += "/";
          allCharDetails.push({ prosodyChar: ec, symbol: "/", source: "إشباع" });
        }
        break;
      }
    }
  }

  const slotCmps = compareSlots(fullRhythm, slots);

  // Determine overall status
  const hasContent = fullRhythm.length > 0;
  const allMatch = slotCmps.every(s => s.isMatch);
  const hasMismatch = slotCmps.some(s => !s.isMatch && s.actualPattern.length > 0);
  const isPartial = slotCmps.some(s => s.positions.some(p => p.type === "pending"));
  const mismatchSlot = slotCmps.findIndex(s => !s.isMatch && s.actualPattern.length > 0 && s.positions.some(p => p.type === "mismatch"));

  let totalMatch = 0, totalPos = 0;
  for (const s of slotCmps) {
    totalPos += s.positions.length;
    totalMatch += s.positions.filter(p => p.isMatch).length;
  }
  const matchPct = totalPos > 0 ? Math.round((totalMatch / totalPos) * 100) : 0;

  let status: LineAnalysis["status"] = "empty";
  if (!hasContent) status = "empty";
  else if (allMatch) status = "perfect";
  else if (isPartial && !hasMismatch) status = "partial";
  else status = "mismatch";

  // Generate hint
  let hint = "";
  if (status === "perfect") hint = "✅ على الوزن — يطابق بحر " + bahr.name;
  else if (status === "partial") hint = "📝 أكمل الكتابة... (نمط جزئي مطابق)";
  else if (status === "mismatch" && mismatchSlot >= 0) {
    const ms = slotCmps[mismatchSlot];
    const firstMismatch = ms.positions.find(p => p.type === "mismatch");
    if (firstMismatch) {
      const expected = firstMismatch.expected === "/" ? "متحرك /" : "ساكن 0";
      const actual = firstMismatch.actual === "/" ? "متحرك /" : firstMismatch.actual === "0" ? "ساكن 0" : "فارغ";
      hint = `⚠️ ${ms.tafeelaName}: الموضع ${(firstMismatch.index - ms.startIdx) + 1} — المتوقع ${expected} والموجود ${actual}`;
    } else {
      hint = "⚠️ خلل في الوزن";
    }
  }

  return {
    original: text,
    prosodyWriting: fullProsody,
    rhythmicPattern: fullRhythm,
    charDetails: allCharDetails,
    slotComparisons: slotCmps,
    isOnMeter: status === "perfect",
    matchPercent: matchPct,
    mismatchSlotIndex: mismatchSlot >= 0 ? mismatchSlot : null,
    status,
    hint,
  };
}

/** Analyze all lines independently */
export function analyzeAllLines(text: string, bahr: Bahr): LineAnalysis[] {
  return text
    .split(/\r?\n/)
    .filter(l => l.trim().length > 0)
    .map(line => analyzeLine(line.trim(), bahr));
}

/** Get the full meter pattern for display */
export function getMeterDisplayPattern(bahr: Bahr): { names: string[]; patterns: string[]; fullPattern: string } {
  const names = bahr.tafaelat;
  const patterns = bahr.tafaelat.map(name => getTafeelaPatternFromDB(name));
  const fullPattern = patterns.join("");
  return { names, patterns, fullPattern };
}

/** Recognize tafʿīlah by pattern string (for blind segmentation) */
export function recognizeTafeela(pattern: string): { name: string; isVariant: boolean } | null {
  const names = PATTERN_TO_NAMES.get(pattern);
  if (!names || names.length === 0) return null;
  const base = TAFEELA_DB.find(t => t.name === names[0]);
  return { name: names[0], isVariant: base?.isVariant ?? false };
}

/** Blind segmentation (without meter context) using greedy longest match */
export function segmentBlind(pattern: string): { pattern: string; name: string; startIdx: number }[] {
  const segs: { pattern: string; name: string; startIdx: number }[] = [];
  let pos = 0;
  while (pos < pattern.length) {
    let matched = false;
    for (const t of TAFEELA_BY_LENGTH) {
      if (pattern.startsWith(t.pattern, pos)) {
        segs.push({ pattern: t.pattern, name: t.name, startIdx: pos });
        pos += t.pattern.length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      segs.push({ pattern: pattern[pos], name: "؟", startIdx: pos });
      pos++;
    }
  }
  return segs;
}
