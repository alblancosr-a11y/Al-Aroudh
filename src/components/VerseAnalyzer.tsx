import { useState } from "react";
import { BUHOOR } from "../lib/arud/buhoor-data";
import {
  detectBahr,
  syllabify,
  toProsodyWriting,
  type AnalysisResult,
} from "../lib/arud/prosody-analyzer";

interface HemistichResult {
  text: string;
  prosodyText: string;
  pattern: string;
  detectedBahr: string | null;
  bahrName: string | null;
  confidence: number;
  isValid: boolean;
  notes: string[];
}

interface VerseResult {
  lineNumber: number;
  original: string;
  prosodyWriting: string;
  hemistichs: HemistichResult[];
  mainBahr: string | null;
  mainBahrName: string | null;
  allValid: boolean;
}

interface PoemResult {
  verses: VerseResult[];
  dominantBahr: string | null;
  dominantBahrName: string | null;
  totalVerses: number;
  validVerses: number;
  errorVerses: number;
  errorLines: number[];
}

function analyzeSingleVerse(line: string, lineNumber: number): VerseResult {
  const prosodyWriting = toProsodyWriting(line);
  const parts = prosodyWriting
    .split(/\*{2,3}|…|—|–/)
    .map((p) => p.trim())
    .filter(Boolean);
  const hemistichs: HemistichResult[] = [];

  for (const part of parts.length > 0 ? parts : [prosodyWriting]) {
    const r: AnalysisResult = detectBahr(part);
    hemistichs.push({
      text: part,
      prosodyText: part,
      pattern: syllabify(part),
      detectedBahr: r.detectedBahr,
      bahrName: r.bahrName,
      confidence: r.confidence,
      isValid: r.isValid,
      notes: r.notes,
    });
  }

  let bestBahr: string | null = null;
  let bestName: string | null = null;
  let bestConf = 0;
  for (const h of hemistichs) {
    if (h.confidence > bestConf && h.detectedBahr) {
      bestConf = h.confidence;
      bestBahr = h.detectedBahr;
      bestName = h.bahrName;
    }
  }

  return {
    lineNumber,
    original: line,
    prosodyWriting,
    hemistichs,
    mainBahr: bestBahr,
    mainBahrName: bestName,
    allValid: hemistichs.every((h) => h.isValid),
  };
}

function analyzePoem(text: string): PoemResult {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const verses: VerseResult[] = [];
  const errorLines: number[] = [];
  let validCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const vr = analyzeSingleVerse(lines[i], i + 1);
    verses.push(vr);
    if (vr.allValid) validCount++;
    else errorLines.push(vr.lineNumber);
  }

  const bahrCounts: Record<string, number> = {};
  for (const v of verses) {
    if (v.mainBahr) {
      bahrCounts[v.mainBahr] = (bahrCounts[v.mainBahr] || 0) + 1;
    }
  }
  let dominantBahr: string | null = null;
  let dominantBahrName: string | null = null;
  let maxCount = 0;
  for (const [id, count] of Object.entries(bahrCounts)) {
    if (count > maxCount) {
      maxCount = count;
      dominantBahr = id;
    }
  }
  if (dominantBahr) {
    dominantBahrName =
      verses.find((v) => v.mainBahr === dominantBahr)?.mainBahrName ?? null;
  }

  return {
    verses,
    dominantBahr,
    dominantBahrName,
    totalVerses: lines.length,
    validVerses: validCount,
    errorVerses: lines.length - validCount,
    errorLines,
  };
}

function PatternDisplay({ pattern }: { pattern: string }) {
  return (
    <div className="flex flex-wrap gap-[1px] font-mono">
      {[...pattern].map((ch, i) => (
        <span
          key={i}
          className={`text-xs font-bold ${
            ch === "/"
              ? "text-arood-teal"
              : ch === "٥"
              ? "text-arood-amber"
              : "text-arood-text-muted"
          }`}
        >
          {ch}
        </span>
      ))}
    </div>
  );
}

function VerseCard({ vr }: { vr: VerseResult }) {
  return (
    <div
      className={`rounded-xl border overflow-hidden ${
        vr.allValid
          ? "border-emerald-500/20 bg-emerald-500/5"
          : "border-rose-500/20 bg-rose-500/5"
      }`}
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-arood-border/30">
        <div className="flex items-center gap-2">
          <span className="text-lg">{vr.allValid ? "✅" : "⚠️"}</span>
          <span className="text-xs text-arood-text-muted font-bold">
            البيت {vr.lineNumber}
          </span>
        </div>
        {vr.mainBahrName && (
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded-full ${
              vr.allValid
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-amber-500/15 text-amber-400"
            }`}
          >
            {vr.mainBahrName}
          </span>
        )}
      </div>

      <div className="px-4 py-3 font-poem text-base text-arood-text leading-loose text-center">
        {vr.original}
      </div>

      {vr.prosodyWriting !== vr.original && (
        <div className="px-4 py-2.5 border-t border-arood-border/20 bg-teal-500/5">
          <p className="text-[10px] text-arood-teal font-bold mb-1">
            📝 الكتابة العروضية:
          </p>
          <p className="font-poem text-sm text-teal-300 leading-loose text-center">
            {vr.prosodyWriting}
          </p>
        </div>
      )}

      {vr.hemistichs.length > 0 && (
        <div className="border-t border-arood-border/20">
          {vr.hemistichs.map((h, i) => (
            <div
              key={i}
              className={`px-4 py-2.5 text-xs ${
                i > 0 ? "border-t border-arood-border/10" : ""
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    h.isValid ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
                <span className="text-arood-text-muted">
                  {i === 0 ? "الشطر الأول" : "الشطر الثاني"}
                </span>
                <span className="text-arood-text-muted mr-auto text-[10px]">
                  ثقة: {h.confidence}%
                </span>
              </div>
              <PatternDisplay pattern={h.pattern} />
              {h.notes.length > 0 &&
                h.notes.map((n, ni) => (
                  <p key={ni} className="text-amber-400 mt-1 text-[10px]">
                    💡 {n}
                  </p>
                ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function VerseAnalyzer() {
  const [text, setText] = useState("");
  const [result, setResult] = useState<PoemResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyze = () => {
    if (!text.trim()) {
      setError("الرجاء إدخال بيت أو أكثر");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const poemResult = analyzePoem(text);
      setResult(poemResult);
    } catch {
      setError("حدث خطأ في التحليل");
    } finally {
      setLoading(false);
    }
  };

  const dominantBahrInfo = result?.dominantBahr
    ? BUHOOR.find((b) => b.id === result.dominantBahr)
    : null;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="text-5xl block mb-2">🔬</span>
        <h2 className="text-3xl font-bold font-title text-arood-gold">
          تحليل القصيدة
        </h2>
        <p className="text-arood-text-muted">
          أدخل أبيات الشعر وسيتم تحليلها وكشف البحر الشعري تلقائياً
        </p>
      </div>

      {/* Input */}
      <div className="glass-card p-6 space-y-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="arood-input font-poem text-lg leading-loose resize-none min-h-[180px]"
          placeholder={"أدخل الأبيات هنا...\nمثال:\nقِفَا نَبْكِ مِنْ ذِكْرَى حَبِيبٍ وَمَنْزِلِ\nبِسِقْطِ اللِّوَى بَيْنَ الدَّخُولِ فَحَوْمَلِ"}
          dir="rtl"
          rows={6}
        />

        <div className="flex items-center justify-between gap-3">
          <button
            onClick={analyze}
            disabled={loading || !text.trim()}
            className="btn-gold flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                جاري التحليل...
              </>
            ) : (
              <>🔍 تحليل الأبيات</>
            )}
          </button>
          {text.trim() && (
            <span className="text-xs text-arood-text-muted">
              {text.split(/\r?\n/).filter((l) => l.trim()).length} سطر
            </span>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-rose-400 text-sm text-center fade-in">
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6 fade-in">
          {/* Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-arood-gold">
                {result.totalVerses}
              </div>
              <div className="text-xs text-arood-text-muted">إجمالي الأبيات</div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-emerald-400">
                {result.validVerses}
              </div>
              <div className="text-xs text-arood-text-muted">أبيات صحيحة</div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-rose-400">
                {result.errorVerses}
              </div>
              <div className="text-xs text-arood-text-muted">أبيات فيها خلل</div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-2xl font-bold text-arood-teal">
                {result.dominantBahrName || "—"}
              </div>
              <div className="text-xs text-arood-text-muted">البحر الغالب</div>
            </div>
          </div>

          {/* Dominant Bahr Info */}
          {dominantBahrInfo && (
            <div className="verse-box p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-arood-gold/15 flex items-center justify-center text-2xl">
                  🎵
                </div>
                <div>
                  <p className="text-xs text-arood-gold/60">البحر المكتشف</p>
                  <p className="text-xl font-bold font-title text-arood-gold-light">
                    بحر {dominantBahrInfo.name}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {dominantBahrInfo.tafaelat.map((t, i) => (
                      <span
                        key={i}
                        className="text-xs bg-arood-gold/10 text-arood-gold px-2 py-0.5 rounded"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Verse cards */}
          <div className="space-y-3">
            {result.verses.map((vr) => (
              <VerseCard key={vr.lineNumber} vr={vr} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
