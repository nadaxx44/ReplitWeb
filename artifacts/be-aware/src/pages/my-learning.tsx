import { useQuery } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { api, MyLearningCourse } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import {
  BookOpen, Clock, BarChart2, ChevronRight, GraduationCap,
  Loader2, ShieldCheck, Lock, Calendar, CreditCard,
  Trophy, AlertCircle, Play,
} from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

const FW_COLORS: Record<string, string> = {
  nca:   "from-blue-600 to-blue-800",
  sdaia: "from-emerald-600 to-emerald-800",
  iso:   "from-orange-500 to-orange-700",
  sama:  "from-rose-600 to-rose-800",
  ndmo:  "from-indigo-600 to-indigo-800",
  cscc:  "from-violet-600 to-violet-800",
  pdpl:  "from-teal-600 to-teal-800",
  default: "from-[#0F4C81] to-[#0a3a6b]",
};

function DeadlineBadge({ deadline, isAr }: { deadline: string; isAr: boolean }) {
  const d = new Date(deadline);
  const now = new Date();
  const daysLeft = Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const isOverdue = daysLeft < 0;
  const isUrgent = daysLeft >= 0 && daysLeft <= 7;
  const label = isOverdue
    ? (isAr ? "انتهى الموعد" : "Overdue")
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
      <div className="flex justify-between items-center text-[10px] text-slate-400">
        <span>{passed ? "✓ Completed" : `${clamp}%`}</span>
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

export default function MyLearningPage() {
  const { isSignedIn, isLoaded } = useUser();
  const [, navigate] = useLocation();
  const { language } = useLanguage();
  const isAr = language === "ar";

  const { data: courses = [], isLoading, error } = useQuery({
    queryKey: ["my-learning"],
    queryFn: () => api.getMyLearning(),
    enabled: !!isSignedIn,
    staleTime: 0,
    refetchOnMount: "always",
  });

  const lbl = {
    title:     isAr ? "مساراتي التعليمية" : "My Learning",
    subtitle:  isAr ? "الدورات التي سجّلت فيها" : "Courses you've enrolled in",
    empty:     isAr ? "لم تسجّل في أي دورة بعد" : "You haven't enrolled in any courses yet",
    explore:   isAr ? "استعرض الدورات" : "Browse Courses",
    continue:  isAr ? "متابعة التعلّم" : "Continue Learning",
    start:     isAr ? "ابدأ الدورة" : "Start Course",
    level:     isAr ? "المستوى" : "Level",
    duration:  isAr ? "المدة" : "Duration",
    enrolled:  isAr ? "مسجّل عبر" : "Enrolled via",
    booking:   isAr ? "حجز" : "Booking",
    payment:   isAr ? "شراء" : "Purchase",
    assigned:  isAr ? "مُعيّن" : "Assigned",
    signIn:    isAr ? "سجّل الدخول لرؤية مساراتك" : "Sign in to see your courses",
    signInBtn: isAr ? "تسجيل الدخول" : "Sign In",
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

  const getCoursePath = (c: MyLearningCourse) =>
    c.courseType === "lms" ? `/lms/${c.id}` : `/learn/${c.id}`;

  const getProgress = (c: MyLearningCourse) => {
    if (c.courseType === "lms") return c.videoProgress ?? 0;
    return 0;
  };

  return (
    <Layout>
      <div className={`min-h-screen bg-gradient-to-b from-slate-50 to-white${isAr ? " font-arabic" : ""}`} dir={isAr ? "rtl" : "ltr"}>
        {/* Hero */}
        <div className="bg-[#0F4C81] text-white py-12 px-6">
          <div className="max-w-5xl mx-auto">
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="flex items-center gap-3 mb-2">
                <GraduationCap className="w-7 h-7 text-blue-200" />
                <h1 className="text-2xl font-bold">{lbl.title}</h1>
              </div>
              <p className="text-blue-200 text-sm">{lbl.subtitle}</p>
            </motion.div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-5xl mx-auto px-6 py-10">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
          ) : error ? (
            <div className="text-center py-20 text-red-500 text-sm">
              {isAr ? "حدث خطأ في تحميل البيانات" : "Failed to load your courses"}
            </div>
          ) : courses.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-24 gap-5 text-center">
              <div className="w-20 h-20 rounded-3xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                <BookOpen className="w-9 h-9 text-[#0F4C81]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-1">{lbl.empty}</h3>
                <p className="text-sm text-slate-500">{isAr ? "ابدأ رحلتك مع أطر الأمن السيبراني اليوم" : "Start your cybersecurity journey today"}</p>
              </div>
              <Button className="rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white px-6"
                onClick={() => navigate("/frameworks")}>{lbl.explore}</Button>
            </motion.div>
          ) : (
            <motion.div variants={stagger} initial="hidden" animate="visible"
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.map(course => {
                const name = isAr ? (course.nameAr || course.nameEn) : (course.nameEn || course.nameAr);
                const desc = isAr ? (course.shortDescAr || course.shortDescEn) : (course.shortDescEn || course.shortDescAr);
                const fwKey = course.framework?.toLowerCase() ?? "";
                const grad = FW_COLORS[fwKey] ?? FW_COLORS.default;
                const enrolledDate = new Date(course.enrolledAt).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { year: "numeric", month: "short", day: "numeric" });
                const totalItems = (course.modules ?? []).reduce((sum, m: any) => sum + (m.contentItems?.length ?? 0), 0);
                const pct = getProgress(course);
                const isLms = course.courseType === "lms";
                const hasStarted = pct > 0 || course.passed;

                return (
                  <motion.div key={`${course.courseType}-${course.id}`} variants={fadeUp}
                    className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden group flex flex-col">
                    {/* Card header */}
                    <div className={`bg-gradient-to-br ${grad} p-5`}>
                      <div className="flex items-start justify-between">
                        <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                          {course.passed
                            ? <Trophy className="w-5 h-5 text-amber-300" />
                            : isLms
                            ? <Play className="w-5 h-5 text-white" />
                            : <ShieldCheck className="w-5 h-5 text-white" />}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {isLms && (
                            <span className="text-[10px] font-bold text-white/80 bg-white/10 px-2 py-0.5 rounded-full uppercase tracking-widest">
                              LMS
                            </span>
                          )}
                          {course.framework && (
                            <span className="text-[10px] font-bold text-white/80 bg-white/10 px-2 py-0.5 rounded-full uppercase tracking-widest">
                              {course.framework.toUpperCase()}
                            </span>
                          )}
                          {course.passed && (
                            <span className="text-[10px] font-bold text-amber-200 bg-amber-500/20 px-2 py-0.5 rounded-full">
                              {isAr ? "مكتمل" : "Done"}
                            </span>
                          )}
                        </div>
                      </div>
                      <h3 className="mt-4 text-base font-bold text-white leading-snug line-clamp-2">{name}</h3>
                    </div>

                    {/* Card body */}
                    <div className="p-4 space-y-3 flex-1 flex flex-col">
                      {desc && <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{desc}</p>}

                      {/* LMS progress bar */}
                      {isLms && (
                        <ProgressBar pct={pct} passed={course.passed} />
                      )}

                      {/* Meta row */}
                      <div className="flex flex-wrap gap-2">
                        {course.level && (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            <BarChart2 className="w-3 h-3" />{course.level}
                          </span>
                        )}
                        {course.duration && (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            <Clock className="w-3 h-3" />{course.duration}
                          </span>
                        )}
                        {isLms && course.estimatedMinutes && (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            <Clock className="w-3 h-3" />{course.estimatedMinutes}{isAr ? " د" : "min"}
                          </span>
                        )}
                        {totalItems > 0 && (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            <BookOpen className="w-3 h-3" />{totalItems} {isAr ? "درس" : "lessons"}
                          </span>
                        )}
                        {course.deadline && !course.passed && (
                          <DeadlineBadge deadline={course.deadline} isAr={isAr} />
                        )}
                      </div>

                      {/* Enrollment info */}
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        {course.enrollmentSource === "payment"
                          ? <CreditCard className="w-3 h-3 shrink-0" />
                          : <Calendar className="w-3 h-3 shrink-0" />}
                        <span>
                          {course.enrollmentSource === "payment" ? lbl.payment
                            : course.enrollmentSource === "assigned" ? lbl.assigned
                            : lbl.booking}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span>{enrolledDate}</span>
                      </div>

                      <div className="flex-1" />

                      {/* CTA */}
                      <Button
                        size="sm"
                        className="w-full rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white text-xs gap-1.5 group-hover:gap-2.5 transition-all"
                        onClick={() => navigate(getCoursePath(course))}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {hasStarted ? lbl.continue : lbl.start}
                        <ChevronRight className="w-3.5 h-3.5 ms-auto" />
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
}
