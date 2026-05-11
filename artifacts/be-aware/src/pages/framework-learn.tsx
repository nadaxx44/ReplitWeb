import { useState } from "react";
import { useParams, useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { api, ContentItem, AdminCourse } from "@/lib/api";
import {
  ArrowLeft, ArrowRight, Lock, Loader2, AlertCircle,
  Play, FileDown, FileText, ExternalLink, Link2, Calendar,
  Video, ChevronDown, ChevronRight, Layers, Clock,
  BookOpen, CheckCircle2, GraduationCap, ShieldCheck, Eye, ShieldOff,
} from "lucide-react";

// ── YouTube / Vimeo helpers ────────────────────────────────────────────────────
function extractYouTubeId(url: string): string {
  const m = url.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/);
  return m ? m[1] : "";
}

// ── Quiz viewer (self-assessment) ─────────────────────────────────────────────
function QuizViewer({ item, isAr }: { item: ContentItem; isAr: boolean }) {
  const [selected, setSelected] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState(false);
  const questions = item.questions ?? [];
  const title = isAr ? item.titleAr || item.titleEn : item.titleEn || item.titleAr;

  const score = revealed
    ? questions.filter((q, i) => selected[i] === q.correctIndex).length
    : 0;

  return (
    <div className="bg-white rounded-2xl border border-violet-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-violet-100 bg-violet-50/60">
        <BookOpen className="w-4 h-4 text-violet-600" />
        <span className="text-sm font-semibold text-violet-800">{title}</span>
        <span className="ms-auto text-[11px] font-bold text-white bg-violet-500 px-2 py-0.5 rounded-full">
          {isAr ? "اختبار ذاتي" : "Self-Assessment"}
        </span>
      </div>

      {questions.length === 0 ? (
        <div className="p-6 text-center text-slate-400 text-sm">
          {isAr ? "لا توجد أسئلة بعد" : "No questions added yet"}
        </div>
      ) : (
        <div className="p-5 space-y-5">
          {questions.map((q, qi) => {
            const qText = isAr ? q.questionAr || q.questionEn : q.questionEn || q.questionAr;
            return (
              <div key={qi} className="space-y-2">
                <p className="text-sm font-semibold text-slate-800">
                  {qi + 1}. {qText}
                </p>
                <div className="grid gap-2">
                  {q.options.map((opt, oi) => {
                    const optText = isAr ? opt.ar || opt.en : opt.en || opt.ar;
                    const isSelected = selected[qi] === oi;
                    const isCorrect = oi === q.correctIndex;
                    let cls = "flex items-center gap-3 p-3 rounded-xl border text-sm cursor-pointer transition-all ";
                    if (!revealed) {
                      cls += isSelected
                        ? "border-violet-400 bg-violet-50 text-violet-800 font-medium"
                        : "border-slate-200 bg-slate-50 hover:border-slate-300 hover:bg-white text-slate-700";
                    } else {
                      if (isCorrect) cls += "border-green-400 bg-green-50 text-green-800 font-semibold";
                      else if (isSelected) cls += "border-red-300 bg-red-50 text-red-700 line-through";
                      else cls += "border-slate-200 bg-slate-50 text-slate-500 opacity-60";
                    }
                    return (
                      <label key={oi} className={cls} onClick={() => { if (!revealed) setSelected(p => ({ ...p, [qi]: oi })); }}>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected && !revealed ? "border-violet-500 bg-violet-500" : revealed && isCorrect ? "border-green-500 bg-green-500" : revealed && isSelected ? "border-red-400 bg-red-400" : "border-slate-300"}`}>
                          {((isSelected && !revealed) || (revealed && (isCorrect || isSelected))) && (
                            <span className="w-2 h-2 rounded-full bg-white" />
                          )}
                        </span>
                        <span>{optText}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {!revealed ? (
            <Button
              onClick={() => setRevealed(true)}
              disabled={Object.keys(selected).length < questions.length}
              className="w-full rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm"
            >
              {isAr ? "تحقق من الإجابات" : "Check Answers"}
            </Button>
          ) : (
            <div className="rounded-xl bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-200 p-4 flex flex-col sm:flex-row items-center gap-3">
              <div className="text-3xl font-black text-violet-700">{score}/{questions.length}</div>
              <div className="flex-1 text-center sm:text-start">
                <p className="font-semibold text-violet-900">
                  {score === questions.length
                    ? (isAr ? "ممتاز! أجبت على جميع الأسئلة بشكل صحيح" : "Perfect! All answers correct")
                    : score >= Math.ceil(questions.length * 0.6)
                    ? (isAr ? "أحسنت! أداء جيد" : "Well done! Good performance")
                    : (isAr ? "استمر في التعلم!" : "Keep learning!")}
                </p>
                <p className="text-sm text-violet-600 mt-0.5">
                  {isAr ? `${score} من ${questions.length} صحيح` : `${score} of ${questions.length} correct`}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="rounded-xl border-violet-300 text-violet-700 hover:bg-violet-50"
                onClick={() => { setRevealed(false); setSelected({}); }}
              >
                {isAr ? "إعادة المحاولة" : "Retry"}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Content Item Viewer ────────────────────────────────────────────────────────
function ContentItemViewer({ item, isAr }: { item: ContentItem; isAr: boolean }) {
  const title = isAr ? item.titleAr || item.titleEn : item.titleEn || item.titleAr;

  if (item.type === "video") {
    const ytId = item.url && (item.url.includes("youtube.com") || item.url.includes("youtu.be"))
      ? extractYouTubeId(item.url) : null;
    const isVimeo = item.url?.includes("vimeo.com");
    return (
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-100 bg-blue-50/50">
          <Play className="w-4 h-4 text-blue-600 fill-blue-600" />
          <span className="text-sm font-semibold text-blue-800">{title}</span>
          {item.duration && <span className="ms-auto text-xs text-blue-500 font-mono">{item.duration}</span>}
        </div>
        {item.url ? (
          <div className="relative aspect-video bg-slate-900">
            {ytId ? (
              <iframe src={`https://www.youtube.com/embed/${ytId}?rel=0`}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen title={title} />
            ) : isVimeo ? (
              <iframe src={`https://player.vimeo.com/video/${item.url.split("/").pop()}`}
                className="absolute inset-0 w-full h-full" allowFullScreen title={title} />
            ) : (
              <video src={item.url} controls className="absolute inset-0 w-full h-full" />
            )}
          </div>
        ) : (
          <div className="h-40 flex items-center justify-center bg-slate-50 text-slate-400 text-sm">
            {isAr ? "لا يوجد رابط فيديو" : "No video URL configured"}
          </div>
        )}
      </div>
    );
  }

  if (item.type === "pdf") {
    return (
      <div className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-rose-100 shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
          <FileDown className="w-5 h-5 text-rose-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-800 truncate">{title}</p>
          <p className="text-xs text-slate-400 mt-0.5">{isAr ? "ملف PDF قابل للتنزيل" : "Downloadable PDF document"}</p>
        </div>
        {item.url && (
          <a href={item.url} target="_blank" rel="noopener noreferrer"
            className="shrink-0 flex items-center gap-2 text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-4 py-2 rounded-xl transition-colors">
            <FileDown className="w-4 h-4" />
            {isAr ? "تنزيل" : "Download"}
          </a>
        )}
      </div>
    );
  }

  if (item.type === "text") {
    return (
      <div className="bg-amber-50/60 border border-amber-100 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="w-4 h-4 text-amber-600" />
          <span className="text-sm font-semibold text-amber-800">{title}</span>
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
      <div className="bg-white rounded-2xl border border-indigo-200 overflow-hidden shadow-sm">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-indigo-100 bg-indigo-50/60">
          <Video className="w-4 h-4 text-indigo-600" />
          <span className="text-sm font-semibold text-indigo-800">{title}</span>
          <span className="ms-auto text-[11px] font-bold text-white bg-indigo-500 px-2 py-0.5 rounded-full">
            {isAr ? "جلسة مباشرة" : "Live Session"}
          </span>
        </div>
        <div className="p-5 space-y-3">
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
              className="flex items-center gap-2 w-full justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-3 rounded-xl transition-colors">
              <Link2 className="w-4 h-4" />
              {isAr ? "انضم للجلسة" : "Join Session"}
            </a>
          ) : (
            <p className="text-xs text-slate-400 text-center py-2">
              {isAr ? "سيتوفر رابط الجلسة قريباً" : "Meeting link will be shared soon"}
            </p>
          )}
        </div>
      </div>
    );
  }

  // link (default)
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer"
      className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-emerald-100 hover:border-emerald-300 hover:bg-emerald-50/30 shadow-sm transition-all group">
      <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
        <ExternalLink className="w-5 h-5 text-emerald-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 truncate group-hover:text-emerald-700 transition-colors">{title}</p>
        {item.url && <p className="text-xs text-slate-400 truncate mt-0.5">{item.url}</p>}
      </div>
      <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors shrink-0" />
    </a>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
const FW_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  nca:     { bg: "bg-blue-600",    text: "text-blue-700",    border: "border-blue-200" },
  sdaia:   { bg: "bg-emerald-600", text: "text-emerald-700", border: "border-emerald-200" },
  iso:     { bg: "bg-orange-500",  text: "text-orange-700",  border: "border-orange-200" },
  sama:    { bg: "bg-rose-600",    text: "text-rose-700",    border: "border-rose-200" },
  ndmo:    { bg: "bg-indigo-600",  text: "text-indigo-700",  border: "border-indigo-200" },
  cscc:    { bg: "bg-violet-600",  text: "text-violet-700",  border: "border-violet-200" },
  pdpl:    { bg: "bg-teal-600",    text: "text-teal-700",    border: "border-teal-200" },
  default: { bg: "bg-[#0F4C81]",   text: "text-[#0F4C81]",   border: "border-blue-200" },
};

export default function FrameworkLearnPage() {
  const { id } = useParams<{ id: string }>();
  const courseId = parseInt(id ?? "0", 10);
  const [, setLocation] = useLocation();
  const { language, isRtl } = useLanguage();
  const { user, isSignedIn, isLoaded } = useUser();
  const isAr = language === "ar";
  const searchStr = useSearch();
  const isPreview = new URLSearchParams(searchStr).get("preview") === "1";
  const isAdmin = isLoaded && (user?.publicMetadata as Record<string, unknown>)?.role === "admin";

  const [activeModuleIdx, setActiveModuleIdx] = useState(0);

  // Fetch the course (with preview mode for admins)
  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ["fw-course", courseId, isPreview],
    queryFn: () => api.getCourseById(courseId, isPreview && isAdmin),
    enabled: !!courseId,
    retry: 1,
  });

  // Fetch access — always fresh
  const { data: access, isLoading: accessLoading } = useQuery({
    queryKey: ["framework-access", courseId],
    queryFn: () => api.getFrameworkAccess(courseId),
    enabled: !!courseId && !!isSignedIn,
    staleTime: 0,
    refetchOnMount: "always",
  });

  // ── Loading state ────────────────────────────────────────────────────────────
  if (!isLoaded || courseLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#0F4C81]" />
        </div>
      </Layout>
    );
  }

  // ── Course not found ─────────────────────────────────────────────────────────
  if (!course) {
    return (
      <Layout>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
          <AlertCircle className="w-12 h-12 text-red-400" />
          <h2 className="text-xl font-bold text-slate-800">
            {isAr ? "الدورة غير موجودة" : "Course not found"}
          </h2>
          <Button variant="outline" onClick={() => setLocation("/my-learning")}>
            {isAr ? "العودة للتعلم" : "Back to My Learning"}
          </Button>
        </div>
      </Layout>
    );
  }

  // ── Access gate ──────────────────────────────────────────────────────────────
  // When payments are disabled every course is free — skip the paywall entirely
  const isPaid = PAYMENTS_ENABLED && course.isPaid && course.price > 0;
  const isRevoked = access?.revoked === true;
  const hasAccess = !isPaid || (access?.hasAccess === true && !isRevoked);
  const isCheckingAccess = isPaid && !!isSignedIn && accessLoading;

  if (isCheckingAccess) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#0F4C81]" />
        </div>
      </Layout>
    );
  }

  // Revocation gate — must come before the general access gate so a revoked user
  // cannot re-enter via the payment flow or any other access source.
  if (isRevoked) {
    const name = isAr ? course.nameAr || course.nameEn : course.nameEn || course.nameAr;
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-red-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center">
            <div className="w-20 h-20 rounded-full bg-red-50 border-2 border-red-100 flex items-center justify-center mx-auto mb-6">
              <ShieldOff className="w-10 h-10 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">
              {isAr ? "تم إلغاء الوصول" : "Access Revoked"}
            </h1>
            <p className="text-slate-500 mb-2 font-medium">{name}</p>
            <p className="text-sm text-slate-400 mb-6">
              {isAr
                ? "تم إلغاء وصولك إلى هذه الدورة من قِبل المسؤول. يرجى التواصل مع الدعم إذا كنت تعتقد أن هذا خطأ."
                : "Your access to this course has been revoked by an administrator. Please contact support if you believe this is an error."}
            </p>
            <Button variant="outline" onClick={() => setLocation("/my-learning")}>
              {isAr ? "← العودة إلى تعلمي" : "← Back to My Learning"}
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  if (!isSignedIn) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-5">
              <Lock className="w-8 h-8 text-[#0F4C81]" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 mb-2">
              {isAr ? "يرجى تسجيل الدخول" : "Sign in to continue"}
            </h1>
            <p className="text-slate-500 text-sm mb-6">
              {isAr ? "سجّل دخولك للوصول إلى هذه الدورة" : "Sign in to access this course"}
            </p>
            <Button className="w-full bg-[#0F4C81] hover:bg-[#0a3a6b]" onClick={() => setLocation("/sign-in")}>
              {isAr ? "تسجيل الدخول" : "Sign In"}
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  if (!hasAccess) {
    const name = isAr ? course.nameAr || course.nameEn : course.nameEn || course.nameAr;
    const priceDisplay = course.isPaid && course.price > 0
      ? new Intl.NumberFormat(isAr ? "ar-SA" : "en-SA", { style: "currency", currency: (course.currency || "SAR").toUpperCase(), minimumFractionDigits: 0 }).format(course.price / 100)
      : null;
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-5">
              <Lock className="w-8 h-8 text-[#0F4C81]" />
            </div>
            <h1 className="text-xl font-bold text-slate-800 mb-1">
              {isAr ? "وصول محدود" : "Access Required"}
            </h1>
            <p className="text-slate-600 font-medium mb-1">{name}</p>
            {priceDisplay && <p className="text-2xl font-black text-[#0F4C81] mb-5">{priceDisplay}</p>}
            <div className="flex flex-col gap-2 text-sm text-slate-500 mb-6">
              {[
                isAr ? "يجب الاشتراك أو الحجز للوصول" : "Enrollment or booking required",
                isAr ? "وصول فوري بعد الدفع" : "Instant access after payment",
                isAr ? "شهادة إتمام معتمدة" : "Certificate of completion included",
              ].map((t, i) => (
                <div key={i} className="flex items-center gap-2 justify-center">
                  <ShieldCheck className="w-4 h-4 text-green-500 shrink-0" />
                  <span>{t}</span>
                </div>
              ))}
            </div>
            <Button className="w-full bg-[#0F4C81] hover:bg-[#0a3a6b] mb-3"
              onClick={() => setLocation(`/frameworks?open=${courseId}`)}>
              {isAr ? "عرض خيارات الاشتراك" : "View Enrollment Options"}
            </Button>
            <button onClick={() => setLocation("/my-learning")}
              className="text-sm text-slate-400 hover:text-slate-600 underline">
              {isAr ? "← العودة" : "← Back to My Learning"}
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  // ── Full learning experience ─────────────────────────────────────────────────
  const modules = course.modules ?? [];
  const fwKey = (course.framework ?? "").toLowerCase();
  const fwColor = FW_COLORS[fwKey] ?? FW_COLORS.default;
  const courseName = isAr ? course.nameAr || course.nameEn : course.nameEn || course.nameAr;
  const activeModule = modules[activeModuleIdx] ?? null;
  const contentItems = activeModule?.contentItems ?? [];

  return (
    <Layout>
      <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-slate-50">

        {/* ── Top bar ── */}
        <div className="sticky top-16 z-30 bg-white border-b border-slate-100 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setLocation("/my-learning")}
              className="flex items-center gap-1.5 text-slate-500 hover:text-slate-800 text-sm transition-colors group"
            >
              {isRtl
                ? <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                : <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />}
              {isAr ? "تعلّمي" : "My Learning"}
            </button>
            <span className="text-slate-200">/</span>
            <span className="text-sm font-medium text-slate-700 truncate max-w-[200px] sm:max-w-none">{courseName}</span>
            <span className={`ms-auto hidden sm:inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${fwColor.text} ${fwColor.border} bg-white`}>
              <ShieldCheck className="w-3 h-3" />
              {(course.framework ?? "").toUpperCase()}
            </span>
          </div>
        </div>

        {/* Preview mode banner */}
        {isPreview && isAdmin && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5">
            <div className="max-w-7xl mx-auto flex items-center gap-2 text-amber-800">
              <Eye className="w-4 h-4 shrink-0" />
              <span className="text-xs font-semibold">
                {isAr
                  ? `معاينة المسؤول — هذه الدورة ${course.isPublished ? "منشورة" : "غير منشورة"} (الحالة: ${course.status ?? "مسودة"}).`
                  : `Admin Preview — This course is ${course.isPublished ? "published" : "unpublished"} (status: ${course.status ?? "draft"}).`}
              </span>
              <button
                onClick={() => window.history.back()}
                className="ms-auto text-xs underline text-amber-700 hover:text-amber-900"
              >
                {isAr ? "رجوع للإدارة" : "Back to Admin"}
              </button>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex gap-8 items-start">

            {/* ── Sidebar: module list ── */}
            <aside className="hidden lg:block w-72 shrink-0 sticky top-36">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className={`${fwColor.bg} px-4 py-4`}>
                  <div className="flex items-center gap-2 mb-1">
                    <GraduationCap className="w-4 h-4 text-white/80" />
                    <span className="text-xs font-bold text-white/80 uppercase tracking-wider">
                      {isAr ? "محاور الدورة" : "Course Modules"}
                    </span>
                  </div>
                  <p className="text-white font-bold text-sm leading-snug">{courseName}</p>
                </div>

                {/* Course meta */}
                <div className="flex items-center gap-4 px-4 py-3 border-b border-slate-100 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{course.duration}</span>
                  <span className="flex items-center gap-1"><Layers className="w-3.5 h-3.5" />{modules.length} {isAr ? "محاور" : "modules"}</span>
                </div>

                {/* Module list */}
                {modules.length === 0 ? (
                  <div className="p-4 text-center text-slate-400 text-sm">
                    {isAr ? "لا توجد محاور بعد" : "No modules yet"}
                  </div>
                ) : (
                  <nav className="py-2">
                    {modules.map((mod, idx) => {
                      const modName = isAr ? mod.titleAr || mod.titleEn : mod.titleEn || mod.titleAr;
                      const itemCount = (mod.contentItems ?? []).length;
                      const isActive = idx === activeModuleIdx;
                      return (
                        <button
                          key={mod.id ?? idx}
                          onClick={() => setActiveModuleIdx(idx)}
                          className={`w-full text-start px-4 py-3 flex items-start gap-3 transition-colors border-l-2 ${isRtl ? "border-l-0 border-r-2" : ""} ${isActive ? `border-current ${fwColor.text} bg-blue-50/50` : "border-transparent text-slate-600 hover:bg-slate-50"}`}
                        >
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${isActive ? `${fwColor.bg} text-white` : "bg-slate-100 text-slate-500"}`}>
                            {idx + 1}
                          </span>
                          <span className="flex-1 min-w-0">
                            <span className={`text-sm font-medium block leading-snug ${isActive ? fwColor.text : ""}`}>{modName}</span>
                            <span className="text-xs text-slate-400 mt-0.5 block">{itemCount} {isAr ? "عنصر" : "items"}</span>
                          </span>
                          {isActive && <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${fwColor.text}`} />}
                        </button>
                      );
                    })}
                  </nav>
                )}
              </div>
            </aside>

            {/* ── Main content area ── */}
            <main className="flex-1 min-w-0 space-y-6">

              {/* Mobile module selector */}
              <div className="lg:hidden bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                <div className={`${fwColor.bg} px-4 py-3`}>
                  <p className="text-white font-bold text-sm">{isAr ? "اختر المحور" : "Select Module"}</p>
                </div>
                <div className="divide-y divide-slate-100">
                  {modules.map((mod, idx) => {
                    const modName = isAr ? mod.titleAr || mod.titleEn : mod.titleEn || mod.titleAr;
                    const isActive = idx === activeModuleIdx;
                    return (
                      <button key={mod.id ?? idx} onClick={() => setActiveModuleIdx(idx)}
                        className={`w-full text-start px-4 py-3 flex items-center gap-3 transition-colors ${isActive ? "bg-blue-50/50" : "hover:bg-slate-50"}`}>
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${isActive ? `${fwColor.bg} text-white` : "bg-slate-100 text-slate-500"}`}>
                          {idx + 1}
                        </span>
                        <span className={`text-sm font-medium flex-1 ${isActive ? fwColor.text : "text-slate-700"}`}>{modName}</span>
                        {isActive && <ChevronDown className={`w-4 h-4 ${fwColor.text}`} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active module content */}
              {!activeModule ? (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
                  <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 font-medium">
                    {isAr ? "لا توجد محاور في هذه الدورة بعد" : "No modules in this course yet"}
                  </p>
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeModuleIdx}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >
                    {/* Module header */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-6 py-5">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${fwColor.bg} text-white`}>
                          {isAr ? `المحور ${activeModuleIdx + 1}` : `Module ${activeModuleIdx + 1}`}
                        </span>
                        <span className="text-xs text-slate-400">
                          {contentItems.length} {isAr ? "عنصر" : "items"}
                        </span>
                      </div>
                      <h2 className="text-xl font-bold text-slate-900">
                        {isAr
                          ? activeModule.titleAr || activeModule.titleEn
                          : activeModule.titleEn || activeModule.titleAr}
                      </h2>
                      {(isAr ? activeModule.descAr : activeModule.descEn) && (
                        <p className="text-sm text-slate-500 mt-1">
                          {isAr ? activeModule.descAr : activeModule.descEn}
                        </p>
                      )}
                    </div>

                    {/* Content items */}
                    {contentItems.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-10 text-center">
                        <Layers className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                        <p className="text-slate-400 text-sm">
                          {isAr ? "لا يوجد محتوى في هذا المحور بعد" : "No content in this module yet"}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {contentItems.map((item) => (
                          <ContentItemViewer key={item.id} item={item} isAr={isAr} />
                        ))}
                      </div>
                    )}

                    {/* Module navigation */}
                    <div className="flex items-center justify-between gap-4 pt-2">
                      <Button
                        variant="outline"
                        className="rounded-xl gap-2 text-sm"
                        disabled={activeModuleIdx === 0}
                        onClick={() => setActiveModuleIdx(i => i - 1)}
                      >
                        {isRtl
                          ? <><ArrowRight className="w-4 h-4" />{isAr ? "المحور السابق" : "Previous"}</>
                          : <><ArrowLeft className="w-4 h-4" />{isAr ? "المحور السابق" : "Previous"}</>}
                      </Button>
                      <span className="text-xs text-slate-400">
                        {activeModuleIdx + 1} / {modules.length}
                      </span>
                      <Button
                        className={`rounded-xl gap-2 text-sm ${fwColor.bg} hover:opacity-90 text-white`}
                        disabled={activeModuleIdx === modules.length - 1}
                        onClick={() => setActiveModuleIdx(i => i + 1)}
                      >
                        {isRtl
                          ? <>{isAr ? "المحور التالي" : "Next"}<ArrowLeft className="w-4 h-4" /></>
                          : <>{isAr ? "المحور التالي" : "Next"}<ArrowRight className="w-4 h-4" /></>}
                      </Button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}
            </main>
          </div>
        </div>
      </div>
    </Layout>
  );
}
