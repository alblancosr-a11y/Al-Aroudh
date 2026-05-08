import { useState } from "react";
import HomePage from "./components/HomePage";
import BuhoorDatabase from "./components/BuhoorDatabase";
import VerseAnalyzer from "./components/VerseAnalyzer";
import ProsodyWriter from "./components/ProsodyWriter";
import LessonPage from "./components/LessonPage";

type Page = "home" | "buhoor" | "analyzer" | "writer" | "lessons";

const navItems: { id: Page; label: string; icon: string }[] = [
  { id: "home", label: "الرئيسية", icon: "🏛️" },
  { id: "buhoor", label: "بحور الشعر", icon: "🎵" },
  { id: "analyzer", label: "تحليل القصيدة", icon: "🔬" },
  { id: "writer", label: "الكتابة العروضية", icon: "✍️" },
  { id: "lessons", label: "الدروس", icon: "📖" },
];

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen geo-pattern">
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-arood-gold/5 to-transparent rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-arood-teal/5 to-transparent rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-br from-arood-purple/3 to-transparent rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      </div>

      {/* Navigation */}
      <nav className="relative z-50 border-b border-arood-border/50 bg-arood-surface/80 backdrop-blur-xl sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button
              onClick={() => setPage("home")}
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-arood-gold to-arood-gold-dark flex items-center justify-center text-lg shadow-lg shadow-arood-gold/20 group-hover:shadow-arood-gold/30 transition-shadow">
                🏛️
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold font-title text-arood-gold">
                  الأعرود
                </h1>
                <p className="text-[10px] text-arood-text-muted -mt-1">
                  مدرسة العروض الشعرية
                </p>
              </div>
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setPage(item.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 ${
                    page === item.id
                      ? "bg-arood-gold/15 text-arood-gold shadow-inner"
                      : "text-arood-text-dim hover:text-arood-text hover:bg-arood-card"
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-arood-text-dim hover:text-arood-text hover:bg-arood-card transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {mobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-arood-border/50 bg-arood-surface/95 backdrop-blur-xl fade-in">
            <div className="px-4 py-3 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setPage(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full px-4 py-3 rounded-xl text-sm font-semibold transition-all flex items-center gap-3 ${
                    page === item.id
                      ? "bg-arood-gold/15 text-arood-gold"
                      : "text-arood-text-dim hover:text-arood-text hover:bg-arood-card"
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="fade-in">
          {page === "home" && <HomePage onNavigate={setPage} />}
          {page === "buhoor" && <BuhoorDatabase />}
          {page === "analyzer" && <VerseAnalyzer />}
          {page === "writer" && <ProsodyWriter />}
          {page === "lessons" && <LessonPage />}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-arood-border/30 bg-arood-surface/50 backdrop-blur-lg mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center space-y-3">
            <div className="flex justify-center items-center gap-3">
              <div className="h-px w-16 bg-gradient-to-r from-transparent to-arood-gold/30" />
              <span className="text-arood-gold text-xl">✦</span>
              <div className="h-px w-16 bg-gradient-to-l from-transparent to-arood-gold/30" />
            </div>
            <p className="font-poem text-arood-text-dim text-lg">
              «الشِّعْرُ دِيوَانُ الْعَرَبِ»
            </p>
            <p className="text-xs text-arood-text-muted">
              الأعرود — مدرسة العروض الشعرية
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
