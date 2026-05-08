import { useState, useMemo } from "react";
import { BUHOOR } from "../lib/arud/buhoor-data";
import {
  analyzeAllLines,
  getMeterDisplayPattern,
  type LineAnalysis,
  type SlotCmp,
  type PositionCmp,
} from "../lib/arud/meter-engine";

/* ═══════════════════════════════════════════
   TAFEELA REFERENCE BLOCK
   ═══════════════════════════════════════════ */

function TafeelaRefBlock({ name, pattern }: { name: string; pattern: string }) {
  return (
    <div className="flex-1 min-w-[80px] text-center">
      <div className="px-2 py-1.5 rounded-lg bg-arood-gold/10 border border-arood-gold/20">
        <span className="font-poem text-sm sm:text-base text-arood-gold">{name}</span>
      </div>
      <div className="flex justify-center gap-px mt-1">
        {[...pattern].map((ch, i) => (
          <span
            key={i}
            className={`text-[10px] sm:text-xs font-mono font-bold ${
              ch === "/" ? "text-teal-400" : "text-amber-400"
            }`}
          >
            {ch}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   POSITION BLOCK (single / or 0)
   ═══════════════════════════════════════════ */

function PosBlock({ pos }: { pos: PositionCmp }) {
  let bg = "bg-emerald-500/15 border-emerald-500/30 text-emerald-400";
  let label = pos.actual || pos.expected;

  if (pos.type === "mismatch") {
    bg = "bg-rose-500/15 border-rose-500/30 text-rose-400";
    label = pos.actual || "—";
  } else if (pos.type === "pending") {
    bg = "bg-slate-500/10 border-slate-500/20 text-slate-500";
    label = pos.expected;
  } else if (pos.type === "extra") {
    bg = "bg-amber-500/15 border-amber-500/30 text-amber-400";
    label = pos.actual;
  }

  return (
    <div
      className={`w-6 h-7 sm:w-8 sm:h-8 rounded border flex items-center justify-center text-[10px] sm:text-xs font-mono font-bold ${bg}`}
      title={`متوقع: ${pos.expected === "/" ? "متحرك" : "ساكن"} | موجود: ${pos.actual || "فارغ"}`}
    >
      {label}
    </div>
  );
}

/* ═══════════════════════════════════════════
   SLOT COMPARISON DISPLAY
   ═══════════════════════════════════════════ */

function SlotDisplay({ slot, showEducational }: { slot: SlotCmp; showEducational: boolean }) {
  const isOk = slot.isMatch;
  const hasActual = slot.actualPattern.length > 0;

  return (
    <div className={`rounded-lg border p-2.5 sm:p-3 ${
      isOk ? "border-emerald-500/20 bg-emerald-500/5" :
      hasActual ? "border-rose-500/20 bg-rose-500/5" :
      "border-arood-border/20 bg-arood-card/20"
    }`}>
      {/* Header: tafeela name + match */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className="text-sm">{isOk ? "✅" : hasActual ? "⚠️" : "📝"}</span>
          <span className="font-poem text-sm font-bold text-arood-text">{slot.tafeelaName}</span>
          {slot.isVariant && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/20">
              زحافة
            </span>
          )}
        </div>
        {hasActual && (
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            isOk ? "bg-emerald-500/15 text-emerald-400" : "bg-rose-500/15 text-rose-400"
          }`}>
            {slot.matchPercent}%
          </span>
        )}
      </div>

      {/* Position blocks */}
      <div className="flex flex-wrap gap-[3px]">
        {slot.positions.map((pos, i) => (
          <PosBlock key={i} pos={pos} />
        ))}
      </div>

      {/* Educational hint */}
      {showEducational && hasActual && !isOk && slot.positions.some(p => p.type === "mismatch") && (
        <div className="mt-2 text-[10px] text-rose-300 bg-rose-500/5 border border-rose-500/10 rounded p-2">
          {slot.positions
            .filter(p => p.type === "mismatch")
            .slice(0, 2)
            .map(p => {
              const exp = p.expected === "/" ? "متحرك /" : "ساكن 0";
              const act = p.actual === "/" ? "متحرك /" : p.actual === "0" ? "ساكن 0" : "فارغ";
              return `الموضع ${p.index - slot.startIdx + 1}: متوقع ${exp}، موجود ${act}`;
            })
            .join(" | ")}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   LINE ANALYSIS CARD
   ═══════════════════════════════════════════ */

function LineCard({ analysis, lineNum, showEducational }: {
  analysis: LineAnalysis; lineNum: number; showEducational: boolean;
}) {
  const [expanded, setExpanded] = useState(true);
  const hasData = analysis.rhythmicPattern.length > 0;

  return (
    <div className={`rounded-xl border overflow-hidden ${
      analysis.status === "perfect" ? "border-emerald-500/25" :
      analysis.status === "mismatch" ? "border-rose-500/25" :
      "border-arood-border/20"
    }`}>
      {/* Header */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center justify-between px-4 py-3 border-b border-arood-border/15 hover:bg-arood-card/30 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <span className="text-lg">
            {analysis.status === "perfect" ? "✅" :
             analysis.status === "mismatch" ? "⚠️" :
             analysis.status === "partial" ? "📝" : "ー"}
          </span>
          <span className="text-sm font-bold text-arood-text-dim">السطر {lineNum}</span>
          {hasData && analysis.slotComparisons.some(s => s.isVariant) && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/15">
              زحافة
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {hasData && (
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              analysis.status === "perfect" ? "bg-emerald-500/15 text-emerald-400" :
              analysis.status === "partial" ? "bg-amber-500/15 text-amber-400" :
              "bg-rose-500/15 text-rose-400"
            }`}>
              {analysis.matchPercent}%
            </span>
          )}
          <svg className={`w-4 h-4 text-arood-text-muted transition-transform ${expanded ? "rotate-180" : ""}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {expanded && (
        <div className="p-3 sm:p-4 space-y-4 fade-in">
          {/* Original */}
          <div>
            <p className="text-[9px] text-arood-text-muted uppercase tracking-widest font-bold mb-1">النص الأصلي</p>
            <p className="font-poem text-base sm:text-lg text-arood-text leading-loose text-right" dir="rtl">{analysis.original}</p>
          </div>

          {/* Prosodic writing */}
          {analysis.prosodyWriting !== analysis.original && (
            <div className="pt-3 border-t border-arood-border/10">
              <p className="text-[9px] text-teal-400 uppercase tracking-widest font-bold mb-1">📝 الكتابة العروضية</p>
              <p className="font-poem text-sm sm:text-base text-teal-300 leading-loose text-right" dir="rtl">{analysis.prosodyWriting}</p>
            </div>
          )}

          {/* Rhythmic pattern summary */}
          {hasData && (
            <div className="pt-3 border-t border-arood-border/10">
              <p className="text-[9px] text-arood-text-muted uppercase tracking-widest font-bold mb-1">
                الرموز الإيقاعية ({analysis.rhythmicPattern.length} موضع)
              </p>
              <div className="flex flex-wrap gap-px font-mono text-xs font-bold">
                {[...analysis.rhythmicPattern].map((ch, i) => (
                  <span key={i} className={ch === "/" ? "text-teal-400" : "text-amber-400"}>{ch}</span>
                ))}
              </div>
            </div>
          )}

          {/* Slot-by-slot comparison */}
          {hasData && (
            <div className="pt-3 border-t border-arood-border/10 space-y-2.5">
              <p className="text-[9px] text-arood-text-muted uppercase tracking-widest font-bold">
                مقارنة بالتفعيلات
              </p>
              {analysis.slotComparisons.map((slot, i) => (
                <SlotDisplay key={i} slot={slot} showEducational={showEducational} />
              ))}
            </div>
          )}

          {/* Hint */}
          {hasData && (
            <div className={`text-xs sm:text-sm p-3 rounded-lg ${
              analysis.status === "perfect" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15" :
              analysis.status === "partial" ? "bg-amber-500/10 text-amber-300 border border-amber-500/15" :
              "bg-rose-500/10 text-rose-300 border border-rose-500/15"
            }`}>
              {analysis.hint}
            </div>
          )}

          {/* Educational: char-by-char breakdown */}
          {showEducational && hasData && (
            <div className="pt-3 border-t border-arood-border/10">
              <p className="text-[9px] text-arood-text-muted uppercase tracking-widest font-bold mb-2">
                تفصيل حرف بحرف
              </p>
              <div className="flex flex-wrap gap-1">
                {analysis.charDetails.map((cd, i) => (
                  <div key={i} className="flex flex-col items-center" title={cd.source}>
                    <span className={`text-[10px] font-mono font-bold ${
                      cd.symbol === "/" ? "text-teal-400" : "text-amber-400"
                    }`}>
                      {cd.symbol}
                    </span>
                    <span className="text-[10px] text-arood-text-muted font-poem">{cd.prosodyChar}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


/* ═══════════════════════════════════════════
   MAIN PROSODY WRITER
   ═══════════════════════════════════════════ */

export default function ProsodyWriter() {
  const [bahrId, setBahrId] = useState("");
  const [userText, setUserText] = useState("");
  const [showEducational, setShowEducational] = useState(false);
  const [showRef, setShowRef] = useState(true);

  const bahr = bahrId ? BUHOOR.find(b => b.id === bahrId) : null;
  const meterInfo = bahr ? getMeterDisplayPattern(bahr) : null;

  const lineResults = useMemo(() => {
    if (!bahr || !userText.trim()) return [];
    return analyzeAllLines(userText, bahr);
  }, [userText, bahr]);

  const hasContent = lineResults.some(r => r.rhythmicPattern.length > 0);
  const allPerfect = hasContent && lineResults.every(r => r.status === "perfect");
  const anyMismatch = lineResults.some(r => r.status === "mismatch");

  // Border color for the textarea
  let borderClass = "border-arood-border focus:border-arood-gold focus:ring-arood-gold/20";
  if (bahr && hasContent) {
    if (allPerfect) borderClass = "border-emerald-500/50 focus:border-emerald-400 focus:ring-emerald-400/20 ring-1 ring-emerald-500/20";
    else if (anyMismatch) borderClass = "border-rose-500/50 focus:border-rose-400 focus:ring-rose-400/20 ring-1 ring-rose-500/20";
    else borderClass = "border-amber-500/50 focus:border-amber-400 focus:ring-amber-400/20 ring-1 ring-amber-500/20";
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* ─── HEADER ─── */}
      <div className="text-center space-y-3">
        <span className="text-5xl block mb-2">✍️</span>
        <h2 className="text-3xl font-bold font-title bg-gradient-to-l from-arood-gold via-arood-gold-light to-arood-gold bg-clip-text text-transparent">
          الكتابة العروضية
        </h2>
        <p className="text-arood-text-muted max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
          اختر بحراً ثم اكتب بالتشكيل — التقطيع والمقارنة بالوزن يتمان فوراً حرفاً بحرف
        </p>
      </div>

      {/* ─── METER SELECTOR ─── */}
      <div className="glass-card p-5 sm:p-6">
        <h3 className="font-bold text-arood-gold mb-4 text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-arood-gold" />
          اختر البحر الشعري
        </h3>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-8 gap-2">
          {BUHOOR.map(b => (
            <button key={b.id}
              onClick={() => { setBahrId(b.id); setUserText(""); }}
              className={`py-2.5 px-2 rounded-xl text-sm font-bold border transition-all duration-200 ${
                bahrId === b.id
                  ? "bg-arood-gold/20 text-arood-gold border-arood-gold/30 shadow-lg shadow-arood-gold/5 scale-[1.02]"
                  : "bg-arood-card/50 text-arood-text-dim border-arood-border hover:border-arood-gold/15 hover:text-arood-text"
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* ─── REFERENCE CARD ─── */}
      {bahr && meterInfo && (
        <div className="space-y-3 fade-in">
          <button onClick={() => setShowRef(r => !r)}
            className="flex items-center gap-2 text-sm text-arood-text-muted hover:text-arood-text transition-colors">
            <svg className={`w-4 h-4 transition-transform ${showRef ? "rotate-90" : ""}`}
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            مرجع بحر {bahr.name}
          </button>

          {showRef && (
            <div className="verse-box p-5 sm:p-6 space-y-5 fade-in">
              {/* Key */}
              <div className="text-center space-y-2">
                <p className="text-arood-gold/50 text-[10px]">مفتاح بحر {bahr.name}</p>
                <p className="font-poem text-lg sm:text-xl text-arood-text leading-loose">
                  {bahr.key.split("***")[0]?.trim()}
                </p>
                {bahr.key.includes("***") && (
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-arood-gold/30">✦</span>
                    <p className="font-poem text-base text-arood-gold-light">
                      {bahr.key.split("***")[1]?.trim()}
                    </p>
                  </div>
                )}
              </div>

              {/* Tafaelat with patterns */}
              <div className="border-t border-white/10 pt-4">
                <p className="text-arood-teal text-[10px] mb-3 text-center">
                  التفعيلات ( / متحرك | 0 ساكن )
                </p>
                <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
                  {meterInfo.names.map((name, i) => (
                    <TafeelaRefBlock key={i} name={name} pattern={meterInfo.patterns[i]} />
                  ))}
                </div>
              </div>

              {/* Full pattern */}
              <div className="border-t border-white/10 pt-4">
                <p className="text-arood-text-muted text-[10px] mb-2 text-center">
                  نمط الشطر الكامل ({meterInfo.fullPattern.length} موضع)
                </p>
                <div className="flex flex-wrap justify-center gap-[2px]">
                  {[...meterInfo.fullPattern].map((ch, i) => (
                    <span key={i} className={`text-xs sm:text-sm font-mono font-bold ${
                      ch === "/" ? "text-teal-400" : "text-amber-400"
                    }`}>{ch}</span>
                  ))}
                </div>
              </div>

              {/* Zihafat & Ilal info */}
              {(bahr.zihafat.length > 0 || bahr.ilal.length > 0) && (
                <div className="border-t border-white/10 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {bahr.zihafat.length > 0 && (
                    <div>
                      <p className="text-amber-400 text-[10px] mb-2 font-bold">⚡ الزحافات المسموحة</p>
                      {bahr.zihafat.map((z, i) => (
                        <p key={i} className="text-[10px] text-arood-text-muted mb-1">
                          <span className="text-amber-300">{z.name}</span>: {z.effect}
                          {z.resultName && <span className="text-arood-gold"> ← {z.resultName}</span>}
                        </p>
                      ))}
                    </div>
                  )}
                  {bahr.ilal.length > 0 && (
                    <div>
                      <p className="text-indigo-400 text-[10px] mb-2 font-bold">🔧 العلل</p>
                      {bahr.ilal.map((il, i) => (
                        <p key={i} className="text-[10px] text-arood-text-muted mb-1">
                          <span className="text-indigo-300">{il.name}</span>: {il.effect}
                          {il.resultName && <span className="text-arood-gold"> ← {il.resultName}</span>}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── WRITING AREA ─── */}
      {bahr && (
        <div className="space-y-5 fade-in">
          {/* Controls */}
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-bold text-arood-text text-sm flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-arood-teal" />
              اكتب هنا بالتشكيل
            </h3>
            <button
              onClick={() => setShowEducational(e => !e)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                showEducational
                  ? "bg-arood-gold/15 border-arood-gold/25 text-arood-gold"
                  : "bg-arood-card border-arood-border text-arood-text-muted hover:text-arood-text"
              }`}
            >
              {showEducational ? "📖 الوضع التعليمي" : "📖 وضع تعليمي"}
            </button>
          </div>

          {/* Textarea with live border */}
          <textarea
            value={userText}
            onChange={e => setUserText(e.target.value)}
            className={`arood-input font-poem text-base sm:text-lg leading-[2.5] resize-none min-h-[160px] sm:min-h-[200px] transition-all duration-300 ${borderClass}`}
            placeholder={"اكتب أبياتك بالتشكيل هنا...\nمثال:\nأَلا يَا صَبَا نَجْدٍ مَتَى هِجْتِ مِنْ نَجْدِ\nلَقَدْ زَادَنِي مَسْراكِ وَجْداً عَلَى وَجْدِ"}
            dir="rtl"
            rows={6}
          />

          {/* Live status indicator */}
          {hasContent && (
            <div className={`rounded-xl p-3.5 text-center text-sm font-bold fade-in flex items-center justify-center gap-2 ${
              allPerfect ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" :
              anyMismatch ? "bg-rose-500/10 border border-rose-500/20 text-rose-400" :
              "bg-amber-500/10 border border-amber-500/20 text-amber-300"
            }`}>
              <span className="text-xl">
                {allPerfect ? "✅" : anyMismatch ? "⚠️" : "📝"}
              </span>
              {allPerfect ? `كل الأسطر على وزن بحر ${bahr.name} — أحسنت!` :
               anyMismatch ? "بعض الأسطر خارج الوزن — راجع التفاصيل" :
               "أكمل الكتابة... (نمط جزئي مطابق)"}
            </div>
          )}

          {/* Per-line results */}
          {lineResults.length > 0 && (
            <div className="space-y-3">
              {lineResults.map((result, i) => (
                <LineCard key={i} analysis={result} lineNum={i + 1} showEducational={showEducational} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── WELCOME SCREEN (no meter selected) ─── */}
      {!bahr && (
        <div className="glass-card p-8 text-center space-y-8">
          <div className="text-6xl animate-float">📖</div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold font-title text-arood-gold">
              كيف تعمل الكتابة العروضية؟
            </h3>
            <p className="text-arood-text-muted text-sm max-w-lg mx-auto leading-relaxed">
              اختر بحراً شعرياً ثم اكتب أبياتك بالتشكيل الكامل. يتحول النص تلقائياً إلى
              الرموز الإيقاعية (/ للمتحرك و 0 للساكن) ويُقارَن بالوزن فوراً.
            </p>
          </div>

          {/* Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
            {[
              { n: "١", title: "اختر البحر", desc: "من البحور الستة عشر" },
              { n: "٢", title: "اكتب بالتشكيل", desc: "الحركات تُحوَّل تلقائياً" },
              { n: "٣", title: "شاهد النتيجة", desc: "تقطيع ومقارنة فورية" },
            ].map((s, i) => (
              <div key={i} className="text-center space-y-2 p-4 rounded-xl bg-arood-card/50 border border-arood-border/20">
                <div className="w-10 h-10 rounded-xl bg-arood-gold/10 border border-arood-gold/20 flex items-center justify-center text-arood-gold font-bold text-lg mx-auto">{s.n}</div>
                <h4 className="text-sm font-bold text-arood-text">{s.title}</h4>
                <p className="text-[10px] text-arood-text-muted">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Rules reference */}
          <div className="border-t border-arood-border/20 pt-6">
            <h4 className="text-sm font-bold text-arood-text-dim mb-4">القواعد المُطبَّقة تلقائياً</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[10px]">
              {[
                { rule: "همزة الوصل", ex: "والشمس → وششمس" },
                { rule: "اللام الشمسية", ex: "الشمس → أششمس" },
                { rule: "الشدة ← حرفان", ex: "النُّجوم → أننجوم" },
                { rule: "التنوين ← نون", ex: "صافيةٌ → صافيتن" },
                { rule: "ألف المد ← أأ", ex: "آدم → أأدم" },
                { rule: "التاء المربوطة", ex: "مدرسة → مدرست" },
                { rule: "الألف المقصورة", ex: "موسى → موسا" },
                { rule: "الإشباع", ex: "كتابه → كتابهو" },
              ].map((item, i) => (
                <div key={i} className="p-2.5 rounded-lg bg-arood-card/50 border border-arood-border/30">
                  <p className="font-bold text-arood-gold mb-1">{item.rule}</p>
                  <p className="text-arood-text-muted font-poem">{item.ex}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Tafeelat reference */}
          <div className="border-t border-arood-border/20 pt-6">
            <h4 className="text-sm font-bold text-arood-text-dim mb-4">التفعيلات الأساسية وأنماطها</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
              {[
                { name: "فعولن", pattern: "//0/0" },
                { name: "فاعلن", pattern: "/0//0" },
                { name: "متفاعلن", pattern: "///0//0" },
                { name: "مستفعلن", pattern: "/0/0//0" },
                { name: "فاعلاتن", pattern: "/0//0/0" },
                { name: "مفاعيلن", pattern: "//0/0/0" },
                { name: "مفاعلتن", pattern: "//0///0" },
                { name: "مفعولاتُ", pattern: "/0/0/0/" },
              ].map((t, i) => (
                <div key={i} className="p-3 rounded-lg bg-arood-card/50 border border-arood-border/30 text-center">
                  <p className="font-poem text-base text-arood-gold mb-1">{t.name}</p>
                  <div className="flex justify-center gap-[2px]">
                    {[...t.pattern].map((ch, j) => (
                      <span key={j} className={`text-xs font-mono font-bold ${
                        ch === "/" ? "text-teal-400" : "text-amber-400"
                      }`}>{ch}</span>
                    ))}
                  </div>
                  <p className="text-[9px] text-arood-text-muted mt-1">{t.pattern.length} مواضع</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
