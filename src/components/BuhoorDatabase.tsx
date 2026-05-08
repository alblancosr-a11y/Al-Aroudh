import { useState } from "react";
import { BUHOOR, type Bahr } from "../lib/arud/buhoor-data";

export default function BuhoorDatabase() {
  const [search, setSearch] = useState("");
  const [selectedBahr, setSelectedBahr] = useState<Bahr | null>(null);

  const filtered = BUHOOR.filter(
    (b) =>
      b.name.includes(search) ||
      b.tafaelat.some((t) => t.includes(search)) ||
      b.description.includes(search)
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <span className="text-5xl block mb-2">🎵</span>
        <h2 className="text-3xl font-bold font-title text-arood-gold">
          بحور الشعر العربية
        </h2>
        <p className="text-arood-text-muted">
          استكشف البحور الستة عشر مع تفاصيل التفعيلات والزحافات والعلل
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-lg mx-auto">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن بحر أو تفعيلة..."
          className="arood-input pr-10 text-right"
          dir="rtl"
        />
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-arood-text-muted">
          🔍
        </span>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* List */}
        <div className="lg:col-span-4 space-y-2 max-h-[70vh] overflow-y-auto pr-2">
          {filtered.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelectedBahr(b)}
              className={`w-full text-right p-4 rounded-xl transition-all duration-200 group ${
                selectedBahr?.id === b.id
                  ? "bg-arood-gold/15 border border-arood-gold/30 shadow-lg shadow-arood-gold/5"
                  : "glass-card hover:border-arood-gold/20"
              }`}
            >
              <div className="flex items-center justify-between">
                <h3
                  className={`font-bold font-title text-lg ${
                    selectedBahr?.id === b.id
                      ? "text-arood-gold"
                      : "text-arood-text group-hover:text-arood-gold"
                  } transition-colors`}
                >
                  بحر {b.name}
                </h3>
                <svg
                  className={`w-4 h-4 text-arood-text-muted transition-transform ${
                    selectedBahr?.id === b.id ? "rotate-90" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {b.tafaelat.slice(0, 3).map((t, i) => (
                  <span key={i} className="tafila-box text-xs">
                    {t}
                  </span>
                ))}
                {b.tafaelat.length > 3 && (
                  <span className="text-xs text-arood-text-muted">
                    +{b.tafaelat.length - 3}
                  </span>
                )}
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-8 text-arood-text-muted">
              لا نتائج مطابقة
            </div>
          )}
        </div>

        {/* Detail */}
        <div className="lg:col-span-8">
          {selectedBahr ? (
            <div className="space-y-5 fade-in">
              {/* Header card */}
              <div className="verse-box p-6 sm:p-8">
                <div className="text-center space-y-4">
                  <h3 className="text-3xl font-bold font-title text-arood-gold-light">
                    بحر {selectedBahr.name}
                  </h3>

                  {/* Key */}
                  <div className="mt-4 space-y-2">
                    <p className="text-arood-gold/60 text-xs">المفتاح</p>
                    <div className="font-poem text-lg sm:text-xl text-arood-text leading-loose">
                      {selectedBahr.key.split("***")[0]?.trim()}
                    </div>
                    {selectedBahr.key.includes("***") && (
                      <div className="flex items-center justify-center gap-3">
                        <span className="text-arood-gold/40">✦</span>
                        <div className="font-poem text-base text-arood-gold-light">
                          {selectedBahr.key.split("***")[1]?.trim()}
                        </div>
                      </div>
                    )}
                    <p className="text-arood-text-muted text-xs mt-2">
                      — {selectedBahr.keyAttribution}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="glass-card p-5 space-y-3">
                <p className="text-arood-text leading-relaxed text-sm">
                  {selectedBahr.description}
                </p>
                <p className="text-arood-text-muted text-xs leading-relaxed">
                  {selectedBahr.info}
                </p>
              </div>

              {/* Tafaelat */}
              <div className="glass-card p-5">
                <h4 className="font-bold text-arood-gold mb-4 text-sm flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-arood-teal" />
                  التفعيلات ({selectedBahr.tafaelat.length})
                </h4>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-arood-text-muted mb-2">
                      الشطر الأول:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedBahr.tafaelat.map((t, i) => (
                        <span key={i} className="tafila-box text-base">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {selectedBahr.basePatternArr[1] && (
                    <div>
                      <p className="text-xs text-arood-text-muted mb-2">
                        الشطر الثاني:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedBahr.basePatternArr[1].map((t, i) => (
                          <span key={i} className="tafila-box text-base">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Zihafat & Ilal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {selectedBahr.zihafat.length > 0 && (
                  <div className="glass-card p-5">
                    <h4 className="font-bold text-arood-amber mb-3 text-sm flex items-center gap-2">
                      ⚡ الزحافات
                    </h4>
                    <div className="space-y-2">
                      {selectedBahr.zihafat.map((z, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/10"
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-amber-400 text-sm">
                              {z.name}
                            </span>
                            {z.resultName && (
                              <span className="text-xs text-arood-text-muted">
                                ← {z.resultName}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-arood-text-muted">
                            {z.effect}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedBahr.ilal.length > 0 && (
                  <div className="glass-card p-5">
                    <h4 className="font-bold text-arood-indigo mb-3 text-sm flex items-center gap-2">
                      🔧 العلل
                    </h4>
                    <div className="space-y-2">
                      {selectedBahr.ilal.map((il, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-lg bg-indigo-500/5 border border-indigo-500/10"
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-indigo-400 text-sm">
                              {il.name}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300">
                              {il.position === "ajuz"
                                ? "العجز"
                                : il.position === "sadr"
                                ? "الصدر"
                                : "الصدر والعجز"}
                            </span>
                          </div>
                          <p className="text-xs text-arood-text-muted">
                            {il.effect}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Examples */}
              {selectedBahr.examples.length > 0 && (
                <div className="glass-card p-5">
                  <h4 className="font-bold text-arood-emerald mb-3 text-sm flex items-center gap-2">
                    🌟 شواهد
                  </h4>
                  <div className="space-y-3">
                    {selectedBahr.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10"
                      >
                        <div className="font-poem text-base sm:text-lg text-arood-text leading-loose text-center">
                          {ex.verse.split("***").map((part, pi) => (
                            <span key={pi}>
                              {pi > 0 && (
                                <span className="text-arood-gold/50 mx-3">
                                  ✦
                                </span>
                              )}
                              {part.trim()}
                            </span>
                          ))}
                        </div>
                        {ex.poet && (
                          <p className="text-center text-xs text-arood-text-muted mt-2">
                            — {ex.poet}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-card p-16 text-center">
              <span className="text-6xl block mb-4">📖</span>
              <p className="text-xl text-arood-text-muted">اختر بحراً من القائمة</p>
              <p className="text-sm text-arood-text-muted mt-2">
                لعرض تفاصيل التفعيلات والزحافات والعلل
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
