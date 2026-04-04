import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { api, SiteMetric, MetricAuditLog, AnalyticsSummary } from "@/lib/api";
import {
  Settings, ClipboardList, ArrowLeft,
  Shield, BookOpen, Users, Clock, User,
  Pencil, X, Check, AlertCircle, Lock, RotateCcw, Info,
  BarChart3, TrendingUp, Activity, Eye, Zap, Target,
} from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

const MAX_VALUE = 999_999;
const MAX_NOTE = 500;

const METRIC_META: Record<string, {
  icon: typeof Shield;
  color: string;
  bg: string;
  border: string;
  definitionEn: string;
  definitionAr: string;
  updateWhenEn: string;
  updateWhenAr: string;
}> = {
  service_areas: {
    icon: Shield,
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
    definitionEn: "The number of distinct cybersecurity service domains formally offered — such as GRC consulting, security awareness training, penetration testing advisory, or incident response. Reflects the breadth of professional services available.",
    definitionAr: "عدد مجالات الخدمات الأمنية المعتمدة رسمياً — كالحوكمة والمخاطر والامتثال، والتوعية الأمنية، والاختبار، والاستجابة للحوادث. يعكس نطاق الخدمات المهنية المتاحة.",
    updateWhenEn: "Update only when a new service category is formally launched or an existing one is retired.",
    updateWhenAr: "حدِّث فقط عند إطلاق فئة خدمة جديدة رسمياً أو إيقاف فئة قائمة.",
  },
  content_pieces: {
    icon: BookOpen,
    color: "text-indigo-700",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    definitionEn: "The total number of unique awareness or educational content items published or delivered — including articles, guides, videos, infographics, case studies, and workshop materials. Each distinct item counts as one piece regardless of format.",
    definitionAr: "إجمالي عدد المحتويات التوعوية أو التعليمية الفريدة المنشورة أو المُقدَّمة — بما في ذلك المقالات والأدلة والفيديوهات والإنفوجرافيك ودراسات الحالة ومواد ورش العمل. كل عنصر مستقل يُحتسب قطعة واحدة بغض النظر عن تنسيقه.",
    updateWhenEn: "Increment when new content is published to the platform or formally delivered to a client.",
    updateWhenAr: "زِد القيمة عند نشر محتوى جديد على المنصة أو تسليمه رسمياً لعميل.",
  },
  beneficiaries: {
    icon: Users,
    color: "text-violet-700",
    bg: "bg-violet-50",
    border: "border-violet-200",
    definitionEn: "The cumulative number of individuals, employees, or organizations who have actively participated in or received value from BeAware's programs — including training sessions, awareness campaigns, consultancy engagements, or platform usage.",
    definitionAr: "العدد التراكمي للأفراد أو الموظفين أو المنظمات الذين شاركوا بفاعلية أو استفادوا من برامج BeAware — بما في ذلك جلسات التدريب وحملات التوعية وأعمال الاستشارة أو استخدام المنصة.",
    updateWhenEn: "Increment upon completion of a training session, consultancy engagement, or verified platform onboarding.",
    updateWhenAr: "زِد القيمة عند إتمام جلسة تدريبية أو مشاركة استشارية أو تأهيل مُعتمد على المنصة.",
  },
};

function validateMetricValue(raw: string, isAr: boolean): string {
  if (raw.trim() === "") return isAr ? "القيمة مطلوبة." : "Value is required.";
  if (!/^\d+$/.test(raw.trim())) return isAr ? "أرقام صحيحة فقط — لا يُسمح بالأحرف أو الكسور." : "Whole numbers only — letters and decimals are not allowed.";
  const n = parseInt(raw, 10);
  if (n < 0) return isAr ? "لا يمكن أن تكون القيمة سالبة." : "Value cannot be negative.";
  if (n > MAX_VALUE) return isAr ? `القيمة الأقصى هي ${MAX_VALUE.toLocaleString()}.` : `Maximum value is ${MAX_VALUE.toLocaleString()}.`;
  return "";
}

function MetricCard({ metric, onSave }: { metric: SiteMetric; onSave: (key: string, value: number, note: string) => void }) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const [editing, setEditing] = useState(false);
  const [inputVal, setInputVal] = useState(String(metric.value));
  const [note, setNote] = useState("");
  const [validationError, setValidationError] = useState("");
  const meta = METRIC_META[metric.key] ?? { icon: Settings, color: "text-slate-700", bg: "bg-slate-50", border: "border-slate-200" };
  const Icon = meta.icon;
  const label = isAr ? metric.labelAr : metric.labelEn;

  const handleInputChange = (val: string) => {
    setInputVal(val);
    if (validationError) setValidationError(validateMetricValue(val, isAr));
  };

  const handleSave = () => {
    const err = validateMetricValue(inputVal, isAr);
    if (err) { setValidationError(err); return; }
    setValidationError("");
    onSave(metric.key, parseInt(inputVal, 10), note);
    setEditing(false);
    setNote("");
  };

  const handleCancel = () => {
    setInputVal(String(metric.value));
    setNote("");
    setValidationError("");
    setEditing(false);
  };

  return (
    <Card className={`border ${meta.border} ${meta.bg} shadow-sm hover:shadow-md transition-all`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className={`w-11 h-11 rounded-2xl bg-white border ${meta.border} flex items-center justify-center shadow-sm shrink-0`}>
              <Icon className={`w-5 h-5 ${meta.color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
                {"definitionEn" in meta && (
                  <div className="relative group/def">
                    <Info className="w-3 h-3 text-slate-400 hover:text-slate-600 cursor-help transition-colors shrink-0" />
                    <div className="absolute bottom-full left-0 mb-2 w-64 z-50 hidden group-hover/def:block pointer-events-none">
                      <div className={`bg-slate-900 text-white text-xs rounded-xl p-3 shadow-xl space-y-2 ${isAr ? "text-right" : "text-left"}`}>
                        <p className="font-semibold text-white/90 leading-snug">
                          {isAr ? (meta as typeof METRIC_META[string]).definitionAr : (meta as typeof METRIC_META[string]).definitionEn}
                        </p>
                        <div className="border-t border-white/20 pt-2">
                          <p className="text-white/60 text-[10px] font-medium uppercase tracking-wide mb-0.5">
                            {isAr ? "متى تحدِّث؟" : "When to update"}
                          </p>
                          <p className="text-white/80 leading-snug">
                            {isAr ? (meta as typeof METRIC_META[string]).updateWhenAr : (meta as typeof METRIC_META[string]).updateWhenEn}
                          </p>
                        </div>
                        <div className="absolute bottom-0 left-4 translate-y-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-slate-900" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
              {editing ? (
                <div className="space-y-2 mt-1">
                  <div className="flex items-center gap-2">
                    <Input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={inputVal}
                      onChange={e => handleInputChange(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") handleSave(); if (e.key === "Escape") handleCancel(); }}
                      className={`w-28 h-9 text-2xl font-black font-display ${validationError ? "border-red-400 focus:border-red-500 bg-red-50" : "border-slate-300 focus:border-primary"}`}
                      autoFocus
                    />
                    <span className={`text-2xl font-black ${meta.color}`}>{metric.suffix}</span>
                  </div>
                  {validationError && (
                    <p className="flex items-start gap-1.5 text-xs text-red-600 leading-snug">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      {validationError}
                    </p>
                  )}
                  <div className="space-y-0.5">
                    <Input
                      placeholder={isAr ? "ملاحظة اختيارية..." : "Optional note..."}
                      value={note}
                      maxLength={MAX_NOTE}
                      onChange={e => setNote(e.target.value.slice(0, MAX_NOTE))}
                      onKeyDown={e => { if (e.key === "Enter") handleSave(); if (e.key === "Escape") handleCancel(); }}
                      className={`h-8 text-xs ${note.length >= MAX_NOTE ? "border-amber-400" : "border-slate-300"}`}
                    />
                    <p className={`text-[10px] text-end ${note.length >= MAX_NOTE ? "text-amber-600 font-medium" : "text-slate-400"}`}>
                      {note.length}/{MAX_NOTE}
                    </p>
                  </div>
                </div>
              ) : (
                <div className={`text-4xl font-black font-display ${meta.color}`}>
                  {metric.value}{metric.suffix}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 mt-1">
            {editing ? (
              <>
                <button onClick={handleSave}
                  className="w-8 h-8 rounded-full bg-green-100 hover:bg-green-200 border border-green-300 flex items-center justify-center transition-colors"
                  title={isAr ? "حفظ" : "Save"}>
                  <Check className="w-3.5 h-3.5 text-green-700" />
                </button>
                <button onClick={handleCancel}
                  className="w-8 h-8 rounded-full bg-red-50 hover:bg-red-100 border border-red-200 flex items-center justify-center transition-colors"
                  title={isAr ? "إلغاء" : "Cancel"}>
                  <X className="w-3.5 h-3.5 text-red-600" />
                </button>
              </>
            ) : (
              <button onClick={() => { setInputVal(String(metric.value)); setValidationError(""); setEditing(true); }}
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center transition-colors"
                title={isAr ? "تعديل" : "Edit"}>
                <Pencil className="w-3.5 h-3.5 text-slate-600" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-white/60 flex items-center gap-1.5 text-xs text-slate-400">
          <Clock className="w-3 h-3 shrink-0" />
          <span>
            {isAr ? "آخر تحديث:" : "Last updated:"}{" "}
            {new Date(metric.updatedAt).toLocaleString(isAr ? "ar-SA" : "en-GB", {
              day: "2-digit", month: "short", year: "numeric",
              hour: "2-digit", minute: "2-digit",
            })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function AuditTable({
  logs,
  onRollback,
}: {
  logs: MetricAuditLog[];
  onRollback: (key: string, auditId: number) => void;
}) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const LABEL: Record<string, string> = {
    service_areas:  isAr ? "مجالات الخدمة" : "Service Areas",
    content_pieces: isAr ? "قطعة محتوى"   : "Content Pieces",
    beneficiaries:  isAr ? "المستفيدون"    : "Beneficiaries",
  };

  if (!logs.length) {
    return (
      <div className="text-center py-12 text-slate-400">
        <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-40" />
        <p className="text-sm">{isAr ? "لا توجد تغييرات مسجلة بعد." : "No changes recorded yet."}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-100">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-500">
            <th className="text-start px-4 py-3">{isAr ? "المقياس" : "Metric"}</th>
            <th className="text-start px-4 py-3">{isAr ? "القيمة القديمة" : "Old"}</th>
            <th className="text-start px-4 py-3">{isAr ? "القيمة الجديدة" : "New"}</th>
            <th className="text-start px-4 py-3">{isAr ? "التغيير" : "Delta"}</th>
            <th className="text-start px-4 py-3">{isAr ? "المستخدم" : "User"}</th>
            <th className="text-start px-4 py-3">{isAr ? "الملاحظة" : "Note"}</th>
            <th className="text-start px-4 py-3">{isAr ? "التاريخ" : "Date"}</th>
            <th className="text-start px-4 py-3">{isAr ? "استرجاع" : "Rollback"}</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, i) => {
            const delta = log.newValue - log.oldValue;
            const isRollbackEntry = log.note?.startsWith("Rollback —");
            return (
              <tr key={log.id} className={`border-b border-slate-50 hover:bg-slate-50/60 transition-colors ${i % 2 === 0 ? "bg-white" : "bg-slate-50/30"}`}>
                <td className="px-4 py-3 font-medium text-slate-800">{LABEL[log.metricKey] ?? log.metricKey}</td>
                <td className="px-4 py-3 text-slate-500">{log.oldValue}</td>
                <td className="px-4 py-3 font-bold text-slate-800">{log.newValue}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    delta > 0 ? "bg-green-100 text-green-700" :
                    delta < 0 ? "bg-red-100 text-red-600"    :
                    "bg-slate-100 text-slate-500"
                  }`}>
                    {delta > 0 ? `+${delta}` : delta === 0 ? "±0" : delta}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono">
                    <User className="w-2.5 h-2.5" />
                    {log.changedBy.slice(0, 12)}…
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs italic max-w-[160px] truncate">{log.note || "—"}</td>
                <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                  {new Date(log.changedAt).toLocaleString(isAr ? "ar-SA" : "en-GB", {
                    day: "2-digit", month: "short", year: "numeric",
                    hour: "2-digit", minute: "2-digit",
                  })}
                </td>
                <td className="px-4 py-3">
                  {!isRollbackEntry && (
                    <button
                      onClick={() => onRollback(log.metricKey, log.id)}
                      className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-amber-700 hover:bg-amber-50 border border-transparent hover:border-amber-200 px-2 py-1 rounded-lg transition-colors"
                      title={isAr ? `استرجاع إلى ${log.oldValue}` : `Restore to ${log.oldValue}`}
                    >
                      <RotateCcw className="w-3 h-3" />
                      {log.oldValue}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function AccessDenied() {
  const [, setLocation] = useLocation();
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";
  return (
    <Layout>
      <div className={`${isRtl ? "rtl" : "ltr"} min-h-[60vh] flex items-center justify-center py-24`}>
        <div className="text-center max-w-md px-4">
          <div className="w-16 h-16 rounded-full bg-red-100 border border-red-200 flex items-center justify-center mx-auto mb-6">
            <Lock className="w-7 h-7 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-3">
            {isAr ? "غير مصرح بالوصول" : "Access Denied"}
          </h1>
          <p className="text-muted-foreground text-sm mb-6">
            {isAr
              ? "هذه الصفحة متاحة فقط للمسؤولين. إذا كنت تعتقد أن هذا خطأ، تواصل مع مدير النظام."
              : "This page is restricted to admin users only. If you believe this is an error, contact the system administrator."}
          </p>
          <Button variant="outline" onClick={() => setLocation("/")} className="rounded-full gap-2">
            <ArrowLeft className="w-4 h-4" />
            {isAr ? "العودة للرئيسية" : "Back to Home"}
          </Button>
        </div>
      </div>
    </Layout>
  );
}

function pctStr(n: number, d: number) {
  if (!d) return "—";
  return `${Math.round((n / d) * 100)}%`;
}

function StatTile({
  label, value, sub, icon: Icon, colorCls,
}: { label: string; value: string | number; sub?: string; icon: React.ElementType; colorCls: string }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${colorCls}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xl font-bold text-foreground leading-tight">{value}</p>
        <p className="text-xs text-muted-foreground leading-tight mt-0.5">{label}</p>
        {sub && <p className="text-[10px] text-muted-foreground/60 mt-0.5 leading-tight">{sub}</p>}
      </div>
    </div>
  );
}

function AnalyticsSection({ data, isLoading, isAr }: { data?: AnalyticsSummary; isLoading: boolean; isAr: boolean }) {
  const lbl = {
    summaryToday: isAr ? "ملخص اليوم" : "Today's Summary",
    todayEvents:  isAr ? "أحداث اليوم" : "Events Today",
    sessions:     isAr ? "جلسات فريدة" : "Unique Sessions",
    quizPerf:     isAr ? "أداء الاختبارات" : "Quiz Performance",
    surveyPerf:   isAr ? "أداء الاستبيانات" : "Survey Performance",
    bookingFunnel:isAr ? "قمع الحجوزات" : "Booking Funnel",
    starts:       isAr ? "البدايات" : "Starts",
    completions:  isAr ? "الاكتمالات" : "Completions",
    completionRate:isAr ? "معدل الاكتمال" : "Completion Rate",
    avgScore:     isAr ? "متوسط النتيجة" : "Avg Score",
    submits:      isAr ? "الحجوزات المكتملة" : "Bookings Submitted",
    conversion:   isAr ? "معدل التحويل" : "Conversion Rate",
    pageViews:    isAr ? "مشاهدات الصفحات (آخر 30 يوماً)" : "Page Views (Last 30 Days)",
    page:         isAr ? "الصفحة" : "Page",
    views:        isAr ? "المشاهدات" : "Views",
    unique:       isAr ? "جلسات فريدة" : "Unique Sessions",
    topServices:  isAr ? "أكثر الخدمات نقراً" : "Top Services Clicked",
    topCtas:      isAr ? "أكثر الأزرار نقراً" : "Top CTA Buttons",
    clicks:       isAr ? "النقرات" : "Clicks",
    recentActivity:isAr ? "النشاط الأخير (آخر 50)" : "Recent Activity (last 50)",
    noData:       isAr
      ? "لا توجد بيانات بعد — ستظهر الإحصاءات فور بدء المستخدمين في التصفح."
      : "No data yet — stats will appear as soon as users start browsing.",
  };

  if (isLoading) {
    return (
      <div className="grid sm:grid-cols-3 gap-4">
        {[0,1,2,3,4,5].map(i => <div key={i} className="h-24 rounded-2xl bg-slate-100 animate-pulse" />)}
      </div>
    );
  }

  const quiz    = data?.quiz;
  const survey  = data?.survey;
  const booking = data?.booking;
  const today   = data?.today;
  const hasAnyData = (data?.recentEvents?.length ?? 0) > 0 || (data?.pageViews?.length ?? 0) > 0;

  return (
    <div className="space-y-8">

      {/* Summary tiles */}
      <motion.div initial="hidden" animate="visible" variants={stagger}>
        <motion.div variants={fadeUp} className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-4 h-4 text-primary" />
          <h3 className="text-base font-bold text-foreground">{lbl.summaryToday}</h3>
        </motion.div>
        <motion.div variants={stagger} className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <motion.div variants={fadeUp}>
            <StatTile label={lbl.todayEvents} value={today?.total ?? 0} icon={Activity} colorCls="bg-blue-50 text-blue-600" />
          </motion.div>
          <motion.div variants={fadeUp}>
            <StatTile label={lbl.sessions} value={today?.unique_sessions ?? 0} icon={Users} colorCls="bg-indigo-50 text-indigo-600" />
          </motion.div>
          <motion.div variants={fadeUp}>
            <StatTile
              label={lbl.completions + " (Quiz)"}
              value={quiz?.completions ?? 0}
              sub={`${lbl.starts}: ${quiz?.starts ?? 0} · ${lbl.completionRate}: ${pctStr(quiz?.completions ?? 0, quiz?.starts ?? 0)}`}
              icon={Target}
              colorCls="bg-green-50 text-green-600"
            />
          </motion.div>
          <motion.div variants={fadeUp}>
            <StatTile
              label={lbl.completions + " (Survey)"}
              value={survey?.completions ?? 0}
              sub={`${lbl.starts}: ${survey?.starts ?? 0} · ${lbl.completionRate}: ${pctStr(survey?.completions ?? 0, survey?.starts ?? 0)}`}
              icon={ClipboardList}
              colorCls="bg-amber-50 text-amber-600"
            />
          </motion.div>
          <motion.div variants={fadeUp}>
            <StatTile
              label={lbl.submits}
              value={booking?.submits ?? 0}
              sub={`${lbl.starts}: ${booking?.starts ?? 0} · ${lbl.conversion}: ${pctStr(booking?.submits ?? 0, booking?.starts ?? 0)}`}
              icon={BookOpen}
              colorCls="bg-purple-50 text-purple-600"
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Quiz + Survey detail */}
      <div className="grid sm:grid-cols-2 gap-5">
        <Card className="border border-slate-100 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <div className="w-7 h-7 rounded-lg bg-green-50 border border-green-200 flex items-center justify-center">
                <Target className="w-3.5 h-3.5 text-green-600" />
              </div>
              {lbl.quizPerf}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {[
                { k: lbl.starts,         v: quiz?.starts ?? 0 },
                { k: lbl.completions,    v: quiz?.completions ?? 0 },
                { k: lbl.completionRate, v: pctStr(quiz?.completions ?? 0, quiz?.starts ?? 0) },
                { k: lbl.avgScore,       v: quiz?.avg_score != null ? `${quiz.avg_score}%` : "—" },
              ].map(({ k, v }) => (
                <div key={k} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-lg font-bold text-foreground">{v}</p>
                  <p className="text-[11px] text-muted-foreground">{k}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-100 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
                <ClipboardList className="w-3.5 h-3.5 text-amber-600" />
              </div>
              {lbl.surveyPerf}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {[
                { k: lbl.starts,         v: survey?.starts ?? 0 },
                { k: lbl.completions,    v: survey?.completions ?? 0 },
                { k: lbl.completionRate, v: pctStr(survey?.completions ?? 0, survey?.starts ?? 0) },
                { k: lbl.avgScore,       v: survey?.avg_pct != null ? `${survey.avg_pct}%` : "—" },
              ].map(({ k, v }) => (
                <div key={k} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-lg font-bold text-foreground">{v}</p>
                  <p className="text-[11px] text-muted-foreground">{k}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Page Views */}
      {(data?.pageViews?.length ?? 0) > 0 && (
        <Card className="border border-slate-100 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center">
                <Eye className="w-3.5 h-3.5 text-blue-600" />
              </div>
              {lbl.pageViews}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-start py-2 text-xs font-semibold text-muted-foreground">{lbl.page}</th>
                  <th className="text-end py-2 text-xs font-semibold text-muted-foreground">{lbl.views}</th>
                  <th className="text-end py-2 text-xs font-semibold text-muted-foreground">{lbl.unique}</th>
                </tr>
              </thead>
              <tbody>
                {data?.pageViews.map(row => (
                  <tr key={row.page} className="border-b border-slate-50 hover:bg-slate-50/50">
                    <td className="py-2 font-mono text-xs text-slate-600">{row.page || "/"}</td>
                    <td className="py-2 text-end font-semibold text-foreground">{row.total}</td>
                    <td className="py-2 text-end text-muted-foreground">{row.unique_sessions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Top Services + CTAs */}
      {((data?.topServices?.length ?? 0) > 0 || (data?.topCtas?.length ?? 0) > 0) && (
        <div className="grid sm:grid-cols-2 gap-5">
          {(data?.topServices?.length ?? 0) > 0 && (
            <Card className="border border-slate-100 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <div className="w-7 h-7 rounded-lg bg-violet-50 border border-violet-200 flex items-center justify-center">
                    <TrendingUp className="w-3.5 h-3.5 text-violet-600" />
                  </div>
                  {lbl.topServices}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {data?.topServices.map((row, i) => (
                  <div key={row.service} className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-muted-foreground/50 w-4 shrink-0">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-foreground truncate">{row.service}</span>
                        <span className="font-bold text-violet-600 shrink-0 ms-2">{row.clicks}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-violet-400/70 rounded-full transition-all"
                          style={{ width: `${Math.min(100, (row.clicks / (data.topServices[0]?.clicks || 1)) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {(data?.topCtas?.length ?? 0) > 0 && (
            <Card className="border border-slate-100 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <div className="w-7 h-7 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center">
                    <Zap className="w-3.5 h-3.5 text-rose-500" />
                  </div>
                  {lbl.topCtas}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {data?.topCtas.map((row, i) => (
                  <div key={row.label} className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-muted-foreground/50 w-4 shrink-0">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-foreground truncate">{row.label}</span>
                        <span className="font-bold text-rose-500 shrink-0 ms-2">{row.clicks}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-rose-400/60 rounded-full transition-all"
                          style={{ width: `${Math.min(100, (row.clicks / (data.topCtas[0]?.clicks || 1)) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Recent Activity */}
      {(data?.recentEvents?.length ?? 0) > 0 && (
        <Card className="border border-slate-100 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <div className="w-7 h-7 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center">
                <Activity className="w-3.5 h-3.5 text-slate-600" />
              </div>
              {lbl.recentActivity}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-0.5 max-h-72 overflow-y-auto">
              {data?.recentEvents.map(ev => (
                <div key={ev.id} className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-slate-50 group">
                  <span className="shrink-0 text-[10px] font-bold bg-slate-100 group-hover:bg-white px-2 py-0.5 rounded-full text-slate-500 font-mono whitespace-nowrap">
                    {ev.event_type}
                  </span>
                  <span className="flex-1 text-xs text-slate-400 truncate">{ev.page ?? "—"}</span>
                  <span className="shrink-0 text-[10px] text-slate-300">
                    {new Date(ev.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {!hasAnyData && (
        <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center">
            <BarChart3 className="w-8 h-8 text-blue-300" />
          </div>
          <p className="text-slate-500 text-sm max-w-xs leading-relaxed">{lbl.noData}</p>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  const [, setLocation] = useLocation();
  const { user, isLoaded } = useUser();
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";
  const qc = useQueryClient();
  const { toast } = useToast();

  const isAdmin = isLoaded && (user?.publicMetadata as Record<string, unknown>)?.role === "admin";

  const { data: metrics, isLoading, isError } = useQuery({
    queryKey: ["site-metrics"],
    queryFn: () => api.getMetrics(),
    staleTime: 10_000,
    enabled: isAdmin,
  });

  const { data: auditLogs, isLoading: auditLoading } = useQuery({
    queryKey: ["metrics-audit"],
    queryFn: () => api.getMetricsAudit(),
    staleTime: 10_000,
    enabled: isAdmin,
  });

  const mutation = useMutation({
    mutationFn: ({ key, value, note }: { key: string; value: number; note: string }) =>
      api.updateMetric(key, value, note),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ["site-metrics"] });
      qc.invalidateQueries({ queryKey: ["metrics-audit"] });
      const label = isAr ? updated.labelAr : updated.labelEn;
      toast({
        title: isAr ? "تم التحديث" : "Updated",
        description: isAr
          ? `تم تحديث "${label}" إلى ${updated.value}${updated.suffix}`
          : `"${label}" updated to ${updated.value}${updated.suffix}`,
      });
    },
    onError: (err: Error) => {
      toast({ title: isAr ? "خطأ" : "Error", description: err.message, variant: "destructive" });
    },
  });

  const rollbackMutation = useMutation({
    mutationFn: ({ key, auditId }: { key: string; auditId: number }) =>
      api.rollbackMetric(key, auditId),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ["site-metrics"] });
      qc.invalidateQueries({ queryKey: ["metrics-audit"] });
      const label = isAr ? updated.labelAr : updated.labelEn;
      toast({
        title: isAr ? "تم الاسترجاع" : "Rolled back",
        description: isAr
          ? `"${label}" استُرجعت إلى ${updated.value}${updated.suffix}`
          : `"${label}" restored to ${updated.value}${updated.suffix}`,
      });
    },
    onError: (err: Error) => {
      toast({ title: isAr ? "خطأ في الاسترجاع" : "Rollback failed", description: err.message, variant: "destructive" });
    },
  });

  const [activeTab, setActiveTab] = useState<"metrics" | "analytics">("metrics");

  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey: ["analytics-summary"],
    queryFn: () => api.getAnalyticsSummary(),
    staleTime: 30_000,
    enabled: isAdmin && activeTab === "analytics",
  });

  if (!isLoaded) return null;
  if (!isAdmin) return <AccessDenied />;

  return (
    <Layout>
      <div className={isRtl ? "rtl" : "ltr"}>
        <section className="relative bg-gradient-to-br from-[#0F4C81] via-[#1a3a6b] to-indigo-900 text-white py-20 overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <Button variant="ghost" onClick={() => setLocation("/")}
              className="text-white/70 hover:text-white hover:bg-white/10 rounded-full mb-8 gap-2">
              <ArrowLeft className="w-4 h-4" />
              {isAr ? "الرئيسية" : "Back to Home"}
            </Button>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/30 text-white/90 font-semibold text-sm mb-6">
              <Settings className="w-4 h-4" />
              {isAr ? "لوحة الإدارة" : "Admin Panel"}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-display mb-4">
              {isAr ? "إدارة مؤشرات الموقع" : "Site Metrics Management"}
            </h1>
            <p className="text-white/70 text-lg max-w-2xl">
              {isAr
                ? "تحديث الأرقام المعروضة على الصفحة الرئيسية مباشرةً دون الحاجة لتعديل الكود."
                : "Edit the numbers displayed on the homepage in real-time without touching any code."}
            </p>
            {user && (
              <div className="mt-6 inline-flex items-center gap-2 text-white/60 text-sm bg-white/10 px-3 py-1.5 rounded-full">
                <User className="w-3.5 h-3.5" />
                <span>{user.primaryEmailAddress?.emailAddress ?? user.id}</span>
              </div>
            )}
          </div>
        </section>

        <section className="py-16 bg-gradient-to-br from-slate-50 to-blue-50/30">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

            <div className="flex gap-1.5 p-1 bg-white border border-slate-200 rounded-2xl w-fit shadow-sm">
              <button
                onClick={() => setActiveTab("metrics")}
                className={`flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === "metrics" ? "bg-[#0F4C81] text-white shadow-sm" : "text-slate-500 hover:text-[#0F4C81] hover:bg-blue-50"}`}
              >
                <Settings className="w-3.5 h-3.5" />
                {isAr ? "المؤشرات" : "Metrics"}
              </button>
              <button
                onClick={() => setActiveTab("analytics")}
                className={`flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === "analytics" ? "bg-[#0F4C81] text-white shadow-sm" : "text-slate-500 hover:text-[#0F4C81] hover:bg-blue-50"}`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                {isAr ? "التحليلات" : "Analytics"}
              </button>
            </div>

            {activeTab === "metrics" && (<>

            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.div variants={fadeUp} className="flex items-center gap-3 mb-6">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <Settings className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    {isAr ? "المؤشرات الحالية" : "Current Metrics"}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {isAr
                      ? "انقر على أيقونة القلم لتعديل القيمة • القيم المقبولة: 0 – 999,999"
                      : "Click the pencil icon to edit a value • Accepted range: 0 – 999,999"}
                  </p>
                </div>
              </motion.div>

              {isLoading && (
                <div className="grid sm:grid-cols-3 gap-5">
                  {[0, 1, 2].map(i => <div key={i} className="h-40 rounded-3xl bg-slate-100 animate-pulse" />)}
                </div>
              )}

              {isError && (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p className="text-sm">
                    {isAr
                      ? "تعذر الاتصال بالخادم. تأكد من تشغيل API Server."
                      : "Could not reach the server. Make sure the API Server is running."}
                  </p>
                </div>
              )}

              {metrics && (
                <motion.div variants={stagger} className="grid sm:grid-cols-3 gap-5">
                  {metrics.map(m => (
                    <motion.div key={m.key} variants={fadeUp}>
                      <MetricCard
                        metric={m}
                        onSave={(key, value, note) => mutation.mutate({ key, value, note })}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </motion.div>

            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.div variants={fadeUp}>
                <Card className="border border-slate-100 shadow-sm">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-3 text-base">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                        <ClipboardList className="w-4 h-4 text-amber-600" />
                      </div>
                      {isAr ? "سجل التغييرات (آخر 50)" : "Change History (last 50)"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {auditLoading ? (
                      <div className="space-y-2">
                        {[0, 1, 2].map(i => <div key={i} className="h-10 rounded-lg bg-slate-100 animate-pulse" />)}
                      </div>
                    ) : (
                      <AuditTable
                        logs={auditLogs ?? []}
                        onRollback={(key, auditId) => rollbackMutation.mutate({ key, auditId })}
                      />
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
            </>)}

            {activeTab === "analytics" && (
              <AnalyticsSection data={analyticsData} isLoading={analyticsLoading} isAr={isAr} />
            )}

          </div>
        </section>
      </div>
    </Layout>
  );
}
