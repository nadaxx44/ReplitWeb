import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/lib/i18n";
import { api, AdminCourse } from "@/lib/api";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft, ArrowRight, X, Clock, BarChart2, BookOpen,
  CheckCircle, ChevronRight, Star, Sparkles, CalendarCheck,
  GraduationCap, Layers, ShieldCheck, Filter,
} from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

type Level = "Beginner" | "Intermediate" | "Advanced";
type FrameworkKey = "nca" | "sdaia" | "iso" | "sama";

const FRAMEWORKS: { key: FrameworkKey; nameEn: string; nameAr: string; descEn: string; descAr: string; colorClass: string; badgeBg: string }[] = [
  { key: "nca",   nameEn: "NCA",   nameAr: "الهيئة الوطنية",  descEn: "National Cybersecurity Authority",      descAr: "الهيئة الوطنية للأمن السيبراني",    colorClass: "bg-blue-600",   badgeBg: "bg-blue-50 text-blue-700 border-blue-200" },
  { key: "sdaia", nameEn: "SDAIA", nameAr: "سداية",            descEn: "Data & AI Authority",                  descAr: "هيئة البيانات والذكاء الاصطناعي",   colorClass: "bg-violet-600", badgeBg: "bg-violet-50 text-violet-700 border-violet-200" },
  { key: "iso",   nameEn: "ISO",   nameAr: "ISO",              descEn: "International Standards",              descAr: "المعايير الدولية",                   colorClass: "bg-indigo-600", badgeBg: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { key: "sama",  nameEn: "SAMA",  nameAr: "ساما",             descEn: "Saudi Central Bank",                   descAr: "مؤسسة النقد العربي السعودي",         colorClass: "bg-emerald-600",badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200" },
];

const LEVEL_COLORS: Record<string, string> = {
  Beginner:     "bg-green-50 text-green-700 border border-green-200",
  Intermediate: "bg-amber-50 text-amber-700 border border-amber-200",
  Advanced:     "bg-rose-50  text-rose-700  border border-rose-200",
};

export default function FrameworkAwarenessPage() {
  const [, setLocation] = useLocation();
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";

  const [activeFramework, setActiveFramework] = useState<FrameworkKey>("nca");
  const [levelFilter, setLevelFilter] = useState<Level | "all">("all");
  const [selectedCourse, setSelectedCourse] = useState<AdminCourse | null>(null);

  const { data: allCourses = [], isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: () => api.getCourses(),
    staleTime: 60_000,
  });

  const lbl = {
    backHome:     isAr ? "الرئيسية" : "Back to Home",
    badge:        isAr ? "مجموعة الدورات التدريبية" : "Course Catalog",
    title:        isAr ? "التوعية بأطر الأمن السيبراني" : "Cybersecurity Framework Awareness",
    subtitle:     isAr
      ? "دورات تدريبية متخصصة تُترجم الأطر التنظيمية المعقدة — NCA وSDAIA وISO وSAMA — إلى محتوى قابل للتطبيق."
      : "Specialized courses that translate complex regulatory frameworks — NCA, SDAIA, ISO, and SAMA — into clear, actionable understanding.",
    filterLevel:  isAr ? "المستوى:" : "Level:",
    allLevels:    isAr ? "الكل" : "All",
    beginner:     isAr ? "مبتدئ" : "Beginner",
    intermediate: isAr ? "متوسط" : "Intermediate",
    advanced:     isAr ? "متقدم" : "Advanced",
    viewDetails:  isAr ? "التفاصيل" : "View Details",
    enroll:       isAr ? "سجّل الآن" : "Enroll",
    popular:      isAr ? "الأكثر طلباً" : "Popular",
    recommended:  isAr ? "موصى به" : "Recommended",
    noResults:    isAr ? "لا توجد دورات بهذا المستوى في هذا الإطار." : "No courses at this level for the selected framework.",
    close:        isAr ? "إغلاق" : "Close",
    outcomes:     isAr ? "مخرجات التعلم" : "Learning Outcomes",
    courseModules:isAr ? "محاور الدورة" : "Course Modules",
    enroll2:      isAr ? "احجز جلسة" : "Book a Session",
    loading:      isAr ? "جارٍ التحميل..." : "Loading courses...",
  };

  const levelOptions: { key: Level | "all"; label: string }[] = [
    { key: "all",          label: lbl.allLevels },
    { key: "Beginner",     label: lbl.beginner },
    { key: "Intermediate", label: lbl.intermediate },
    { key: "Advanced",     label: lbl.advanced },
  ];

  const filteredCourses = allCourses.filter(
    c => c.framework === activeFramework && (levelFilter === "all" || c.level === levelFilter),
  );

  const currentFw = FRAMEWORKS.find(f => f.key === activeFramework)!;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <Layout>
      <div className={isRtl ? "rtl" : "ltr"}>

        {/* ── Hero ── */}
        <section className="relative bg-gradient-to-br from-[#0F4C81] via-[#1a3a6b] to-indigo-900 text-white py-24 overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <Button variant="ghost" onClick={() => setLocation("/")}
              className="text-white/70 hover:text-white hover:bg-white/10 rounded-full mb-8 gap-2">
              <BackIcon className="w-4 h-4" />
              {lbl.backHome}
            </Button>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/30 text-white/90 font-semibold text-sm mb-6">
              <GraduationCap className="w-4 h-4" />
              {lbl.badge}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-display mb-4 max-w-3xl">
              {lbl.title}
            </h1>
            <p className="text-white/70 text-lg max-w-2xl leading-relaxed">
              {lbl.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {FRAMEWORKS.map(fw => (
                <div key={fw.key} className="flex items-center gap-1.5 bg-white/10 border border-white/20 px-3 py-1 rounded-full text-sm text-white/80">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isAr ? fw.nameAr : fw.nameEn}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Main Content ── */}
        <section className="py-16 bg-gradient-to-br from-slate-50 to-blue-50/30 min-h-[60vh]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

            {/* Framework Tabs */}
            <div className="flex flex-wrap gap-2">
              {FRAMEWORKS.map(fw => {
                const count = allCourses.filter(c => c.framework === fw.key).length;
                return (
                  <button
                    key={fw.key}
                    onClick={() => { setActiveFramework(fw.key); setLevelFilter("all"); }}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all duration-200 border ${
                      activeFramework === fw.key
                        ? `${fw.colorClass} text-white border-transparent shadow-md`
                        : "bg-white text-slate-600 border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81]"
                    }`}
                  >
                    {isAr ? fw.nameAr : fw.nameEn}
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${activeFramework === fw.key ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Framework Description + Level Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-sm text-slate-500">{isAr ? currentFw.descAr : currentFw.descEn}</p>
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs text-slate-400 font-medium">{lbl.filterLevel}</span>
                {levelOptions.map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setLevelFilter(key)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border ${
                      levelFilter === key
                        ? "bg-[#0F4C81] text-white border-[#0F4C81]"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Course Cards */}
            {isLoading ? (
              <div className="grid sm:grid-cols-2 gap-5">
                {[0,1,2,3].map(i => <div key={i} className="h-64 rounded-3xl bg-slate-100 animate-pulse" />)}
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {filteredCourses.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="py-16 text-center text-slate-400 text-sm"
                  >
                    {lbl.noResults}
                  </motion.div>
                ) : (
                  <motion.div
                    key={activeFramework + levelFilter}
                    variants={stagger}
                    initial="hidden"
                    animate="visible"
                    className="grid sm:grid-cols-2 gap-5"
                  >
                    {filteredCourses.map(course => (
                      <motion.div key={course.id} variants={fadeUp}>
                        <CourseCard
                          course={course}
                          isAr={isAr}
                          fw={currentFw}
                          lbl={lbl}
                          onViewDetails={() => setSelectedCourse(course)}
                          onEnroll={() => setLocation("/book-a-session")}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            )}

          </div>
        </section>

        {/* ── Course Detail Modal ── */}
        <AnimatePresence>
          {selectedCourse && (
            <CourseDetailModal
              course={selectedCourse}
              isAr={isAr}
              isRtl={isRtl}
              fw={FRAMEWORKS.find(f => f.key === selectedCourse.framework) ?? FRAMEWORKS[0]}
              lbl={lbl}
              onClose={() => setSelectedCourse(null)}
              onEnroll={() => { setSelectedCourse(null); setLocation("/book-a-session"); }}
            />
          )}
        </AnimatePresence>

      </div>
    </Layout>
  );
}

// ── Course Card ──────────────────────────────────────────────────────────────
function CourseCard({
  course, isAr, fw, lbl, onViewDetails, onEnroll,
}: {
  course: AdminCourse;
  isAr: boolean;
  fw: typeof FRAMEWORKS[number];
  lbl: Record<string, string>;
  onViewDetails: () => void;
  onEnroll: () => void;
}) {
  return (
    <Card className="border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 rounded-3xl overflow-hidden group">
      <CardContent className="p-0">
        <div className={`h-1 w-full ${fw.colorClass}`} />
        <div className="p-6 space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${fw.badgeBg}`}>
                  {isAr ? fw.nameAr : fw.nameEn}
                </span>
                {course.isPopular && (
                  <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    <Star className="w-2.5 h-2.5" /> {lbl.popular}
                  </span>
                )}
                {course.isRecommended && (
                  <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <Sparkles className="w-2.5 h-2.5" /> {lbl.recommended}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-slate-800 leading-tight">
                {course.nameEn}{" "}
                <span className="text-slate-400 font-medium text-sm">
                  — {isAr ? course.fullNameAr : course.fullNameEn}
                </span>
              </h3>
            </div>
          </div>

          {/* Short desc */}
          <p className="text-sm text-slate-500 leading-relaxed">
            {isAr ? course.shortDescAr : course.shortDescEn}
          </p>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {course.duration}
            </span>
            <span className="flex items-center gap-1">
              <BarChart2 className="w-3.5 h-3.5 text-slate-400" />
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${LEVEL_COLORS[course.level] ?? ""}`}>
                {course.level === "Beginner" ? lbl.beginner : course.level === "Intermediate" ? lbl.intermediate : lbl.advanced}
              </span>
            </span>
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              {(course.modules ?? []).length} {isAr ? "محاور" : "modules"}
            </span>
          </div>

          {/* Learning outcomes preview */}
          <div className="space-y-1.5">
            {(isAr ? course.learnAr : course.learnEn).slice(0, 3).map((item, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
            {(isAr ? course.learnAr : course.learnEn).length > 3 && (
              <p className="text-[10px] text-slate-400 ps-5">
                +{(isAr ? course.learnAr : course.learnEn).length - 3} {isAr ? "المزيد" : "more"}
              </p>
            )}
          </div>

          {/* CTAs */}
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 rounded-xl text-xs border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81]"
              onClick={onViewDetails}
            >
              <BookOpen className="w-3.5 h-3.5 me-1.5" />
              {lbl.viewDetails}
            </Button>
            <Button
              size="sm"
              className="flex-1 rounded-xl text-xs bg-[#0F4C81] hover:bg-[#0a3a6b] text-white"
              onClick={onEnroll}
            >
              <CalendarCheck className="w-3.5 h-3.5 me-1.5" />
              {lbl.enroll}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Course Detail Modal ──────────────────────────────────────────────────────
function CourseDetailModal({
  course, isAr, isRtl, fw, lbl, onClose, onEnroll,
}: {
  course: AdminCourse;
  isAr: boolean;
  isRtl: boolean;
  fw: typeof FRAMEWORKS[number];
  lbl: Record<string, string>;
  onClose: () => void;
  onEnroll: () => void;
}) {
  return (
    <>
      <motion.div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className={`fixed inset-y-0 ${isRtl ? "left-0" : "right-0"} z-50 w-full max-w-xl bg-white shadow-2xl overflow-y-auto`}
        initial={{ x: isRtl ? "-100%" : "100%" }}
        animate={{ x: 0 }}
        exit={{ x: isRtl ? "-100%" : "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
      >
        {/* Sticky header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${fw.badgeBg}`}>
              {isAr ? fw.nameAr : fw.nameEn}
            </span>
            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${LEVEL_COLORS[course.level] ?? ""}`}>
              {course.level === "Beginner" ? lbl.beginner : course.level === "Intermediate" ? lbl.intermediate : lbl.advanced}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-slate-600" />
          </button>
        </div>

        <div className="p-6 space-y-7">
          {/* Title */}
          <div>
            <div className={`w-12 h-1.5 rounded-full mb-4 ${fw.colorClass}`} />
            <h2 className="text-2xl font-bold text-slate-900 leading-snug">{course.nameEn}</h2>
            <p className="text-base text-slate-500 mt-1">{isAr ? course.fullNameAr : course.fullNameEn}</p>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Clock className="w-4 h-4 text-slate-400" />
              <span className="font-semibold">{course.duration}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Layers className="w-4 h-4 text-slate-400" />
              <span>{(course.modules ?? []).length} {isAr ? "محاور" : "modules"}</span>
            </div>
            {course.isPopular && (
              <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                <Star className="w-3 h-3" /> {lbl.popular}
              </span>
            )}
            {course.isRecommended && (
              <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Sparkles className="w-3 h-3" /> {lbl.recommended}
              </span>
            )}
          </div>

          {/* Full description */}
          <p className="text-sm text-slate-600 leading-relaxed">
            {isAr ? course.descAr : course.descEn}
          </p>

          {/* Learning Outcomes */}
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              {lbl.outcomes}
            </h3>
            <div className="space-y-2">
              {(isAr ? course.learnAr : course.learnEn).map((item, i) => (
                <div key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <ChevronRight className="w-4 h-4 text-[#0F4C81] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Modules */}
          {(course.modules ?? []).length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#0F4C81]" />
                {lbl.courseModules}
              </h3>
              <div className="space-y-2">
                {(course.modules ?? []).map((mod, i) => (
                  <div key={i} className="flex gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="w-6 h-6 rounded-full bg-[#0F4C81]/10 text-[#0F4C81] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{isAr ? mod.titleAr : mod.titleEn}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{isAr ? mod.descAr : mod.descEn}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CTA */}
          <div className="flex gap-3 pt-2 pb-4">
            <Button
              className="flex-1 rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-2"
              onClick={onEnroll}
            >
              <CalendarCheck className="w-4 h-4" />
              {lbl.enroll2}
            </Button>
            <Button
              variant="outline"
              className="rounded-2xl border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81]"
              onClick={onClose}
            >
              {lbl.close}
            </Button>
          </div>
        </div>
      </motion.div>
    </>
  );
}
