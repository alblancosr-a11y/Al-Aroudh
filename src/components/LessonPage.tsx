import { useState, useEffect } from "react";
import { BUHOOR, ALL_TAFAELAT } from "../lib/arud/buhoor-data";
import { PROSODY_WRITING_RULES } from "../lib/arud/prosody-writing-rules";
import { ZIHAFAT_ILAL_LESSONS, type ZihafLesson, type ZihafExercise } from "../lib/arud/zihafat-lessons";

// ═══════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════

function normalizeArabic(s: string): string {
  return s.replace(/[\u064B-\u065F]/g, "").replace(/\s+/g, "").trim();
}
function checkAnswer(user: string, correct: string): boolean {
  return normalizeArabic(user) === normalizeArabic(correct) || user.trim() === correct.trim();
}

// ═══════════════════════════════════════════
//  ANIMATED TRANSFORMATION DISPLAY
// ═══════════════════════════════════════════

function PatternTransform({ before, after, highlights }: {
  before: { name: string; pattern: string; letters?: string };
  after: { name: string; pattern: string; letters?: string };
  highlights: ZihafLesson["highlights"];
}) {
  const [step, setStep] = useState(0);
  const deletedPos = new Set((highlights || []).filter(h => h.type === "deleted").map(h => h.position));
  const changedPos = new Map((highlights || []).filter(h => h.type === "changed").map(h => [h.position, h]));

  useEffect(() => { setStep(0); const t = setTimeout(() => setStep(1), 600); return () => clearTimeout(t); }, [before, after]);

  return (
    <div className="space-y-4">
      {/* Before */}
      <div className="verse-box p-4 sm:p-5">
        <p className="text-[10px] text-arood-gold/50 mb-2 text-center">قبل التحويل</p>
        <p className="font-poem text-xl sm:text-2xl text-arood-gold-light text-center mb-2">{before.name}</p>
        <div className="flex flex-wrap justify-center gap-1">
          {[...before.pattern].map((ch, i) => {
            const isDel = deletedPos.has(i);
            const isChg = changedPos.has(i);
            let color = ch === "/" ? "text-teal-400" : "text-amber-400";
            let extra = "";
            if (step >= 1 && isDel) { extra = "bg-rose-500/20 border-rose-500/40 text-rose-400 opacity-30 scale-75"; color = ""; }
            if (step >= 1 && isChg) { extra = "bg-blue-500/20 border-blue-500/40 text-blue-400"; color = ""; }
            return (
              <div key={i} className={`w-8 h-9 sm:w-10 sm:h-10 rounded-lg border border-white/10 flex items-center justify-center font-mono text-base sm:text-lg font-bold ${color} ${extra} transition-all duration-500`}
                style={{ transitionDelay: `${i * 60}ms` }}>{ch}</div>
            );
          })}
        </div>
        {before.letters && <p className="text-[10px] text-arood-text-muted text-center mt-2 font-poem">{before.letters}</p>}
      </div>

      {/* Arrow */}
      <div className="flex justify-center">
        <button onClick={() => setStep(s => s >= 2 ? 0 : s + 1)}
          className="w-10 h-10 rounded-full bg-arood-gold/10 border border-arood-gold/20 flex items-center justify-center text-arood-gold hover:bg-arood-gold/20 transition-all active:scale-90">
          <svg className={`w-5 h-5 transition-transform duration-300 ${step >= 1 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* After */}
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 sm:p-5">
        <p className="text-[10px] text-emerald-500/60 mb-2 text-center">بعد التحويل</p>
        <p className="font-poem text-xl sm:text-2xl text-emerald-300 text-center mb-2">{after.name}</p>
        <div className="flex flex-wrap justify-center gap-1">
          {[...after.pattern].map((ch, i) => (
            <div key={i}
              className={`w-8 h-9 sm:w-10 sm:h-10 rounded-lg border border-emerald-500/20 flex items-center justify-center font-mono text-base sm:text-lg font-bold transition-all duration-500 ${ch === "/" ? "text-teal-400" : "text-amber-400"} ${step < 1 ? "opacity-30 scale-75" : "opacity-100 scale-100"}`}
              style={{ transitionDelay: `${i * 60}ms` }}>{ch}</div>
          ))}
        </div>
        {after.letters && <p className="text-[10px] text-arood-text-muted text-center mt-2 font-poem">{after.letters}</p>}
      </div>

      {/* Highlight explanations */}
      {highlights && highlights.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2 text-[10px]">
          {highlights.map((h, i) => (
            <span key={i} className={`px-2.5 py-1 rounded-full border ${
              h.type === "deleted" ? "bg-rose-500/10 border-rose-500/20 text-rose-400" :
              h.type === "changed" ? "bg-blue-500/10 border-blue-500/20 text-blue-400" :
              "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
            }`}>
              {h.type === "deleted" ? "🗑️" : h.type === "changed" ? "🔄" : "✨"} {h.description}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
//  INTERACTIVE EXERCISE ENGINE
//  (with fixed True/False rendering)
// ═══════════════════════════════════════════

function ExerciseEngine({ exercises, onComplete }: { exercises: ZihafExercise[]; onComplete: () => void }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState("");
  const [textInput, setTextInput] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const ex = exercises[currentIdx];
  if (!ex) return null;

  const check = () => {
    const answer = ex.type === "fill_pattern" ? textInput : selected;
    if (!answer) return;
    const ok = checkAnswer(answer, ex.correctAnswer);
    setFeedback(ok ? "correct" : "wrong");
    if (ok) setScore(s => s + 1);
    setTimeout(() => {
      if (currentIdx + 1 < exercises.length) {
        setCurrentIdx(i => i + 1); setSelected(""); setTextInput(""); setFeedback(null);
      } else { setDone(true); }
    }, ok ? 1200 : 2500);
  };

  const showAndMove = () => {
    setFeedback(null);
    setSelected(ex.correctAnswer);
    setTimeout(() => {
      if (currentIdx + 1 < exercises.length) {
        setCurrentIdx(i => i + 1); setSelected(""); setTextInput(""); setFeedback(null);
      } else { setDone(true); }
    }, 1500);
  };

  if (done) {
    const pct = score / exercises.length;
    return (
      <div className="text-center py-8 space-y-4 fade-in">
        <div className="text-6xl">{pct === 1 ? "🏆" : pct >= 0.7 ? "🎉" : "💪"}</div>
        <h3 className={`text-2xl font-bold font-title ${pct >= 0.7 ? "text-emerald-400" : "text-arood-gold"}`}>
          {pct === 1 ? "ممتاز! درجة كاملة!" : pct >= 0.7 ? "أحسنت! أداء جيد" : "تابع التعلم — ستحسن!"}
        </h3>
        <p className="text-arood-text-muted">{score}/{exercises.length} إجابات صحيحة</p>
        <div className="flex justify-center gap-3 pt-2">
          <button onClick={() => { setCurrentIdx(0); setSelected(""); setTextInput(""); setFeedback(null); setScore(0); setDone(false); }}
            className="btn-ghost">إعادة التمارين</button>
          <button onClick={onComplete} className="btn-gold">الدرس التالي ←</button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 fade-in" key={currentIdx}>
      {/* Progress */}
      <div className="flex items-center justify-between text-xs text-arood-text-muted mb-1">
        <span>تمرين {currentIdx + 1} من {exercises.length}</span>
        <span className="text-arood-gold">{score}/{currentIdx + (feedback ? 1 : 0)}</span>
      </div>
      <div className="flex gap-1 mb-4">
        {exercises.map((_, i) => (
          <div key={i} className={`flex-1 h-1 rounded-full transition-colors ${i < currentIdx ? "bg-emerald-500" : i === currentIdx ? "bg-arood-gold" : "bg-arood-border"}`} />
        ))}
      </div>

      {/* Question */}
      <div className="glass-card p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm px-2 py-0.5 rounded bg-arood-gold/10 text-arood-gold border border-arood-gold/15">
            {ex.type === "multiple_choice" ? "اختيار" : ex.type === "fill_pattern" ? "أكمل" : ex.type === "identify_name" ? "حدّد" : "صح/خطأ"}
          </span>
        </div>
        <p className="font-bold text-arood-text text-base sm:text-lg leading-relaxed" dir="rtl">{ex.question}</p>
      </div>

      {/* ─── OPTIONS: Multiple Choice / Identify ─── */}
      {(ex.type === "multiple_choice" || ex.type === "identify_name") && ex.options && (
        <div className="space-y-2">
          {ex.options.map((opt, i) => (
            <button key={i} onClick={() => { if (!feedback) setSelected(opt); }}
              className={`w-full text-right p-3.5 sm:p-4 rounded-xl border-2 transition-all duration-200 font-poem text-sm sm:text-base ${
                feedback
                  ? normalizeArabic(opt) === normalizeArabic(ex.correctAnswer)
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                    : selected === opt && normalizeArabic(opt) !== normalizeArabic(ex.correctAnswer)
                    ? "bg-rose-500/10 border-rose-500/30 text-rose-400"
                    : "border-arood-border/30 text-arood-text-muted"
                  : selected === opt
                  ? "bg-arood-gold/10 border-arood-gold/30 text-arood-gold"
                  : "border-arood-border hover:border-arood-gold/15 text-arood-text-dim hover:text-arood-text cursor-pointer"
              }`} dir="rtl">
              <span className="inline-block w-6 text-center ml-2 text-xs text-arood-text-muted">{String.fromCharCode(1571 + i)}</span>
              {opt}
            </button>
          ))}
        </div>
      )}

      {/* ─── OPTIONS: True/False (dedicated buttons) ─── */}
      {ex.type === "true_false" && (
        <div className="grid grid-cols-2 gap-3">
          {["صحيح", "خطأ"].map((opt) => {
            const isCorrect = normalizeArabic(opt) === normalizeArabic(ex.correctAnswer);
            const isSelected = selected === opt;
            return (
              <button key={opt} onClick={() => { if (!feedback) setSelected(opt); }}
                className={`py-5 rounded-xl border-2 text-lg sm:text-xl font-bold font-title transition-all duration-200 ${
                  feedback
                    ? isCorrect
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 scale-105"
                      : isSelected && !isCorrect
                      ? "bg-rose-500/10 border-rose-500/30 text-rose-400 scale-95"
                      : "border-arood-border/30 text-arood-text-muted"
                  : isSelected
                  ? "bg-arood-gold/10 border-arood-gold/30 text-arood-gold"
                  : "border-arood-border hover:border-arood-gold/15 text-arood-text-dim hover:text-arood-text cursor-pointer"
                }`}>
                <span className="text-2xl block mb-1">{opt === "صحيح" ? "✅" : "❌"}</span>
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {/* ─── FILL IN PATTERN ─── */}
      {ex.type === "fill_pattern" && (
        <div className="space-y-3">
          <input type="text" value={textInput} onChange={e => { setTextInput(e.target.value); setFeedback(null); }}
            onKeyDown={e => e.key === "Enter" && textInput.trim() && check()}
            className="arood-input text-lg font-mono text-center tracking-widest" placeholder="اكتب النمط هنا..." dir="ltr" />
        </div>
      )}

      {/* Feedback */}
      {feedback === "correct" && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-center fade-in">
          <span className="text-2xl">✅</span>
          <p className="text-emerald-400 font-bold text-sm mt-1">أحسنت!</p>
          <p className="text-emerald-400/70 text-xs mt-1">{ex.explanation}</p>
        </div>
      )}
      {feedback === "wrong" && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 fade-in">
          <span className="text-xl">❌</span>
          <p className="text-rose-400 font-bold text-sm">حاول مجدداً!</p>
          <p className="text-arood-text-muted text-xs mt-1">الإجابة الصحيحة: <strong className="text-arood-gold">{ex.correctAnswer}</strong></p>
          <p className="text-arood-text-muted text-[10px] mt-1">{ex.explanation}</p>
          <button onClick={showAndMove} className="text-[10px] text-rose-400 underline mt-2 block">أرني الإجابة وتابع</button>
        </div>
      )}

      {/* Submit */}
      {!feedback && (
        <button onClick={check} disabled={ex.type === "fill_pattern" ? !textInput.trim() : !selected}
          className="btn-gold w-full py-3 disabled:opacity-40">
          تحقق ✓
        </button>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
//  ZIHAF/ILAL LESSON VIEW
// ═══════════════════════════════════════════

function ZihafatLessonView({ lesson, onNext, onBack }: { lesson: ZihafLesson; onNext: () => void; onBack: () => void }) {
  const [phase, setPhase] = useState<"learn" | "exercise">("learn");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="btn-ghost text-xs py-1.5 px-3 flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          رجوع
        </button>
      </div>

      {/* Title */}
      <div className="text-center space-y-2">
        <span className="text-4xl sm:text-5xl block mb-2">
          {lesson.type === "zihaf" ? "⚡" : lesson.type === "ilal" ? "🔧" : lesson.type === "review" ? "📝" : "📖"}
        </span>
        <h2 className={`text-2xl sm:text-3xl font-bold font-title ${
          lesson.type === "zihaf" ? "text-amber-400" : lesson.type === "ilal" ? "text-indigo-400" : "text-arood-gold"
        }`}>{lesson.name}</h2>
        <p className="text-arood-text-muted text-sm max-w-lg mx-auto">{lesson.shortExplanation}</p>
      </div>

      {phase === "learn" ? (
        <div className="space-y-6 fade-in">
          {/* Explanation */}
          <div className="glass-card p-5 sm:p-6">
            <div className="text-arood-text-dim text-sm leading-relaxed whitespace-pre-line">{lesson.fullExplanation}</div>
          </div>

          {/* Animated transformation */}
          {lesson.beforeTafeelah && lesson.afterTafeelah && (
            <PatternTransform before={lesson.beforeTafeelah} after={lesson.afterTafeelah} highlights={lesson.highlights} />
          )}

          {/* Word example */}
          {lesson.wordExample && (
            <div className="glass-card p-5">
              <h4 className="text-sm font-bold text-arood-teal mb-3 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-arood-teal" /> مثال على كلمة حقيقية
              </h4>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
                <div className="text-center">
                  <p className="text-[10px] text-arood-text-muted mb-1">قبل</p>
                  <p className="font-poem text-lg sm:text-xl text-arood-text bg-arood-card/50 px-4 py-2 rounded-xl border border-arood-border/30">{lesson.wordExample.before}</p>
                </div>
                <div className="text-arood-gold text-2xl animate-pulse">←</div>
                <div className="text-center">
                  <p className="text-[10px] text-emerald-400 mb-1">بعد</p>
                  <p className="font-poem text-lg sm:text-xl text-emerald-400 bg-emerald-500/5 px-4 py-2 rounded-xl border border-emerald-500/20">{lesson.wordExample.after}</p>
                </div>
              </div>
              <p className="text-center text-[11px] text-arood-text-muted mt-3">{lesson.wordExample.explanation}</p>
            </div>
          )}

          {/* Action */}
          {lesson.exercises.length > 0 ? (
            <button onClick={() => setPhase("exercise")} className="btn-gold w-full py-3.5 text-base">
              🖊️ ابدأ التمارين ({lesson.exercises.length})
            </button>
          ) : (
            <button onClick={onNext} className="btn-gold w-full py-3">الدرس التالي ←</button>
          )}
        </div>
      ) : (
        <ExerciseEngine exercises={lesson.exercises} onComplete={onNext} />
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
//  ZIHAFAT/ILAL PORTAL (filterable)
// ═══════════════════════════════════════════

function ZihafatIlalPortal({ mode, onComplete }: { mode: "zihafat" | "ilal"; onComplete: () => void }) {
  const [view, setView] = useState<"menu" | "lesson">("menu");
  const [lessonIdx, setLessonIdx] = useState(0);
  const [completed, setCompleted] = useState<Set<number>>(new Set());

  const allLessons = [...ZIHAFAT_ILAL_LESSONS].sort((a, b) => a.order - b.order);
  const lessons = allLessons.filter(l => {
    if (mode === "zihafat") return l.type === "intro_zihaf" || l.type === "zihaf";
    return l.type === "intro_ilal" || l.type === "ilal" || l.type === "review";
  });

  const lesson = lessons[lessonIdx];

  const goNext = () => {
    setCompleted(prev => new Set([...prev, lessonIdx]));
    if (lessonIdx + 1 < lessons.length) {
      setLessonIdx(i => i + 1); setView("lesson");
    } else {
      onComplete(); setView("menu");
    }
  };

  if (view === "lesson" && lesson) {
    return <ZihafatLessonView key={lesson.id} lesson={lesson} onNext={goNext} onBack={() => setView("menu")} />;
  }

  const sectionTitle = mode === "zihafat" ? "الزحافات" : "العلل";
  const sectionDesc = mode === "zihafat" ? "التغييرات التي تطرأ على الأسباب في التفعيلة" : "التغييرات التي تطرأ على الأوتاد في التفعيلة";
  const sectionIcon = mode === "zihafat" ? "⚡" : "🔧";
  const sectionColor = mode === "zihafat" ? "text-amber-400" : "text-indigo-400";

  return (
    <div className="space-y-6">
      <div className="text-center space-y-3">
        <span className="text-5xl block mb-2">{sectionIcon}</span>
        <h2 className={`text-3xl font-bold font-title ${sectionColor}`}>{sectionTitle}</h2>
        <p className="text-arood-text-muted max-w-xl mx-auto text-sm leading-relaxed">{sectionDesc}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {lessons.map((l, i) => {
          const isCompleted = completed.has(i);
          const isZihaf = l.type === "zihaf";
          const isIlal = l.type === "ilal";
          const isIntro = l.type === "intro_zihaf" || l.type === "intro_ilal";

          return (
            <button key={l.id} onClick={() => { setLessonIdx(i); setView("lesson"); }}
              className={`glass-card p-4 sm:p-5 text-right group transition-all duration-200 ${
                isCompleted ? "border-emerald-500/20 bg-emerald-500/5" :
                isZihaf ? "border-amber-500/15 hover:border-amber-500/30" :
                isIlal ? "border-indigo-500/15 hover:border-indigo-500/30" :
                "border-arood-border hover:border-arood-gold/20"
              }`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{isCompleted ? "✅" : isZihaf ? "⚡" : isIlal ? "🔧" : "📖"}</span>
                  <div>
                    <h4 className={`font-bold text-sm ${isCompleted ? "text-emerald-400" : isZihaf ? "text-amber-400" : isIlal ? "text-indigo-400" : "text-arood-gold"}`}>{l.name}</h4>
                    {isIntro && <span className="text-[9px] text-arood-text-muted">مقدمة</span>}
                    {isZihaf && <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400">زحافة</span>}
                    {isIlal && <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400">علة</span>}
                  </div>
                </div>
                <span className="text-xs text-arood-text-muted">{l.exercises.length} تمرين</span>
              </div>
              <p className="text-xs text-arood-text-muted mt-2 leading-relaxed">{l.shortExplanation}</p>
              {l.beforeTafeelah && l.afterTafeelah && (
                <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-arood-border/15 text-[10px]">
                  <span className="font-poem text-arood-text-dim">{l.beforeTafeelah.name}</span>
                  <span className="text-arood-gold">←</span>
                  <span className="font-poem text-emerald-400">{l.afterTafeelah.name}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
//  WRITING LESSON
// ═══════════════════════════════════════════

function WritingLesson({ onComplete }: { onComplete: () => void }) {
  const [ruleIdx, setRuleIdx] = useState(0);
  const [phase, setPhase] = useState<"learn" | "exercise" | "complete">("learn");
  const [userAnswer, setUserAnswer] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [exIdx, setExIdx] = useState(0);
  const [allDone, setAllDone] = useState(false);

  const rules = [...PROSODY_WRITING_RULES].sort((a, b) => a.order - b.order);
  const rule = rules[ruleIdx];
  if (!rule) return null;
  const exercise = rule.exercises[exIdx];

  const submitEx = () => {
    if (!exercise) return;
    const ok = checkAnswer(userAnswer, exercise.correctAnswer);
    setFeedback(ok ? "correct" : "wrong");
    if (ok) setTimeout(() => {
      if (exIdx + 1 >= rule.exercises.length) setAllDone(true);
      else { setExIdx(i => i + 1); setUserAnswer(""); setFeedback(null); }
    }, 1200);
  };

  const nextRule = () => {
    if (ruleIdx + 1 < rules.length) {
      setRuleIdx(i => i + 1); setPhase("learn"); setExIdx(0); setUserAnswer(""); setFeedback(null); setAllDone(false);
    } else setPhase("complete");
  };

  if (phase === "complete") {
    return (
      <div className="text-center py-12 space-y-5 fade-in">
        <span className="text-7xl block">🎓</span>
        <h3 className="text-3xl font-bold font-title text-arood-gold">أحسنت! أكملت دروس الكتابة العروضية</h3>
        <button onClick={onComplete} className="btn-gold px-8 py-3 text-base">انتقل للمرحلة التالية ←</button>
      </div>
    );
  }

  if (allDone) {
    return (
      <div className="text-center py-8 space-y-5 fade-in">
        <span className="text-6xl block">🎉</span>
        <h3 className="text-2xl font-bold font-title text-emerald-400">أحسنت! أتقنت هذه القاعدة</h3>
        <button onClick={nextRule} className="btn-teal px-8 py-3">القاعدة التالية ←</button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="glass-card p-3 flex items-center justify-between text-xs text-arood-text-muted">
        <span>القاعدة {ruleIdx + 1} من {rules.length}</span>
        <div className="flex gap-1">{rules.map((_, i) => (
          <div key={i} className={`w-4 h-1.5 rounded-full ${i < ruleIdx ? "bg-emerald-500" : i === ruleIdx ? "bg-arood-gold" : "bg-arood-border"}`} />
        ))}</div>
      </div>

      {phase === "learn" ? (
        <div className="space-y-5 fade-in">
          <div className="glass-card p-6">
            <h3 className="text-xl font-bold font-title text-arood-gold mb-3">📖 {rule.arabicTitle}</h3>
            <div className="text-arood-text-dim leading-relaxed whitespace-pre-line text-sm">{rule.explanation}</div>
          </div>
          {rule.examples.length > 0 && (
            <div className="glass-card p-5">
              <h4 className="font-bold text-arood-teal text-sm mb-3">أمثلة:</h4>
              <div className="space-y-2">
                {rule.examples.map((ex, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-3 p-3 rounded-lg bg-arood-card/50 border border-arood-border/30">
                    <span className="font-poem text-arood-text-dim">{ex.original}</span>
                    <span className="text-arood-gold">←</span>
                    <span className="font-poem text-emerald-400 font-bold">{ex.prosody}</span>
                    {ex.note && <span className="text-[10px] text-arood-text-muted mr-auto">💡 {ex.note}</span>}
                  </div>
                ))}
              </div>
            </div>
          )}
          {rule.exercises.length > 0 ? (
            <button onClick={() => setPhase("exercise")} className="btn-gold w-full py-3">🖊️ ابدأ التمرين</button>
          ) : (
            <button onClick={nextRule} className="btn-gold w-full py-3">التالي ←</button>
          )}
        </div>
      ) : exercise ? (
        <div className="space-y-5 fade-in">
          <div className="flex items-center justify-between text-xs text-arood-text-muted">
            <span>تمرين {exIdx + 1} من {rule.exercises.length}</span>
            <div className="flex gap-1">{rule.exercises.map((_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full ${i < exIdx ? "bg-emerald-400" : i === exIdx ? "bg-arood-gold" : "bg-arood-border"}`} />
            ))}</div>
          </div>
          <div className="glass-card p-6">
            <p className="font-bold text-arood-text text-sm mb-3">{exercise.question}</p>
            <div className="text-center my-3">
              <span className="font-poem text-2xl text-arood-gold bg-arood-card/50 px-5 py-2 rounded-xl border border-arood-gold/20">{exercise.word}</span>
            </div>
          </div>
          <input type="text" value={userAnswer} onChange={e => { setUserAnswer(e.target.value); setFeedback(null); }}
            onKeyDown={e => e.key === "Enter" && submitEx()}
            className="arood-input text-lg font-poem text-center" placeholder="اكتب الإجابة..." dir="rtl" />
          {exercise.hint && <p className="text-[10px] text-arood-text-muted text-right">💡 {exercise.hint}</p>}
          {feedback === "correct" && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-center fade-in">
              <span className="text-xl">✅</span><p className="text-emerald-400 font-bold text-sm mt-1">أحسنت!</p>
            </div>
          )}
          {feedback === "wrong" && (
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 fade-in">
              <p className="text-rose-400 font-bold text-sm">❌ حاول مجدداً!</p>
              <button onClick={() => { setUserAnswer(exercise.correctAnswer); setFeedback("correct");
                setTimeout(() => { if (exIdx + 1 >= rule.exercises.length) setAllDone(true);
                  else { setExIdx(i => i + 1); setUserAnswer(""); setFeedback(null); } }, 1500);
              }} className="text-[10px] text-rose-400 underline mt-1 block">أرني الإجابة</button>
            </div>
          )}
          <button onClick={submitEx} disabled={!userAnswer.trim()} className="btn-gold w-full py-3">تحقق ✓</button>
        </div>
      ) : null}
    </div>
  );
}

// ═══════════════════════════════════════════
//  BAHR LESSONS
// ═══════════════════════════════════════════

function BahrLessonsPortal({ onComplete }: { onComplete: () => void }) {
  const [selectedBahrId, setSelectedBahrId] = useState("");
  const [bahrPhase, setBahrPhase] = useState<"select" | "intro" | "quiz1" | "quiz2" | "done">("select");
  const [quizAnswer, setQuizAnswer] = useState<number | string | null>(null);
  const [quizAnswered, setQuizAnswered] = useState(false);

  const bahr = selectedBahrId ? BUHOOR.find(b => b.id === selectedBahrId) : null;

  if (bahrPhase === "select" || !bahr) {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <span className="text-4xl block mb-2">🎵</span>
          <h3 className="text-xl font-bold font-title text-arood-gold">اختر بحراً لتعلمه</h3>
          <p className="text-arood-text-muted text-xs">أكمل بحراً واحداً على الأقل لفتح المرحلة التالية</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {BUHOOR.map(b => (
            <button key={b.id} onClick={() => { setSelectedBahrId(b.id); setBahrPhase("intro"); }}
              className="glass-card p-4 text-center group hover:border-arood-gold/30 transition-all">
              <span className="text-lg font-bold font-title text-arood-text group-hover:text-arood-gold transition-colors">{b.name}</span>
              <div className="flex flex-wrap justify-center gap-1 mt-2">
                {b.tafaelat.slice(0, 2).map((t, i) => (
                  <span key={i} className="text-[10px] px-1.5 py-0.5 rounded bg-arood-gold/10 text-arood-gold border border-arood-gold/15">{t}</span>
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (bahrPhase === "intro") {
    return (
      <div className="space-y-5 fade-in">
        <div className="verse-box p-6 text-center space-y-4">
          <h3 className="text-2xl font-bold font-title text-arood-gold-light">بحر {bahr.name}</h3>
          <div className="font-poem text-lg leading-loose text-arood-text">{bahr.key.split("***")[0]?.trim()}</div>
          {bahr.key.includes("***") && <div className="font-poem text-base text-arood-gold-light">{bahr.key.split("***")[1]?.trim()}</div>}
          <div className="flex flex-wrap justify-center gap-2 mt-3">
            {bahr.tafaelat.map((t, i) => <span key={i} className="px-2.5 py-1 rounded bg-arood-gold/10 text-arood-gold border border-arood-gold/20 font-poem">{t}</span>)}
          </div>
        </div>
        <div className="glass-card p-5">
          <p className="text-arood-text-dim leading-relaxed text-sm">{bahr.description}</p>
        </div>
        <button onClick={() => setBahrPhase("quiz1")} className="btn-gold w-full py-3">ابدأ الاختبار ←</button>
        <button onClick={() => setBahrPhase("select")} className="btn-ghost w-full py-2">→ رجوع</button>
      </div>
    );
  }

  if (bahrPhase === "quiz1") {
    const correctCount = bahr.tafaelat.length;
    const options = [correctCount - 1, correctCount, correctCount + 1, correctCount + 2].filter(n => n > 0).sort(() => Math.random() - 0.5);
    return (
      <div className="space-y-5 fade-in">
        <div className="text-center"><span className="text-4xl block">🧮</span><h3 className="text-xl font-bold font-title text-arood-gold mt-2">كم عدد تفعيلات بحر {bahr.name}؟</h3></div>
        <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
          {options.map(n => (
            <button key={n} onClick={() => { if (!quizAnswered) { setQuizAnswer(n); setQuizAnswered(true); if (n === correctCount) setTimeout(() => { setBahrPhase("quiz2"); setQuizAnswer(null); setQuizAnswered(false); }, 1000); } }}
              className={`py-6 text-3xl font-bold rounded-xl border-2 transition-all ${
                quizAnswered ? n === correctCount ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" : n === quizAnswer ? "bg-rose-500/15 border-rose-500/30 text-rose-400" : "bg-arood-card border-arood-border text-arood-text-muted"
                : "bg-arood-card border-arood-border text-arood-text hover:border-arood-gold/30 cursor-pointer"
              }`}>{n}</button>
          ))}
        </div>
        {quizAnswered && quizAnswer !== correctCount && (
          <div className="text-center p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            <p className="font-bold">❌ الإجابة: {correctCount} تفعيلات</p>
            <button onClick={() => { setBahrPhase("quiz2"); setQuizAnswer(null); setQuizAnswered(false); }} className="btn-ghost mt-2 text-xs py-1">التالي ←</button>
          </div>
        )}
      </div>
    );
  }

  if (bahrPhase === "quiz2") {
    const uniqueTaf = [...new Set(bahr.tafaelat)];
    const correctSet = new Set(uniqueTaf);
    const wrongOpts = ALL_TAFAELAT.filter(t => !correctSet.has(t)).sort(() => Math.random() - 0.5).slice(0, 4);
    const allOpts = [...uniqueTaf, ...wrongOpts].sort(() => Math.random() - 0.5);
    return <Quiz2Inner allOpts={allOpts} correctSet={correctSet} uniqueTaf={uniqueTaf} bahrName={bahr.name} onComplete={() => setBahrPhase("done")} />;
  }

  return (
    <div className="text-center py-10 space-y-5 fade-in">
      <span className="text-7xl block">🎉</span>
      <h3 className="text-2xl font-bold font-title text-arood-gold">أحسنت! أكملت درس بحر {bahr.name}</h3>
      <div className="flex justify-center gap-3">
        <button onClick={() => { setBahrPhase("select"); setSelectedBahrId(""); }} className="btn-ghost">→ بحر آخر</button>
        <button onClick={onComplete} className="btn-gold">أنهيت مرحلة البحور ←</button>
      </div>
    </div>
  );
}

function Quiz2Inner({ allOpts, correctSet, uniqueTaf, bahrName, onComplete }: {
  allOpts: string[]; correctSet: Set<string>; uniqueTaf: string[]; bahrName: string; onComplete: () => void;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const isCorrect = submitted && selected.size === uniqueTaf.length && uniqueTaf.every(t => selected.has(t));

  return (
    <div className="space-y-5 fade-in">
      <div className="text-center"><span className="text-4xl block">🎯</span><h3 className="text-xl font-bold font-title text-arood-gold mt-2">اختر تفعيلات بحر {bahrName}</h3></div>
      <div className="flex flex-wrap justify-center gap-2">
        {allOpts.map(t => {
          const isC = correctSet.has(t); const isSel = selected.has(t);
          return (
            <button key={t} onClick={() => { if (!submitted) setSelected(prev => { const n = new Set(prev); if (n.has(t)) n.delete(t); else n.add(t); return n; }); }}
              className={`font-poem text-base px-3.5 py-1.5 rounded-xl border-2 transition-all ${
                submitted ? isC ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" : isSel ? "bg-rose-500/15 border-rose-500/30 text-rose-400" : "border-arood-border text-arood-text-muted"
                : isSel ? "bg-arood-gold/20 border-arood-gold/30 text-arood-gold" : "bg-arood-card border-arood-border text-arood-text-dim hover:border-arood-gold/20 cursor-pointer"
              }`}>{t}</button>
          );
        })}
      </div>
      {!submitted && <button onClick={() => setSubmitted(true)} disabled={selected.size === 0} className="btn-gold w-full py-3">تحقق</button>}
      {submitted && (
        <div className={`text-center p-4 rounded-xl text-sm ${isCorrect ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400" : "bg-rose-500/10 border border-rose-500/20 text-rose-400"}`}>
          {isCorrect ? <p className="font-bold">✅ ممتاز!</p> : <><p className="font-bold">❌ الصحيح: {uniqueTaf.join("، ")}</p><button onClick={onComplete} className="btn-ghost mt-2 text-xs py-1">التالي ←</button></>}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
//  PROGRESSIVE 4-STAGE SYSTEM
// ═══════════════════════════════════════════

const STAGES = [
  { id: 1, title: "الكتابة العروضية", icon: "📜", desc: "11 قاعدة لتحويل النص إلى الكتابة العروضية", color: "teal" },
  { id: 2, title: "البحور الشعرية", icon: "🎵", desc: "تعلم البحور الستة عشر مع اختبارات", color: "gold" },
  { id: 3, title: "الزحافات", icon: "⚡", desc: "التحولات الإيقاعية — حذف وإسكان في الأسباب", color: "amber" },
  { id: 4, title: "العلل", icon: "🔧", desc: "التغييرات التي تطرأ على الأوتاد", color: "indigo" },
] as const;

type StageId = 1 | 2 | 3 | 4;

export default function LessonPage() {
  const [completedStages, setCompletedStages] = useState<Set<StageId>>(new Set());
  const [activeStage, setActiveStage] = useState<StageId | null>(null);

  const unlockStage = (stage: StageId): boolean => {
    if (stage === 1) return true;
    for (let i = 1; i < stage; i++) {
      if (!completedStages.has(i as StageId)) return false;
    }
    return true;
  };

  const markComplete = (stage: StageId) => {
    setCompletedStages(prev => new Set([...prev, stage]));
    setActiveStage(null);
  };

  // ─── MAIN MENU ───
  if (activeStage === null) {
    return (
      <div className="space-y-8">
        <div className="text-center space-y-3">
          <span className="text-5xl block mb-2">📖</span>
          <h2 className="text-3xl font-bold font-title text-arood-gold">الدروس التفاعلية</h2>
          <p className="text-arood-text-muted">تعلّم بالترتيب — كل مرحلة تفتح التي تليها</p>
        </div>

        {/* Progress overview */}
        <div className="flex items-center justify-center gap-2 mb-4">
          {STAGES.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              {i > 0 && <div className={`w-6 sm:w-10 h-0.5 rounded ${completedStages.has(s.id as StageId) || unlockStage(s.id) ? "bg-arood-gold/40" : "bg-arood-border"}`} />}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                completedStages.has(s.id) ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" :
                unlockStage(s.id) ? "bg-arood-gold/15 text-arood-gold border border-arood-gold/25" :
                "bg-arood-card text-arood-text-muted border border-arood-border/50 opacity-50"
              }`}>{completedStages.has(s.id) ? "✓" : s.id}</div>
            </div>
          ))}
        </div>

        {/* Stage cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
          {STAGES.map((stage) => {
            const unlocked = unlockStage(stage.id);
            const completed = completedStages.has(stage.id);

            return (
              <button key={stage.id}
                onClick={() => unlocked && setActiveStage(stage.id)}
                disabled={!unlocked}
                className={`glass-card p-5 sm:p-6 text-right transition-all duration-200 ${
                  completed ? "border-emerald-500/20 bg-emerald-500/5" :
                  unlocked ? "border-arood-gold/20 hover:border-arood-gold/40 cursor-pointer" :
                  "border-arood-border/30 opacity-40 cursor-not-allowed"
                }`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                    completed ? "bg-emerald-500/10" : unlocked ? "bg-arood-gold/10" : "bg-arood-card"
                  }`}>
                    {completed ? "✅" : unlocked ? stage.icon : "🔒"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-arood-text-muted">المرحلة {stage.id}</span>
                      {completed && <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400">مكتملة</span>}
                    </div>
                    <h3 className={`font-bold text-base ${
                      completed ? "text-emerald-400" : unlocked ? "text-arood-text" : "text-arood-text-muted"
                    }`}>{stage.title}</h3>
                  </div>
                </div>
                <p className="text-xs text-arood-text-muted leading-relaxed">{stage.desc}</p>
                {!unlocked && (
                  <p className="text-[10px] text-rose-400 mt-2 flex items-center gap-1">
                    🔒 أكمل المرحلة {stage.id - 1} أولاً
                  </p>
                )}
                {unlocked && !completed && (
                  <p className="text-[10px] text-arood-gold mt-2">ابدأ التعلم ←</p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ─── ACTIVE STAGE ───
  return (
    <div className="space-y-4">
      <button onClick={() => setActiveStage(null)} className="btn-ghost flex items-center gap-2 text-sm">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        رجوع للقائمة
      </button>

      {/* Stage indicator */}
      <div className="flex items-center gap-2 text-xs text-arood-text-muted glass-card p-2.5">
        {STAGES.map((s, i) => (
          <div key={s.id} className="flex items-center gap-1.5">
            {i > 0 && <div className="w-3 h-px bg-arood-border" />}
            <span className={activeStage === s.id ? "text-arood-gold font-bold" : completedStages.has(s.id) ? "text-emerald-400" : "text-arood-text-muted"}>
              {s.icon} {s.title}
            </span>
          </div>
        ))}
      </div>

      {activeStage === 1 && <WritingLesson onComplete={() => markComplete(1)} />}
      {activeStage === 2 && <BahrLessonsPortal onComplete={() => markComplete(2)} />}
      {activeStage === 3 && <ZihafatIlalPortal mode="zihafat" onComplete={() => markComplete(3)} />}
      {activeStage === 4 && <ZihafatIlalPortal mode="ilal" onComplete={() => markComplete(4)} />}
    </div>
  );
}
