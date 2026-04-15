import { useQuery } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import {
  BookOpen, Clock, BarChart2, ChevronRight, GraduationCap,
  Loader2, ShieldCheck, Lock, Calendar, CreditCard,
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
    level:     isAr ? "المستوى" : "Level",
    duration:  isAr ? "المدة" : "Duration",
    enrolled:  isAr ? "مسجّل عبر" : "Enrolled via",
    booking:   isAr ? "حجز" : "Booking",
    payment:   isAr ? "شراء" : "Purchase",
    since:     isAr ? "منذ" : "Since",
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
                const name = isAr ? course.nameAr || course.nameEn : course.nameEn || course.nameAr;
                const desc = isAr ? course.shortDescAr || course.shortDescEn : course.shortDescEn || course.shortDescAr;
                const fwKey = course.framework?.toLowerCase() ?? "";
                const grad = FW_COLORS[fwKey] ?? FW_COLORS.default;
                const enrolledDate = new Date(course.enrolledAt).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { year: "numeric", month: "short", day: "numeric" });
                const totalItems = (course.modules ?? []).reduce((sum, m: any) => sum + (m.contentItems?.length ?? 0), 0);

                return (
                  <motion.div key={course.id} variants={fadeUp}
                    className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
                    {/* Card header */}
                    <div className={`bg-gradient-to-br ${grad} p-5`}>
                      <div className="flex items-start justify-between">
                        <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                          <ShieldCheck className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-[11px] font-bold text-white/80 uppercase tracking-widest bg-white/10 px-2.5 py-1 rounded-full">
                          {course.framework?.toUpperCase()}
                        </span>
                      </div>
                      <h3 className="mt-4 text-base font-bold text-white leading-snug line-clamp-2">{name}</h3>
                    </div>

                    {/* Card body */}
                    <div className="p-4 space-y-3">
                      {desc && <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{desc}</p>}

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
                        {totalItems > 0 && (
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                            <BookOpen className="w-3 h-3" />{totalItems} {isAr ? "درس" : "lessons"}
                          </span>
                        )}
                      </div>

                      {/* Enrollment info */}
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        {course.enrollmentSource === "payment"
                          ? <CreditCard className="w-3 h-3 shrink-0" />
                          : <Calendar className="w-3 h-3 shrink-0" />}
                        <span>{course.enrollmentSource === "payment" ? lbl.payment : lbl.booking}</span>
                        <span className="text-slate-300">·</span>
                        <span>{enrolledDate}</span>
                      </div>

                      {/* CTA — deep-links to the specific course drawer */}
                      <Button
                        size="sm"
                        className="w-full rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white text-xs gap-1.5 group-hover:gap-2.5 transition-all"
                        onClick={() => navigate(`/frameworks?open=${course.id}`)}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        {lbl.continue}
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
