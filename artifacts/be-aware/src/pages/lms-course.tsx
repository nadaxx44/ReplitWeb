import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { PAYMENTS_ENABLED } from "@/lib/config";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { api, LmsQuizResult } from "@/lib/api";
import {
  GraduationCap, Play, CheckCircle2, XCircle, Clock, Trophy,
  ArrowLeft, ArrowRight, Download, AlertCircle, RefreshCw,
  BookOpen, Target, Award, ChevronRight, Loader2, Layers,
  Lock, CreditCard, ShieldCheck, Tag, CheckCheck, ClipboardList, ExternalLink, ShieldOff,
} from "lucide-react";

const fade = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

function getYouTubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([^?&/]+)/);
  return m ? m[1] : null;
}

function CertificatePrint({
  courseName, userName, completedAt, token,
}: { courseName: string; userName: string; completedAt: string; token: string }) {
  const handlePrint = () => {
    const date = new Date(completedAt).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Certificate</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
  body { margin:0; font-family:'Inter',sans-serif; background:#fff; }
  .page { width:900px; margin:40px auto; padding:60px; border:6px solid #0F4C81; border-radius:20px; text-align:center; position:relative; }
  .logo { font-size:28px; font-weight:900; color:#0F4C81; letter-spacing:-1px; margin-bottom:8px; }
  .sub { font-size:13px; color:#64748b; margin-bottom:40px; }
  .cert-title { font-size:14px; text-transform:uppercase; letter-spacing:4px; color:#64748b; margin-bottom:16px; }
  .recipient { font-size:42px; font-weight:900; color:#0F4C81; margin:0 0 24px 0; border-bottom:3px solid #0F4C81; padding-bottom:16px; display:inline-block; }
  .course { font-size:22px; font-weight:700; color:#1e293b; margin:24px 0; }
  .date { font-size:15px; color:#64748b; margin:8px 0 40px; }
  .token { font-size:11px; color:#94a3b8; margin-top:40px; }
  .badge { display:inline-block; background:#0F4C81; color:#fff; padding:8px 24px; border-radius:40px; font-size:13px; font-weight:700; margin-bottom:24px; }
  @media print { .no-print { display:none; } }
</style></head><body>
<div class="page">
  <div class="logo">BeAware Cybersecurity</div>
  <div class="sub">كن نبيه للأمن السيبراني • Cybersecurity Awareness Platform</div>
  <div class="badge">Certificate of Completion</div>
  <p class="cert-title">This certifies that</p>
  <div class="recipient">${userName}</div>
  <p class="course">has successfully completed</p>
  <p style="font-size:26px;font-weight:700;color:#0F4C81;margin:0 0 8px">${courseName}</p>
  <p class="date">Completed on ${date}</p>
  <p class="token">Certificate ID: ${token}</p>
  <p class="no-print" style="margin-top:32px"><button onclick="window.print()" style="background:#0F4C81;color:#fff;border:none;padding:12px 32px;border-radius:40px;font-size:15px;font-weight:700;cursor:pointer;">Print / Download PDF</button></p>
</div></body></html>`;
    const w = window.open("", "_blank");
    if (w) { w.document.write(html); w.document.close(); }
  };

  return (
    <button
      onClick={handlePrint}
      className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold px-6 py-3 rounded-full transition-colors"
    >
      <Download className="w-4 h-4" />
      Download Certificate
    </button>
  );
}

export default function LmsCoursePage() {
  const { id } = useParams<{ id: string }>();
  const courseId = parseInt(id ?? "0", 10);
  const [, setLocation] = useLocation();
  const { language, isRtl } = useLanguage();
  const { user, isSignedIn } = useUser();
  const { toast } = useToast();
  const qc = useQueryClient();
  const isAr = language === "ar";

  const [videoWatched, setVideoWatched] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizResult, setQuizResult] = useState<LmsQuizResult | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [surveyJustOpened, setSurveyJustOpened] = useState(false);

  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ["lms-course", courseId],
    queryFn: () => api.getLmsCourse(courseId),
    enabled: !!courseId,
  });

  const { data: progress, isLoading: progressLoading } = useQuery({
    queryKey: ["lms-progress", courseId],
    queryFn: () => api.getLmsMyCourseProgress(courseId),
    enabled: !!courseId && !!isSignedIn,
    staleTime: 30 * 1000,
  });

  const { data: paymentStatus, isLoading: paymentLoading } = useQuery({
    queryKey: ["payment-status", "lms_course", courseId],
    queryFn: () => api.getPaymentStatus("lms_course", courseId),
    enabled: !!courseId && !!isSignedIn && !!course?.isPaid,
    staleTime: 0,
  });

  const { data: surveyStatus, refetch: refetchSurveyStatus } = useQuery({
    queryKey: ["lms-post-survey-status", courseId],
    queryFn: () => api.getLmsPostSurveyStatus(courseId),
    enabled: !!courseId && !!isSignedIn && !!course?.postCourseSurveyId,
    staleTime: 30 * 1000,
  });

  const [paymentPending, setPaymentPending] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponValidating, setCouponValidating] = useState(false);
  const [couponResult, setCouponResult] = useState<{ valid: boolean; discountAmount: number; discountType: string; value: number; finalAmount: number; code: string } | null>(null);

  const handleValidateCoupon = async () => {
    if (!couponCode.trim() || !course) return;
    setCouponValidating(true);
    try {
      const res = await api.validateCoupon({ code: couponCode.trim(), lmsCourseId: courseId, amount: course.price });
      setCouponResult(res);
      if (res.valid) {
        toast({ title: isAr ? "كود الخصم صالح" : "Coupon applied!", description: isAr ? `خصم ${(res.discountAmount / 100).toFixed(2)} ر.س` : `Discount: ${(res.discountAmount / 100).toFixed(2)} SAR` });
      } else {
        toast({ title: isAr ? "كود غير صالح" : "Invalid coupon", variant: "destructive" });
      }
    } catch (e: unknown) {
      toast({ title: (e as Error).message, variant: "destructive" });
      setCouponResult(null);
    } finally {
      setCouponValidating(false);
    }
  };

  const paymentMut = useMutation({
    mutationFn: () => api.createPaymentSession({
      type: "lms_course",
      referenceId: courseId,
      amount: couponResult?.valid ? couponResult.finalAmount : course!.price,
      currency: course!.currency,
      productName: isAr && course!.titleAr ? course!.titleAr : course!.titleEn,
      productDescription: isAr && course!.descAr ? course!.descAr : course!.descEn,
      couponCode: couponResult?.valid ? couponResult.code : undefined,
    }),
    onSuccess: (data) => { window.location.href = data.checkoutUrl; },
    onError: (err: Error) => { toast({ title: "Payment Error", description: err.message, variant: "destructive" }); setPaymentPending(false); },
  });

  const videoProgressMut = useMutation({
    mutationFn: (pct: number) => api.updateLmsVideoProgress(courseId, pct),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["lms-progress", courseId] }),
  });

  const quizMut = useMutation({
    mutationFn: (answers: number[]) => api.submitLmsQuiz(courseId, answers),
    onSuccess: (result) => {
      setQuizResult(result);
      qc.invalidateQueries({ queryKey: ["lms-progress", courseId] });
      if (result.passed) {
        toast({ title: isAr ? "تهانينا! اجتزت الاختبار" : "Congratulations! You passed!", description: isAr ? `حصلت على ${result.score}%` : `You scored ${result.score}%` });
      } else {
        toast({ title: isAr ? "لم تجتز الاختبار" : "Not quite there", description: isAr ? `نتيجتك: ${result.score}% — الحد الأدنى: ${result.passingScore}%` : `Score: ${result.score}% — Required: ${result.passingScore}%`, variant: "destructive" });
      }
    },
    onError: (err: Error) => {
      toast({ title: isAr ? "خطأ" : "Error", description: err.message, variant: "destructive" });
    },
  });

  const handleMarkWatched = () => {
    setVideoWatched(true);
    if (isSignedIn) {
      videoProgressMut.mutate(100);
    }
    // Only show quiz if quiz is enabled and mode requires it
    if (course && course.quizEnabled && course.completionMode !== "video_only") {
      setShowQuiz(true);
    }
  };

  const handleAnswerSelect = (qIdx: number, optIdx: number) => {
    if (quizResult) return;
    setSelectedAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmitQuiz = () => {
    if (!course) return;
    const answers = course.questions.map((_, i) => selectedAnswers[i] ?? -1);
    quizMut.mutate(answers);
  };

  const handleRetry = () => {
    setQuizResult(null);
    setSelectedAnswers({});
  };

  if (courseLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!course) {
    return (
      <Layout>
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center">
          <AlertCircle className="w-12 h-12 text-red-400" />
          <h2 className="text-xl font-bold">{isAr ? "الدورة غير موجودة" : "Course not found"}</h2>
          <Button variant="outline" onClick={() => setLocation("/knowledge-hub")}>{isAr ? "العودة" : "Go back"}</Button>
        </div>
      </Layout>
    );
  }

  // ── Revocation gate — checked before payment gate ───────────────────────────
  // If the backend returns revoked: true, the user's access has been explicitly
  // revoked by an admin. This takes full priority over payment status.
  if (course.isPaid && paymentStatus?.revoked === true) {
    const title = isAr && course.titleAr ? course.titleAr : course.titleEn;
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-red-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl p-10 max-w-lg w-full text-center">
            <div className="w-20 h-20 rounded-full bg-red-50 border-2 border-red-100 flex items-center justify-center mx-auto mb-6">
              <ShieldOff className="w-10 h-10 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">
              {isAr ? "تم إلغاء الوصول" : "Access Revoked"}
            </h1>
            <p className="text-slate-500 mb-2 font-medium">{title}</p>
            <p className="text-sm text-slate-400 mb-6">
              {isAr
                ? "تم إلغاء وصولك إلى هذه الدورة من قِبل المسؤول. يرجى التواصل مع الدعم إذا كنت تعتقد أن هذا خطأ."
                : "Your access to this course has been revoked by an administrator. Please contact support if you believe this is an error."}
            </p>
            <button
              onClick={() => setLocation("/my-learning")}
              className="text-sm text-slate-400 hover:text-slate-600 underline"
            >
              {isAr ? "← العودة إلى تعلمي" : "← Back to My Learning"}
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  // ── Payment gate ────────────────────────────────────────────────────────────
  // When payments are disabled every course is treated as free
  const isPaidCourse = PAYMENTS_ENABLED && course.isPaid && course.price > 0;
  const hasPaid = !PAYMENTS_ENABLED || (paymentStatus?.paid ?? false);
  const priceDisplay = isPaidCourse
    ? new Intl.NumberFormat(isAr ? "ar-SA" : "en-SA", { style: "currency", currency: course.currency.toUpperCase(), minimumFractionDigits: 0 })
        .format(course.price / 100)
    : null;

  if (isPaidCourse && !hasPaid && (paymentLoading || !isSignedIn)) {
    const title = isAr && course.titleAr ? course.titleAr : course.titleEn;
    const desc  = isAr && course.descAr  ? course.descAr  : course.descEn;
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl p-10 max-w-lg w-full text-center">
            <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-6">
              <Lock className="w-10 h-10 text-[#0F4C81]" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">{isAr ? "هذه الدورة مدفوعة" : "Premium Course"}</h1>
            <p className="text-slate-500 mb-4">{title}</p>
            <p className="text-slate-400 text-sm mb-6 line-clamp-2">{desc}</p>
            {priceDisplay && (
              <div className="text-3xl font-black text-[#0F4C81] mb-6">{priceDisplay}</div>
            )}
            {paymentLoading ? (
              <div className="flex items-center justify-center gap-2 text-slate-500 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" /> {isAr ? "جارٍ التحقق..." : "Checking status…"}
              </div>
            ) : !isSignedIn ? (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-slate-500 mb-2">{isAr ? "يرجى تسجيل الدخول للمتابعة" : "Please sign in to enroll in this course"}</p>
                <Button className="w-full bg-[#0F4C81] hover:bg-[#0d3f6e]" onClick={() => setLocation("/sign-in")}>
                  {isAr ? "تسجيل الدخول" : "Sign In to Enroll"}
                </Button>
              </div>
            ) : null}
            <button
              onClick={() => setLocation("/lms")}
              className="mt-4 text-sm text-slate-400 hover:text-slate-600 underline"
            >
              {isAr ? "← العودة إلى الدورات" : "← Back to Courses"}
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  if (isPaidCourse && !hasPaid && isSignedIn) {
    const title = isAr && course.titleAr ? course.titleAr : course.titleEn;
    const desc  = isAr && course.descAr  ? course.descAr  : course.descEn;
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl p-10 max-w-lg w-full text-center">
            <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-6">
              <Lock className="w-10 h-10 text-[#0F4C81]" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">{isAr ? "احصل على وصول كامل" : "Unlock Full Access"}</h1>
            <p className="text-slate-500 mb-1 font-medium">{title}</p>
            <p className="text-slate-400 text-sm mb-4 line-clamp-2">{desc}</p>
            {priceDisplay && (
              <div className="text-3xl font-black text-[#0F4C81] mb-2">{priceDisplay}</div>
            )}
            {couponResult?.valid && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2 mb-4 text-sm text-emerald-700 font-semibold">
                <CheckCheck className="w-4 h-4 inline me-1.5" />
                {isAr ? "خصم" : "Discount"}: -{(couponResult.discountAmount / 100).toFixed(2)} SAR →{" "}
                <span className="text-[#0F4C81]">{(couponResult.finalAmount / 100).toFixed(2)} SAR</span>
              </div>
            )}
            {/* Coupon Input */}
            <div className="flex gap-2 mb-4">
              <Input
                value={couponCode}
                onChange={e => { setCouponCode(e.target.value.toUpperCase()); if (couponResult) setCouponResult(null); }}
                placeholder={isAr ? "كود الخصم (اختياري)" : "Coupon code (optional)"}
                className="rounded-xl text-sm border-slate-200"
                onKeyDown={e => e.key === "Enter" && handleValidateCoupon()}
                disabled={couponResult?.valid}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleValidateCoupon}
                disabled={!couponCode.trim() || couponValidating || couponResult?.valid}
                className="rounded-xl border-slate-200 shrink-0"
              >
                {couponValidating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Tag className="w-3.5 h-3.5" />}
                {isAr ? "تطبيق" : "Apply"}
              </Button>
              {couponResult?.valid && (
                <Button type="button" variant="ghost" size="sm" onClick={() => { setCouponCode(""); setCouponResult(null); }} className="rounded-xl shrink-0 text-slate-400">
                  <span className="text-xs">{isAr ? "إزالة" : "Remove"}</span>
                </Button>
              )}
            </div>
            <div className="flex flex-col gap-2 text-sm text-slate-500 mb-6">
              {[
                isAr ? "وصول فوري بعد الدفع" : "Instant access after payment",
                isAr ? "شهادة إتمام معتمدة" : "Certificate of completion",
                isAr ? "تعلّم بالسرعة التي تناسبك" : "Learn at your own pace",
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 justify-center">
                  <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <Button
              className="w-full bg-[#0F4C81] hover:bg-[#0d3f6e] py-6 text-base font-semibold"
              onClick={() => { setPaymentPending(true); paymentMut.mutate(); }}
              disabled={paymentMut.isPending || paymentPending}
            >
              {paymentMut.isPending || paymentPending ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {isAr ? "جارٍ التوجيه…" : "Redirecting…"}</>
              ) : (
                <><CreditCard className="w-4 h-4 mr-2" /> {isAr ? "ادفع وابدأ التعلم" : `Pay ${couponResult?.valid ? `${(couponResult.finalAmount / 100).toFixed(2)} SAR` : priceDisplay} & Start Learning`}</>
              )}
            </Button>
            <button
              onClick={() => setLocation("/lms")}
              className="mt-4 text-sm text-slate-400 hover:text-slate-600 underline"
            >
              {isAr ? "← العودة إلى الدورات" : "← Back to Courses"}
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const title = isAr && course.titleAr ? course.titleAr : course.titleEn;
  const desc = isAr && course.descAr ? course.descAr : course.descEn;
  const youtubeId = course.videoProvider === "youtube" ? getYouTubeId(course.videoUrl) : null;

  // Derive completion mode flags
  const mode = course.completionMode ?? "video_quiz";
  const isVideoOnly = mode === "video_only" || !course.quizEnabled;
  const isMultiModule = mode === "multi_module";
  const quizEnabled = course.quizEnabled && !isVideoOnly;
  const certEnabled = course.certificateEnabled;

  const alreadyPassed = progress?.passed || quizResult?.passed;
  const certToken = certEnabled ? (progress?.certificateToken || quizResult?.certificateToken) : null;
  const attemptsLeft = Math.max(0, course.maxAttempts - (progress?.quizAttempts ?? 0));
  const videoProgress = progress?.videoProgress ?? 0;

  const isVideoWatched = videoWatched || videoProgress >= 100;
  const canTakeQuiz = isVideoWatched && isSignedIn && quizEnabled;
  const questionsAnswered = Object.keys(selectedAnswers).length;
  const allAnswered = course.questions.length > 0 && questionsAnswered === course.questions.length;

  const hasSurvey = !!course.postCourseSurveyId;
  const surveyStepdone = hasSurvey && !!surveyStatus?.submitted;

  // Step indicator config based on mode
  const steps = isVideoOnly
    ? [
        { label: isAr ? "الفيديو" : "Video", icon: Play, done: isVideoWatched },
        { label: isAr ? "الإتمام" : "Complete", icon: CheckCircle2, done: alreadyPassed },
        ...(hasSurvey ? [{ label: isAr ? "الاستبيان" : "Survey", icon: ClipboardList, done: surveyStepdone }] : []),
        ...(certEnabled ? [{ label: isAr ? "الشهادة" : "Certificate", icon: Award, done: !!certToken }] : []),
      ]
    : isMultiModule
    ? [
        { label: isAr ? "الوحدات" : "Modules", icon: Layers, done: isVideoWatched },
        ...(quizEnabled ? [{ label: isAr ? "الاختبار" : "Final Quiz", icon: Target, done: alreadyPassed }] : []),
        { label: isAr ? "الإتمام" : "Complete", icon: CheckCircle2, done: alreadyPassed },
        ...(hasSurvey ? [{ label: isAr ? "الاستبيان" : "Survey", icon: ClipboardList, done: surveyStepdone }] : []),
        ...(certEnabled ? [{ label: isAr ? "الشهادة" : "Certificate", icon: Award, done: !!certToken }] : []),
      ]
    : [
        { label: isAr ? "الفيديو" : "Video", icon: Play, done: isVideoWatched },
        { label: isAr ? "الاختبار" : "Quiz", icon: Target, done: alreadyPassed },
        ...(hasSurvey ? [{ label: isAr ? "الاستبيان" : "Survey", icon: ClipboardList, done: surveyStepdone }] : []),
        ...(certEnabled ? [{ label: isAr ? "الشهادة" : "Certificate", icon: Award, done: !!certToken }] : []),
      ];

  return (
    <Layout>
      <div dir={isRtl ? "rtl" : "ltr"}>

        {/* Hero */}
        <section className="pt-28 pb-12 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setLocation("/knowledge-hub")}
              className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors group"
            >
              {isRtl ? <ArrowRight className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> : <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />}
              {isAr ? "العودة إلى مركز المعرفة السيبراني" : "Back to Cyber Knowledge Hub"}
            </button>
            <motion.div initial="hidden" animate="visible" variants={fade}>
              <div className="inline-flex items-center gap-2 bg-primary/20 text-primary px-3 py-1.5 rounded-full text-xs font-semibold mb-4">
                <GraduationCap className="w-3.5 h-3.5" />
                {isAr ? "دورة تدريبية" : "Training Course"}
                {isMultiModule && <span className="ms-1 opacity-70">• {isAr ? "متعدد الوحدات" : "Multi-Module"}</span>}
              </div>
              <h1 className="text-2xl md:text-4xl font-bold font-display mb-4">{title}</h1>
              <p className="text-slate-400 max-w-2xl text-base mb-6">{desc}</p>
              <div className="flex flex-wrap gap-4 text-sm text-slate-300">
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-primary" />{course.estimatedMinutes} {isAr ? "دقيقة" : "min"}</span>
                {quizEnabled && (
                  <span className="flex items-center gap-1.5"><Target className="w-4 h-4 text-amber-400" />{isAr ? `نسبة النجاح: ${course.passingScore}%` : `Pass: ${course.passingScore}%`}</span>
                )}
                {quizEnabled && course.questions.length > 0 && (
                  <span className="flex items-center gap-1.5"><BookOpen className="w-4 h-4 text-teal-400" />{course.questions.length} {isAr ? "سؤال" : "questions"}</span>
                )}
                {quizEnabled && course.maxAttempts > 0 && (
                  <span className="flex items-center gap-1.5"><RefreshCw className="w-4 h-4 text-slate-400" />{isAr ? `${course.maxAttempts} محاولات` : `${course.maxAttempts} attempts`}</span>
                )}
                {isVideoOnly && (
                  <span className="flex items-center gap-1.5 text-green-400"><CheckCircle2 className="w-4 h-4" />{isAr ? "إتمام بالمشاهدة" : "Complete by watching"}</span>
                )}
                {certEnabled && (
                  <span className="flex items-center gap-1.5 text-amber-300"><Award className="w-4 h-4" />{isAr ? "شهادة إتمام" : "Certificate included"}</span>
                )}
              </div>
            </motion.div>
          </div>
        </section>

        {/* Progress step indicator */}
        {isSignedIn && !progressLoading && (
          <div className="bg-white border-b border-slate-100">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
              <div className="flex items-center gap-3 text-sm flex-wrap">
                {steps.map((step, i) => (
                  <div key={i} className="flex items-center gap-2">
                    {i > 0 && <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />}
                    <span className={`flex items-center gap-1.5 font-medium ${step.done ? "text-green-600" : "text-slate-400"}`}>
                      {step.done ? <CheckCircle2 className="w-4 h-4" /> : <step.icon className="w-4 h-4" />}
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <section className="py-12 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

            {/* Video */}
            {course.videoUrl && (
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade}>
                <Card className="overflow-hidden border-border shadow-sm">
                  <div className="aspect-video bg-black">
                    {youtubeId ? (
                      <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                        title={title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <video className="w-full h-full" controls src={course.videoUrl} />
                    )}
                  </div>
                  <CardContent className="p-5">
                    {!isVideoWatched ? (
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 justify-between">
                        <p className="text-sm text-muted-foreground">
                          {isVideoOnly
                            ? (isAr ? "شاهد الفيديو بالكامل ثم قم بتأكيد المشاهدة لإتمام الدورة" : "Watch the full video then confirm to complete the course")
                            : (isAr ? "شاهد الفيديو ثم قم بتأكيد المشاهدة للانتقال إلى الاختبار" : "Watch the video above, then confirm to proceed to the quiz")}
                        </p>
                        <Button onClick={handleMarkWatched} className="rounded-full shrink-0 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" />
                          {isAr ? "تأكيد المشاهدة" : "Mark as Watched"}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-green-600 text-sm font-semibold">
                        <CheckCircle2 className="w-4 h-4" />
                        {isAr ? "تمت مشاهدة الفيديو" : "Video watched"}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Completion/Certificate Banner — shows for all modes */}
            <AnimatePresence>
              {alreadyPassed && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-4"
                >
                  <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                    <Trophy className="w-7 h-7 text-amber-600" />
                  </div>
                  <div className="flex-1 text-center sm:text-start">
                    <h3 className="font-bold text-lg text-amber-900 mb-1">
                      {isAr ? "أتممت الدورة بنجاح!" : "Course Completed!"}
                    </h3>
                    <p className="text-amber-700 text-sm">
                      {isVideoOnly
                        ? (isAr ? "أتممت مشاهدة الدورة التدريبية" : "You've completed the course video")
                        : (isAr ? `حصلت على ${progress?.lastScore ?? quizResult?.score}% في الاختبار` : `You scored ${progress?.lastScore ?? quizResult?.score}% on the quiz`)}
                    </p>
                  </div>
                  {certEnabled && certToken && (
                    <CertificatePrint
                      courseName={title}
                      userName={user?.fullName ?? user?.firstName ?? "Learner"}
                      completedAt={progress?.completedAt ?? new Date().toISOString()}
                      token={certToken}
                    />
                  )}
                  {certEnabled && !certToken && (
                    <div className="text-sm text-amber-600 italic">
                      {isAr ? "جارٍ إعداد الشهادة…" : "Certificate being prepared…"}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Post-course survey card — shown after course is passed */}
            <AnimatePresence>
              {alreadyPassed && hasSurvey && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Card className={`border-2 ${surveyStepdone ? "border-green-200 bg-green-50/40" : "border-primary/30 bg-primary/5"}`}>
                    <CardContent className="p-5 flex flex-col sm:flex-row items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${surveyStepdone ? "bg-green-100" : "bg-primary/10"}`}>
                        {surveyStepdone
                          ? <CheckCheck className="w-6 h-6 text-green-600" />
                          : <ClipboardList className="w-6 h-6 text-primary" />}
                      </div>
                      <div className="flex-1 text-center sm:text-start">
                        <p className="font-semibold text-sm">
                          {surveyStepdone
                            ? (isAr ? "شكراً! لقد أكملت الاستبيان" : "Thank you! You completed the survey")
                            : (isAr ? "شارك برأيك — أكمل الاستبيان" : "Share your feedback — complete the survey")}
                        </p>
                        {!surveyStepdone && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {isAr ? "استبيان قصير لتحسين تجربة التعلم" : "A short survey to improve your learning experience"}
                          </p>
                        )}
                      </div>
                      {!surveyStepdone && (
                        <a
                          href={`/survey/${course.postCourseSurveyId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            setSurveyJustOpened(true);
                            setTimeout(() => refetchSurveyStatus(), 5000);
                          }}
                          className="inline-flex items-center gap-2 bg-primary text-white rounded-full px-4 py-2 text-sm font-medium hover:bg-primary/90 transition-colors shrink-0"
                        >
                          {isAr ? "بدء الاستبيان" : "Start Survey"}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Video-only completion message when video just watched but not signed in */}
            {isVideoOnly && isVideoWatched && !alreadyPassed && !isSignedIn && (
              <motion.div initial="hidden" animate="visible" variants={fade}>
                <Card className="border-blue-100 bg-blue-50/50">
                  <CardContent className="p-6 text-center">
                    <GraduationCap className="w-10 h-10 text-primary/40 mx-auto mb-3" />
                    <p className="text-muted-foreground mb-4">
                      {isAr ? "سجّل دخولك لحفظ إتمامك وإصدار الشهادة" : "Sign in to save your completion and earn a certificate"}
                    </p>
                    <Button onClick={() => setLocation("/sign-in")} className="rounded-full">{isAr ? "تسجيل الدخول" : "Sign in"}</Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Quiz Section — only for video_quiz and multi_module with quiz enabled */}
            {quizEnabled && course.questions.length > 0 && (
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fade}>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Target className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold font-display">
                      {isMultiModule ? (isAr ? "الاختبار الختامي" : "Final Quiz") : (isAr ? "اختبار الدورة" : "Course Quiz")}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {isAr ? `${course.questions.length} سؤال — نسبة النجاح: ${course.passingScore}%` : `${course.questions.length} questions — Pass at ${course.passingScore}%`}
                    </p>
                  </div>
                </div>

                {!isSignedIn ? (
                  <Card className="border-dashed border-2 border-slate-200">
                    <CardContent className="p-8 text-center">
                      <GraduationCap className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                      <p className="text-muted-foreground mb-4">{isAr ? "يجب تسجيل الدخول لأداء الاختبار والحصول على الشهادة" : "Sign in to take the quiz and earn your certificate"}</p>
                      <Button onClick={() => setLocation("/sign-in")} className="rounded-full">{isAr ? "تسجيل الدخول" : "Sign in"}</Button>
                    </CardContent>
                  </Card>
                ) : !canTakeQuiz ? (
                  <Card className="border-dashed border-2 border-slate-200">
                    <CardContent className="p-8 text-center">
                      <Play className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
                      <p className="text-muted-foreground">{isAr ? "شاهد الفيديو أولاً ثم قم بتأكيد المشاهدة للوصول إلى الاختبار" : "Watch the video first, then confirm to unlock the quiz"}</p>
                    </CardContent>
                  </Card>
                ) : alreadyPassed ? (
                  <Card className="border-green-200 bg-green-50/50">
                    <CardContent className="p-6 text-center">
                      <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-3" />
                      <p className="font-semibold text-green-700">{isAr ? "لقد اجتزت هذا الاختبار بنجاح" : "You've already passed this quiz"}</p>
                    </CardContent>
                  </Card>
                ) : attemptsLeft === 0 ? (
                  <Card className="border-red-200 bg-red-50/50">
                    <CardContent className="p-6 text-center">
                      <XCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
                      <p className="font-semibold text-red-700">{isAr ? "لقد استنفدت جميع محاولاتك" : "You've used all your attempts"}</p>
                      <p className="text-sm text-red-500 mt-1">{isAr ? "يرجى التواصل مع المسؤول لإعادة تعيين محاولاتك" : "Contact an admin to reset your attempts"}</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-6">
                    {progress?.quizAttempts ? (
                      <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 border border-amber-100 rounded-xl px-4 py-2.5">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        {isAr
                          ? `محاولاتك المستخدمة: ${progress.quizAttempts} من ${course.maxAttempts} — النتيجة الأخيرة: ${progress.lastScore}%`
                          : `Attempt ${progress.quizAttempts} of ${course.maxAttempts} used — Last score: ${progress.lastScore}%`}
                      </div>
                    ) : null}

                    {course.questions.map((q, qIdx) => {
                      const questionText = isAr && q.questionAr ? q.questionAr : q.questionEn;
                      const selected = selectedAnswers[qIdx];
                      return (
                        <Card key={q.id} className={`border ${selected !== undefined ? "border-primary/30 bg-blue-50/30" : "border-border"} transition-colors`}>
                          <CardContent className="p-5">
                            <p className="font-semibold mb-4 text-base">
                              <span className="text-primary font-bold me-2">{qIdx + 1}.</span>
                              {questionText}
                            </p>
                            <div className="space-y-2">
                              {q.options.map((opt, oIdx) => {
                                const optText = isAr && opt.ar ? opt.ar : opt.en;
                                const isSelected = selected === oIdx;
                                return (
                                  <button
                                    key={oIdx}
                                    disabled={!!quizResult}
                                    onClick={() => handleAnswerSelect(qIdx, oIdx)}
                                    className={`w-full text-start px-4 py-3 rounded-xl border text-sm transition-all ${
                                      isSelected
                                        ? "border-primary bg-primary/5 text-primary font-semibold"
                                        : "border-border bg-background hover:border-primary/30 hover:bg-primary/5"
                                    }`}
                                  >
                                    <span className="font-mono text-xs text-muted-foreground me-2">{String.fromCharCode(65 + oIdx)}.</span>
                                    {optText}
                                  </button>
                                );
                              })}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}

                    {/* Quiz Result */}
                    <AnimatePresence>
                      {quizResult && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`rounded-2xl p-6 border ${quizResult.passed ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
                        >
                          <div className="flex items-center gap-3 mb-3">
                            {quizResult.passed
                              ? <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0" />
                              : <XCircle className="w-6 h-6 text-red-500 shrink-0" />}
                            <h3 className={`font-bold text-lg ${quizResult.passed ? "text-green-700" : "text-red-700"}`}>
                              {quizResult.passed
                                ? (isAr ? "أحسنت! اجتزت الاختبار" : "Well done! You passed!")
                                : (isAr ? "لم تجتز الاختبار بعد" : "Not passed yet")}
                            </h3>
                          </div>
                          <p className={`text-sm ${quizResult.passed ? "text-green-600" : "text-red-500"}`}>
                            {isAr
                              ? `نتيجتك: ${quizResult.score}% (${quizResult.correct}/${quizResult.total}) — المطلوب: ${quizResult.passingScore}%`
                              : `Score: ${quizResult.score}% (${quizResult.correct}/${quizResult.total}) — Required: ${quizResult.passingScore}%`}
                          </p>
                          {!quizResult.passed && quizResult.attemptsUsed < course.maxAttempts && (
                            <Button onClick={handleRetry} variant="outline" size="sm" className="mt-4 rounded-full flex items-center gap-2">
                              <RefreshCw className="w-3.5 h-3.5" />
                              {isAr ? `إعادة المحاولة (${course.maxAttempts - quizResult.attemptsUsed} متبقية)` : `Retry (${course.maxAttempts - quizResult.attemptsUsed} left)`}
                            </Button>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Submit button */}
                    {!quizResult && (
                      <div className="flex items-center gap-3">
                        <Button
                          onClick={handleSubmitQuiz}
                          disabled={!allAnswered || quizMut.isPending}
                          className="rounded-full flex items-center gap-2"
                        >
                          {quizMut.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                          {isAr ? "تسليم الاختبار" : "Submit Quiz"}
                        </Button>
                        <span className="text-sm text-muted-foreground">
                          {questionsAnswered}/{course.questions.length} {isAr ? "تمت الإجابة" : "answered"}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* No quiz indicator for quiz-disabled courses */}
            {!quizEnabled && isVideoWatched && !alreadyPassed && (
              <motion.div initial="hidden" animate="visible" variants={fade}>
                <Card className="border-green-100 bg-green-50/40">
                  <CardContent className="p-5 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                    <p className="text-sm text-green-700 font-medium">
                      {isAr ? "هذه الدورة لا تتطلب اختباراً — ستُسجَّل إتمامك عند التحقق من المشاهدة." : "This course requires no quiz — your completion is recorded when you mark the video as watched."}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )}

          </div>
        </section>
      </div>
    </Layout>
  );
}
