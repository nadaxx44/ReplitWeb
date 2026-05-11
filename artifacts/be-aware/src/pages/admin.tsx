import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useUser, useAuth } from "@clerk/react";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { api, SiteMetric, MetricAuditLog, AnalyticsSummary } from "@/lib/api";
import { ContentSection, CoursesSection, SurveysSection } from "@/components/admin-content-section";
import { HubSection, VideosSection, KnowledgeHubSection, LmsHubSection } from "@/components/admin-hub-section";
import { SubmissionsSection } from "@/components/admin-submissions-section";
import { SettingsSection } from "@/components/admin-settings-section";
import { FooterSettingsSection } from "@/components/admin-footer-section";
import { LegalPagesSection } from "@/components/admin-legal-section";
import { StatsSection } from "@/components/admin-stats-section";
import { LmsSection } from "@/components/admin-lms-section";
import AdminRoadmapSection from "@/components/admin-roadmap-section";
import { AdminApprovalsSection } from "@/components/admin-approvals-section";
import { AdminUsersSection } from "@/components/admin-users-section";
import { ServicesSection } from "@/components/admin-services-section";
import { AdminCouponsSection } from "@/components/admin-coupons-section";
import { AdminBookingsSection } from "@/components/admin-bookings-section";
import { AdminSessionsSection } from "@/components/admin-sessions-section";
import { AdminBookableServicesSection } from "@/components/admin-bookable-services-section";
import { AdminAvailabilitySection } from "@/components/admin-availability-section";
import { AdminBookingManagementSection } from "@/components/admin-booking-management-section";
import { AdminPaymentsSection } from "@/components/admin-payments-section";
import { AdminAssessmentsSection } from "@/components/admin-assessments-section";
import { AdminNotificationsSection } from "@/components/admin-notifications-section";
import { AdminOrganizationsSection } from "@/components/admin-organizations-section";
import { AdminNewsletterSection } from "@/components/admin-newsletter-section";
import { AdminFrameworkAnalysisSection } from "@/components/admin-framework-analysis-section";
import {
  Settings, ClipboardList, ArrowLeft,
  Shield, BookOpen, Users, Clock, User,
  Pencil, X, Check, AlertCircle, Lock, RotateCcw, Info,
  BarChart3, TrendingUp, Activity, Eye, Zap, Target,
  Sparkles, CalendarDays, ArrowDown, GraduationCap, Film,
  Inbox, Sliders, LayoutDashboard, Map, ClipboardCheck, UserCog, Award, Briefcase, Tag, Building2,
  CalendarCheck, Calendar, Layers,
  CreditCard, Bell, Menu, Mail,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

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

const NAV_GROUPS = [
  {
    labelEn: "Core", labelAr: "الأساسيات",
    color: "text-blue-700", headerBg: "bg-blue-50",
    items: [
      { id: "dashboard",  icon: LayoutDashboard, en: "Dashboard", ar: "الرئيسية"     },
      { id: "analytics",  icon: BarChart3,        en: "Analytics", ar: "التحليلات"   },
      { id: "stats",      icon: TrendingUp,       en: "Stats",     ar: "الإحصائيات"  },
    ],
  },
  {
    labelEn: "Content & Learning", labelAr: "المحتوى والتعلم",
    color: "text-emerald-700", headerBg: "bg-emerald-50",
    items: [
      { id: "courses", icon: GraduationCap, en: "Courses", ar: "الدورات"       },
      { id: "lms",     icon: Award,         en: "LMS Operations", ar: "عمليات التعلم"   },
      { id: "videos",  icon: Film,          en: "Videos",  ar: "الفيديوهات"    },
      { id: "hub",     icon: BookOpen,      en: "Knowledge Hub", ar: "مركز المعرفة"  },
      { id: "lms-hub", icon: GraduationCap, en: "LMS Content",   ar: "محتوى التعلم" },
    ],
  },
  {
    labelEn: "Users & Access", labelAr: "المستخدمون والوصول",
    color: "text-amber-700", headerBg: "bg-amber-50",
    items: [
      { id: "users",         icon: UserCog,        en: "Users",          ar: "المستخدمون"        },
      { id: "organizations", icon: Building2,       en: "Organizations",  ar: "المنظمات"          },
      { id: "approvals",     icon: ClipboardCheck,  en: "Approvals",      ar: "الاعتمادات"        },
      { id: "submissions",   icon: Inbox,           en: "Submissions",    ar: "الطلبات والرسائل"  },
    ],
  },
  {
    labelEn: "Business & Operations", labelAr: "الأعمال والعمليات",
    color: "text-orange-700", headerBg: "bg-orange-50",
    items: [
      { id: "bookings",          icon: CalendarDays,  en: "Bookings",      ar: "الحجوزات"        },
      { id: "booking_services",  icon: Layers,        en: "Book Services", ar: "خدمات الحجز"     },
      { id: "sessions",          icon: Clock,         en: "Schedule",      ar: "الجدول الزمني"   },
      { id: "services",          icon: Briefcase,     en: "Services",      ar: "الخدمات"         },
      { id: "booking_management", icon: CalendarCheck, en: "Bookings Mgmt", ar: "إدارة الحجوزات" },
    ],
  },
  {
    labelEn: "Financial", labelAr: "المالية",
    color: "text-violet-700", headerBg: "bg-violet-50",
    items: [
      { id: "payments", icon: CreditCard, en: "Payments", ar: "المدفوعات"  },
      { id: "coupons",  icon: Tag,        en: "Coupons",  ar: "أكواد الخصم" },
    ],
  },
  {
    labelEn: "Platform & Config", labelAr: "المنصة والضبط",
    color: "text-red-700", headerBg: "bg-red-50",
    items: [
      { id: "settings",      icon: Sliders,  en: "Settings",      ar: "الإعدادات" },
      { id: "availability",  icon: Calendar, en: "Availability",  ar: "التوفر"    },
      { id: "notifications", icon: Bell,     en: "Notifications", ar: "الإشعارات" },
    ],
  },
  {
    labelEn: "Growth & Engagement", labelAr: "النمو والتفاعل",
    color: "text-purple-700", headerBg: "bg-purple-50",
    items: [
      { id: "assessments", icon: Target,        en: "Assessments", ar: "التقييمات"       },
      { id: "surveys",     icon: ClipboardList,  en: "Surveys",     ar: "الاستطلاعات"    },
      { id: "roadmap",     icon: Map,            en: "Roadmap",     ar: "خارطة الطريق"   },
      { id: "newsletter",  icon: Mail,           en: "Newsletter",  ar: "النشرة البريدية" },
      { id: "framework_analyses", icon: Layers,  en: "Framework Analyses", ar: "تحليلات الأطر" },
    ],
  },
];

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

function BeneficiaryMetricCard() {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const meta = METRIC_META["beneficiaries"];
  const Icon = meta.icon;

  const { data, isLoading } = useQuery({
    queryKey: ["beneficiaries"],
    queryFn: () => api.getBeneficiaries(),
    staleTime: 60_000,
    retry: 1,
  });

  const total = data?.total ?? 0;
  const last7 = data?.last7Days ?? 0;
  const last30 = data?.last30Days ?? 0;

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
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isAr ? "المستفيدون" : "Beneficiaries"}
                </p>
              </div>
              {isLoading ? (
                <div className="h-10 w-24 bg-violet-100 animate-pulse rounded-xl mt-1" />
              ) : (
                <div className={`text-4xl font-black font-display ${meta.color}`}>
                  {total.toLocaleString()}+
                </div>
              )}
            </div>
          </div>
          <div className="shrink-0 mt-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 border border-violet-200">
              <Zap className="w-2.5 h-2.5" />
              {isAr ? "محسوب تلقائياً" : "Auto-calculated"}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {[
            { label: isAr ? "آخر 7 أيام" : "Last 7 days", value: last7 },
            { label: isAr ? "آخر 30 يوماً" : "Last 30 days", value: last30 },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white/70 rounded-xl px-3 py-2 text-center border border-violet-100">
              <div className={`text-lg font-black ${meta.color}`}>{isLoading ? "—" : `+${value}`}</div>
              <div className="text-[10px] text-slate-500 font-medium">{label}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-white/60 flex items-center gap-1.5 text-xs text-slate-400">
          <Activity className="w-3 h-3 shrink-0" />
          <span>
            {isAr
              ? "يُحسب من الإجراءات الفعلية للمستخدمين عبر المنصة"
              : "Calculated from real user actions across the platform"}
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

function pctStr(n: number, d: number): string {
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

function FunnelBar({
  label, count, pctOfFirst, dropFromPrev, isAr,
}: { label: string; count: number; pctOfFirst: number; dropFromPrev: number | null; isAr: boolean }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-slate-600 font-medium">{label}</span>
        <span className="font-bold text-slate-800">
          {count.toLocaleString()}{" "}
          <span className="text-slate-400 font-normal">({pctOfFirst}%)</span>
        </span>
      </div>
      <div className="h-5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-[#0F4C81] rounded-full transition-all duration-500"
          style={{ width: `${Math.max(pctOfFirst > 0 ? 4 : 0, pctOfFirst)}%` }}
        />
      </div>
      {dropFromPrev !== null && dropFromPrev > 0 && (
        <p className="text-[10px] text-rose-500 flex items-center gap-0.5">
          <ArrowDown className="w-3 h-3" />
          {dropFromPrev}% {isAr ? "تسرب" : "drop-off"}
        </p>
      )}
    </div>
  );
}

interface AnalyticsSectionProps {
  data?: AnalyticsSummary;
  isLoading: boolean;
  isAr: boolean;
  range: string;
  onRangeChange: (r: string) => void;
  customFrom: string;
  customTo: string;
  onCustomFromChange: (v: string) => void;
  onCustomToChange: (v: string) => void;
}

function AnalyticsSection({
  data, isLoading, isAr,
  range, onRangeChange,
  customFrom, customTo, onCustomFromChange, onCustomToChange,
}: AnalyticsSectionProps) {

  const lbl = {
    rangeToday:       isAr ? "اليوم"         : "Today",
    range7d:          isAr ? "٧ أيام"         : "7 Days",
    range30d:         isAr ? "٣٠ يوماً"       : "30 Days",
    rangeCustom:      isAr ? "مخصص"           : "Custom",
    from:             isAr ? "من"             : "From",
    to:               isAr ? "إلى"            : "To",
    highlights:       isAr ? "أبرز المؤشرات" : "Highlights",
    summaryToday:     isAr ? "ملخص اليوم"    : "Today's Summary",
    todayEvents:      isAr ? "أحداث اليوم"   : "Events Today",
    sessions:         isAr ? "جلسات فريدة"   : "Unique Sessions",
    dailyTrend:       isAr ? "النشاط اليومي" : "Daily Activity",
    dailyNote:        isAr ? "الأحداث والجلسات الفريدة بحسب اليوم" : "Total events & unique sessions per day",
    dailyLegend:      isAr ? "— أحداث   - - جلسات" : "— Events   - - Sessions",
    funnelTitle:      isAr ? "مسار التحويل"  : "Conversion Funnels",
    funnelMain:       isAr ? "مسار الحجز"    : "Booking Funnel",
    funnelQuiz:       isAr ? "مسار الاختبار" : "Quiz Funnel",
    funnelSurvey:     isAr ? "مسار الاستبيان" : "Survey Funnel",
    funnelNote:       isAr ? "يُظهر نسبة الاستمرارية في كل خطوة" : "Shows the retention rate through each step",
    pageViews:        isAr ? "أكثر الصفحات زيارة" : "Top Pages",
    servicePerfTitle: isAr ? "أداء الخدمات"  : "Service Performance",
    serviceNote:      isAr ? "معدل التحويل = الحجوزات ÷ النقرات على الخدمة" : "Rate = bookings ÷ service clicks",
    quizPerf:         isAr ? "أداء الاختبارات"  : "Quiz Performance",
    surveyPerf:       isAr ? "أداء الاستبيانات" : "Survey Performance",
    starts:           isAr ? "البدايات"       : "Starts",
    completions:      isAr ? "الإكمالات"      : "Completions",
    rate:             isAr ? "معدل الإكمال"   : "Completion Rate",
    avgScore:         isAr ? "متوسط النتيجة"  : "Avg Score",
    topCtas:          isAr ? "أبرز أزرار الدعوة للتصرف" : "Top CTA Buttons",
    recentActivity:   isAr ? "النشاط الأخير"  : "Recent Activity",
    noData:           isAr ? "لم يتم تسجيل أي بيانات بعد. ستظهر الإحصاءات هنا تلقائياً عند بدء استخدام الموقع." : "No data recorded yet. Stats will appear here automatically as visitors use the site.",
    noDataPeriod:     isAr ? "لا توجد بيانات في هذه الفترة" : "No data for this period",
    grows:            isAr ? "يتراكم مع الوقت" : "Grows over time",
    realData:         isAr ? "بيانات حقيقية"   : "Live data",
    topService:       isAr ? "أفضل خدمة"        : "Top Service",
    bookingConv:      isAr ? "تحويل الحجوزات"   : "Booking Conversion",
    quizCompletion:   isAr ? "إكمال الاختبار"    : "Quiz Completion",
    surveyCompletion: isAr ? "إكمال الاستبيان"   : "Survey Completion",
    noTopSvc:         isAr ? "لا بيانات بعد"     : "No clicks yet",
    clicks:           isAr ? "نقرات"             : "clicks",
    bookings:         isAr ? "حجوزات"            : "bookings",
    service:          isAr ? "الخدمة"            : "Service",
    share:            isAr ? "الحصة"             : "Share",
    views:            isAr ? "الزيارات"          : "Views",
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2 flex-wrap">
          {[0, 1, 2, 3].map(i => <div key={i} className="h-9 w-24 rounded-full bg-slate-100 animate-pulse" />)}
        </div>
        {[0, 1, 2, 3, 4].map(i => <div key={i} className="h-40 rounded-2xl bg-slate-100 animate-pulse" />)}
      </div>
    );
  }

  const hasAnyData = data && (
    data.today.total > 0 || data.pageViews.length > 0 ||
    data.quiz.starts > 0 || data.survey.starts > 0 ||
    data.booking.starts > 0 || data.topServices.length > 0
  );

  const RANGE_BTNS = [
    { key: "today", label: lbl.rangeToday },
    { key: "7d",    label: lbl.range7d },
    { key: "30d",   label: lbl.range30d },
  ] as const;

  const funnel = data?.funnel;

  const bookingSteps = funnel ? [
    { label: isAr ? "مشاهدات الصفحة"   : "Page Views",       count: funnel.pageViews },
    { label: isAr ? "نقرات على الخدمات" : "Service Clicks",   count: funnel.serviceClicks },
    { label: isAr ? "بدء الحجز"          : "Booking Starts",  count: funnel.bookingStarts },
    { label: isAr ? "إتمام الحجز"        : "Booking Submits", count: funnel.bookingSubmits },
  ] : [];

  const quizSteps = funnel ? [
    { label: isAr ? "بدأوا الاختبار"  : "Quiz Starts",       count: funnel.quizStarts },
    { label: isAr ? "أكملوا الاختبار" : "Quiz Completions",  count: funnel.quizCompletions },
  ] : [];

  const surveySteps = funnel ? [
    { label: isAr ? "بدأوا الاستبيان"  : "Survey Starts",      count: funnel.surveyStarts },
    { label: isAr ? "أكملوا الاستبيان" : "Survey Completions", count: funnel.surveyCompletions },
  ] : [];

  function buildFunnelBars(steps: { label: string; count: number }[]) {
    if (!steps.length || steps[0].count === 0) return steps.map(s => ({ ...s, pctOfFirst: 0, dropFromPrev: null }));
    return steps.map((step, i) => ({
      ...step,
      pctOfFirst: Math.round((step.count / steps[0].count) * 100),
      dropFromPrev: i === 0 ? null : (steps[i - 1].count > 0
        ? Math.round(((steps[i - 1].count - step.count) / steps[i - 1].count) * 100)
        : null),
    }));
  }

  const insights = data?.insights;

  return (
    <div className="space-y-6">

      {/* ── Date Range Filter ── */}
      <div className="flex flex-wrap gap-2 items-center">
        {RANGE_BTNS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => onRangeChange(key)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all border ${
              range === key
                ? "bg-[#0F4C81] text-white border-[#0F4C81]"
                : "bg-white text-slate-600 border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81]"
            }`}
          >
            {label}
          </button>
        ))}
        <button
          onClick={() => onRangeChange("custom")}
          className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all border flex items-center gap-1.5 ${
            range === "custom"
              ? "bg-[#0F4C81] text-white border-[#0F4C81]"
              : "bg-white text-slate-600 border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81]"
          }`}
        >
          <CalendarDays className="w-3.5 h-3.5" />
          {lbl.rangeCustom}
        </button>
        {range === "custom" && (
          <div className="flex gap-2 items-center text-sm flex-wrap">
            <span className="text-slate-400 text-xs">{lbl.from}</span>
            <input
              type="date"
              value={customFrom}
              onChange={e => onCustomFromChange(e.target.value)}
              className="border border-slate-200 rounded-lg px-2 py-1 text-sm text-slate-700 bg-white focus:outline-none focus:border-[#0F4C81]"
            />
            <span className="text-slate-400 text-xs">{lbl.to}</span>
            <input
              type="date"
              value={customTo}
              onChange={e => onCustomToChange(e.target.value)}
              className="border border-slate-200 rounded-lg px-2 py-1 text-sm text-slate-700 bg-white focus:outline-none focus:border-[#0F4C81]"
            />
          </div>
        )}
      </div>

      {/* ── Insights Highlights ── */}
      {insights && (
        <Card className="rounded-2xl border-slate-100 shadow-sm bg-gradient-to-r from-blue-50/60 to-indigo-50/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              {lbl.highlights}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white rounded-xl p-3 border border-slate-100">
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide mb-1">{lbl.topService}</p>
                <p className="text-sm font-bold text-slate-800 truncate">
                  {insights.topService ?? lbl.noTopSvc}
                </p>
                {insights.topService && (
                  <p className="text-[10px] text-slate-400 mt-0.5">{insights.topServiceClicks} {lbl.clicks}</p>
                )}
              </div>
              <div className="bg-white rounded-xl p-3 border border-slate-100">
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide mb-1">{lbl.bookingConv}</p>
                <p className="text-2xl font-black text-[#0F4C81]">{insights.bookingConversionRate}%</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{lbl.grows}</p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-slate-100">
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide mb-1">{lbl.quizCompletion}</p>
                <p className="text-2xl font-black text-indigo-600">{insights.quizCompletionRate}%</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{lbl.grows}</p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-slate-100">
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide mb-1">{lbl.surveyCompletion}</p>
                <p className="text-2xl font-black text-violet-600">{insights.surveyCompletionRate}%</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{lbl.grows}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Today's Summary Tiles ── */}
      {data && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
            {lbl.summaryToday} · {lbl.realData}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <StatTile icon={Activity}   colorCls="bg-blue-50 text-blue-700"   label={lbl.todayEvents}  value={data.today.total} />
            <StatTile icon={Eye}        colorCls="bg-indigo-50 text-indigo-700" label={lbl.sessions}    value={data.today.unique_sessions} />
            <StatTile icon={Target}     colorCls="bg-amber-50 text-amber-700"  label={lbl.quizPerf}
              value={data.quiz.completions}
              sub={`${lbl.starts}: ${data.quiz.starts} · ${pctStr(data.quiz.completions, data.quiz.starts)}`} />
            <StatTile icon={TrendingUp} colorCls="bg-violet-50 text-violet-700" label={lbl.surveyPerf}
              value={data.survey.completions}
              sub={`${lbl.starts}: ${data.survey.starts} · ${pctStr(data.survey.completions, data.survey.starts)}`} />
            <StatTile icon={Zap}        colorCls="bg-green-50 text-green-700"  label={isAr ? "حجوزات مكتملة" : "Bookings"}
              value={data.booking.submits}
              sub={`${lbl.starts}: ${data.booking.starts} · ${pctStr(data.booking.submits, data.booking.starts)}`} />
          </div>
        </div>
      )}

      {/* ── Daily Activity Trend ── */}
      {data && (
        <Card className="rounded-2xl border-slate-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700">{lbl.dailyTrend}</CardTitle>
            <p className="text-[10px] text-slate-400">{lbl.dailyNote}</p>
          </CardHeader>
          <CardContent>
            {data.dailyTrend.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-xs text-slate-400">
                {lbl.noDataPeriod}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={data.dailyTrend} margin={{ top: 4, right: 8, bottom: 4, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} tickFormatter={d => d.slice(5)} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}
                    formatter={(v: number, name: string) => [v, name === "total" ? (isAr ? "أحداث" : "Events") : (isAr ? "جلسات" : "Sessions")]}
                    labelFormatter={l => `${isAr ? "التاريخ" : "Date"}: ${l}`}
                  />
                  <Line type="monotone" dataKey="total" stroke="#0F4C81" strokeWidth={2} dot={false} name="total" />
                  <Line type="monotone" dataKey="unique_sessions" stroke="#6366f1" strokeWidth={1.5} dot={false} strokeDasharray="4 2" name="unique_sessions" />
                </LineChart>
              </ResponsiveContainer>
            )}
            <p className="text-[10px] text-slate-400 mt-1">{lbl.dailyLegend}</p>
          </CardContent>
        </Card>
      )}

      {/* ── Conversion Funnels ── */}
      {funnel && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">{lbl.funnelTitle}</p>
          <div className="grid md:grid-cols-3 gap-4">

            {/* Booking Funnel */}
            <Card className="rounded-2xl border-slate-100 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-slate-700">{lbl.funnelMain}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {buildFunnelBars(bookingSteps).map(step => (
                  <FunnelBar key={step.label} {...step} isAr={isAr} />
                ))}
                {funnel.pageViews === 0 && (
                  <p className="text-[10px] text-slate-400 text-center">{lbl.noDataPeriod}</p>
                )}
              </CardContent>
            </Card>

            {/* Quiz Funnel */}
            <Card className="rounded-2xl border-slate-100 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-slate-700">{lbl.funnelQuiz}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {buildFunnelBars(quizSteps).map(step => (
                  <FunnelBar key={step.label} {...step} isAr={isAr} />
                ))}
                {funnel.quizStarts === 0 && (
                  <p className="text-[10px] text-slate-400 text-center">{lbl.noDataPeriod}</p>
                )}
              </CardContent>
            </Card>

            {/* Survey Funnel */}
            <Card className="rounded-2xl border-slate-100 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold text-slate-700">{lbl.funnelSurvey}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {buildFunnelBars(surveySteps).map(step => (
                  <FunnelBar key={step.label} {...step} isAr={isAr} />
                ))}
                {funnel.surveyStarts === 0 && (
                  <p className="text-[10px] text-slate-400 text-center">{lbl.noDataPeriod}</p>
                )}
                <p className="text-[10px] text-slate-400 mt-1">{lbl.funnelNote}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* ── Per-Service Breakdown ── */}
      {data && (
        <Card className="rounded-2xl border-slate-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700">{lbl.servicePerfTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400">
                    <th className="text-left py-1.5 font-medium">{lbl.service}</th>
                    <th className="text-right py-1.5 font-medium">{lbl.clicks}</th>
                    <th className="text-right py-1.5 font-medium">{lbl.bookings}</th>
                    <th className="text-right py-1.5 font-medium">{lbl.rate}</th>
                    <th className="text-right py-1.5 font-medium">{lbl.share}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.serviceBreakdown.map((svc, i) => {
                    const totalClicks = data.serviceBreakdown.reduce((s, x) => s + x.clicks, 0);
                    const shareVal = totalClicks ? Math.round((svc.clicks / totalClicks) * 100) : 0;
                    const rateVal = svc.clicks ? Math.round((svc.bookings / svc.clicks) * 100) : 0;
                    return (
                      <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                        <td className="py-2 text-slate-700 max-w-[180px] truncate font-medium">{svc.service}</td>
                        <td className="py-2 text-right font-bold text-slate-800">{svc.clicks}</td>
                        <td className="py-2 text-right text-slate-600">{svc.bookings}</td>
                        <td className="py-2 text-right">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            rateVal >= 50 ? "bg-green-50 text-green-700"
                            : rateVal >= 20 ? "bg-amber-50 text-amber-700"
                            : "bg-slate-50 text-slate-500"
                          }`}>{rateVal}%</span>
                        </td>
                        <td className="py-2 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div className="h-full bg-[#0F4C81] rounded-full" style={{ width: `${shareVal}%` }} />
                            </div>
                            <span className="text-slate-400">{shareVal}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {data.serviceBreakdown.length === 0 && (
                <p className="text-center text-xs text-slate-400 py-4">{lbl.noDataPeriod}</p>
              )}
            </div>
            <p className="text-[10px] text-slate-400 mt-2">{lbl.serviceNote}</p>
          </CardContent>
        </Card>
      )}

      {/* ── Top Pages (Bar Chart) ── */}
      {data && data.pageViews.length > 0 && (
        <Card className="rounded-2xl border-slate-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700">{lbl.pageViews}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer
              width="100%"
              height={Math.min(Math.max(data.pageViews.slice(0, 8).length * 36, 120), 288)}
            >
              <BarChart
                data={data.pageViews.slice(0, 8).map(p => ({ ...p, page: p.page === "/" ? (isAr ? "الرئيسية" : "Home") : p.page }))}
                layout="vertical"
                margin={{ top: 0, right: 12, bottom: 0, left: 72 }}
              >
                <XAxis type="number" tick={{ fontSize: 10, fill: "#94a3b8" }} allowDecimals={false} />
                <YAxis type="category" dataKey="page" tick={{ fontSize: 10, fill: "#64748b" }} width={72} />
                <Tooltip
                  contentStyle={{ fontSize: 11, borderRadius: 8, border: "1px solid #e2e8f0" }}
                  formatter={(v: number) => [v, lbl.views]}
                />
                <Bar dataKey="total" fill="#0F4C81" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* ── Quiz & Survey Performance ── */}
      {data && (data.quiz.starts > 0 || data.survey.starts > 0) && (
        <div className="grid sm:grid-cols-2 gap-4">
          <Card className="rounded-2xl border-slate-100 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-slate-700">{lbl.quizPerf}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-blue-50 rounded-xl p-3">
                  <p className="text-2xl font-black text-[#0F4C81]">{data.quiz.starts}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{lbl.starts}</p>
                </div>
                <div className="bg-green-50 rounded-xl p-3">
                  <p className="text-2xl font-black text-green-700">{data.quiz.completions}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{lbl.completions}</p>
                </div>
                <div className="bg-amber-50 rounded-xl p-3">
                  <p className="text-2xl font-black text-amber-700">{pctStr(data.quiz.completions, data.quiz.starts)}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{lbl.rate}</p>
                </div>
                <div className="bg-indigo-50 rounded-xl p-3">
                  <p className="text-2xl font-black text-indigo-700">
                    {data.quiz.avg_score !== null ? `${data.quiz.avg_score}%` : "—"}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{lbl.avgScore}</p>
                </div>
              </div>
              {data.quiz.avg_score === null && data.quiz.completions === 0 && (
                <p className="text-[10px] text-slate-400 mt-2 text-center">{lbl.grows}</p>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-100 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-slate-700">{lbl.surveyPerf}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-violet-50 rounded-xl p-3">
                  <p className="text-2xl font-black text-violet-700">{data.survey.starts}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{lbl.starts}</p>
                </div>
                <div className="bg-green-50 rounded-xl p-3">
                  <p className="text-2xl font-black text-green-700">{data.survey.completions}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{lbl.completions}</p>
                </div>
                <div className="bg-amber-50 rounded-xl p-3">
                  <p className="text-2xl font-black text-amber-700">{pctStr(data.survey.completions, data.survey.starts)}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{lbl.rate}</p>
                </div>
                <div className="bg-indigo-50 rounded-xl p-3">
                  <p className="text-2xl font-black text-indigo-700">
                    {data.survey.avg_pct !== null ? `${data.survey.avg_pct}%` : "—"}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{lbl.avgScore}</p>
                </div>
              </div>
              {data.survey.avg_pct === null && data.survey.completions === 0 && (
                <p className="text-[10px] text-slate-400 mt-2 text-center">{lbl.grows}</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── Top CTAs ── */}
      {data && data.topCtas.length > 0 && (
        <Card className="rounded-2xl border-slate-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700">{lbl.topCtas}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {data.topCtas.map((cta, i) => {
                const max = data.topCtas[0]?.clicks || 1;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-700 font-medium truncate">{cta.label}</span>
                        <span className="font-bold text-slate-800 shrink-0 ml-2">{cta.clicks}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-400 rounded-full" style={{ width: `${Math.round((cta.clicks / max) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Recent Activity ── */}
      {data && data.recentEvents.length > 0 && (
        <Card className="rounded-2xl border-slate-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-slate-700">{lbl.recentActivity}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
              {data.recentEvents.map(ev => (
                <div key={ev.id} className="flex items-center gap-2 py-1 border-b border-slate-50 last:border-0">
                  <span className="shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700">{ev.event_type}</span>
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

      {/* ── Empty State ── */}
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
  const { getToken } = useAuth();
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";
  const qc = useQueryClient();
  const { toast } = useToast();

  const isSignedIn = !!user;

  // Primary role check: server-side via Clerk Management API.
  // Sends a Bearer token alongside the cookie so the server can auth the
  // request even when the session cookie is missing the azp claim (which
  // happens with dev Clerk keys on a custom domain like beawaresecurity.net).
  const { data: myRoleData, isLoading: roleLoading } = useQuery({
    queryKey: ["my-role-admin-check"],
    queryFn: async () => {
      const token = await getToken();
      return api.getMyRole(token ?? undefined);
    },
    enabled: isLoaded && isSignedIn,
    staleTime: 60_000,
    retry: 2,
  });

  // Fallback: publicMetadata from Clerk client session (works when proxy is correctly configured)
  const clerkMetaRole = (user?.publicMetadata as Record<string, unknown>)?.role;
  const isAdmin =
    isLoaded &&
    isSignedIn &&
    (myRoleData?.role === "admin" || clerkMetaRole === "admin");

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

  const [activeTab, setActiveTab] = useState<"dashboard" | "hub" | "lms-hub" | "videos" | "courses" | "surveys" | "analytics" | "submissions" | "settings" | "stats" | "lms" | "roadmap" | "approvals" | "users" | "organizations" | "services" | "coupons" | "bookings" | "sessions" | "booking_services" | "availability" | "booking_management" | "payments" | "assessments" | "notifications" | "newsletter">("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [analyticsRange, setAnalyticsRange] = useState("30d");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey: ["analytics-summary", analyticsRange, customFrom, customTo],
    queryFn: () => api.getAnalyticsSummary(analyticsRange, customFrom || undefined, customTo || undefined),
    staleTime: 30_000,
    enabled: isAdmin && activeTab === "analytics",
  });

  const { data: pendingCountData } = useQuery({
    queryKey: ["approvals-count"],
    queryFn: () => api.getPendingApprovalsCount(),
    staleTime: 30_000,
    enabled: isAdmin,
    refetchInterval: 60_000,
  });
  const pendingApprovals = pendingCountData?.count ?? 0;


  // Wait for Clerk to load, and for the server-side role check to complete
  // (prevents flashing "Access Denied" while the role query is in-flight)
  if (!isLoaded || (isSignedIn && roleLoading)) return null;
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
              {isAr ? "لوحة التحكم" : "Control Panel"}
            </h1>
            <p className="text-white/70 text-lg max-w-2xl">
              {isAr
                ? "إدارة كامل المنصة — المحتوى والفيديوهات والدورات والحجوزات والإعدادات."
                : "Manage the full platform — content, videos, courses, bookings, and settings."}
            </p>
            {user && (
              <div className="mt-6 inline-flex items-center gap-2 text-white/60 text-sm bg-white/10 px-3 py-1.5 rounded-full">
                <User className="w-3.5 h-3.5" />
                <span>{user.primaryEmailAddress?.emailAddress ?? user.id}</span>
              </div>
            )}
          </div>
        </section>

        <section className="py-8 bg-gradient-to-br from-slate-50 to-blue-50/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Mobile sidebar toggle */}
            <div className="md:hidden mb-4">
              <button
                onClick={() => setSidebarOpen(v => !v)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 shadow-sm text-sm font-semibold text-slate-700"
              >
                {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                {isAr ? "القائمة" : "Menu"}
              </button>
            </div>

            <div className="flex gap-6 items-start">

              {/* Mobile overlay */}
              {sidebarOpen && (
                <div
                  className="fixed inset-0 bg-black/40 z-30 md:hidden"
                  onClick={() => setSidebarOpen(false)}
                />
              )}

              {/* Sidebar */}
              <aside className={[
                "shrink-0 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-y-auto",
                "md:w-56 md:sticky md:top-24 md:max-h-[calc(100vh-7rem)] md:self-start md:block",
                sidebarOpen
                  ? "fixed inset-y-0 left-0 z-40 w-64 rounded-none border-r-2 shadow-2xl overflow-y-auto"
                  : "hidden",
              ].join(" ")}>
                {/* Mobile sidebar header */}
                <div className="flex items-center justify-between p-4 border-b border-slate-100 md:hidden">
                  <span className="font-bold text-slate-700 text-sm">{isAr ? "القائمة" : "Navigation"}</span>
                  <button onClick={() => setSidebarOpen(false)}>
                    <X className="w-4 h-4 text-slate-500" />
                  </button>
                </div>
                <nav className="p-3 space-y-1">
                  {NAV_GROUPS.map(group => (
                    <div key={group.labelEn} className="mb-1">
                      <div className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg mb-0.5 ${group.headerBg}`}>
                        <span className={`text-[10px] font-bold uppercase tracking-widest leading-none ${group.color}`}>
                          {isAr ? group.labelAr : group.labelEn}
                        </span>
                      </div>
                      {group.items.map(item => {
                        const Icon = item.icon;
                        const isPendingItem = item.id === "approvals" && pendingApprovals > 0;
                        const isActive = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => { setActiveTab(item.id as typeof activeTab); setSidebarOpen(false); }}
                            className={[
                              "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all",
                              isAr ? "text-right" : "text-left",
                              isActive
                                ? "bg-[#0F4C81] text-white shadow-sm"
                                : "text-slate-600 hover:bg-slate-50 hover:text-[#0F4C81]",
                            ].join(" ")}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="flex-1 truncate">{isAr ? item.ar : item.en}</span>
                            {isPendingItem && (
                              <span className="bg-amber-400 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none animate-pulse">
                                {pendingApprovals}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </nav>
              </aside>

              {/* Main content pane */}
              <div className="flex-1 min-w-0 space-y-10 py-2">

            {activeTab === "dashboard" && (<>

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
                      {m.key === "beneficiaries" ? (
                        <BeneficiaryMetricCard />
                      ) : (
                        <MetricCard
                          metric={m}
                          onSave={(key, value, note) => mutation.mutate({ key, value, note })}
                        />
                      )}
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
              <AnalyticsSection
                data={analyticsData}
                isLoading={analyticsLoading}
                isAr={isAr}
                range={analyticsRange}
                onRangeChange={setAnalyticsRange}
                customFrom={customFrom}
                customTo={customTo}
                onCustomFromChange={setCustomFrom}
                onCustomToChange={setCustomTo}
              />
            )}

            {activeTab === "hub" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-teal-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "مركز المعرفة السيبراني" : "Cyber Knowledge Hub"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "إدارة مقالات وأدلة مركز المعرفة — المحتوى غير المرتبط بدورات LMS" : "Manage Knowledge Hub articles, guides, and resources — non-LMS content only"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <KnowledgeHubSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "lms-hub" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <GraduationCap className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "محتوى التعلم" : "LMS Content"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "إدارة محتوى مركز المعرفة المُفعَّل كدورات — العنوان والوصف والوضوح" : "Content cards for LMS courses — title, description, thumbnail, visibility"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <LmsHubSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "videos" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                    <Film className="w-4 h-4 text-violet-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "فيديوهات الصفحة الرئيسية" : "Homepage Videos"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "إدارة وترتيب فيديوهات الصفحة الرئيسية" : "Manage and order homepage awareness videos"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <VideosSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "courses" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <GraduationCap className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "دورات مركز المعرفة السيبراني" : "Cyber Knowledge Hub Courses"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "إدارة محتوى الدورات والمقالات والفيديوهات التعليمية في مركز المعرفة" : "Manage course content, articles, and educational videos in the Knowledge Hub"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <CoursesSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "lms" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <LmsSection isAr={isAr} onNavigate={(tab) => setActiveTab(tab as Parameters<typeof setActiveTab>[0])} />
                </div>
              </motion.div>
            )}

            {activeTab === "surveys" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <ClipboardList className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "إدارة الاستطلاعات" : "Survey Management"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "إدارة استبيان النضج والاستطلاعات الأخرى" : "Manage maturity survey, enable/disable, and edit questions"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <SurveysSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "stats" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <StatsSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "submissions" && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <Inbox className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "الطلبات والرسائل" : "Submissions Inbox"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "متابعة الحجوزات ورسائل التواصل الواردة" : "Manage incoming bookings and contact form messages"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <SubmissionsSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "roadmap" && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminRoadmapSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "approvals" && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminApprovalsSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "users" && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminUsersSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "organizations" && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminOrganizationsSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "bookings" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <CalendarDays className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "إدارة الحجوزات" : "Bookings Management"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "عرض جميع حجوزات الجلسات وتأكيدها أو إلغائها" : "View, confirm, and cancel all session bookings"}
                    </p>
                  </div>
                </div>
                <AdminBookingsSection isAr={isAr} />
              </motion.div>
            )}

            {activeTab === "sessions" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-violet-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "الجدول الزمني للجلسات" : "Session Schedule"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "إضافة وتعديل وإدارة جلسات الدورات التدريبية" : "Add, edit, and manage course training sessions"}
                    </p>
                  </div>
                </div>
                <AdminSessionsSection isAr={isAr} />
              </motion.div>
            )}

            {activeTab === "services" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                    <Briefcase className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "إدارة الخدمات والشهادات" : "Services & Testimonials"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "إضافة وتعديل خدمات الموقع وشهادات العملاء المعروضة على الصفحة الرئيسية" : "Manage services shown on the homepage and client testimonials"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <ServicesSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "coupons" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminCouponsSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "booking_services" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                    <Layers className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "إدارة خدمات الحجز" : "Booking Services Manager"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "إضافة وتعديل وتفعيل/تعطيل الخدمات المتاحة للحجز" : "Create, edit, and enable/disable services available for booking"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminBookableServicesSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "availability" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-teal-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "إعدادات التوفر" : "Availability Settings"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "أيام وساعات العمل ومدة الجلسة والتواريخ المحجوبة" : "Working days, hours, session duration, and blocked dates"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminAvailabilitySection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "booking_management" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                    <CalendarCheck className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "إدارة الحجوزات" : "Bookings Management"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "عرض وتصفية وإعادة جدولة وإلغاء الحجوزات" : "View, filter, reschedule, and cancel bookings"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminBookingManagementSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "payments" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{isAr ? "المدفوعات" : "Payments"}</h2>
                    <p className="text-sm text-slate-500">{isAr ? "جميع المعاملات وسجل التدقيق" : "All transactions and audit log"}</p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminPaymentsSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "assessments" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                    <Target className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{isAr ? "نتائج التقييمات" : "Assessment Results"}</h2>
                    <p className="text-sm text-slate-500">{isAr ? "جميع نتائج تقييمات المستخدمين" : "All user assessment results"}</p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminAssessmentsSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "notifications" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                    <Bell className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{isAr ? "الإشعارات" : "Notifications"}</h2>
                    <p className="text-sm text-slate-500">{isAr ? "إرسال إشعارات وعرض السجل الكامل" : "Send notifications and view full history"}</p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminNotificationsSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "newsletter" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                    <Mail className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{isAr ? "النشرة البريدية" : "Newsletter"}</h2>
                    <p className="text-sm text-slate-500">{isAr ? "إدارة المشتركين وتصدير القوائم" : "Manage subscribers and export lists"}</p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminNewsletterSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "framework_analyses" && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                    <Layers className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{isAr ? "تحليلات الأطر والمعايير" : "Framework Analyses"}</h2>
                    <p className="text-sm text-slate-500">{isAr ? "إدارة تحليلات الفجوات والأطر الأمنية" : "Manage gap analyses and security framework comparisons"}</p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <AdminFrameworkAnalysisSection isAr={isAr} />
                </div>
              </motion.div>
            )}

            {activeTab === "settings" && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                    <Sliders className="w-4 h-4 text-violet-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-foreground">
                      {isAr ? "إعدادات الموقع" : "Site Settings"}
                    </h2>
                    <p className="text-sm text-slate-500">
                      {isAr ? "تخصيص نصوص الصفحة الرئيسية والإعدادات العامة" : "Customize homepage text, CTAs, and global configuration"}
                    </p>
                  </div>
                </div>
                <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
                  <SettingsSection isAr={isAr} />
                </div>

                {/* Footer Settings */}
                <div className="mt-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl bg-slate-500/10 border border-slate-500/20 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-600"><rect width="20" height="4" x="2" y="18" rx="1"/><path d="M2 14h20M2 10h20M2 6h20"/></svg>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">
                        {isAr ? "إعدادات التذييل" : "Footer Settings"}
                      </h2>
                      <p className="text-sm text-slate-500">
                        {isAr ? "تخصيص التذييل وروابطه ومعلومات التواصل" : "Manage footer content, links, and contact info"}
                      </p>
                    </div>
                  </div>
                  <FooterSettingsSection isAr={isAr} />

                  {/* Legal Pages */}
                  <div className="mt-10 pt-10 border-t border-slate-200">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                        <span className="text-base">📋</span>
                      </div>
                      <div>
                        <h2 className="text-base font-bold text-slate-800">
                          {isAr ? "الصفحات القانونية" : "Legal Pages"}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {isAr ? "سياسة الخصوصية والشروط والأحكام" : "Privacy Policy & Terms and Conditions"}
                        </p>
                      </div>
                    </div>
                    <LegalPagesSection isAr={isAr} />
                  </div>
                </div>
              </motion.div>
            )}

              </div>{/* end content pane */}
            </div>{/* end flex row */}
          </div>{/* end max-w-7xl */}
        </section>
      </div>
    </Layout>
  );
}
