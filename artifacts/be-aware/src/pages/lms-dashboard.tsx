import { useState, type ComponentType } from "react";
import type { LucideProps } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  api, OrgLearner, LearnerCourseDetail, ManagerQuizResult,
} from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import {
  Users, BookOpen, CheckCircle2, AlertTriangle, TrendingUp,
  Loader2, Lock, ChevronDown, ChevronUp, Send, Calendar,
  ClipboardList, XCircle, RefreshCw, Clock,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const fadeIn = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };

function StatCard({ icon: Icon, label, value, color }: { icon: ComponentType<LucideProps>; label: string; value: string | number; color: string }) {
  return (
    <motion.div variants={fadeIn}
      className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      </div>
    </motion.div>
  );
}

function StatusBadge({ status, isAr }: { status: string; isAr: boolean }) {
  const map: Record<string, { en: string; ar: string; cls: string }> = {
    completed:   { en: "Completed",   ar: "مكتمل",     cls: "bg-green-100 text-green-700" },
    in_progress: { en: "In Progress", ar: "قيد التقدم", cls: "bg-blue-100 text-blue-700" },
    overdue:     { en: "Overdue",     ar: "متأخر",      cls: "bg-red-100 text-red-700" },
    not_started: { en: "Not Started", ar: "لم يبدأ",    cls: "bg-slate-100 text-slate-500" },
  };
  const s = map[status] ?? map.not_started;
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.cls}`}>
      {isAr ? s.ar : s.en}
    </span>
  );
}

function LearnerRow({ learner, isAr }: { learner: OrgLearner; isAr: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const { data: detail, isLoading } = useQuery({
    queryKey: ["manager-learner-detail", learner.userId],
    queryFn: () => api.getManagerLearnerDetail(learner.userId!),
    enabled: expanded && !!learner.userId,
    staleTime: 60_000,
  });

  const name = learner.name || learner.email.split("@")[0];
  const statusColor = learner.overdueCount > 0 ? "text-red-600" : learner.completedCount === learner.assignedCount && learner.assignedCount > 0 ? "text-green-600" : "text-slate-600";

  const lastActivityLabel = learner.lastActivity
    ? new Date(learner.lastActivity).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { month: "short", day: "numeric" })
    : "—";

  return (
    <div className="border-b border-slate-100 last:border-0">
      <button
        className="w-full text-start py-3 px-4 hover:bg-slate-50 transition-colors grid grid-cols-6 gap-2 items-center"
        onClick={() => learner.userId && setExpanded(p => !p)}
      >
        <div className="col-span-2 flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[#0F4C81] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">{name}</p>
            <p className="text-[11px] text-slate-400 truncate">{learner.email}</p>
          </div>
        </div>
        <div className="text-center text-sm font-semibold text-slate-700">{learner.assignedCount}</div>
        <div className={`text-center text-sm font-semibold ${statusColor}`}>{learner.completedCount}</div>
        <div className="text-center">
          <span className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
            <Clock className="w-3 h-3 text-slate-400 shrink-0" />
            {lastActivityLabel}
          </span>
        </div>
        <div className="flex items-center justify-end gap-1.5">
          {learner.overdueCount > 0 && (
            <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full">
              {learner.overdueCount} {isAr ? "متأخر" : "overdue"}
            </span>
          )}
          {learner.userId && (
            expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}
            className="overflow-hidden bg-slate-50 px-4 pb-3">
            {isLoading ? (
              <div className="flex justify-center py-4"><Loader2 className="w-5 h-5 text-blue-600 animate-spin" /></div>
            ) : !detail?.length ? (
              <p className="text-xs text-slate-400 py-3">{isAr ? "لا توجد دورات مُعيّنة" : "No courses assigned"}</p>
            ) : (
              <div className="space-y-2 pt-2">
                {detail.map(d => (
                  <div key={d.courseId} className="bg-white rounded-xl border border-slate-100 px-3 py-2.5 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {isAr ? d.course?.titleAr : d.course?.titleEn}
                      </p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <StatusBadge status={d.status} isAr={isAr} />
                        {d.status === "completed" && d.completedAt && (
                          <span className="text-[10px] text-green-600 font-medium">
                            {isAr ? "أُكمل: " : "Done: "}
                            {new Date(d.completedAt).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { year: "numeric", month: "short", day: "numeric" })}
                          </span>
                        )}
                        {d.status !== "completed" && d.deadline && (
                          <span className="text-[10px] text-slate-400">
                            {isAr ? "الموعد: " : "Due: "}
                            {new Date(d.deadline).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { month: "short", day: "numeric" })}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <div className="text-xs text-slate-500">
                        {d.status === "completed" && d.score !== null
                          ? `${d.score}%`
                          : `${d.videoProgress}%`}
                      </div>
                      <div className="w-20 h-1.5 bg-slate-100 rounded-full mt-1">
                        <div
                          className={`h-full rounded-full ${d.status === "completed" ? "bg-green-500" : d.status === "overdue" ? "bg-red-500" : "bg-[#0F4C81]"}`}
                          style={{ width: `${d.status === "completed" ? 100 : d.videoProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AssignTrainingPanel({ courses, isAr, onSuccess }: {
  courses: { id: number; titleEn: string; titleAr: string }[];
  isAr: boolean;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [courseId, setCourseId] = useState<number | "">("");
  const [deadline, setDeadline] = useState("");

  const mutation = useMutation({
    mutationFn: () => api.assignTraining({
      email: email.trim(),
      courseId: courseId as number,
      deadline: deadline || undefined,
    }),
    onSuccess: (result) => {
      const created = result.created.length;
      const errs = result.errors.length;
      if (created > 0) {
        toast({ title: isAr ? "تم التعيين بنجاح" : "Assignment sent", description: isAr ? `تم إرسال التعيين إلى ${created} متعلم` : `Sent to ${created} learner(s)` });
        setEmail(""); setCourseId(""); setDeadline("");
        onSuccess();
      }
      if (errs > 0) {
        toast({ title: isAr ? "بعض الأخطاء" : "Some errors", description: result.errors.map(e => e.error).join(", "), variant: "destructive" });
      }
    },
    onError: (e: Error) => {
      toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" });
    },
  });

  const canSubmit = email.trim() && courseId !== "";

  return (
    <motion.div variants={fadeIn} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center gap-2">
        <Send className="w-4 h-4 text-[#0F4C81]" />
        {isAr ? "تعيين تدريب" : "Assign Training"}
      </h3>
      <div className="space-y-3">
        <div>
          <label className="text-xs font-medium text-slate-600 mb-1 block">
            {isAr ? "البريد الإلكتروني للمتعلم" : "Learner email"}
          </label>
          <Input
            type="email"
            placeholder={isAr ? "example@email.com" : "learner@example.com"}
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="rounded-xl text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 mb-1 block">
            {isAr ? "الدورة التدريبية" : "Course"}
          </label>
          <select
            value={courseId}
            onChange={e => setCourseId(e.target.value ? Number(e.target.value) : "")}
            className="w-full rounded-xl border border-slate-200 text-sm px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          >
            <option value="">{isAr ? "اختر دورة..." : "Select a course..."}</option>
            {courses.map(c => (
              <option key={c.id} value={c.id}>
                {isAr ? c.titleAr : c.titleEn}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600 mb-1 block">
            {isAr ? "الموعد النهائي (اختياري)" : "Deadline (optional)"}
          </label>
          <div className="relative">
            <Calendar className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              type="date"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
              className="rounded-xl text-sm ps-9"
            />
          </div>
        </div>
        <Button
          className="w-full rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white text-sm gap-2"
          onClick={() => mutation.mutate()}
          disabled={!canSubmit || mutation.isPending}
        >
          {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {isAr ? "إرسال التعيين" : "Send Assignment"}
        </Button>
      </div>
    </motion.div>
  );
}

function QuizResultsTable({ results, isAr }: { results: ManagerQuizResult[]; isAr: boolean }) {
  return (
    <motion.div variants={fadeIn} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
        <ClipboardList className="w-4 h-4 text-[#0F4C81]" />
        <h3 className="text-base font-bold text-slate-800">{isAr ? "نتائج الاختبارات" : "Quiz Results"}</h3>
        <span className="ms-auto text-xs text-slate-400">{results.length} {isAr ? "نتيجة" : "results"}</span>
      </div>
      {results.length === 0 ? (
        <div className="py-10 text-center text-slate-400 text-sm">
          {isAr ? "لا توجد نتائج اختبارات بعد" : "No quiz results yet"}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                <th className="text-start px-4 py-3">{isAr ? "المتعلم" : "Learner"}</th>
                <th className="text-start px-4 py-3">{isAr ? "الدورة" : "Course"}</th>
                <th className="text-center px-4 py-3">{isAr ? "النتيجة" : "Score"}</th>
                <th className="text-center px-4 py-3">{isAr ? "الحالة" : "Status"}</th>
                <th className="text-start px-4 py-3">{isAr ? "التاريخ" : "Date"}</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={`${r.userId}-${r.courseId}-${i}`}
                  className="border-t border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{r.userName || r.userEmail.split("@")[0]}</p>
                    <p className="text-[11px] text-slate-400">{r.userEmail}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-700 truncate max-w-[180px]">
                      {isAr ? r.courseTitleAr : r.courseTitleEn}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`font-bold ${r.passed ? "text-green-600" : "text-red-600"}`}>
                      {r.score}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {r.passed
                      ? <span className="text-[10px] font-bold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">{isAr ? "نجح" : "Pass"}</span>
                      : <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">{isAr ? "رسب" : "Fail"}</span>
                    }
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-[11px]">
                    {new Date(r.attemptedAt).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { year: "numeric", month: "short", day: "numeric" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
}

export default function LmsDashboardPage() {
  const { isSignedIn, isLoaded } = useUser();
  const [, navigate] = useLocation();
  const { language } = useLanguage();
  const isAr = language === "ar";
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<"learners" | "quiz" | "assign">("learners");

  const { data, isLoading, error } = useQuery({
    queryKey: ["manager-dashboard"],
    queryFn: () => api.getManagerDashboard(),
    enabled: !!isSignedIn,
    retry: false,
  });

  if (isLoaded && !isSignedIn) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
            <Lock className="w-7 h-7 text-slate-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">
            {isAr ? "سجّل الدخول للوصول إلى لوحة التحكم" : "Sign in to access the dashboard"}
          </h2>
          <Button className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white"
            onClick={() => navigate("/sign-in")}>{isAr ? "تسجيل الدخول" : "Sign In"}</Button>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      </Layout>
    );
  }

  if (error || !data) {
    const isNotManager = error?.message?.includes("Not a manager") || error?.message?.includes("not a manager");
    return (
      <Layout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
            <XCircle className="w-7 h-7 text-red-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">
            {isNotManager
              ? (isAr ? "غير مصرح لك بالوصول" : "Access denied")
              : (isAr ? "حدث خطأ" : "Something went wrong")}
          </h2>
          <p className="text-sm text-slate-500">
            {isNotManager
              ? (isAr ? "هذه الصفحة مخصصة لمدراء المنظمات فقط" : "This page is only for organization managers")
              : error?.message}
          </p>
          <Button variant="outline" className="rounded-xl gap-2" onClick={() => navigate("/my-learning")}>
            {isAr ? "العودة إلى التعلّم" : "Go to My Learning"}
          </Button>
        </div>
      </Layout>
    );
  }

  const { org, stats, learners, quizResults, assignableCourses } = data;

  const tabs = [
    { key: "learners" as const, label: isAr ? "المتعلمون" : "Learners", icon: Users, count: learners.length },
    { key: "quiz" as const, label: isAr ? "الاختبارات" : "Quiz Results", icon: ClipboardList, count: quizResults.length },
    { key: "assign" as const, label: isAr ? "تعيين تدريب" : "Assign Training", icon: Send, count: null },
  ];

  return (
    <Layout>
      <div className={`min-h-screen bg-gradient-to-b from-slate-50 to-white${isAr ? " font-arabic" : ""}`} dir={isAr ? "rtl" : "ltr"}>
        {/* Hero */}
        <div className="bg-[#0F4C81] text-white py-10 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp className="w-5 h-5 text-blue-200" />
                    <span className="text-blue-200 text-xs font-semibold uppercase tracking-widest">
                      {isAr ? "لوحة تحكم المدير" : "Manager Dashboard"}
                    </span>
                  </div>
                  <h1 className="text-2xl font-bold">{org.name}</h1>
                  {org.description && <p className="text-blue-200 text-sm mt-0.5">{org.description}</p>}
                </div>
                <Button
                  variant="outline"
                  className="rounded-xl border-white/30 text-white hover:bg-white/10 gap-2 text-sm"
                  onClick={() => qc.invalidateQueries({ queryKey: ["manager-dashboard"] })}
                >
                  <RefreshCw className="w-4 h-4" />
                  {isAr ? "تحديث" : "Refresh"}
                </Button>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
          {/* Stats Cards */}
          <motion.div variants={stagger} initial="hidden" animate="visible"
            className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard icon={BookOpen} label={isAr ? "إجمالي المُعيّنات" : "Total Assigned"}
              value={stats.totalAssigned} color="bg-blue-50 text-[#0F4C81]" />
            <StatCard icon={CheckCircle2} label={isAr ? "إجمالي المُكتملات" : "Total Completed"}
              value={stats.completedCount} color="bg-green-50 text-green-600" />
            <StatCard icon={TrendingUp} label={isAr ? "معدل الإكمال" : "Completion Rate"}
              value={`${stats.completionRate}%`} color="bg-indigo-50 text-indigo-600" />
            <StatCard icon={AlertTriangle} label={isAr ? "متأخرون" : "Overdue"}
              value={stats.overdueCount} color="bg-red-50 text-red-500" />
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-1 bg-slate-100 rounded-2xl p-1 w-fit">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === t.key
                    ? "bg-white text-[#0F4C81] shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
                {t.count !== null && (
                  <span className={`text-[10px] px-1.5 rounded-full font-bold ${
                    activeTab === t.key ? "bg-blue-100 text-blue-700" : "bg-slate-200 text-slate-500"
                  }`}>{t.count}</span>
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "learners" && (
              <motion.div key="learners" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100 grid grid-cols-6 gap-2">
                  <div className="col-span-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    {isAr ? "المتعلم" : "Learner"}
                  </div>
                  <div className="text-center text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    {isAr ? "مُعيّن" : "Assigned"}
                  </div>
                  <div className="text-center text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    {isAr ? "مكتمل" : "Completed"}
                  </div>
                  <div className="text-center text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    {isAr ? "آخر نشاط" : "Last Active"}
                  </div>
                  <div className="text-end text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                    {isAr ? "التفاصيل" : "Details"}
                  </div>
                </div>
                {learners.length === 0 ? (
                  <div className="py-16 px-6 flex flex-col items-center text-center">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
                      <Users className="w-7 h-7 text-[#0F4C81]" />
                    </div>
                    <h4 className="text-base font-bold text-slate-800 mb-1">
                      {isAr ? "لا يوجد متعلمون بعد" : "No learners yet"}
                    </h4>
                    <p className="text-sm text-slate-500 max-w-sm mb-5">
                      {isAr
                        ? "قم بتعيين أول دورة لفريقك لتبدأ في تتبع التقدم والامتثال."
                        : "Assign your team their first course to start tracking progress and compliance."}
                    </p>
                    <Button
                      onClick={() => setActiveTab("assign")}
                      className="rounded-full px-5 h-10 text-sm font-semibold bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white hover:opacity-95 hover:-translate-y-0.5 shadow-sm transition-all flex items-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      {isAr ? "تعيين تدريب" : "Assign Training"}
                    </Button>
                  </div>
                ) : (
                  learners.map(l => <LearnerRow key={l.id} learner={l} isAr={isAr} />)
                )}
              </motion.div>
            )}

            {activeTab === "quiz" && (
              <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <QuizResultsTable results={quizResults} isAr={isAr} />
              </motion.div>
            )}

            {activeTab === "assign" && (
              <motion.div key="assign" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="max-w-md">
                <AssignTrainingPanel
                  courses={assignableCourses}
                  isAr={isAr}
                  onSuccess={() => qc.invalidateQueries({ queryKey: ["manager-dashboard"] })}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}
