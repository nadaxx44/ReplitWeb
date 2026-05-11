import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useSearch } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useUser, useClerk } from "@clerk/react";
import { useLanguage } from "@/lib/i18n";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { api, AdminCourse, CourseSession } from "@/lib/api";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft, ArrowRight, X, Clock, BarChart2, BookOpen,
  CheckCircle, ChevronRight, Star, Sparkles, CalendarCheck,
  GraduationCap, Layers, ShieldCheck, Filter, Calendar,
  MapPin, Users, Wifi, Building2, Globe, ChevronLeft,
  CheckCircle2, AlertCircle, Loader2, Phone, Mail, User,
  Briefcase, FileText, Pencil, UserCheck, CreditCard,
  Lock, Play, Download, ExternalLink, Video, FileDown, ChevronDown,
  ClipboardList, Video as VideoIcon, Link2,
} from "lucide-react";
import type { ContentItem, QuizQuestion } from "@/lib/api";

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

type Level = "Beginner" | "Intermediate" | "Advanced";
type FrameworkKey = "nca" | "sdaia" | "iso" | "sama";

const FRAMEWORKS: { key: FrameworkKey; nameEn: string; nameAr: string; descEn: string; descAr: string; colorClass: string; badgeBg: string }[] = [
  { key: "nca",   nameEn: "NCA",   nameAr: "الهيئة الوطنية",  descEn: "National Cybersecurity Authority",      descAr: "الهيئة الوطنية للأمن السيبراني",    colorClass: "bg-blue-600",   badgeBg: "bg-blue-50 text-blue-700 border-blue-200" },
  { key: "sdaia", nameEn: "SDAIA", nameAr: "سدايا",            descEn: "Data & AI Authority",                  descAr: "هيئة البيانات والذكاء الاصطناعي",   colorClass: "bg-violet-600", badgeBg: "bg-violet-50 text-violet-700 border-violet-200" },
  { key: "iso",   nameEn: "ISO",   nameAr: "ISO",              descEn: "International Standards",              descAr: "المعايير الدولية",                   colorClass: "bg-indigo-600", badgeBg: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { key: "sama",  nameEn: "SAMA",  nameAr: "ساما",             descEn: "Saudi Central Bank",                   descAr: "مؤسسة النقد العربي السعودي",         colorClass: "bg-emerald-600",badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200" },
];

const LEVEL_COLORS: Record<string, string> = {
  Beginner:     "bg-green-50 text-green-700 border border-green-200",
  Intermediate: "bg-amber-50 text-amber-700 border border-amber-200",
  Advanced:     "bg-rose-50  text-rose-700  border border-rose-200",
};

const MODE_ICONS: Record<string, React.ReactNode> = {
  online:     <Wifi className="w-3.5 h-3.5" />,
  "in-person":<Building2 className="w-3.5 h-3.5" />,
  hybrid:     <Globe className="w-3.5 h-3.5" />,
};

const MODE_COLORS: Record<string, string> = {
  online:      "bg-blue-50 text-blue-700 border-blue-200",
  "in-person": "bg-emerald-50 text-emerald-700 border-emerald-200",
  hybrid:      "bg-violet-50 text-violet-700 border-violet-200",
};

function formatDate(dateStr: string, isAr: boolean): string {
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString(isAr ? "ar-SA" : "en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  } catch { return dateStr; }
}

// ── Enrollment modal step types ───────────────────────────────────────────────
type EnrollStep = "sessions" | "form" | "payment" | "confirm";

interface BookingForm {
  name: string;
  email: string;
  phone: string;
  organization: string;
  notes: string;
}

export default function FrameworkAwarenessPage() {
  const [, navigate] = useLocation();
  const search = useSearch();
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";
  const { isSignedIn } = useUser();

  const [activeFramework, setActiveFramework] = useState<FrameworkKey>("nca");
  const [levelFilter, setLevelFilter] = useState<Level | "all">("all");
  const [selectedCourse, setSelectedCourse] = useState<AdminCourse | null>(null);
  const [enrollCourse, setEnrollCourse] = useState<AdminCourse | null>(null);

  // Parse ?open=COURSE_ID deep-link from My Learning
  const [openCourseId] = useState<number | null>(() => {
    const id = new URLSearchParams(search).get("open");
    return id ? parseInt(id, 10) : null;
  });

  const { data: allCourses = [], isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: () => api.getCourses(),
    staleTime: 60_000,
  });

  // Fetch all courses the current user is enrolled in (paid + booked + assigned)
  const { data: myLearning = [] } = useQuery({
    queryKey: ["my-learning"],
    queryFn: () => api.getMyLearning(),
    enabled: !!isSignedIn,
    staleTime: 60_000,
  });
  const enrolledCourseIds = new Set(myLearning.map((c) => c.id));

  // Auto-open the course drawer when navigated from My Learning
  useEffect(() => {
    if (!openCourseId || allCourses.length === 0 || selectedCourse) return;
    const target = allCourses.find(c => c.id === openCourseId);
    if (target) {
      setActiveFramework(target.framework as FrameworkKey);
      setSelectedCourse(target);
      // Clean the URL param without re-mounting
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [openCourseId, allCourses]);

  const lbl = {
    backHome:       isAr ? "الرئيسية" : "Back to Home",
    badge:          isAr ? "مجموعة الدورات التدريبية" : "Course Catalog",
    title:          isAr ? "التوعية بأطر الأمن السيبراني" : "Cybersecurity Framework Awareness",
    subtitle:       isAr
      ? "دورات تدريبية متخصصة تُترجم الأطر التنظيمية المعقدة — NCA وSDAIA وISO وSAMA — إلى محتوى قابل للتطبيق."
      : "Specialized courses that translate complex regulatory frameworks — NCA, SDAIA, ISO, and SAMA — into clear, actionable understanding.",
    filterLevel:    isAr ? "المستوى:" : "Level:",
    allLevels:      isAr ? "الكل" : "All",
    beginner:       isAr ? "مبتدئ" : "Beginner",
    intermediate:   isAr ? "متوسط" : "Intermediate",
    advanced:       isAr ? "متقدم" : "Advanced",
    viewDetails:    isAr ? "التفاصيل" : "View Details",
    enroll:         isAr ? "سجّل الآن" : "Enroll",
    popular:        isAr ? "الأكثر طلباً" : "Popular",
    recommended:    isAr ? "موصى به" : "Recommended",
    noResults:      isAr ? "لا توجد دورات بهذا المستوى في هذا الإطار." : "No courses at this level for the selected framework.",
    close:          isAr ? "إغلاق" : "Close",
    outcomes:       isAr ? "مخرجات التعلم" : "Learning Outcomes",
    courseModules:  isAr ? "محاور الدورة" : "Course Modules",
    loading:        isAr ? "جارٍ التحميل..." : "Loading courses...",
    sessions:       isAr ? "الجلسات المتاحة" : "Available Sessions",
    noSessions:     isAr ? "لا توجد جلسات قادمة حالياً. تواصل معنا لمعرفة المزيد." : "No upcoming sessions at the moment. Contact us to learn more.",
    bookThisCourse: isAr ? "احجز هذه الدورة" : "Book This Course",
    selectSession:  isAr ? "اختر جلسة" : "Select a Session",
    capacity:       isAr ? "سعة الجلسة" : "Capacity",
    spotsLeft:      isAr ? "مقاعد متبقية" : "spots left",
    full:           isAr ? "مكتمل" : "Full",
    online:         isAr ? "عبر الإنترنت" : "Online",
    inPerson:       isAr ? "حضوري" : "In-Person",
    hybrid:         isAr ? "مختلط" : "Hybrid",
    location:       isAr ? "الموقع" : "Location",
    stepSessions:   isAr ? "اختر جلسة" : "Select Session",
    stepForm:       isAr ? "بيانات التسجيل" : "Your Details",
    stepConfirm:    isAr ? "تم التسجيل" : "Booking Confirmed",
    next:           isAr ? "التالي" : "Next",
    back:           isAr ? "رجوع" : "Back",
    confirm:        isAr ? "تأكيد الحجز" : "Confirm Booking",
    nameLabel:      isAr ? "الاسم الكامل" : "Full Name",
    emailLabel:     isAr ? "البريد الإلكتروني" : "Email",
    phoneLabel:     isAr ? "رقم الجوال" : "Phone Number",
    orgLabel:       isAr ? "الجهة / المنظمة" : "Organization",
    notesLabel:     isAr ? "ملاحظات (اختياري)" : "Notes (optional)",
    required:       isAr ? "حقل مطلوب" : "Required field",
    confirmTitle:   isAr ? "تم تسجيلك بنجاح!" : "You're booked!",
    confirmDesc:    isAr ? "سنتواصل معك قريباً لتأكيد حجزك وتزويدك بتفاصيل الدورة." : "We'll be in touch soon to confirm your booking and send course details.",
    done:           isAr ? "رائع، شكراً" : "Great, thanks!",
    modules:        isAr ? "محاور" : "modules",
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
            <Button variant="ghost" onClick={() => navigate("/")}
              className="text-white/70 hover:text-white hover:bg-white/10 rounded-full mb-8 gap-2">
              <BackIcon className="w-4 h-4" />
              {lbl.backHome}
            </Button>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/30 text-white/90 font-semibold text-sm mb-6">
              <GraduationCap className="w-4 h-4" />
              {lbl.badge}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-display mb-4 max-w-3xl">{lbl.title}</h1>
            <p className="text-white/70 text-lg max-w-2xl leading-relaxed">{lbl.subtitle}</p>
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
                  <button key={fw.key}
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
                  <button key={key} onClick={() => setLevelFilter(key)}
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
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="py-16 text-center text-slate-400 text-sm">
                    {lbl.noResults}
                  </motion.div>
                ) : (
                  <motion.div key={activeFramework + levelFilter} variants={stagger} initial="hidden" animate="visible"
                    className="grid sm:grid-cols-2 gap-5">
                    {filteredCourses.map(course => (
                      <motion.div key={course.id} variants={fadeUp}>
                        <CourseCard
                          course={course} isAr={isAr} fw={currentFw} lbl={lbl}
                          isEnrolled={enrolledCourseIds.has(course.id)}
                          onViewDetails={() => setSelectedCourse(course)}
                          onEnroll={() => setEnrollCourse(course)}
                          onGoToCourse={() => navigate(`/learn/${course.id}`)}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </section>

        {/* ── Course Detail Drawer ── */}
        <AnimatePresence>
          {selectedCourse && (
            <CourseDetailDrawer
              course={selectedCourse}
              isAr={isAr} isRtl={isRtl}
              fw={FRAMEWORKS.find(f => f.key === selectedCourse.framework) ?? FRAMEWORKS[0]}
              lbl={lbl}
              isEnrolled={enrolledCourseIds.has(selectedCourse.id)}
              onClose={() => setSelectedCourse(null)}
              onEnroll={() => { setSelectedCourse(null); setEnrollCourse(selectedCourse); }}
              onGoToCourse={() => { setSelectedCourse(null); navigate(`/learn/${selectedCourse.id}`); }}
            />
          )}
        </AnimatePresence>

        {/* ── Enrollment Modal ── */}
        <AnimatePresence>
          {enrollCourse && (
            <EnrollmentModal
              course={enrollCourse}
              isAr={isAr} isRtl={isRtl}
              fw={FRAMEWORKS.find(f => f.key === enrollCourse.framework) ?? FRAMEWORKS[0]}
              lbl={lbl}
              onClose={() => setEnrollCourse(null)}
            />
          )}
        </AnimatePresence>

      </div>
    </Layout>
  );
}

// ── Course Card ───────────────────────────────────────────────────────────────
function CourseCard({ course, isAr, fw, lbl, isEnrolled, onViewDetails, onEnroll, onGoToCourse }: {
  course: AdminCourse; isAr: boolean;
  fw: typeof FRAMEWORKS[number]; lbl: Record<string, string>;
  isEnrolled?: boolean;
  onViewDetails: () => void; onEnroll: () => void; onGoToCourse: () => void;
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
                {PAYMENTS_ENABLED && course.isPaid && course.price > 0 && (
                  <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
                    <CreditCard className="w-2.5 h-2.5" />
                    {new Intl.NumberFormat(isAr ? "ar-SA" : "en-SA", { style: "currency", currency: course.currency.toUpperCase(), minimumFractionDigits: 0 }).format(course.price / 100)}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-slate-800 leading-tight">
                {course.nameEn}{" "}
                <span className="text-slate-400 font-medium text-sm">— {isAr ? course.fullNameAr : course.fullNameEn}</span>
              </h3>
            </div>
          </div>

          <p className="text-sm text-slate-500 leading-relaxed">{isAr ? course.shortDescAr : course.shortDescEn}</p>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" /> {course.duration}
            </span>
            <span className="flex items-center gap-1">
              <BarChart2 className="w-3.5 h-3.5 text-slate-400" />
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${LEVEL_COLORS[course.level] ?? ""}`}>
                {course.level === "Beginner" ? lbl.beginner : course.level === "Intermediate" ? lbl.intermediate : lbl.advanced}
              </span>
            </span>
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-400" /> {(course.modules ?? []).length} {lbl.modules}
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
            {isEnrolled ? (
              <Button size="sm"
                className="flex-1 rounded-xl text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={onGoToCourse}>
                <BookOpen className="w-3.5 h-3.5 me-1.5" />
                {isAr ? "الذهاب إلى دورتي" : "Go to My Course"}
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm"
                  className="flex-1 rounded-xl text-xs border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81]"
                  onClick={onViewDetails}>
                  <BookOpen className="w-3.5 h-3.5 me-1.5" /> {lbl.viewDetails}
                </Button>
                <Button size="sm"
                  className="flex-1 rounded-xl text-xs bg-[#0F4C81] hover:bg-[#0a3a6b] text-white"
                  onClick={onEnroll}>
                  <CalendarCheck className="w-3.5 h-3.5 me-1.5" /> {lbl.enroll}
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Content Item Viewer ───────────────────────────────────────────────────────
function QuizViewer({ item, isAr }: { item: ContentItem; isAr: boolean }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const questions: QuizQuestion[] = item.questions ?? [];
  const title = isAr ? item.titleAr || item.titleEn : item.titleEn || item.titleAr;
  const score = submitted
    ? questions.filter(q => answers[q.id] === q.correctIndex).length
    : 0;

  return (
    <div className="bg-white rounded-xl border border-violet-200 overflow-hidden shadow-sm">
      <div className="flex items-center gap-2 px-3 py-2.5 border-b border-violet-100 bg-violet-50/60">
        <ClipboardList className="w-3.5 h-3.5 text-violet-600" />
        <span className="text-xs font-semibold text-violet-800">{title}</span>
        <span className="ms-auto text-[10px] text-violet-500">{isAr ? `${questions.length} سؤال` : `${questions.length} questions`}</span>
      </div>
      {questions.length === 0 ? (
        <div className="p-4 text-center text-xs text-slate-400">{isAr ? "لا توجد أسئلة بعد" : "No questions yet"}</div>
      ) : (
        <div className="p-4 space-y-5">
          {questions.map((q, qi) => {
            const qLabel = isAr ? q.questionAr || q.questionEn : q.questionEn || q.questionAr;
            const selected = answers[q.id];
            const isCorrect = submitted && selected === q.correctIndex;
            const isWrong = submitted && selected !== undefined && selected !== q.correctIndex;
            return (
              <div key={q.id} className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  <span className="text-violet-600 me-1.5">{qi + 1}.</span>{qLabel}
                </p>
                <div className="space-y-1.5">
                  {q.options.map((opt, oi) => {
                    const optLabel = isAr ? opt.ar || opt.en : opt.en || opt.ar;
                    const isSelected = selected === oi;
                    let cls = "flex items-center gap-2.5 p-2.5 rounded-xl border text-sm cursor-pointer transition-all ";
                    if (submitted) {
                      if (oi === q.correctIndex) cls += "border-emerald-300 bg-emerald-50 text-emerald-800";
                      else if (isSelected) cls += "border-rose-300 bg-rose-50 text-rose-700";
                      else cls += "border-slate-100 text-slate-500 cursor-default";
                    } else {
                      cls += isSelected
                        ? "border-violet-400 bg-violet-50 text-violet-800"
                        : "border-slate-200 hover:border-violet-300 hover:bg-violet-50/40 text-slate-700";
                    }
                    return (
                      <label key={oi} className={cls}>
                        <input type="radio" name={`q-${q.id}`} value={oi} className="accent-violet-600"
                          disabled={submitted}
                          checked={isSelected}
                          onChange={() => !submitted && setAnswers(a => ({ ...a, [q.id]: oi }))} />
                        {optLabel}
                        {submitted && oi === q.correctIndex && <CheckCircle className="w-3.5 h-3.5 text-emerald-600 ms-auto" />}
                      </label>
                    );
                  })}
                </div>
                {submitted && isWrong && (
                  <p className="text-[11px] text-rose-600 ps-1">
                    {isAr ? `الإجابة الصحيحة: ${q.options[q.correctIndex]?.ar || q.options[q.correctIndex]?.en}` : `Correct answer: ${q.options[q.correctIndex]?.en || q.options[q.correctIndex]?.ar}`}
                  </p>
                )}
              </div>
            );
          })}
          {!submitted ? (
            <Button size="sm"
              className="rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs"
              disabled={Object.keys(answers).length < questions.length}
              onClick={() => setSubmitted(true)}>
              {isAr ? "تحقق من الإجابات" : "Check Answers"}
            </Button>
          ) : (
            <div className={`flex items-center gap-2 p-3 rounded-xl text-sm font-semibold ${score === questions.length ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200"}`}>
              <CheckCircle2 className="w-4 h-4" />
              {isAr ? `نتيجتك: ${score} / ${questions.length}` : `Score: ${score} / ${questions.length}`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ContentItemViewer({ item, isAr }: { item: ContentItem; isAr: boolean }) {
  const title = isAr ? item.titleAr || item.titleEn : item.titleEn || item.titleAr;

  if (item.type === "video") {
    return (
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex items-center gap-2 px-3 py-2.5 border-b border-slate-100 bg-blue-50/50">
          <Play className="w-3.5 h-3.5 text-blue-600 fill-blue-600" />
          <span className="text-xs font-semibold text-blue-800">{title}</span>
          {item.duration && <span className="ms-auto text-[10px] text-blue-500 font-mono">{item.duration}</span>}
        </div>
        {item.url ? (
          <div className="relative aspect-video bg-slate-900">
            {item.url.includes("youtube.com") || item.url.includes("youtu.be") ? (
              <iframe
                src={`https://www.youtube.com/embed/${extractYouTubeId(item.url)}?rel=0`}
                className="absolute inset-0 w-full h-full" allow="autoplay; encrypted-media" allowFullScreen
              />
            ) : item.url.includes("vimeo.com") ? (
              <iframe
                src={`https://player.vimeo.com/video/${item.url.split("/").pop()}`}
                className="absolute inset-0 w-full h-full" allowFullScreen
              />
            ) : (
              <video src={item.url} controls className="absolute inset-0 w-full h-full" />
            )}
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center bg-slate-50 text-slate-400 text-xs">No video URL</div>
        )}
      </div>
    );
  }

  if (item.type === "pdf") {
    return (
      <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-rose-100">
        <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
          <FileDown className="w-4 h-4 text-rose-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800 truncate">{title}</p>
          <p className="text-xs text-slate-400">{isAr ? "ملف PDF" : "PDF Document"}</p>
        </div>
        {item.url && (
          <a href={item.url} target="_blank" rel="noopener noreferrer"
            className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-xl transition-colors">
            <Download className="w-3 h-3" />
            {isAr ? "تنزيل" : "Download"}
          </a>
        )}
      </div>
    );
  }

  if (item.type === "text") {
    return (
      <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <FileText className="w-3.5 h-3.5 text-amber-600" />
          <span className="text-xs font-semibold text-amber-800">{title}</span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{item.text}</p>
      </div>
    );
  }

  if (item.type === "quiz") {
    return <QuizViewer item={item} isAr={isAr} />;
  }

  if (item.type === "live_session") {
    const hasDate = !!item.scheduledAt;
    const formatted = hasDate
      ? new Date(item.scheduledAt!).toLocaleString(isAr ? "ar-SA" : "en-GB", { dateStyle: "full", timeStyle: "short" })
      : null;
    return (
      <div className="bg-white rounded-xl border border-indigo-200 overflow-hidden shadow-sm">
        <div className="flex items-center gap-2 px-3 py-2.5 border-b border-indigo-100 bg-indigo-50/60">
          <Video className="w-3.5 h-3.5 text-indigo-600" />
          <span className="text-xs font-semibold text-indigo-800">{title}</span>
          <span className="ms-auto text-[10px] font-bold text-white bg-indigo-500 px-2 py-0.5 rounded-full">
            {isAr ? "جلسة مباشرة" : "Live Session"}
          </span>
        </div>
        <div className="p-4 space-y-3">
          {formatted && (
            <div className="flex items-center gap-2 text-sm text-indigo-700">
              <Calendar className="w-4 h-4 shrink-0 text-indigo-400" />
              {formatted}
            </div>
          )}
          {item.notes && (
            <p className="text-sm text-slate-600 leading-relaxed">{item.notes}</p>
          )}
          {item.url ? (
            <a href={item.url} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 w-full justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
              <Link2 className="w-4 h-4" />
              {isAr ? "انضم للجلسة" : "Join Session"}
            </a>
          ) : (
            <p className="text-xs text-slate-400 text-center">{isAr ? "سيتوفر رابط الجلسة قريباً" : "Meeting link will be shared soon"}</p>
          )}
        </div>
      </div>
    );
  }

  // link (default)
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 bg-white rounded-xl border border-emerald-100 hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors group">
      <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
        <ExternalLink className="w-4 h-4 text-emerald-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 truncate group-hover:text-emerald-700 transition-colors">{title}</p>
        {item.url && <p className="text-[11px] text-slate-400 truncate">{item.url}</p>}
      </div>
      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition-colors shrink-0" />
    </a>
  );
}

function extractYouTubeId(url: string): string {
  const match = url.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/);
  return match ? match[1] : "";
}

// ── Course Detail Drawer ──────────────────────────────────────────────────────
function CourseDetailDrawer({ course, isAr, isRtl, fw, lbl, isEnrolled, onClose, onEnroll, onGoToCourse }: {
  course: AdminCourse; isAr: boolean; isRtl: boolean;
  fw: typeof FRAMEWORKS[number]; lbl: Record<string, string>;
  isEnrolled?: boolean;
  onClose: () => void; onEnroll: () => void; onGoToCourse: () => void;
}) {
  const { isSignedIn } = useUser();
  const { openSignIn } = useClerk();
  const [purchasing, setPurchasing] = useState(false);
  const [expandedModuleIdx, setExpandedModuleIdx] = useState<number | null>(null);
  const contentSectionRef = useRef<HTMLDivElement>(null);

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ["course-sessions", course.id],
    queryFn: () => api.getCourseSessions(course.id),
    staleTime: 60_000,
  });

  // Unified access check — booking OR payment grants content access
  // staleTime: 0 + refetchOnMount: "always" ensures fresh check each time drawer opens
  const { data: frameworkAccess } = useQuery({
    queryKey: ["framework-access", course.id],
    queryFn: () => api.getFrameworkAccess(course.id),
    enabled: !!isSignedIn,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const purchaseMut = useMutation({
    mutationFn: () => {
      return api.createPaymentSession({
        type: "framework_course",
        referenceId: course.id,
        parentCourseId: course.id,
        amount: course.price,
        currency: course.currency,
        productName: isAr && course.nameAr ? course.nameAr : course.nameEn,
        productDescription: isAr && course.shortDescAr ? course.shortDescAr : course.shortDescEn,
      });
    },
    onSuccess: (data) => { window.location.href = data.checkoutUrl; },
    onError: () => setPurchasing(false),
  });

  // Revocation overrides all access sources in the drawer too
  const isRevoked = course.isPaid && frameworkAccess?.revoked === true;
  // When payments are disabled every course is treated as free
  const hasPaid = !PAYMENTS_ENABLED || !course.isPaid || (frameworkAccess?.hasAccess === true && !isRevoked);
  const priceDisplay = course.isPaid && course.price > 0
    ? new Intl.NumberFormat(isAr ? "ar-SA" : "en-SA", { style: "currency", currency: course.currency.toUpperCase(), minimumFractionDigits: 0 }).format(course.price / 100)
    : null;
  const hasRichContent = (course.modules ?? []).some(m => (m.contentItems ?? []).length > 0);

  return (
    <>
      <motion.div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        className={`fixed inset-y-0 ${isRtl ? "left-0" : "right-0"} z-50 w-full max-w-xl bg-white shadow-2xl overflow-y-auto`}
        initial={{ x: isRtl ? "-100%" : "100%" }} animate={{ x: 0 }} exit={{ x: isRtl ? "-100%" : "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
      >
        {/* Sticky header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${fw.badgeBg}`}>{isAr ? fw.nameAr : fw.nameEn}</span>
            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${LEVEL_COLORS[course.level] ?? ""}`}>
              {course.level === "Beginner" ? lbl.beginner : course.level === "Intermediate" ? lbl.intermediate : lbl.advanced}
            </span>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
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
              <span>{(course.modules ?? []).length} {lbl.modules}</span>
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
            {PAYMENTS_ENABLED && course.isPaid && course.price > 0 && (
              <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-green-50 text-green-700 border border-green-200">
                <CreditCard className="w-3 h-3" />
                {new Intl.NumberFormat(isAr ? "ar-SA" : "en-SA", { style: "currency", currency: course.currency.toUpperCase(), minimumFractionDigits: 0 }).format(course.price / 100)}
              </span>
            )}
          </div>

          {/* Full description */}
          <p className="text-sm text-slate-600 leading-relaxed">{isAr ? course.descAr : course.descEn}</p>

          {/* Learning Outcomes */}
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" /> {lbl.outcomes}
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

          {/* Course Overview — module titles/descriptions (always visible) */}
          {(course.modules ?? []).length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#0F4C81]" /> {lbl.courseModules}
              </h3>
              <div className="space-y-2">
                {(course.modules ?? []).map((mod, i) => {
                  const items = mod.contentItems ?? [];
                  return (
                    <div key={i} className="flex gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="w-6 h-6 rounded-full bg-[#0F4C81]/10 text-[#0F4C81] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-800">{isAr ? mod.titleAr : mod.titleEn}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{isAr ? mod.descAr : mod.descEn}</p>
                        {items.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {items.map(it => (
                              <span key={it.id} className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                it.type === "video" ? "bg-blue-50 text-blue-700 border-blue-200" :
                                it.type === "pdf"   ? "bg-rose-50 text-rose-700 border-rose-200" :
                                it.type === "text"  ? "bg-amber-50 text-amber-700 border-amber-200" :
                                "bg-emerald-50 text-emerald-700 border-emerald-200"
                              }`}>
                                {it.type === "video" ? <Video className="w-2.5 h-2.5" /> :
                                 it.type === "pdf"   ? <FileDown className="w-2.5 h-2.5" /> :
                                 it.type === "text"  ? <FileText className="w-2.5 h-2.5" /> :
                                 <ExternalLink className="w-2.5 h-2.5" />}
                                {isAr ? it.titleAr || it.titleEn : it.titleEn || it.titleAr}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      {hasPaid ? null : items.length > 0 ? (
                        <Lock className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── Course Content Viewer (locked / unlocked) ── */}
          {hasRichContent && (
            <div ref={contentSectionRef} className="rounded-2xl border overflow-hidden">
              {/* Section header */}
              <div className={`px-4 py-3 flex items-center justify-between ${hasPaid ? "bg-emerald-50 border-b border-emerald-100" : "bg-slate-50 border-b border-slate-100"}`}>
                <div className="flex items-center gap-2">
                  {hasPaid ? (
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400" />
                  )}
                  <span className={`text-sm font-bold ${hasPaid ? "text-emerald-800" : "text-slate-600"}`}>
                    {hasPaid
                      ? (isAr ? "محتوى الدورة" : "Course Content")
                      : (isAr ? "محتوى مقفل" : "Locked Content")}
                  </span>
                </div>
                {hasPaid && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200">
                    {isAr ? "تم فتح الوصول" : "Access Granted"}
                  </span>
                )}
              </div>

              {/* Unlocked: interactive module accordion */}
              {hasPaid ? (
                <div className="divide-y divide-slate-100">
                  {(course.modules ?? []).filter(m => (m.contentItems ?? []).length > 0).map((mod, i) => {
                    const isExpanded = expandedModuleIdx === i;
                    const items = mod.contentItems ?? [];
                    return (
                      <div key={i}>
                        <button
                          onClick={() => setExpandedModuleIdx(isExpanded ? null : i)}
                          className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors text-start"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-6 h-6 rounded-full bg-[#0F4C81]/10 text-[#0F4C81] text-xs font-bold flex items-center justify-center shrink-0">
                              {i + 1}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{isAr ? mod.titleAr : mod.titleEn}</p>
                              <p className="text-xs text-slate-400">{items.length} {isAr ? "عنصر" : "items"}</p>
                            </div>
                          </div>
                          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                        </button>
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              <div className="px-4 pb-4 space-y-3 bg-slate-50/50">
                                {items.map(item => (
                                  <ContentItemViewer key={item.id} item={item} isAr={isAr} />
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Locked: blurred preview + CTA */
                <div className="p-5 space-y-4">
                  <div className="space-y-2 select-none pointer-events-none">
                    {(course.modules ?? []).filter(m => (m.contentItems ?? []).length > 0).slice(0, 3).map((mod, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-100 blur-[2px] opacity-50">
                        <div className="w-5 h-5 rounded-full bg-slate-200 shrink-0" />
                        <div className="flex-1 space-y-1">
                          <div className="h-3 bg-slate-200 rounded w-3/4" />
                          <div className="h-2 bg-slate-100 rounded w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Lock CTA */}
                  <div className="text-center space-y-3 pt-1">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto">
                      <Lock className="w-6 h-6 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {isAr ? "قم بشراء الوصول لفتح المحتوى" : "Purchase access to unlock this content"}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {isAr
                          ? "بعد الدفع ستحصل فوراً على وصول كامل لجميع الفيديوهات والملفات والمحتوى"
                          : "After payment you get instant full access to all videos, files, and content"}
                      </p>
                    </div>
                    {!isSignedIn ? (
                      <Button
                        className="w-full rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-2"
                        onClick={() => openSignIn()}
                      >
                        <Lock className="w-4 h-4" />
                        {isAr ? "سجّل الدخول لفتح الدورة" : "Sign In to Unlock Course"}
                      </Button>
                    ) : (
                      <Button
                        className="w-full rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-2"
                        disabled={purchaseMut.isPending || purchasing}
                        onClick={() => { setPurchasing(true); purchaseMut.mutate(); }}
                      >
                        {purchaseMut.isPending || purchasing ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <><CreditCard className="w-4 h-4" /> {isAr ? `فتح الدورة — ${priceDisplay}` : `Unlock Course — ${priceDisplay}`}</>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Available Sessions */}
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#0F4C81]" /> {lbl.sessions}
            </h3>
            {sessionsLoading ? (
              <div className="space-y-2">
                {[0,1].map(i => <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />)}
              </div>
            ) : sessions.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-sm text-slate-500 text-center">
                {lbl.noSessions}
              </div>
            ) : (
              <div className="space-y-2">
                {sessions.map(s => {
                  const spotsLeft = s.capacity > 0 ? s.capacity - s.registeredCount : null;
                  const isFull = spotsLeft !== null && spotsLeft <= 0;
                  const regClosed = s.registrationOpen === false;
                  return (
                    <div key={s.id} className={`p-3.5 rounded-xl border ${isFull || regClosed ? "bg-slate-50 border-slate-200 opacity-60" : "bg-blue-50/40 border-blue-100"}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-slate-800">{formatDate(s.date, isAr)}</p>
                          <p className="text-xs text-slate-500">{s.time}{s.endTime ? ` – ${s.endTime}` : ""}{s.timezone && s.timezone !== "Asia/Riyadh" ? ` (${s.timezone.split("/")[1]})` : ""}</p>
                          <div className="flex flex-wrap items-center gap-2 mt-1.5">
                            <span className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${MODE_COLORS[s.mode] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
                              {MODE_ICONS[s.mode]} {s.mode === "online" ? lbl.online : s.mode === "in-person" ? lbl.inPerson : lbl.hybrid}
                            </span>
                            {s.location && (
                              <span className="flex items-center gap-1 text-[10px] text-slate-500">
                                <MapPin className="w-3 h-3" /> {s.location}
                              </span>
                            )}
                            {spotsLeft !== null && (
                              <span className={`flex items-center gap-1 text-[10px] font-semibold ${isFull ? "text-rose-600" : "text-emerald-700"}`}>
                                <Users className="w-3 h-3" />
                                {isFull ? lbl.full : `${spotsLeft} ${lbl.spotsLeft}`}
                              </span>
                            )}
                            {regClosed && (
                              <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full">
                                {isAr ? "التسجيل مغلق" : "Registration Closed"}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* CTAs */}
          <div className="flex flex-col gap-2 pt-2 pb-4">
            {/* Start Learning — shown when user has content access */}
            {hasPaid && hasRichContent && (
              <Button
                className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white gap-2 h-11"
                onClick={() => contentSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                <BookOpen className="w-4 h-4" />
                {isAr
                  ? (frameworkAccess?.source === "booking" ? "متابعة التعلم" : "ابدأ التعلم")
                  : (frameworkAccess?.source === "booking" ? "Continue Learning" : "Start Learning")}
              </Button>
            )}
            <div className="flex gap-3">
              {/* CTA: Go to My Course if enrolled; otherwise Book this Course */}
              {(isEnrolled || (isSignedIn && frameworkAccess?.hasAccess)) && !isRevoked ? (
                <Button
                  className="flex-1 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                  onClick={onGoToCourse}>
                  <BookOpen className="w-4 h-4" />
                  {isAr ? "الذهاب إلى دورتي" : "Go to My Course"}
                </Button>
              ) : !isRevoked ? (
                <Button className="flex-1 rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-2" onClick={onEnroll}>
                  <CalendarCheck className="w-4 h-4" /> {lbl.bookThisCourse}
                </Button>
              ) : null}
              <Button variant="outline" className="rounded-2xl border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81]" onClick={onClose}>
                {lbl.close}
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

// ── Enrollment Modal (multi-step) ─────────────────────────────────────────────
function EnrollmentModal({ course, isAr, isRtl, fw, lbl, onClose }: {
  course: AdminCourse; isAr: boolean; isRtl: boolean;
  fw: typeof FRAMEWORKS[number]; lbl: Record<string, string>;
  onClose: () => void;
}) {
  const { user, isSignedIn } = useUser();
  const [, navigate] = useLocation();
  const [step, setStep] = useState<EnrollStep>("sessions");
  const [selectedSession, setSelectedSession] = useState<CourseSession | null>(null);
  const [form, setForm] = useState<BookingForm>({ name: "", email: "", phone: "", organization: "", notes: "" });
  const [errors, setErrors] = useState<Partial<BookingForm>>({});
  const [showEditForm, setShowEditForm] = useState(false);

  // Pre-fill form from Clerk profile when signed in
  useEffect(() => {
    if (isSignedIn && user) {
      const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
      const primaryEmail = user.primaryEmailAddress?.emailAddress ?? "";
      const primaryPhone = user.primaryPhoneNumber?.phoneNumber ?? "";
      setForm(f => ({
        ...f,
        name:  f.name  || fullName,
        email: f.email || primaryEmail,
        phone: f.phone || primaryPhone,
      }));
    }
  }, [isSignedIn, user]);

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ["course-sessions", course.id],
    queryFn: () => api.getCourseSessions(course.id),
    staleTime: 60_000,
  });

  // Unified access check — if user already has access, skip booking flow
  const { data: frameworkAccess } = useQuery({
    queryKey: ["framework-access", course.id],
    queryFn: () => api.getFrameworkAccess(course.id),
    enabled: !!isSignedIn,
    staleTime: 30_000,
  });

  const bookMutation = useMutation({
    mutationFn: () => api.bookCourse({
      sessionId: selectedSession!.id,
      courseId: course.id,
      name: form.name,
      email: form.email,
      phone: form.phone,
      organization: form.organization,
      notes: form.notes,
    }),
    onSuccess: () => setStep("confirm"),
    onError: (err: Error) => {
      if (err.message?.includes("Already booked") || err.message?.includes("ALREADY_BOOKED")) {
        setStep("confirm");
      }
    },
  });

  const [paymentRedirecting, setPaymentRedirecting] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponResult, setCouponResult] = useState<{ valid: boolean; discountAmount?: number; finalAmount?: number; discountType?: string; discountValue?: number; error?: string } | null>(null);
  const appliedCouponCode = couponResult?.valid ? couponInput.toUpperCase().trim() : undefined;
  const effectiveAmount = couponResult?.valid && couponResult.finalAmount !== undefined ? couponResult.finalAmount : course.price;

  async function handleApplyCoupon() {
    const code = couponInput.trim();
    if (!code) return;
    setCouponLoading(true);
    setCouponResult(null);
    try {
      const result = await api.validateCoupon({ code, amount: course.price, courseId: course.id });
      setCouponResult(result);
    } catch {
      setCouponResult({ valid: false, error: isAr ? "تعذّر التحقق من الكود" : "Failed to validate code" });
    } finally {
      setCouponLoading(false);
    }
  }

  const paymentMutation = useMutation({
    mutationFn: () => {
      if (!selectedSession) throw new Error("No session selected — please go back and pick a session.");
      if (!course.price || course.price <= 0) throw new Error("Invalid course price. Please contact support.");
      return api.createPaymentSession({
        type: "session",
        referenceId: selectedSession.id,
        parentCourseId: course.id,
        amount: course.price,
        currency: course.currency,
        productName: isAr && course.nameAr ? course.nameAr : course.nameEn,
        productDescription: isAr && course.shortDescAr ? course.shortDescAr : course.shortDescEn,
        couponCode: appliedCouponCode,
        name: form.name, email: form.email, phone: form.phone,
        organization: form.organization, notes: form.notes,
      });
    },
    onSuccess: (data) => { window.location.href = data.checkoutUrl; },
    onError: (err: Error) => {
      setPaymentError(err.message || "Failed to start checkout. Please try again.");
      setPaymentRedirecting(false);
    },
  });

  function validateForm(): boolean {
    const e: Partial<BookingForm> = {};
    if (!form.name.trim()) e.name = lbl.required;
    if (!form.email.trim() || !form.email.includes("@")) e.email = lbl.required;
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    if (step === "sessions" && selectedSession) {
      if (isSignedIn) {
        setShowEditForm(false);
        setStep("form");
      } else {
        setStep("form");
      }
      return;
    }
    if (step === "form") {
      const valid = isSignedIn && !showEditForm ? true : validateForm();
      if (!valid) return;
      setPaymentError(null);
      if (PAYMENTS_ENABLED && course.isPaid && course.price > 0) {
        setPaymentRedirecting(true);
        paymentMutation.mutate();
      } else {
        bookMutation.mutate();
      }
    }
  }

  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  // Step indicator items: 1 step for signed-in, 2 for guests
  // When payments are disabled treat all sessions as free (direct booking, no payment step)
  const isPaidCourse = PAYMENTS_ENABLED && course.isPaid && course.price > 0;
  const fmt = (amount: number) => new Intl.NumberFormat(isAr ? "ar-SA" : "en-SA", {
    style: "currency", currency: course.currency.toUpperCase(), minimumFractionDigits: 0,
  }).format(amount / 100);
  const priceDisplay = isPaidCourse ? fmt(effectiveAmount) : null;
  const originalPriceDisplay = isPaidCourse ? fmt(course.price) : null;

  const stepIndicatorItems = isSignedIn
    ? isPaidCourse
      ? [{ key: "sessions", label: lbl.stepSessions }, { key: "form", label: isAr ? "تأكيد" : "Confirm" }]
      : [{ key: "sessions", label: lbl.stepSessions }]
    : isPaidCourse
      ? [{ key: "sessions", label: lbl.stepSessions }, { key: "form", label: lbl.stepForm }]
      : [{ key: "sessions", label: lbl.stepSessions }, { key: "form", label: lbl.stepForm }];

  const STEPS: EnrollStep[] = isPaidCourse
    ? ["sessions", "form", "payment", "confirm"]
    : ["sessions", "form", "confirm"];
  const stepIdx = STEPS.indexOf(step);

  // ── Already Enrolled guard — show access state, skip booking flow ───────────
  // Skip this guard if access is revoked so the revoked user is NOT shown a
  // "You already have access" panel — the framework-learn page will gate them.
  if (isSignedIn && frameworkAccess?.hasAccess && !frameworkAccess?.revoked) {
    return (
      <>
        <motion.div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <motion.div
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            initial={{ scale: 0.92, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 24 }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
          >
            <div className="p-6 space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${fw.badgeBg}`}>
                    {isAr ? fw.nameAr : fw.nameEn}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 mt-2">{course.nameEn}</h2>
                </div>
                <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center shrink-0 mt-1">
                  <X className="w-4 h-4 text-slate-600" />
                </button>
              </div>
              {/* Already enrolled message */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 border-2 border-emerald-300 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                </div>
                <div>
                  <p className="text-base font-bold text-emerald-900">
                    {isAr ? "أنت مسجّل بالفعل في هذه الدورة" : "You're already enrolled in this course"}
                  </p>
                  <p className="text-sm text-emerald-700 mt-1">
                    {frameworkAccess.source === "payment"
                      ? (isAr ? "تم منح الوصول عبر الدفع" : "Access granted via payment")
                      : (isAr ? "تم منح الوصول عبر الحجز" : "Access granted via session booking")}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-100 border border-emerald-200 px-3 py-1 rounded-full">
                  <CheckCircle className="w-3.5 h-3.5" />
                  {frameworkAccess.source === "payment" ? (isAr ? "مدفوع" : "Paid") : (isAr ? "محجوز" : "Booked")}
                </span>
              </div>
              {/* CTA */}
              <Button
                className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white gap-2 h-11"
                onClick={() => { navigate(`/learn/${course.id}`); onClose(); }}
              >
                <BookOpen className="w-4 h-4" />
                {isAr ? "الذهاب إلى صفحة الدورة" : "Go to My Course"}
              </Button>
              <Button variant="outline" className="w-full rounded-2xl border-slate-200" onClick={onClose}>
                {lbl.close}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      </>
    );
  }

  return (
    <>
      <motion.div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div
          className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col"
          initial={{ scale: 0.92, opacity: 0, y: 24 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 24 }}
          transition={{ type: "spring", damping: 28, stiffness: 300 }}
        >
          {/* Header */}
          <div className="px-6 pt-6 pb-4 border-b border-slate-100">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${fw.badgeBg}`}>{isAr ? fw.nameAr : fw.nameEn}</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{course.nameEn}</h2>
                <p className="text-sm text-slate-500">{isAr ? course.fullNameAr : course.fullNameEn}</p>
              </div>
              <button onClick={onClose} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors shrink-0">
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>

            {/* Step progress — hides on final confirm screen */}
            {step !== "confirm" && (
              <div className="flex items-center gap-2 mt-4">
                {stepIndicatorItems.map((s, i) => (
                  <div key={s.key} className="flex items-center gap-2">
                    <div className={`flex items-center gap-1.5 text-xs font-semibold ${stepIdx >= i ? "text-[#0F4C81]" : "text-slate-400"}`}>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${stepIdx > i ? "bg-[#0F4C81] text-white" : stepIdx === i ? "bg-[#0F4C81] text-white" : "bg-slate-200 text-slate-500"}`}>
                        {stepIdx > i ? <CheckCircle2 className="w-3 h-3" /> : i + 1}
                      </div>
                      {s.label}
                    </div>
                    {i < stepIndicatorItems.length - 1 && (
                      <div className={`h-px w-8 ${stepIdx > i ? "bg-[#0F4C81]" : "bg-slate-200"}`} />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5">
            <AnimatePresence mode="wait">

              {/* Step 1: Session Selection */}
              {step === "sessions" && (
                <motion.div key="sessions" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="space-y-3">
                  <p className="text-sm text-slate-500 mb-4">{lbl.selectSession}</p>
                  {sessionsLoading ? (
                    <div className="space-y-3">
                      {[0,1,2].map(i => <div key={i} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />)}
                    </div>
                  ) : sessions.length === 0 ? (
                    <div className="py-12 text-center space-y-3">
                      <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
                      <p className="text-sm text-slate-500">{lbl.noSessions}</p>
                    </div>
                  ) : (
                    sessions.map(s => {
                      const spotsLeft = s.capacity > 0 ? s.capacity - s.registeredCount : null;
                      const isFull = spotsLeft !== null && spotsLeft <= 0;
                      const regClosed = s.registrationOpen === false;
                      const isDisabled = isFull || regClosed;
                      const isSelected = selectedSession?.id === s.id;
                      return (
                        <button
                          key={s.id}
                          disabled={isDisabled}
                          onClick={() => !isDisabled && setSelectedSession(s)}
                          className={`w-full text-start p-4 rounded-2xl border-2 transition-all duration-150 ${
                            isDisabled ? "opacity-50 cursor-not-allowed bg-slate-50 border-slate-200" :
                            isSelected ? "border-[#0F4C81] bg-blue-50/60 shadow-sm" : "border-slate-200 hover:border-[#0F4C81]/50 bg-white"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1.5">
                              <p className="text-sm font-bold text-slate-800">{formatDate(s.date, isAr)}</p>
                              <p className="text-xs text-slate-500">{s.time}{s.endTime ? ` – ${s.endTime}` : ""}{s.timezone && s.timezone !== "Asia/Riyadh" ? ` (${s.timezone.split("/")[1]})` : ""}</p>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${MODE_COLORS[s.mode] ?? ""}`}>
                                  {MODE_ICONS[s.mode]} {s.mode === "online" ? lbl.online : s.mode === "in-person" ? lbl.inPerson : lbl.hybrid}
                                </span>
                                {s.location && (
                                  <span className="flex items-center gap-1 text-[10px] text-slate-500">
                                    <MapPin className="w-3 h-3" /> {s.location}
                                  </span>
                                )}
                                {spotsLeft !== null && (
                                  <span className={`flex items-center gap-1 text-[10px] font-semibold ${isFull ? "text-rose-600" : "text-emerald-700"}`}>
                                    <Users className="w-3 h-3" /> {isFull ? lbl.full : `${spotsLeft} ${lbl.spotsLeft}`}
                                  </span>
                                )}
                                {regClosed && (
                                  <span className="flex items-center gap-1 text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full">
                                    {isAr ? "التسجيل مغلق" : "Registration Closed"}
                                  </span>
                                )}
                              </div>
                            </div>
                            {isSelected && (
                              <div className="w-5 h-5 rounded-full bg-[#0F4C81] flex items-center justify-center shrink-0 mt-0.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </motion.div>
              )}

              {/* Step 2: Logged-in → Read-only review panel | Guest → Full form */}
              {step === "form" && (
                <motion.div key="form" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="space-y-4">

                  {/* Selected session recap (always shown) */}
                  {selectedSession && (
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-sm">
                      <p className="font-semibold text-[#0F4C81]">{formatDate(selectedSession.date, isAr)}</p>
                      <p className="text-xs text-slate-500">
                        {selectedSession.time}{selectedSession.endTime ? ` – ${selectedSession.endTime}` : ""} ·{" "}
                        {selectedSession.mode === "online" ? lbl.online : selectedSession.mode === "in-person" ? lbl.inPerson : lbl.hybrid}
                      </p>
                    </div>
                  )}

                  {/* ── LOGGED-IN: read-only profile card ── */}
                  {isSignedIn && !showEditForm ? (
                    <div className="space-y-3">
                      <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                            {isAr ? "بياناتك" : "Your Details"}
                          </p>
                          <button
                            onClick={() => setShowEditForm(true)}
                            className="flex items-center gap-1 text-xs font-semibold text-[#0F4C81] hover:text-indigo-700 transition-colors px-2.5 py-1 rounded-lg hover:bg-blue-50"
                          >
                            <Pencil className="w-3 h-3" />
                            {isAr ? "تعديل" : "Edit"}
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          {user?.imageUrl ? (
                            <img src={user.imageUrl} alt="" className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0" />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                              <UserCheck className="w-5 h-5 text-[#0F4C81]" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 truncate">
                              <User className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {form.name || "—"}
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
                              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {form.email || "—"}
                            </div>
                            {form.phone && (
                              <div className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
                                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {form.phone}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Optional notes for logged-in users */}
                      <div>
                        <label className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-slate-400" />
                          {lbl.notesLabel} <span className="text-[10px] font-normal text-slate-400">({isAr ? "اختياري" : "optional"})</span>
                        </label>
                        <textarea
                          value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))}
                          rows={2}
                          placeholder={isAr ? "أي معلومات إضافية..." : "Any additional context..."}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81] resize-none bg-slate-50"
                        />
                      </div>
                    </div>
                  ) : (
                    /* ── GUEST or "Edit" mode: full form ── */
                    <div className="space-y-3">
                      {isSignedIn && showEditForm && (
                        <button
                          onClick={() => setShowEditForm(false)}
                          className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#0F4C81] transition-colors mb-1"
                        >
                          <BackIcon className="w-3 h-3" />
                          {isAr ? "العودة للتأكيد" : "Back to confirm"}
                        </button>
                      )}
                      <div>
                        <label className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" /> {lbl.nameLabel} <span className="text-rose-500">*</span>
                        </label>
                        <Input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
                          className={`rounded-xl ${errors.name ? "border-rose-400" : ""}`} />
                        {errors.name && <p className="text-[10px] text-rose-500 mt-1">{errors.name}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400" /> {lbl.emailLabel} <span className="text-rose-500">*</span>
                        </label>
                        <Input type="email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))}
                          className={`rounded-xl ${errors.email ? "border-rose-400" : ""}`} />
                        {errors.email && <p className="text-[10px] text-rose-500 mt-1">{errors.email}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" /> {lbl.phoneLabel}
                        </label>
                        <Input type="tel" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} className="rounded-xl" />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400" /> {lbl.orgLabel}
                        </label>
                        <Input value={form.organization} onChange={e => setForm(f => ({...f, organization: e.target.value}))} className="rounded-xl" />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-slate-400" /> {lbl.notesLabel}
                        </label>
                        <textarea
                          value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))}
                          rows={3}
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81] resize-none"
                        />
                      </div>
                    </div>
                  )}

                  {/* Coupon / Discount Code — shown only for paid courses */}
                  {isPaidCourse && (
                    <div className="border border-slate-200 rounded-xl p-3 space-y-2 bg-slate-50">
                      <p className="text-xs font-semibold text-slate-600">{isAr ? "لديك كود خصم؟" : "Have a discount code?"}</p>
                      <div className="flex gap-2">
                        <Input
                          placeholder={isAr ? "أدخل الكود" : "Enter code"}
                          value={couponInput}
                          onChange={e => { setCouponInput(e.target.value.toUpperCase()); setCouponResult(null); }}
                          className="rounded-lg text-sm flex-1 uppercase placeholder:normal-case"
                          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleApplyCoupon(); } }}
                        />
                        <Button size="sm" variant="outline" className="rounded-lg shrink-0 border-[#0F4C81] text-[#0F4C81]" onClick={handleApplyCoupon} disabled={couponLoading || !couponInput.trim()}>
                          {couponLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (isAr ? "تطبيق" : "Apply")}
                        </Button>
                      </div>
                      {couponResult?.valid && (
                        <div className="text-xs space-y-0.5 text-emerald-700 bg-emerald-50 rounded-lg p-2">
                          <p className="font-semibold">{isAr ? "تم تطبيق الخصم!" : "Discount applied!"}</p>
                          <p>{isAr ? "السعر الأصلي:" : "Original:"} <span className="line-through text-slate-400">{originalPriceDisplay}</span></p>
                          <p>{isAr ? "الخصم:" : "Discount:"} -{fmt(couponResult.discountAmount ?? 0)}</p>
                          <p className="font-bold text-emerald-800">{isAr ? "المجموع:" : "Total:"} {fmt(couponResult.finalAmount ?? course.price)}</p>
                        </div>
                      )}
                      {couponResult && !couponResult.valid && (
                        <p className="text-xs text-rose-600 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {couponResult.error ?? (isAr ? "كود غير صالح" : "Invalid code")}</p>
                      )}
                    </div>
                  )}

                  {bookMutation.isError && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {(bookMutation.error as Error).message}
                    </div>
                  )}
                  {paymentError && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span><span className="font-semibold">{isAr ? "فشل الدفع: " : "Payment error: "}</span>{paymentError}</span>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Step 3: Booking Confirmed */}
              {step === "confirm" && (
                <motion.div key="confirm" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-8 text-center space-y-5">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">{lbl.confirmTitle}</h3>
                    <p className="text-sm text-slate-500 mt-2 leading-relaxed">{lbl.confirmDesc}</p>
                  </div>
                  {selectedSession && (
                    <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 text-sm text-start max-w-xs mx-auto space-y-1">
                      <p className="font-bold text-[#0F4C81]">{course.nameEn}</p>
                      <p className="text-slate-600">{formatDate(selectedSession.date, isAr)}</p>
                      <p className="text-slate-500 text-xs">{selectedSession.time} · {selectedSession.mode === "online" ? lbl.online : selectedSession.mode === "in-person" ? lbl.inPerson : lbl.hybrid}</p>
                    </div>
                  )}
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-4 border-t border-slate-100 flex justify-between items-center gap-3">
            {step === "confirm" ? (
              <Button className="w-full rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white" onClick={onClose}>
                {lbl.done}
              </Button>
            ) : (
              <>
                <Button variant="outline" className="rounded-xl border-slate-200" onClick={() => {
                  if (step === "form") setStep("sessions");
                  else onClose();
                }}>
                  {step === "form" ? (
                    <><BackIcon className="w-4 h-4 me-1.5" /> {lbl.back}</>
                  ) : lbl.close}
                </Button>
                <Button
                  className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white min-w-[120px]"
                  disabled={(step === "sessions" && !selectedSession) || bookMutation.isPending || paymentMutation.isPending || paymentRedirecting}
                  onClick={handleNext}
                >
                  {(bookMutation.isPending || paymentMutation.isPending || paymentRedirecting) ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : step === "form" && isPaidCourse ? (
                    <><CreditCard className="w-4 h-4 me-1.5" /> {isAr ? `ادفع ${priceDisplay}` : `Pay ${priceDisplay}`}</>
                  ) : step === "form" ? (
                    <><CalendarCheck className="w-4 h-4 me-1.5" /> {lbl.confirm}</>
                  ) : (
                    <>{lbl.next} <ChevronRight className="w-4 h-4 ms-1.5" /></>
                  )}
                </Button>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}
