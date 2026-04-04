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
import { api, SiteMetric, MetricAuditLog } from "@/lib/api";
import {
  Settings, Save, RotateCcw, ClipboardList, ArrowLeft,
  Shield, BookOpen, Users, ChevronRight, Clock, User,
  Pencil, X, Check, AlertCircle,
} from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

const METRIC_META: Record<string, { icon: typeof Shield; color: string; bg: string; border: string }> = {
  service_areas:  { icon: Shield,    color: "text-blue-700",   bg: "bg-blue-50",   border: "border-blue-200" },
  content_pieces: { icon: BookOpen,  color: "text-indigo-700", bg: "bg-indigo-50", border: "border-indigo-200" },
  beneficiaries:  { icon: Users,     color: "text-violet-700", bg: "bg-violet-50", border: "border-violet-200" },
};

function MetricCard({ metric, onSave }: { metric: SiteMetric; onSave: (key: string, value: number, note: string) => void }) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const [editing, setEditing] = useState(false);
  const [inputVal, setInputVal] = useState(String(metric.value));
  const [note, setNote] = useState("");
  const meta = METRIC_META[metric.key] ?? { icon: Settings, color: "text-slate-700", bg: "bg-slate-50", border: "border-slate-200" };
  const Icon = meta.icon;

  const label = isAr ? metric.labelAr : metric.labelEn;

  const handleSave = () => {
    const n = parseInt(inputVal, 10);
    if (isNaN(n) || n < 0) return;
    onSave(metric.key, n, note);
    setEditing(false);
    setNote("");
  };

  const handleCancel = () => {
    setInputVal(String(metric.value));
    setNote("");
    setEditing(false);
  };

  return (
    <Card className={`border ${meta.border} ${meta.bg} shadow-sm hover:shadow-md transition-all`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-2xl bg-white border ${meta.border} flex items-center justify-center shadow-sm shrink-0`}>
              <Icon className={`w-5 h-5 ${meta.color}`} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-0.5">{label}</p>
              {editing ? (
                <div className="space-y-2 mt-1">
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={0}
                      value={inputVal}
                      onChange={e => setInputVal(e.target.value)}
                      className="w-28 h-9 text-2xl font-black font-display border-slate-300 focus:border-primary"
                      autoFocus
                    />
                    <span className={`text-2xl font-black ${meta.color}`}>{metric.suffix}</span>
                  </div>
                  <Input
                    placeholder={isAr ? "ملاحظة اختيارية..." : "Optional note..."}
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    className="h-8 text-xs border-slate-300"
                  />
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
                  title="Save">
                  <Check className="w-3.5 h-3.5 text-green-700" />
                </button>
                <button onClick={handleCancel}
                  className="w-8 h-8 rounded-full bg-red-50 hover:bg-red-100 border border-red-200 flex items-center justify-center transition-colors"
                  title="Cancel">
                  <X className="w-3.5 h-3.5 text-red-600" />
                </button>
              </>
            ) : (
              <button onClick={() => { setInputVal(String(metric.value)); setEditing(true); }}
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center transition-colors"
                title="Edit">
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

function AuditTable({ logs }: { logs: MetricAuditLog[] }) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const LABEL: Record<string, string> = {
    service_areas: isAr ? "مجالات الخدمة" : "Service Areas",
    content_pieces: isAr ? "قطعة محتوى" : "Content Pieces",
    beneficiaries: isAr ? "المستفيدون" : "Beneficiaries",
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
            <th className="text-start px-4 py-3">{isAr ? "المستخدم" : "User"}</th>
            <th className="text-start px-4 py-3">{isAr ? "الملاحظة" : "Note"}</th>
            <th className="text-start px-4 py-3">{isAr ? "التاريخ" : "Date"}</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log, i) => (
            <tr key={log.id} className={`border-b border-slate-50 hover:bg-slate-50/60 transition-colors ${i % 2 === 0 ? "bg-white" : "bg-slate-50/30"}`}>
              <td className="px-4 py-3 font-medium text-slate-800">
                {LABEL[log.metricKey] ?? log.metricKey}
              </td>
              <td className="px-4 py-3 text-slate-500">{log.oldValue}</td>
              <td className="px-4 py-3">
                <span className={`font-bold ${log.newValue > log.oldValue ? "text-green-600" : log.newValue < log.oldValue ? "text-red-500" : "text-slate-600"}`}>
                  {log.newValue}
                  {log.newValue !== log.oldValue && (
                    <span className="text-xs font-normal ms-1">
                      ({log.newValue > log.oldValue ? "+" : ""}{log.newValue - log.oldValue})
                    </span>
                  )}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono">
                  <User className="w-2.5 h-2.5" />
                  {log.changedBy.slice(0, 12)}…
                </span>
              </td>
              <td className="px-4 py-3 text-slate-400 text-xs italic max-w-[160px] truncate">
                {log.note || "—"}
              </td>
              <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                {new Date(log.changedAt).toLocaleString(isAr ? "ar-SA" : "en-GB", {
                  day: "2-digit", month: "short", year: "numeric",
                  hour: "2-digit", minute: "2-digit",
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminPage() {
  const [, setLocation] = useLocation();
  const { user } = useUser();
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: metrics, isLoading, isError } = useQuery({
    queryKey: ["site-metrics"],
    queryFn: () => api.getMetrics(),
    staleTime: 10_000,
  });

  const { data: auditLogs, isLoading: auditLoading } = useQuery({
    queryKey: ["metrics-audit"],
    queryFn: () => api.getMetricsAudit(),
    staleTime: 10_000,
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

            {/* Metrics Cards */}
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
                    {isAr ? "انقر على أيقونة القلم لتعديل القيمة" : "Click the pencil icon to edit a value"}
                  </p>
                </div>
              </motion.div>

              {isLoading && (
                <div className="grid sm:grid-cols-3 gap-5">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="h-40 rounded-3xl bg-slate-100 animate-pulse" />
                  ))}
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

            {/* Audit Log */}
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
                      <AuditTable logs={auditLogs ?? []} />
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>

          </div>
        </section>
      </div>
    </Layout>
  );
}
