import type { Dispatch, SetStateAction } from "react";

type Page = "home" | "buhoor" | "analyzer" | "writer" | "lessons";

interface Props {
  onNavigate: Dispatch<SetStateAction<Page>>;
}

export default function HomePage({ onNavigate }: Props) {
  const sections = [
    {
      id: "buhoor" as Page,
      icon: "🎵",
      title: "بحور الشعر",
      desc: "استكشف البحور الشعرية الستة عشر مع تفاصيل التفعيلات والزحافات والعلل",
      gradient: "from-amber-600/20 to-orange-600/10",
      border: "border-amber-500/20",
      iconBg: "bg-amber-500/15",
      iconColor: "text-amber-400",
    },
    {
      id: "analyzer" as Page,
      icon: "🔬",
      title: "تحليل القصيدة",
      desc: "حلّل أبياتك واكتشف البحر الشعري مع عرض الكتابة العروضية والتفعيلات",
      gradient: "from-teal-600/20 to-emerald-600/10",
      border: "border-teal-500/20",
      iconBg: "bg-teal-500/15",
      iconColor: "text-teal-400",
    },
    {
      id: "writer" as Page,
      icon: "✍️",
      title: "الكتابة على الوزن",
      desc: "اكتب شعرك على بحر محدد مع فحص فوري لكل سطر وتحديد مواضع الخلل",
      gradient: "from-indigo-600/20 to-violet-600/10",
      border: "border-indigo-500/20",
      iconBg: "bg-indigo-500/15",
      iconColor: "text-indigo-400",
    },
    {
      id: "lessons" as Page,
      icon: "📖",
      title: "الدروس التفاعلية",
      desc: "تعلم الكتابة العروضية وبحور الشعر من خلال دروس تفاعلية مع اختبارات",
      gradient: "from-rose-600/20 to-pink-600/10",
      border: "border-rose-500/20",
      iconBg: "bg-rose-500/15",
      iconColor: "text-rose-400",
    },
  ];

  const stats = [
    { value: "١٦", label: "بحراً شعرياً", icon: "🎵" },
    { value: "٣٠+", label: "زحافة وعلة", icon: "⚡" },
    { value: "١١", label: "قاعدة كتابة", icon: "📜" },
    { value: "٤٥+", label: "اختبار تفاعلي", icon: "🧪" },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-6 py-8 sm:py-16">
        {/* Decorative element */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-arood-gold/20 to-arood-gold-dark/10 flex items-center justify-center animate-float">
              <span className="text-6xl">🏛️</span>
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-arood-teal/20 flex items-center justify-center">
              <span className="text-sm">✦</span>
            </div>
            <div className="absolute -bottom-1 -left-3 w-6 h-6 rounded-full bg-arood-gold/20 flex items-center justify-center">
              <span className="text-xs">◆</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-title">
            <span className="bg-gradient-to-l from-arood-gold via-arood-gold-light to-arood-gold bg-clip-text text-transparent">
              مدرسة الرَّوحُ والرَّيحان
            </span>
          </h1>
          <h2 className="text-2xl sm:text-3xl font-title text-arood-text-dim">
            العروضية
          </h2>
          <p className="text-arood-text-muted max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">
            دروس منظمة تبدأ بأساسيات الكتابة العروضية وتنتهي بإتقان جميع
            البحور مع اختبارات تفاعلية
          </p>
        </div>

        {/* Decorative divider */}
        <div className="flex justify-center items-center gap-4 py-4">
          <div className="h-px w-24 bg-gradient-to-r from-transparent to-arood-gold/30" />
          <div className="flex gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-arood-gold/50" />
            <span className="w-1.5 h-1.5 rounded-full bg-arood-gold" />
            <span className="w-1.5 h-1.5 rounded-full bg-arood-gold/50" />
          </div>
          <div className="h-px w-24 bg-gradient-to-l from-transparent to-arood-gold/30" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="glass-card p-4 sm:p-5 text-center group cursor-default"
          >
            <span className="text-2xl block mb-2 group-hover:scale-110 transition-transform">
              {stat.icon}
            </span>
            <div className="text-2xl sm:text-3xl font-bold text-arood-gold font-title">
              {stat.value}
            </div>
            <div className="text-xs sm:text-sm text-arood-text-muted mt-1">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Section Cards */}
      <div className="space-y-6">
        <div className="text-center">
          <h3 className="text-xl sm:text-2xl font-bold font-title text-arood-text">
            استكشف الأقسام
          </h3>
          <p className="text-arood-text-muted text-sm mt-1">
            اختر القسم الذي تريد البدء به
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => onNavigate(section.id)}
              className={`glass-card p-6 sm:p-8 text-right group cursor-pointer
                bg-gradient-to-br ${section.gradient} border ${section.border}
                hover:scale-[1.02] active:scale-[0.98] transition-all duration-300`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-14 h-14 rounded-2xl ${section.iconBg} flex items-center justify-center text-3xl flex-shrink-0
                    group-hover:scale-110 transition-transform`}
                >
                  {section.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-lg sm:text-xl font-bold text-arood-text group-hover:text-arood-gold transition-colors">
                    {section.title}
                  </h4>
                  <p className="text-sm text-arood-text-muted mt-2 leading-relaxed">
                    {section.desc}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex justify-end">
                <span className="text-arood-text-muted group-hover:text-arood-gold text-sm flex items-center gap-1 transition-colors">
                  ابدأ الآن
                  <svg
                    className="w-4 h-4 rotate-180"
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
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Learning Path */}
      <div className="glass-card p-6 sm:p-8">
        <h3 className="text-lg font-bold font-title text-arood-gold mb-6 flex items-center gap-2">
          <span>📍</span> مسار التعلم
        </h3>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-0">
          {[
            {
              n: "١",
              l: "الكتابة العروضية",
              color: "from-teal-600 to-teal-700",
            },
            {
              n: "٢",
              l: "دروس البحور",
              color: "from-indigo-600 to-indigo-700",
            },
            {
              n: "٣",
              l: "التحليل والكتابة التطبيقية",
              color: "from-amber-600 to-amber-700",
            },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-4">
              {i > 0 && (
                <div className="hidden sm:block w-12 h-px bg-arood-border-light" />
              )}
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white font-bold text-lg shadow-lg`}
                >
                  {step.n}
                </div>
                <span className="text-sm text-arood-text-dim whitespace-nowrap">
                  {step.l}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quote */}
      <div className="verse-box p-8 text-center">
        <p className="font-poem text-2xl sm:text-3xl text-arood-gold-light leading-loose">
          «الشِّعْرُ دِيوَانُ الْعَرَبِ»
        </p>
        <p className="text-sm text-arood-text-muted mt-3">— المثل العربي</p>
      </div>
    </div>
  );
}
