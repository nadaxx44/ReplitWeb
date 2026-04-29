import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import {
  api, MyLearningCourse, MyAssignmentEnriched, MyQuizHistoryEntry,
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import {
  BookOpen, Clock, BarChart2, ChevronRight, GraduationCap,
  Loader2, Lock, Calendar, CreditCard, Trophy, AlertCircle,
  Play, Award, ClipboardList, CheckCircle2, AlertTriangle,
  Download, Library,
} from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

const FW_COLORS: Record<string, string> = {
  nca:     "from-blue-600 to-blue-800",
  sdaia:   "from-emerald-600 to-emerald-800",
  iso:     "from-orange-500 to-orange-700",
  sama:    "from-rose-600 to-rose-800",
  ndmo:    "from-indigo-600 to-indigo-800",
  cscc:    "from-violet-600 to-violet-800",
  pdpl:    "from-teal-600 to-teal-800",
  default: "from-[#0F4C81] to-[#0a3a6b]",
};

function DeadlineBadge({ deadline, isAr }: { deadline: string; isAr: boolean }) {
  const d = new Date(deadline);
  const now = new Date();
  const daysLeft = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const isOverdue = daysLeft < 0;
  const isUrgent = daysLeft >= 0 && daysLeft <= 7;
  const label = isOverdue
    ? (isAr ? `متأخر ${Math.abs(daysLeft)} يوم` : `${Math.abs(daysLeft)}d overdue`)
    : isUrgent
    ? (isAr ? `${daysLeft} أيام متبقية` : `${daysLeft}d left`)
    : d.toLocaleDateString(isAr ? "ar-SA" : "en-GB", { month: "short", day: "numeric" });

  return (
    <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
      isOverdue ? "bg-red-100 text-red-700" : isUrgent ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-500"
    }`}>
      <AlertCircle className="w-2.5 h-2.5" />
      {label}
    </span>
  );
}

function ProgressBar({ pct, passed }: { pct: number; passed: boolean }) {
  const clamp = Math.min(100, Math.max(0, pct));
  return (
    <div className="space-y-1">
      <div className="text-[10px] text-slate-400">
        {passed ? <span className="text-green-600 font-semibold">✓ {" "}Completed</span> : `${clamp}%`}
      </div>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${passed ? "bg-green-500" : "bg-[#0F4C81]"}`}
          style={{ width: `${clamp}%` }}
        />
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, count, color = "text-[#0F4C81]" }: {
  icon: React.ElementType; title: string; count: number; color?: string;
}) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className={`w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center ${color}`}>
        <Icon className="w-4 h-4" />
      </div>
      <h2 className="text-base font-bold text-slate-800">{title}</h2>
      <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{count}</span>
    </div>
  );
}

function AssignmentCard({ a, isAr, onNavigate }: {
  a: MyAssignmentEnriched; isAr: boolean; onNavigate: () => void;
}) {
  const title = isAr ? (a.course?.titleAr || a.course?.titleEn) : (a.course?.titleEn || a.course?.titleAr);
  const pct = a.progress?.videoProgress ?? 0;
  const isOverdue = a.isOverdue;

  return (
    <motion.div variants={fadeUp}
      className={`bg-white rounded-2xl border shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col ${isOverdue ? "border-red-200" : "border-slate-100"}`}
    >
      <div className={`p-4 ${isOverdue ? "bg-gradient-to-r from-red-50 to-rose-50" : "bg-gradient-to-br from-[#0F4C81] to-[#0a3a6b]"}`}>
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isOverdue ? "bg-red-100" : a.passed ? "bg-amber-400/20" : "bg-white/20"}`}>
            {a.passed
              ? <Trophy className={`w-4 h-4 ${isOverdue ? "text-red-400" : "text-amber-300"}`} />
              : isOverdue
              ? <AlertTriangle className="w-4 h-4 text-red-500" />
              : <Play className="w-4 h-4 text-white" />}
          </div>
          {a.deadline && !a.passed && <DeadlineBadge deadline={a.deadline} isAr={isAr} />}
          {a.passed && (
            <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
              {isAr ? "مكتمل" : "Done"}
            </span>
          )}
        </div>
        <h3 className={`mt-3 text-sm font-bold line-clamp-2 ${isOverdue ? "text-red-800" : "text-white"}`}>
          {title || (isAr ? "دورة تدريبية" : "Training Course")}
        </h3>
      </div>
      <div className="p-4 flex-1 flex flex-col gap-3">
        <ProgressBar pct={pct} passed={a.passed} />
        {a.course?.estimatedMinutes && (
          <span className="flex items-center gap-1 text-[10px] text-slate-500">
            <Clock className="w-3 h-3" />{a.course.estimatedMinutes}{isAr ? " د" : "min"}
          </span>
        )}
        <div className="flex-1" />
        <Button size="sm"
          className={`w-full rounded-2xl text-xs gap-1.5 ${isOverdue ? "bg-red-600 hover:bg-red-700 text-white" : "bg-[#0F4C81] hover:bg-[#0a3a6b] text-white"}`}
          onClick={onNavigate}
        >
          <BookOpen className="w-3.5 h-3.5" />
          {a.passed ? (isAr ? "عرض الدورة" : "View Course") : pct > 0 ? (isAr ? "متابعة" : "Continue") : (isAr ? "ابدأ الآن" : "Start Now")}
          <ChevronRight className="w-3.5 h-3.5 ms-auto" />
        </Button>
      </div>
    </motion.div>
  );
}

function LibraryCourseCard({ course, isAr, onNavigate }: {
  course: MyLearningCourse; isAr: boolean; onNavigate: () => void;
}) {
  const name = isAr ? (course.nameAr || course.nameEn) : (course.nameEn || course.nameAr);
  const desc = isAr ? (course.shortDescAr || course.shortDescEn) : (course.shortDescEn || course.shortDescAr);
  const fwKey = course.framework?.toLowerCase() ?? "";
  const grad = FW_COLORS[fwKey] ?? FW_COLORS.default;
  const pct = course.courseType === "lms" ? (course.videoProgress ?? 0) : 0;
  const hasStarted = pct > 0 || course.passed;

  return (
    <motion.div variants={fadeUp}
      className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
      <div className={`bg-gradient-to-br ${grad} p-5`}>
        <div className="flex items-start justify-between">
          <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
            {course.passed ? <Trophy className="w-4 h-4 text-amber-300" />
              : course.courseType === "lms" ? <Play className="w-4 h-4 text-white" />
              : <GraduationCap className="w-4 h-4 text-white" />}
          </div>
          <div className="flex gap-1">
            {course.courseType === "lms" && (
              <span className="text-[10px] font-bold text-white/80 bg-white/10 px-1.5 py-0.5 rounded-full">LMS</span>
            )}
            {course.framework && (
              <span className="text-[10px] font-bold text-white/80 bg-white/10 px-1.5 py-0.5 rounded-full">{course.framework.toUpperCase()}</span>
            )}
            {course.passed && (
              <span className="text-[10px] font-bold text-amber-200 bg-amber-500/20 px-1.5 py-0.5 rounded-full">{isAr ? "مكتمل" : "Done"}</span>
            )}
          </div>
        </div>
        <h3 className="mt-4 text-sm font-bold text-white leading-snug line-clamp-2">{name}</h3>
      </div>
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        {desc && <p className="text-xs text-slate-500 line-clamp-2">{desc}</p>}
        {course.courseType === "lms" && <ProgressBar pct={pct} passed={course.passed} />}
        <div className="flex flex-wrap gap-1.5">
          {course.level && (
            <span className="flex items-center gap-1 text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
              <BarChart2 className="w-3 h-3" />{course.level}
            </span>
          )}
          {course.duration && (
            <span className="flex items-center gap-1 text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
              <Clock className="w-3 h-3" />{course.duration}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          {course.enrollmentSource === "payment" ? <CreditCard className="w-3 h-3" /> : <Calendar className="w-3 h-3" />}
          <span>{course.enrollmentSource === "payment" ? (isAr ? "شراء" : "Purchase") : (isAr ? "حجز" : "Booking")}</span>
        </div>
        <div className="flex-1" />
        <Button size="sm"
          className="w-full rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white text-xs gap-1.5"
          onClick={onNavigate}
        >
          <BookOpen className="w-3.5 h-3.5" />
          {hasStarted ? (isAr ? "متابعة" : "Continue") : (isAr ? "ابدأ الدورة" : "Start Course")}
          <ChevronRight className="w-3.5 h-3.5 ms-auto" />
        </Button>
      </div>
    </motion.div>
  );
}

export default function MyLearningPage() {
  const { isSignedIn, isLoaded } = useUser();
  const [, navigate] = useLocation();
  const { language } = useLanguage();
  const isAr = language === "ar";
  const [tab, setTab] = useState<"training" | "library" | "certs" | "quiz">("training");

  const { data: courses = [], isLoading: coursesLoading, isError: coursesError } = useQuery({
    queryKey: ["my-learning"],
    queryFn: () => api.getMyLearning(),
    enabled: !!isSignedIn,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const { data: assignments = [], isLoading: assignmentsLoading, isError: assignmentsError } = useQuery({
    queryKey: ["my-assignments"],
    queryFn: () => api.getMyAssignments(),
    enabled: !!isSignedIn,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const { data: quizHistory = [], isLoading: quizLoading, isError: quizError } = useQuery({
    queryKey: ["my-quiz-history"],
    queryFn: () => api.getMyQuizHistory(),
    enabled: !!isSignedIn,
    staleTime: 30_000,
  });

  const lbl = {
    title:       isAr ? "مساراتي التعليمية" : "My Learning",
    subtitle:    isAr ? "جميع دوراتك ومهامك التدريبية" : "All your training and enrolled courses",
    signIn:      isAr ? "سجّل الدخول لرؤية مساراتك" : "Sign in to see your courses",
    signInBtn:   isAr ? "تسجيل الدخول" : "Sign In",
    explore:     isAr ? "استعرض الدورات" : "Browse Courses",
    tabTraining: isAr ? "التدريب المُعيّن" : "Assigned Training",
    tabLibrary:  isAr ? "مكتبتي" : "My Library",
    tabCerts:    isAr ? "الشهادات" : "Certificates",
    tabQuiz:     isAr ? "الاختبارات" : "Quiz History",
    overdue:     isAr ? "متأخر" : "Overdue",
    notStarted:  isAr ? "لم يُبدأ" : "Not Started",
    inProgress:  isAr ? "قيد التنفيذ" : "In Progress",
    completed:   isAr ? "مكتمل" : "Completed",
    emptyCerts:  isAr ? "لا توجد شهادات بعد. أكمل دورة لتحصل على شهادتك!" : "No certificates yet. Complete a course to earn one!",
    emptyQuiz:   isAr ? "لا توجد نتائج اختبارات بعد" : "No quiz results yet",
    emptyLib:    isAr ? "لا توجد دورات في مكتبتك الشخصية" : "No personal library courses",
    emptyTrain:  isAr ? "لا توجد مهام تدريبية مُعيّنة" : "No training assignments yet",
    download:    isAr ? "تحميل" : "Download",
    pass:        isAr ? "نجح" : "Pass",
    fail:        isAr ? "رسب" : "Fail",
  };

  if (isLoaded && !isSignedIn) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
            <Lock className="w-7 h-7 text-slate-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">{lbl.signIn}</h2>
          <Button className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white"
            onClick={() => navigate("/sign-in")}>{lbl.signInBtn}</Button>
        </div>
      </Layout>
    );
  }

  const isLoading = coursesLoading || assignmentsLoading || quizLoading;
  const hasError = coursesError || assignmentsError;

  const getCoursePath = (c: MyLearningCourse) =>
    c.courseType === "lms" ? `/lms/${c.id}` : `/learn/${c.id}`;

  const overdue    = assignments.filter(a => a.isOverdue && !a.passed);
  const notStarted = assignments.filter(a => !a.isOverdue && !a.passed && (a.progress?.videoProgress ?? 0) === 0);
  const inProgress = assignments.filter(a => !a.isOverdue && !a.passed && (a.progress?.videoProgress ?? 0) > 0);
  const doneAssign = assignments.filter(a => a.passed);

  const libraryCourses = courses.filter(c => c.enrollmentSource !== "assigned");

  const assignCerts = assignments.filter(a => a.passed && a.progress?.certificateToken);
  const libCerts = courses.filter(c => c.passed && c.certificateToken && c.enrollmentSource !== "assigned");

  const certBaseUrl = typeof window !== "undefined"
    ? `${window.location.origin}/lms/certificate`
    : "/lms/certificate";

  const totalCerts = assignCerts.length + libCerts.length;

  const tabs = [
    { key: "training" as const, label: lbl.tabTraining, icon: BookOpen, count: assignments.length, alert: overdue.length > 0 },
    { key: "library" as const, label: lbl.tabLibrary, icon: Library, count: libraryCourses.length, alert: false },
    { key: "certs" as const, label: lbl.tabCerts, icon: Award, count: totalCerts, alert: false },
    { key: "quiz" as const, label: lbl.tabQuiz, icon: ClipboardList, count: quizHistory.length, alert: false },
  ];

  return (
    <Layout>
      <div className={`min-h-screen bg-gradient-to-b from-slate-50 to-white${isAr ? " font-arabic" : ""}`} dir={isAr ? "rtl" : "ltr"}>
        {/* Hero */}
        <div className="bg-[#0F4C81] text-white py-12 px-6">
          <div className="max-w-5xl mx-auto">
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="flex items-center gap-3 mb-1">
                <GraduationCap className="w-7 h-7 text-blue-200" />
                <h1 className="text-2xl font-bold">{lbl.title}</h1>
              </div>
              <p className="text-blue-200 text-sm">{lbl.subtitle}</p>
              {overdue.length > 0 && (
                <div className="mt-3 inline-flex items-center gap-2 bg-red-500/20 border border-red-400/30 rounded-xl px-3 py-1.5">
                  <AlertTriangle className="w-4 h-4 text-red-300" />
                  <span className="text-sm text-red-200 font-medium">
                    {overdue.length} {isAr ? "مهمة متأخرة تتطلب انتباهك" : `overdue assignment${overdue.length > 1 ? "s" : ""} need your attention`}
                  </span>
                </div>
              )}
            </motion.div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-6 py-8">
          {/* Tabs */}
          <div className="flex gap-1 bg-slate-100 rounded-2xl p-1 mb-8 overflow-x-auto">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all shrink-0 ${
                  tab === t.key ? "bg-white text-[#0F4C81] shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
                {t.count > 0 && (
                  <span className={`text-[10px] px-1.5 rounded-full font-bold ${
                    t.alert ? "bg-red-100 text-red-600" : tab === t.key ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-500"
                  }`}>{t.count}</span>
                )}
              </button>
            ))}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
          ) : hasError ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
                <AlertTriangle className="w-7 h-7 text-red-400" />
              </div>
              <p className="text-slate-700 font-semibold text-base">
                {isAr ? "تعذّر تحميل البيانات" : "Failed to load your learning data"}
              </p>
              <p className="text-slate-400 text-sm">
                {isAr ? "يرجى تحديث الصفحة والمحاولة مجدداً." : "Please refresh the page and try again."}
              </p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {/* ── Assigned Training Tab ── */}
              {tab === "training" && (
                <motion.div key="training" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {assignments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
                      <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                        <BookOpen className="w-7 h-7 text-[#0F4C81]" />
                      </div>
                      <p className="text-slate-500 text-sm">{lbl.emptyTrain}</p>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      {overdue.length > 0 && (
                        <div>
                          <SectionHeader icon={AlertTriangle} title={lbl.overdue} count={overdue.length} color="text-red-500" />
                          <motion.div variants={stagger} initial="hidden" animate="visible"
                            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {overdue.map(a => (
                              <AssignmentCard key={a.id} a={a} isAr={isAr}
                                onNavigate={() => navigate(`/lms/${a.courseId}`)} />
                            ))}
                          </motion.div>
                        </div>
                      )}
                      {notStarted.length > 0 && (
                        <div>
                          <SectionHeader icon={BookOpen} title={lbl.notStarted} count={notStarted.length} />
                          <motion.div variants={stagger} initial="hidden" animate="visible"
                            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {notStarted.map(a => (
                              <AssignmentCard key={a.id} a={a} isAr={isAr}
                                onNavigate={() => navigate(`/lms/${a.courseId}`)} />
                            ))}
                          </motion.div>
                        </div>
                      )}
                      {inProgress.length > 0 && (
                        <div>
                          <SectionHeader icon={Play} title={lbl.inProgress} count={inProgress.length} color="text-blue-500" />
                          <motion.div variants={stagger} initial="hidden" animate="visible"
                            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {inProgress.map(a => (
                              <AssignmentCard key={a.id} a={a} isAr={isAr}
                                onNavigate={() => navigate(`/lms/${a.courseId}`)} />
                            ))}
                          </motion.div>
                        </div>
                      )}
                      {doneAssign.length > 0 && (
                        <div>
                          <SectionHeader icon={CheckCircle2} title={lbl.completed} count={doneAssign.length} color="text-green-500" />
                          <motion.div variants={stagger} initial="hidden" animate="visible"
                            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {doneAssign.map(a => (
                              <AssignmentCard key={a.id} a={a} isAr={isAr}
                                onNavigate={() => navigate(`/lms/${a.courseId}`)} />
                            ))}
                          </motion.div>
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {/* ── Library Tab ── */}
              {tab === "library" && (
                <motion.div key="library" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {libraryCourses.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
                      <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                        <Library className="w-7 h-7 text-[#0F4C81]" />
                      </div>
                      <p className="text-slate-500 text-sm">{lbl.emptyLib}</p>
                      <Button className="rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white px-6 text-sm"
                        onClick={() => navigate("/frameworks")}>{lbl.explore}</Button>
                    </div>
                  ) : (
                    <motion.div variants={stagger} initial="hidden" animate="visible"
                      className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {libraryCourses.map(course => (
                        <LibraryCourseCard
                          key={`${course.courseType}-${course.id}`}
                          course={course}
                          isAr={isAr}
                          onNavigate={() => navigate(getCoursePath(course))}
                        />
                      ))}
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* ── Certificates Tab ── */}
              {tab === "certs" && (
                <motion.div key="certs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {totalCerts === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
                      <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center">
                        <Award className="w-7 h-7 text-amber-400" />
                      </div>
                      <p className="text-slate-500 text-sm max-w-xs">{lbl.emptyCerts}</p>
                    </div>
                  ) : (
                    <motion.div variants={stagger} initial="hidden" animate="visible"
                      className="grid sm:grid-cols-2 gap-4">
                      {assignCerts.map((a, i) => (
                        <motion.div key={`acert-${i}`} variants={fadeUp}
                          className="bg-white rounded-2xl border border-amber-100 shadow-sm p-5 flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                            <Trophy className="w-6 h-6 text-amber-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-800 text-sm truncate">
                              {isAr ? a.course?.titleAr : a.course?.titleEn}
                            </p>
                            {a.progress?.completedAt && (
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {new Date(a.progress.completedAt).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { year: "numeric", month: "long", day: "numeric" })}
                              </p>
                            )}
                          </div>
                          {a.progress?.certificateToken && (
                            <Button size="sm" variant="outline"
                              className="rounded-xl border-amber-200 text-amber-700 hover:bg-amber-50 gap-1.5 text-xs shrink-0"
                              onClick={() => window.open(`${certBaseUrl}/${a.progress!.certificateToken}`, "_blank")}
                            >
                              <Download className="w-3.5 h-3.5" />{lbl.download}
                            </Button>
                          )}
                        </motion.div>
                      ))}
                      {libCerts.map((c, i) => (
                        <motion.div key={`lcert-${i}`} variants={fadeUp}
                          className="bg-white rounded-2xl border border-amber-100 shadow-sm p-5 flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                            <Trophy className="w-6 h-6 text-amber-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-slate-800 text-sm truncate">
                              {isAr ? c.nameAr : c.nameEn}
                            </p>
                            {c.completedAt && (
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {new Date(c.completedAt).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { year: "numeric", month: "long", day: "numeric" })}
                              </p>
                            )}
                          </div>
                          {c.certificateToken && (
                            <Button size="sm" variant="outline"
                              className="rounded-xl border-amber-200 text-amber-700 hover:bg-amber-50 gap-1.5 text-xs shrink-0"
                              onClick={() => window.open(`${certBaseUrl}/${c.certificateToken}`, "_blank")}
                            >
                              <Download className="w-3.5 h-3.5" />{lbl.download}
                            </Button>
                          )}
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* ── Quiz History Tab ── */}
              {tab === "quiz" && (
                <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {quizError ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
                      <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
                        <AlertTriangle className="w-7 h-7 text-red-400" />
                      </div>
                      <p className="text-slate-700 font-semibold text-base">
                        {isAr ? "تعذّر تحميل سجل الاختبارات" : "Failed to load quiz history"}
                      </p>
                      <p className="text-slate-400 text-sm">
                        {isAr ? "يرجى تحديث الصفحة والمحاولة مجدداً." : "Please refresh the page and try again."}
                      </p>
                    </div>
                  ) : quizHistory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
                      <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                        <ClipboardList className="w-7 h-7 text-slate-300" />
                      </div>
                      <p className="text-slate-500 text-sm">{lbl.emptyQuiz}</p>
                    </div>
                  ) : (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                              <th className="text-start px-4 py-3">{isAr ? "الدورة" : "Course"}</th>
                              <th className="text-center px-4 py-3">{isAr ? "النتيجة" : "Score"}</th>
                              <th className="text-center px-4 py-3">{isAr ? "الحالة" : "Status"}</th>
                              <th className="text-start px-4 py-3">{isAr ? "تاريخ المحاولة" : "Attempt Date"}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {quizHistory.map((q: MyQuizHistoryEntry) => (
                              <tr key={q.id}
                                className="border-t border-slate-50 hover:bg-slate-50 transition-colors">
                                <td className="px-4 py-3">
                                  <p className="font-medium text-slate-800 truncate max-w-[220px]">
                                    {isAr ? q.courseTitleAr : q.courseTitleEn}
                                  </p>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span className={`font-bold text-sm ${q.passed ? "text-green-600" : "text-red-600"}`}>
                                    {q.score}%
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  {q.passed
                                    ? <span className="text-[10px] font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">{lbl.pass}</span>
                                    : <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">{lbl.fail}</span>}
                                </td>
                                <td className="px-4 py-3 text-slate-500 text-xs text-center">
                                  {new Date(q.attemptedAt).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { year: "numeric", month: "short", day: "numeric" })}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>

        {/* End-of-page CTA strip — keep users moving forward */}
        <div className="border-t border-slate-100 bg-gradient-to-br from-slate-50 to-blue-50/40">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-start">
              <div>
                <h3 className="text-lg md:text-xl font-bold font-display text-slate-900 mb-1">
                  {isAr ? "ابحث عن دورتك التالية" : "Find your next course"}
                </h3>
                <p className="text-sm text-slate-600 max-w-md">
                  {isAr
                    ? "تصفح كتالوج الدورات المتاحة أو استكشف موارد المكتبة لتعميق معرفتك."
                    : "Browse the full course catalog or explore library resources to keep growing."}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 justify-center shrink-0">
                <Button
                  variant="outline"
                  onClick={() => navigate("/library-hub")}
                  className="rounded-full px-5 h-11 text-sm font-semibold border-slate-300 hover:border-slate-400 hover:bg-white hover:-translate-y-0.5 transition-all flex items-center gap-2"
                >
                  <Library className="w-4 h-4" />
                  {isAr ? "المكتبة" : "Library"}
                </Button>
                <Button
                  onClick={() => navigate("/lms")}
                  className="rounded-full px-5 h-11 text-sm font-bold bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white hover:opacity-95 hover:-translate-y-0.5 shadow-md shadow-[#0F4C81]/20 transition-all flex items-center gap-2"
                >
                  <GraduationCap className="w-4 h-4" />
                  {isAr ? "تصفح الدورات" : "Browse Courses"}
                  <ChevronRight className={`w-4 h-4 ${isAr ? "rotate-180" : ""}`} />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
