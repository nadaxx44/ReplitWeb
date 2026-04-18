import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { api, PublicSurvey, SurveyQuestion } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import {
  CheckCircle2, AlertCircle, Loader2, Star,
  ChevronRight, ChevronLeft, Shield, Lock,
  ArrowRight, ArrowLeft, RotateCcw, Timer,
  Award, TrendingUp, XCircle, Clock,
  ClipboardList, Eye, EyeOff,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// ── Constants ─────────────────────────────────────────────────────────────────
const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

function letterToIndex(letter: string): number {
  return letter.trim().toUpperCase().charCodeAt(0) - "A".charCodeAt(0);
}

function isAnswerCorrect(q: SurveyQuestion, answer: string | number | undefined): boolean {
  if (!q.correctAnswer || answer === undefined || answer === null || answer === "") return false;
  const opts = q.options ?? [];
  const idx = letterToIndex(q.correctAnswer);
  return opts[idx] === answer;
}

function hasScoring(questions: SurveyQuestion[]): boolean {
  return questions.length > 0 && questions.every(q => q.type !== "rating" && q.type !== "text" && !!q.correctAnswer);
}

// ── Score Level ───────────────────────────────────────────────────────────────
function scoreLevel(pct: number, isAr: boolean) {
  if (pct >= 90) return { label: isAr ? "ممتاز" : "Excellent",          color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200", bar: "bg-emerald-500" };
  if (pct >= 75) return { label: isAr ? "جيد جداً" : "Strong",          color: "text-blue-700",    bg: "bg-blue-50",    border: "border-blue-200",    bar: "bg-blue-500"    };
  if (pct >= 60) return { label: isAr ? "تقدم جيد" : "Good Progress",   color: "text-amber-700",   bg: "bg-amber-50",   border: "border-amber-200",   bar: "bg-amber-500"   };
  return          { label: isAr ? "يحتاج تحسين" : "Needs Improvement",  color: "text-rose-600",    bg: "bg-rose-50",    border: "border-rose-200",    bar: "bg-rose-500"    };
}

// ── Rating Stars ──────────────────────────────────────────────────────────────
function StarRating({ value, onChange, max = 5 }: { value: number; onChange: (v: number) => void; max?: number }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-2">
      {Array.from({ length: max }, (_, i) => i + 1).map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="transition-transform hover:scale-110 focus:outline-none"
        >
          <Star className={`w-9 h-9 transition-colors ${star <= (hover || value) ? "fill-amber-400 text-amber-400" : "fill-none text-slate-200"}`} />
        </button>
      ))}
    </div>
  );
}

// ── Access Denied Screen ──────────────────────────────────────────────────────
function AccessScreen({
  icon: Icon,
  iconBg,
  iconColor,
  title,
  body,
  cta,
  onCta,
}: {
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  title: string;
  body: string;
  cta?: string;
  onCta?: () => void;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-xl border border-slate-100 p-10 max-w-sm w-full text-center space-y-5"
      >
        <div className={`w-16 h-16 rounded-2xl ${iconBg} flex items-center justify-center mx-auto`}>
          <Icon className={`w-8 h-8 ${iconColor}`} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          <p className="text-slate-500 text-sm mt-2 leading-relaxed">{body}</p>
        </div>
        {cta && onCta && (
          <Button
            onClick={onCta}
            className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white w-full h-10 text-sm font-semibold"
          >
            {cta}
          </Button>
        )}
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <Shield className="w-3 h-3" />
          <span>BeAware Cybersecurity Platform</span>
        </div>
      </motion.div>
    </div>
  );
}

// ── Score Results Screen ──────────────────────────────────────────────────────
function ScoreScreen({
  survey, answers, isAr, onRetake,
}: {
  survey: PublicSurvey;
  answers: Record<string, string | number>;
  isAr: boolean;
  onRetake: () => void;
}) {
  const questions = survey.questions;
  const correct = questions.filter(q => isAnswerCorrect(q, answers[q.id])).length;
  const total = questions.length;
  const pct = Math.round((correct / total) * 100);
  const level = scoreLevel(pct, isAr);

  // Domain breakdown
  const domains = [...new Set(questions.map(q => isAr ? (q.domainAr || q.domain || "") : (q.domain || "")))].filter(Boolean);
  const domainBreakdown = domains.map(domain => {
    const qs = questions.filter(q => (isAr ? (q.domainAr || q.domain) : q.domain) === domain);
    const c = qs.filter(q => isAnswerCorrect(q, answers[q.id])).length;
    return { domain, correct: c, total: qs.length };
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center p-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg w-full space-y-4"
      >
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 text-center space-y-5">
          {/* Animated checkmark */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: "spring", stiffness: 220, damping: 18 }}
            className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto"
          >
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </motion.div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900">{isAr ? "اكتمل الاختبار!" : "Assessment Complete!"}</h2>
            <p className="text-slate-500 text-sm mt-1.5">
              {isAr ? "شكراً لإكمال التقييم. إليك نتيجتك." : "Thank you for completing the assessment. Here are your results."}
            </p>
          </div>

          {/* Score ring */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className={`${level.bg} ${level.border} border-2 rounded-2xl p-5 inline-block mx-auto`}
          >
            <div className="text-5xl font-black tracking-tight text-slate-900">{pct}<span className="text-2xl font-bold text-slate-500">%</span></div>
            <div className={`text-sm font-bold mt-1 ${level.color}`}>{level.label}</div>
            <div className="text-xs text-slate-500 mt-0.5">{correct} / {total} {isAr ? "إجابات صحيحة" : "correct answers"}</div>
          </motion.div>

          {/* Progress bar */}
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${level.bar}`}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Domain breakdown */}
        {domainBreakdown.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#0F4C81]" />
              {isAr ? "الأداء حسب المجال" : "Performance by Domain"}
            </h3>
            <div className="space-y-2.5">
              {domainBreakdown.map(({ domain, correct: c, total: t }) => {
                const p = Math.round((c / t) * 100);
                const lvl = scoreLevel(p, isAr);
                return (
                  <div key={domain} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium">{domain}</span>
                      <span className={`font-semibold ${lvl.color}`}>{c}/{t}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${lvl.bar}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${p}%` }}
                        transition={{ delay: 0.6, duration: 0.6, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex gap-3"
        >
          <Button
            onClick={onRetake}
            variant="outline"
            className="flex-1 rounded-xl h-11 text-sm font-semibold border-slate-200 gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            {isAr ? "إعادة الاختبار" : "Retake"}
          </Button>
        </motion.div>

        <p className="text-center text-xs text-slate-400 pb-4 flex items-center justify-center gap-1.5">
          <Shield className="w-3 h-3" />
          {isAr ? "جميع البيانات تُخزَّن بأمان" : "All data is stored securely"}
        </p>
      </motion.div>
    </div>
  );
}

// ── Thank-you Screen (no scoring) ─────────────────────────────────────────────
function ThankYouScreen({ isAr, onRetake }: { isAr: boolean; onRetake: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-xl border border-slate-100 p-10 max-w-sm w-full text-center space-y-5"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.15, type: "spring", stiffness: 220, damping: 18 }}
          className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto"
        >
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
        </motion.div>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{isAr ? "شكراً لك!" : "Thank you!"}</h2>
          <p className="text-slate-500 text-sm mt-2 leading-relaxed">
            {isAr
              ? "تم استلام إجابتك بنجاح. نقدّر مشاركتك."
              : "Your response has been successfully recorded. We appreciate your participation."}
          </p>
        </div>
        <Button
          onClick={onRetake}
          variant="outline"
          className="rounded-xl h-10 text-sm w-full gap-2 border-slate-200"
        >
          <RotateCcw className="w-4 h-4" />
          {isAr ? "إعادة المحاولة" : "Retake Survey"}
        </Button>
        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <Shield className="w-3 h-3" />
          <span>{isAr ? "بياناتك محفوظة بأمان" : "Your data is stored securely"}</span>
        </div>
      </motion.div>
    </div>
  );
}

// ── Question Step ─────────────────────────────────────────────────────────────
function QuestionStep({
  question,
  questionNumber,
  totalQuestions,
  value,
  onChange,
  isAr,
  error,
}: {
  question: SurveyQuestion;
  questionNumber: number;
  totalQuestions: number;
  value: string | number | undefined;
  onChange: (v: string | number) => void;
  isAr: boolean;
  error: boolean;
}) {
  const text = isAr && question.textAr ? question.textAr : question.text;
  const opts = (isAr && (question.optionsAr?.length ?? 0) > 0 ? question.optionsAr : question.options) as string[] | undefined;
  const domainLabel = isAr ? (question.domainAr || question.domain) : (question.domain || question.domainAr);

  return (
    <div className="space-y-5" dir={isAr ? "rtl" : "ltr"}>
      {/* Domain tag */}
      {domainLabel && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex"
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0F4C81] bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
            <ClipboardList className="w-3 h-3" />
            {domainLabel}
          </span>
        </motion.div>
      )}

      {/* Question text */}
      <div>
        <div className="flex items-start gap-3">
          <span className="w-8 h-8 rounded-xl bg-[#0F4C81] text-white text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
            {questionNumber}
          </span>
          <p className={`text-base font-semibold text-slate-900 leading-snug pt-1 ${error ? "text-rose-800" : ""}`}>
            {text}
            {question.required && <span className="text-rose-500 ms-1.5 font-normal">*</span>}
          </p>
        </div>
      </div>

      {/* Multiple choice options */}
      {question.type === "multiple_choice" && (
        <div className="space-y-2.5 ps-11">
          {(opts ?? []).map((opt, i) => {
            const selected = value === opt;
            return (
              <motion.button
                key={i}
                type="button"
                onClick={() => onChange(opt)}
                whileTap={{ scale: 0.99 }}
                className={`w-full flex items-center gap-3.5 p-3.5 rounded-2xl border-2 text-left transition-all duration-150 ${
                  selected
                    ? "border-[#0F4C81] bg-blue-50 shadow-sm shadow-[#0F4C81]/10"
                    : error
                    ? "border-rose-200 bg-rose-50 hover:border-rose-300"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span className={`w-8 h-8 rounded-xl text-sm font-bold flex items-center justify-center shrink-0 transition-colors ${
                  selected ? "bg-[#0F4C81] text-white" : "bg-slate-100 text-slate-500"
                }`}>
                  {LETTERS[i]}
                </span>
                <span className={`text-sm leading-snug flex-1 text-start ${selected ? "text-[#0F4C81] font-medium" : "text-slate-700"}`}>
                  {opt}
                </span>
                {selected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="shrink-0"
                  >
                    <CheckCircle2 className="w-4.5 h-4.5 text-[#0F4C81]" />
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* Rating */}
      {question.type === "rating" && (
        <div className="ps-11">
          <StarRating
            value={typeof value === "number" ? value : 0}
            onChange={onChange}
            max={5}
          />
        </div>
      )}

      {/* Text */}
      {question.type === "text" && (
        <div className="ps-11">
          <textarea
            value={typeof value === "string" ? value : ""}
            onChange={e => onChange(e.target.value)}
            rows={4}
            dir={isAr ? "rtl" : "ltr"}
            placeholder={isAr ? "اكتب إجابتك هنا..." : "Type your answer here..."}
            className={`w-full text-sm border-2 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/20 focus:border-[#0F4C81] resize-none transition-all ${
              error ? "border-rose-300 bg-rose-50" : "border-slate-200"
            }`}
          />
        </div>
      )}

      {/* Validation error */}
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xs text-rose-600 flex items-center gap-1.5 ps-11"
        >
          <AlertCircle className="w-3.5 h-3.5" />
          {isAr ? "هذا السؤال مطلوب" : "This question is required"}
        </motion.p>
      )}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function PublicSurveyPage() {
  const { id } = useParams<{ id: string }>();
  const surveyId = Number(id);
  const [, setLocation] = useLocation();
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";
  const { user } = useUser();

  const { data: survey, isLoading, error } = useQuery<PublicSurvey>({
    queryKey: ["public-survey", surveyId, user?.id],
    queryFn: () => api.getPublicSurvey(surveyId, user?.id),
    retry: false,
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [errors, setErrors] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const autoAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const questions = survey?.questions ?? [];
  const totalSteps = questions.length;
  const currentQ = questions[currentStep];
  const progress = totalSteps > 0 ? ((currentStep) / totalSteps) * 100 : 0;
  const isLastStep = currentStep === totalSteps - 1;
  const isScored = hasScoring(questions);

  const submitMut = useMutation({
    mutationFn: () => api.submitPublicSurvey(surveyId, {
      answers,
      userId: user?.id,
    }),
    onSuccess: () => setSubmitted(true),
  });

  function handleAnswer(questionId: string, value: string | number) {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    setErrors(prev => { const s = new Set(prev); s.delete(questionId); return s; });

    // Auto-advance for multiple choice questions (600ms delay)
    if (currentQ?.type === "multiple_choice" && !isLastStep) {
      if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = setTimeout(() => {
        setDirection(1);
        setCurrentStep(s => s + 1);
      }, 500);
    }
  }

  useEffect(() => () => { if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current); }, []);

  function goNext() {
    if (!currentQ) return;
    if (currentQ.required) {
      const v = answers[currentQ.id];
      if (v === undefined || v === null || v === "") {
        setErrors(prev => new Set([...prev, currentQ.id]));
        return;
      }
    }
    if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
    if (isLastStep) {
      // Final validation: all required questions
      const newErrors = new Set<string>();
      for (const q of questions) {
        if (q.required) {
          const v = answers[q.id];
          if (v === undefined || v === null || v === "") newErrors.add(q.id);
        }
      }
      if (newErrors.size > 0) {
        setErrors(newErrors);
        const firstUnanswered = questions.findIndex(q => newErrors.has(q.id));
        if (firstUnanswered !== -1) {
          setDirection(firstUnanswered < currentStep ? -1 : 1);
          setCurrentStep(firstUnanswered);
        }
        return;
      }
      submitMut.mutate();
    } else {
      setDirection(1);
      setCurrentStep(s => s + 1);
    }
  }

  function goBack() {
    if (currentStep === 0) return;
    if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
    setDirection(-1);
    setCurrentStep(s => s - 1);
  }

  function handleRetake() {
    setAnswers({});
    setErrors(new Set());
    setSubmitted(false);
    setCurrentStep(0);
    setDirection(1);
  }

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#0F4C81]/10 flex items-center justify-center mx-auto">
            <Loader2 className="w-7 h-7 animate-spin text-[#0F4C81]" />
          </div>
          <p className="text-sm text-slate-500">{isAr ? "جارٍ تحميل الاستطلاع..." : "Loading survey..."}</p>
        </div>
      </div>
    );
  }

  // ── Error states ──────────────────────────────────────────────────────────
  if (error || !survey) {
    const msg = (error as Error)?.message || "";
    if (msg.toLowerCase().includes("private")) {
      return (
        <AccessScreen
          icon={Lock}
          iconBg="bg-slate-100"
          iconColor="text-slate-500"
          title={isAr ? "هذا الاستطلاع خاص" : "This Survey is Private"}
          body={isAr ? "لا يمكن الوصول إلى هذا الاستطلاع عبر الإنترنت. يرجى التواصل مع المسؤول." : "This survey is not publicly accessible. Please contact the administrator."}
        />
      );
    }
    if (msg.toLowerCase().includes("login") || msg.toLowerCase().includes("authenticated")) {
      return (
        <AccessScreen
          icon={Lock}
          iconBg="bg-amber-100"
          iconColor="text-amber-600"
          title={isAr ? "يجب تسجيل الدخول" : "Login Required"}
          body={isAr ? "يلزم تسجيل الدخول للوصول إلى هذا الاستطلاع." : "You must be logged in to access this survey."}
          cta={isAr ? "تسجيل الدخول" : "Sign In"}
          onCta={() => setLocation("/sign-in")}
        />
      );
    }
    if (msg.toLowerCase().includes("expired") || msg.toLowerCase().includes("limit")) {
      return (
        <AccessScreen
          icon={Clock}
          iconBg="bg-rose-100"
          iconColor="text-rose-500"
          title={isAr ? "الاستطلاع مغلق" : "Survey Closed"}
          body={isAr ? "انتهت صلاحية هذا الاستطلاع أو تم الوصول للحد الأقصى من الردود." : "This survey has expired or reached its response limit."}
        />
      );
    }
    if (msg.toLowerCase().includes("already") || msg.toLowerCase().includes("submitted")) {
      return (
        <AccessScreen
          icon={CheckCircle2}
          iconBg="bg-emerald-100"
          iconColor="text-emerald-600"
          title={isAr ? "تم إرسال إجابتك مسبقاً" : "Already Submitted"}
          body={isAr ? "لقد شاركت في هذا الاستطلاع مسبقاً." : "You have already submitted a response to this survey."}
        />
      );
    }
    return (
      <AccessScreen
        icon={AlertCircle}
        iconBg="bg-rose-100"
        iconColor="text-rose-500"
        title={isAr ? "الاستطلاع غير متاح" : "Survey Not Available"}
        body={isAr ? "هذا الاستطلاع غير موجود أو غير منشور." : "This survey does not exist or is not currently published."}
      />
    );
  }

  // ── Login required (frontend check) ──────────────────────────────────────
  if (survey.requireLogin && !user) {
    return (
      <AccessScreen
        icon={Lock}
        iconBg="bg-amber-100"
        iconColor="text-amber-600"
        title={isAr ? "يجب تسجيل الدخول" : "Login Required"}
        body={isAr ? "يلزم تسجيل الدخول للمشاركة في هذا الاستطلاع." : "You must be logged in to respond to this survey."}
        cta={isAr ? "تسجيل الدخول" : "Sign In"}
        onCta={() => setLocation("/sign-in")}
      />
    );
  }

  // ── Submitted ─────────────────────────────────────────────────────────────
  if (submitted) {
    if (isScored) {
      return <ScoreScreen survey={survey} answers={answers} isAr={isAr} onRetake={handleRetake} />;
    }
    return <ThankYouScreen isAr={isAr} onRetake={handleRetake} />;
  }

  const title = isAr && survey.titleAr ? survey.titleAr : survey.title;
  const description = isAr && survey.descriptionAr ? survey.descriptionAr : survey.description;
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const FwdArrow = isRtl ? ArrowLeft : ArrowRight;

  // Slide animation variants
  const slideVariants = {
    enter: (d: number) => ({ x: d > 0 ? 40 : -40, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (d: number) => ({ x: d > 0 ? -40 : 40, opacity: 0 }),
  };

  const answeredCount = questions.filter(q => answers[q.id] !== undefined && answers[q.id] !== "").length;

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 ${isRtl ? "rtl" : "ltr"}`}>
      <div className="max-w-xl mx-auto px-4 py-8 space-y-5">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-[#0F4C81] flex items-center justify-center shadow-sm">
              <Shield className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-bold text-[#0F4C81] text-sm tracking-wide">BeAware</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          {description && (
            <p className="text-slate-500 text-sm max-w-md mx-auto leading-relaxed">{description}</p>
          )}
          {/* Metadata */}
          <div className="flex items-center justify-center gap-4 text-xs text-slate-400 pt-1">
            <span className="flex items-center gap-1"><ClipboardList className="w-3.5 h-3.5" />{totalSteps} {isAr ? "أسئلة" : "questions"}</span>
            <span className="flex items-center gap-1"><Timer className="w-3.5 h-3.5" />{Math.ceil(totalSteps * 0.4)} {isAr ? "دقائق تقريباً" : "min est."}</span>
          </div>
        </motion.div>

        {/* ── Progress ── */}
        {totalSteps > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="space-y-2"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{isAr ? `السؤال ${currentStep + 1} من ${totalSteps}` : `Question ${currentStep + 1} of ${totalSteps}`}</span>
              <span className="font-semibold text-[#0F4C81]">{answeredCount}/{totalSteps} {isAr ? "أُجيب" : "answered"}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-[#0F4C81] to-blue-400 rounded-full"
                animate={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
                transition={{ ease: "easeInOut", duration: 0.3 }}
              />
            </div>
            {/* Step dots for short surveys */}
            {totalSteps <= 12 && (
              <div className="flex items-center justify-center gap-1.5 pt-0.5">
                {questions.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
                      setDirection(i > currentStep ? 1 : -1);
                      setCurrentStep(i);
                    }}
                    className={`transition-all rounded-full ${
                      i === currentStep
                        ? "w-5 h-2 bg-[#0F4C81]"
                        : answers[questions[i].id] !== undefined
                        ? "w-2 h-2 bg-[#0F4C81]/40"
                        : "w-2 h-2 bg-slate-200"
                    }`}
                    title={`Question ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ── Question card ── */}
        {totalSteps === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 text-center text-slate-400">
            <ClipboardList className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">{isAr ? "لا توجد أسئلة في هذا الاستطلاع." : "No questions in this survey yet."}</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentStep}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "tween", duration: 0.22, ease: "easeInOut" }}
                className="p-6 md:p-8"
                id={`q-${currentQ?.id}`}
              >
                {currentQ && (
                  <QuestionStep
                    question={currentQ}
                    questionNumber={currentStep + 1}
                    totalQuestions={totalSteps}
                    value={answers[currentQ.id]}
                    onChange={v => handleAnswer(currentQ.id, v)}
                    isAr={isAr}
                    error={errors.has(currentQ.id)}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation bar inside card */}
            <div className="px-6 pb-5 md:px-8 flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={goBack}
                disabled={currentStep === 0}
                className="rounded-xl h-10 px-4 text-sm font-medium border-slate-200 gap-1.5 disabled:opacity-40"
              >
                <BackArrow className="w-4 h-4" />
                {isAr ? "السابق" : "Back"}
              </Button>

              <div className="flex-1" />

              {/* Submit error */}
              <AnimatePresence>
                {submitMut.isError && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-xs text-rose-600 flex items-center gap-1"
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    {(submitMut.error as Error)?.message || (isAr ? "حدث خطأ" : "Error")}
                  </motion.p>
                )}
              </AnimatePresence>

              <Button
                type="button"
                onClick={goNext}
                disabled={submitMut.isPending}
                className="rounded-xl h-10 px-5 text-sm font-semibold bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-1.5 shadow-sm shadow-[#0F4C81]/20"
              >
                {submitMut.isPending ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> {isAr ? "إرسال..." : "Submitting..."}</>
                ) : isLastStep ? (
                  <><CheckCircle2 className="w-4 h-4" /> {isAr ? "إرسال الإجابات" : "Submit"}</>
                ) : (
                  <>{isAr ? "التالي" : "Next"} <FwdArrow className="w-4 h-4" /></>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* ── Footer ── */}
        <p className="text-center text-xs text-slate-400 pb-4 flex items-center justify-center gap-1.5">
          <Shield className="w-3 h-3" />
          {isAr ? "جميع البيانات تُخزَّن بأمان ولن تُشارَك دون إذن" : "All data is stored securely and will not be shared without permission"}
        </p>
      </div>
    </div>
  );
}
