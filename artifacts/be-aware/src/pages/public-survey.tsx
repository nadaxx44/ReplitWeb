import { useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { api, PublicSurvey, SurveyQuestion } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import {
  CheckCircle2, AlertCircle, Loader2, Star,
  ChevronRight, ChevronLeft, Shield,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// ── Rating stars ───────────────────────────────────────────────────────────────
function StarRating({ value, onChange, max = 5 }: { value: number; onChange: (v: number) => void; max?: number }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1.5">
      {Array.from({ length: max }, (_, i) => i + 1).map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="p-0.5 transition-transform hover:scale-110 focus:outline-none"
        >
          <Star
            className={`w-7 h-7 transition-colors ${
              star <= (hover || value)
                ? "fill-amber-400 text-amber-400"
                : "fill-none text-slate-300"
            }`}
          />
        </button>
      ))}
      {value > 0 && (
        <span className="self-center text-sm text-slate-500 ms-2">{value} / {max}</span>
      )}
    </div>
  );
}

// ── Question renderer ──────────────────────────────────────────────────────────
function QuestionField({
  question,
  value,
  onChange,
  isAr,
  error,
}: {
  question: SurveyQuestion;
  value: string | number | undefined;
  onChange: (v: string | number) => void;
  isAr: boolean;
  error: boolean;
}) {
  const text = isAr && question.textAr ? question.textAr : question.text;
  const opts = (isAr && (question as any).optionsAr?.length ? (question as any).optionsAr : question.options) as string[] | undefined;

  return (
    <div className={`space-y-2.5 ${error ? "animate-pulse" : ""}`}>
      <div className="flex items-start gap-2">
        <p className={`text-sm font-medium text-slate-800 leading-snug ${isAr ? "text-right" : ""}`}>
          {text}
          {question.required && <span className="text-rose-500 ms-1">*</span>}
        </p>
      </div>

      {question.type === "multiple_choice" && (
        <div className="space-y-2">
          {(opts ?? []).map((opt, i) => (
            <label key={i} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
              value === opt
                ? "border-[#0F4C81] bg-blue-50"
                : "border-slate-200 hover:border-slate-300 bg-white"
            } ${error && !value ? "border-rose-300 bg-rose-50" : ""}`}>
              <input
                type="radio"
                name={question.id}
                value={opt}
                checked={value === opt}
                onChange={() => onChange(opt)}
                className="w-4 h-4 accent-[#0F4C81] shrink-0"
              />
              <span className={`text-sm text-slate-700 ${isAr ? "text-right w-full" : ""}`}>{opt}</span>
            </label>
          ))}
        </div>
      )}

      {question.type === "rating" && (
        <div className={`${isAr ? "flex flex-row-reverse" : ""}`}>
          <StarRating
            value={typeof value === "number" ? value : 0}
            onChange={onChange}
            max={5}
          />
          {error && !value && (
            <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              {isAr ? "الرجاء تقديم تقييم" : "Please provide a rating"}
            </p>
          )}
        </div>
      )}

      {question.type === "text" && (
        <textarea
          value={typeof value === "string" ? value : ""}
          onChange={e => onChange(e.target.value)}
          rows={3}
          dir={isAr ? "rtl" : "ltr"}
          placeholder={isAr ? "اكتب إجابتك هنا..." : "Type your answer here..."}
          className={`w-full text-sm border rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 resize-none transition-colors ${
            error && !value ? "border-rose-300 bg-rose-50" : "border-slate-200"
          }`}
        />
      )}

      {error && !value && question.type !== "rating" && (
        <p className="text-xs text-rose-500 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          {isAr ? "هذا السؤال مطلوب" : "This question is required"}
        </p>
      )}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function PublicSurveyPage() {
  const { id } = useParams<{ id: string }>();
  const surveyId = Number(id);
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";
  const { user } = useUser();

  const { data: survey, isLoading, error } = useQuery<PublicSurvey>({
    queryKey: ["public-survey", surveyId],
    queryFn: () => api.getPublicSurvey(surveyId),
    retry: false,
  });

  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [errors, setErrors] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);

  const submitMut = useMutation({
    mutationFn: () => api.submitPublicSurvey(surveyId, {
      answers,
      userId: user?.id,
    }),
    onSuccess: () => setSubmitted(true),
  });

  function handleChange(questionId: string, value: string | number) {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
    setErrors(prev => { const s = new Set(prev); s.delete(questionId); return s; });
  }

  function handleSubmit() {
    if (!survey) return;
    const newErrors = new Set<string>();
    for (const q of survey.questions) {
      if (q.required) {
        const v = answers[q.id];
        if (v === undefined || v === null || v === "") newErrors.add(q.id);
      }
    }
    if (newErrors.size > 0) {
      setErrors(newErrors);
      // Scroll to first error
      const firstEl = document.getElementById(`q-${[...newErrors][0]}`);
      firstEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    submitMut.mutate();
  }

  // ── Loading ────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#0F4C81] mx-auto" />
          <p className="text-sm text-slate-500">{isAr ? "جارٍ التحميل..." : "Loading survey..."}</p>
        </div>
      </div>
    );
  }

  // ── Error / not found ──────────────────────────────────────────────────────
  if (error || !survey) {
    const msg = (error as Error)?.message || "";
    const isExpired = msg.includes("expired") || msg.includes("limit");
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-rose-500" />
          </div>
          <h1 className="text-xl font-bold text-slate-800">
            {isExpired
              ? (isAr ? "الاستطلاع منتهٍ" : "Survey Closed")
              : (isAr ? "الاستطلاع غير متاح" : "Survey Not Available")}
          </h1>
          <p className="text-slate-500 text-sm">
            {isExpired
              ? (isAr ? "انتهت صلاحية هذا الاستطلاع أو تم الوصول للحد الأقصى من الردود." : "This survey has expired or reached its response limit.")
              : (isAr ? "هذا الاستطلاع غير موجود أو غير منشور." : "This survey does not exist or is not published.")}
          </p>
        </div>
      </div>
    );
  }

  // ── Success screen ─────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center space-y-5"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto"
          >
            <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          </motion.div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {isAr ? "شكراً لك!" : "Thank you!"}
            </h2>
            <p className="text-slate-500 mt-2 text-sm">
              {isAr
                ? "تم استلام إجابتك بنجاح. نقدّر مشاركتك."
                : "Your response has been successfully recorded. We appreciate your participation."}
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-2">
            <Shield className="w-3.5 h-3.5" />
            <span>{isAr ? "بياناتك محفوظة بأمان" : "Your data is stored securely"}</span>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── Login required ─────────────────────────────────────────────────────────
  if (survey.requireLogin && !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto">
            <Shield className="w-8 h-8 text-amber-500" />
          </div>
          <h1 className="text-xl font-bold text-slate-800">
            {isAr ? "يجب تسجيل الدخول" : "Login Required"}
          </h1>
          <p className="text-slate-500 text-sm">
            {isAr ? "يلزم تسجيل الدخول للمشاركة في هذا الاستطلاع." : "You must be logged in to respond to this survey."}
          </p>
          <Button
            className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white"
            onClick={() => window.location.href = "/be-aware/sign-in"}
          >
            {isAr ? "تسجيل الدخول" : "Sign In"}
          </Button>
        </div>
      </div>
    );
  }

  const title = isAr && survey.titleAr ? survey.titleAr : survey.title;
  const description = isAr && survey.descriptionAr ? survey.descriptionAr : survey.description;
  const ArrowIcon = isRtl ? ChevronLeft : ChevronRight;

  // ── Survey form ────────────────────────────────────────────────────────────
  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 py-10 px-4 ${isRtl ? "rtl" : "ltr"}`}>
      <div className="max-w-2xl mx-auto space-y-6">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2 pb-2"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl bg-[#0F4C81] flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-[#0F4C81] text-sm tracking-wide">BeAware</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {description && (
            <p className="text-slate-500 text-sm max-w-lg mx-auto">{description}</p>
          )}
        </motion.div>

        {/* Questions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 space-y-7"
        >
          {survey.questions.length === 0 ? (
            <p className="text-center text-slate-400 py-8">
              {isAr ? "لا توجد أسئلة في هذا الاستطلاع." : "No questions in this survey."}
            </p>
          ) : (
            survey.questions.map((q, qi) => (
              <div key={q.id} id={`q-${q.id}`}>
                {qi > 0 && <div className="border-t border-slate-100 -mt-3.5 mb-3.5" />}
                <QuestionField
                  question={q}
                  value={answers[q.id]}
                  onChange={v => handleChange(q.id, v)}
                  isAr={isAr}
                  error={errors.has(q.id)}
                />
              </div>
            ))
          )}
        </motion.div>

        {/* Error banner */}
        <AnimatePresence>
          {submitMut.isError && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 flex items-start gap-3"
            >
              <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
              <p className="text-sm text-rose-700">{(submitMut.error as Error)?.message || (isAr ? "حدث خطأ. حاول مرة أخرى." : "Something went wrong. Please try again.")}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Validation errors reminder */}
        <AnimatePresence>
          {errors.size > 0 && !submitMut.isError && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3"
            >
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              <p className="text-sm text-amber-700">
                {isAr ? "يرجى الإجابة على جميع الأسئلة المطلوبة." : "Please answer all required questions."}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Submit */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex justify-end"
        >
          <Button
            onClick={handleSubmit}
            disabled={submitMut.isPending || survey.questions.length === 0}
            className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-2 px-6 h-11 text-sm font-semibold shadow-md shadow-[#0F4C81]/20 transition-all"
          >
            {submitMut.isPending
              ? <><Loader2 className="w-4 h-4 animate-spin" /> {isAr ? "جارٍ الإرسال..." : "Submitting..."}</>
              : <>{isAr ? "إرسال الإجابات" : "Submit Responses"} <ArrowIcon className="w-4 h-4" /></>
            }
          </Button>
        </motion.div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-400 pb-6">
          {isAr ? "جميع البيانات تُخزَّن بأمان ولن تُشارَك دون إذن." : "All data is stored securely and will not be shared without permission."}
        </p>
      </div>
    </div>
  );
}
