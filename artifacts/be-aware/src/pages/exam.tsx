import { useState } from "react";
import { track } from "@/lib/analytics";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@clerk/react";
import { Layout } from "@/components/layout";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { examQuestions } from "@/data/exam-questions";
import {
  CheckCircle, XCircle, ArrowRight, ArrowLeft,
  RotateCcw, Trophy, Home, Zap, ClipboardList,
} from "lucide-react";

const TOTAL = examQuestions.length;

type QuizMode = "immediate" | "endOfQuiz";

function getPerformanceTier(score: number, total: number, isAr: boolean) {
  const pct = (score / total) * 100;
  if (pct >= 90) return isAr ? "ممتاز – أداء استثنائي!" : "Excellent – Outstanding performance!";
  if (pct >= 75) return isAr ? "جيد جداً – أداء قوي!" : "Very Good – Strong performance!";
  if (pct >= 60) return isAr ? "جيد – اجتزت الاختبار!" : "Good – You passed the exam!";
  return isAr ? "يحتاج تحسين – حاول مرة أخرى!" : "Needs Improvement – Try again!";
}

function getPerformanceColor(score: number, total: number) {
  const pct = (score / total) * 100;
  if (pct >= 75) return "text-green-400";
  if (pct >= 60) return "text-yellow-400";
  return "text-red-400";
}

export default function ExamPage() {
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";
  const [, setLocation] = useLocation();
  const { user } = useUser();

  const [mode, setMode] = useState<QuizMode | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(TOTAL).fill(null));
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const question = examQuestions[currentIndex];
  const isLast = currentIndex === TOTAL - 1;

  const labels = {
    title: isAr ? "اختبار أساسيات الأمن السيبراني" : "Cybersecurity Fundamentals Exam",
    chooseModeTitle: isAr ? "اختر طريقة الاختبار" : "Choose Your Quiz Mode",
    chooseModeSubtitle: isAr
      ? "حدد الطريقة التي تناسبك قبل البدء"
      : "Select how you'd like to receive feedback",
    modeImmediateTitle: isAr ? "التغذية الراجعة الفورية" : "Immediate Feedback",
    modeImmediateDesc: isAr
      ? "اعرف إجابتك مباشرة بعد كل سؤال مع شرح فوري"
      : "See if your answer is correct right after each question with an instant explanation",
    modeEndTitle: isAr ? "المراجعة في النهاية" : "Review at the End",
    modeEndDesc: isAr
      ? "أجب على جميع الأسئلة أولاً، ثم اطلع على أخطائك مع الشرح في النهاية"
      : "Answer all questions first, then review your mistakes with explanations at the end",
    startBtn: isAr ? "ابدأ الاختبار" : "Start Exam",
    question: isAr ? "سؤال" : "Question",
    of: isAr ? "من" : "of",
    nextBtn: isAr ? "السؤال التالي" : "Next Question",
    submitBtn: isAr ? "إنهاء الاختبار" : "Submit Exam",
    results: isAr ? "نتيجتك" : "Your Results",
    review: isAr ? "مراجعة الإجابات" : "Answer Review",
    mistakesOnly: isAr ? "الأخطاء وشرحها" : "Mistakes & Explanations",
    yourAnswer: isAr ? "إجابتك" : "Your answer",
    correctAnswer: isAr ? "الإجابة الصحيحة" : "Correct answer",
    explanation: isAr ? "الشرح" : "Explanation",
    restart: isAr ? "إعادة الاختبار" : "Restart Exam",
    backHome: isAr ? "العودة للرئيسية" : "Back to Home",
    selectPrompt: isAr ? "اختر إجابة للمتابعة" : "Select an answer to continue",
    allCorrect: isAr ? "أحسنت! لا توجد أخطاء." : "Great job! No mistakes.",
    modeLabel: isAr ? "الوضع:" : "Mode:",
    modeImmediate: isAr ? "فوري" : "Immediate",
    modeEnd: isAr ? "في النهاية" : "End Review",
  };

  const handleSelect = (idx: number) => {
    if (revealed) return;
    setSelected(idx);
    if (mode === "immediate") {
      const newAnswers = [...answers];
      newAnswers[currentIndex] = idx;
      setAnswers(newAnswers);
      setRevealed(true);
    }
  };

  const handleNext = () => {
    if (mode === "endOfQuiz") {
      if (selected === null) return;
      const newAnswers = [...answers];
      newAnswers[currentIndex] = selected;
      setAnswers(newAnswers);
      if (isLast) {
        const finalScore = examQuestions.filter((q, i) => newAnswers[i] === q.correctIndex).length;
        const finalPct = Math.round((finalScore / TOTAL) * 100);
        const userName = user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || "User";
        api.saveQuizResult({ userName, score: finalScore, total: TOTAL, percentage: finalPct }).catch(() => {});
        track("quiz_complete", { percentage: finalPct, mode: "immediate" });
        setShowResults(true);
        return;
      }
    } else {
      if (isLast) {
        const finalScore = examQuestions.filter((q, i) => answers[i] === q.correctIndex).length;
        const finalPct = Math.round((finalScore / TOTAL) * 100);
        const userName = user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || "User";
        api.saveQuizResult({ userName, score: finalScore, total: TOTAL, percentage: finalPct }).catch(() => {});
        track("quiz_complete", { percentage: finalPct, mode: "endOfQuiz" });
        setShowResults(true);
        return;
      }
    }
    setCurrentIndex(currentIndex + 1);
    setSelected(null);
    setRevealed(false);
  };

  const handleRestart = () => {
    setMode(null);
    setCurrentIndex(0);
    setAnswers(Array(TOTAL).fill(null));
    setSelected(null);
    setRevealed(false);
    setShowResults(false);
  };

  const finalAnswers = showResults ? answers : answers;
  const score = finalAnswers.filter((a, i) => a === examQuestions[i].correctIndex).length;
  const percentage = Math.round((score / TOTAL) * 100);
  const wrongQuestions = examQuestions
    .map((q, i) => ({ q, i, userAnswer: finalAnswers[i] }))
    .filter(({ userAnswer, q }) => userAnswer !== q.correctIndex);

  const canGoNext = mode === "immediate" ? revealed : selected !== null;

  return (
    <Layout>
      <section
        className="min-h-screen py-16 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"
        dir={isRtl ? "rtl" : "ltr"}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

          <AnimatePresence mode="wait">

            {/* ── MODE SELECTION ── */}
            {!mode && !showResults && (
              <motion.div
                key="mode-select"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.4 }}
              >
                <div className="text-center mb-10">
                  <Trophy className="w-14 h-14 text-primary mx-auto mb-4" />
                  <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 font-display">
                    {labels.title}
                  </h1>
                  <p className="text-slate-400 text-base">{labels.chooseModeSubtitle}</p>
                </div>

                <h2 className="text-lg font-semibold text-white mb-5 text-center">{labels.chooseModeTitle}</h2>

                <div className="grid sm:grid-cols-2 gap-4 mb-8">
                  {/* Immediate */}
                  <button
                    onClick={() => { track("quiz_start", { mode: "immediate" }); setMode("immediate"); }}
                    className="group text-start p-6 rounded-2xl border-2 border-slate-600 hover:border-primary bg-slate-800 hover:bg-primary/10 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4 group-hover:bg-primary/30 transition-colors">
                      <Zap className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-white font-bold text-base mb-2">{labels.modeImmediateTitle}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">{labels.modeImmediateDesc}</p>
                  </button>

                  {/* End of quiz */}
                  <button
                    onClick={() => { track("quiz_start", { mode: "endOfQuiz" }); setMode("endOfQuiz"); }}
                    className="group text-start p-6 rounded-2xl border-2 border-slate-600 hover:border-indigo-400 bg-slate-800 hover:bg-indigo-500/10 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
                  >
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center mb-4 group-hover:bg-indigo-500/30 transition-colors">
                      <ClipboardList className="w-6 h-6 text-indigo-400" />
                    </div>
                    <h3 className="text-white font-bold text-base mb-2">{labels.modeEndTitle}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">{labels.modeEndDesc}</p>
                  </button>
                </div>

                <p className="text-center text-slate-500 text-sm">
                  {isAr ? `${TOTAL} سؤالاً – يمكنك إعادة الاختبار في أي وقت` : `${TOTAL} questions — you can restart anytime`}
                </p>
              </motion.div>
            )}

            {/* ── QUIZ ── */}
            {mode && !showResults && (
              <motion.div
                key={`question-${currentIndex}`}
                initial={{ opacity: 0, x: isRtl ? -40 : 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isRtl ? 40 : -40 }}
                transition={{ duration: 0.35 }}
              >
                <div className="text-center mb-8">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <h1 className="text-2xl md:text-3xl font-bold text-white font-display">{labels.title}</h1>
                  </div>
                  <div className="flex items-center justify-center gap-3 mt-2">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${mode === "immediate" ? "bg-primary/20 text-primary" : "bg-indigo-500/20 text-indigo-400"}`}>
                      {mode === "immediate" ? labels.modeImmediate : labels.modeEnd}
                    </span>
                    <p className="text-slate-400 text-sm">
                      {labels.question} {currentIndex + 1} {labels.of} {TOTAL}
                    </p>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <motion.div
                      className={`h-2 rounded-full ${mode === "immediate" ? "bg-primary" : "bg-indigo-500"}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${((currentIndex + 1) / TOTAL) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>{currentIndex + 1} / {TOTAL}</span>
                    <span>{Math.round(((currentIndex + 1) / TOTAL) * 100)}%</span>
                  </div>
                </div>

                <div className="bg-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl border border-slate-700 mb-6">
                  <h2 className="text-lg md:text-xl font-semibold text-white mb-1">
                    {isAr ? question.ar : question.en}
                  </h2>
                  <p className="text-slate-400 text-sm mb-6">
                    {isAr ? question.en : question.ar}
                  </p>

                  <div className="space-y-3">
                    {question.options.map((opt, i) => {
                      const isSelected = selected === i;
                      const isCorrect = i === question.correctIndex;
                      let cls = "border-slate-600 hover:border-primary/60 hover:bg-slate-700/50 cursor-pointer";
                      if (isSelected && !revealed) cls = "border-primary bg-primary/10 ring-2 ring-primary/30 cursor-pointer";
                      if (revealed && isCorrect) cls = "border-green-500 bg-green-500/10";
                      if (revealed && isSelected && !isCorrect) cls = "border-red-500 bg-red-500/10";
                      if (revealed && !isSelected && !isCorrect) cls = "border-slate-700 opacity-40";

                      return (
                        <div
                          key={i}
                          onClick={() => handleSelect(i)}
                          className={`p-4 rounded-xl border-2 transition-all duration-200 flex items-start gap-3 ${cls} ${revealed ? "cursor-default" : ""}`}
                        >
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5
                            ${isSelected && !revealed ? "border-primary bg-primary/20" : "border-slate-500"}
                            ${revealed && isCorrect ? "border-green-500 bg-green-500" : ""}
                            ${revealed && isSelected && !isCorrect ? "border-red-500 bg-red-500" : ""}
                          `}>
                            {revealed && isCorrect && <CheckCircle className="w-4 h-4 text-white" />}
                            {revealed && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-white" />}
                            {!revealed && isSelected && <div className="w-2 h-2 bg-primary rounded-full" />}
                          </div>
                          <div>
                            <p className={`font-medium text-sm md:text-base ${revealed && isCorrect ? "text-green-400" : revealed && isSelected && !isCorrect ? "text-red-400" : "text-slate-200"}`}>
                              {isAr ? opt.ar : opt.en}
                            </p>
                            <p className="text-slate-500 text-xs mt-0.5">{isAr ? opt.en : opt.ar}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation: shown immediately in immediate mode after reveal */}
                  {mode === "immediate" && revealed && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-5 p-4 rounded-xl bg-slate-700/50 border border-slate-600"
                    >
                      <p className="text-white font-semibold text-sm mb-1">{labels.explanation}</p>
                      <p className="text-slate-300 text-sm">{isAr ? question.explanationAr : question.explanation}</p>
                      <p className="text-slate-500 text-xs mt-1">{isAr ? question.explanation : question.explanationAr}</p>
                    </motion.div>
                  )}
                </div>

                <div className={`flex ${isRtl ? "flex-row-reverse" : "flex-row"} justify-end gap-3`}>
                  <Button
                    onClick={handleNext}
                    disabled={!canGoNext}
                    size="lg"
                    className={`rounded-full px-8 text-white flex items-center gap-2 ${mode === "immediate" ? "bg-primary hover:bg-primary/90" : "bg-indigo-600 hover:bg-indigo-500"}`}
                  >
                    {!canGoNext
                      ? labels.selectPrompt
                      : isLast
                        ? labels.submitBtn
                        : labels.nextBtn}
                    {canGoNext && (isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />)}
                  </Button>
                </div>
              </motion.div>
            )}

            {/* ── RESULTS ── */}
            {showResults && (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="text-center mb-8">
                  <Trophy className="w-16 h-16 text-primary mx-auto mb-4" />
                  <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 font-display">{labels.results}</h1>
                </div>

                <div className="bg-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl border border-slate-700 mb-8 text-center">
                  <div className={`text-6xl font-bold mb-2 ${getPerformanceColor(score, TOTAL)}`}>
                    {score}/{TOTAL}
                  </div>
                  <div className={`text-2xl font-semibold mb-4 ${getPerformanceColor(score, TOTAL)}`}>
                    {percentage}%
                  </div>
                  <p className="text-slate-300 text-lg font-medium">
                    {getPerformanceTier(score, TOTAL, isAr)}
                  </p>
                  <div className="mt-6 w-full bg-slate-700 rounded-full h-4">
                    <motion.div
                      className={`h-4 rounded-full ${percentage >= 75 ? "bg-green-500" : percentage >= 60 ? "bg-yellow-500" : "bg-red-500"}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                    />
                  </div>
                </div>

                {/* ── END-OF-QUIZ MODE: full answer review ── */}
                {mode === "endOfQuiz" && (
                  <>
                    <h2 className="text-xl font-bold text-white mb-4">{labels.review}</h2>
                    <div className="space-y-4 mb-8">
                      {examQuestions.map((q, i) => {
                        const userAnswer = finalAnswers[i];
                        const isCorrect = userAnswer === q.correctIndex;
                        return (
                          <div
                            key={i}
                            className={`rounded-xl border-2 p-4 md:p-5 ${isCorrect ? "border-green-500/40 bg-green-500/5" : "border-red-500/40 bg-red-500/5"}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="shrink-0 mt-1">
                                {isCorrect
                                  ? <CheckCircle className="w-5 h-5 text-green-500" />
                                  : <XCircle className="w-5 h-5 text-red-500" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-white font-medium text-sm mb-2">
                                  <span className="text-slate-400 mr-1">{i + 1}.</span>
                                  {isAr ? q.ar : q.en}
                                </p>

                                {userAnswer !== null && (
                                  <p className={`text-xs mb-1 ${isCorrect ? "text-green-400" : "text-red-400"}`}>
                                    <span className="font-semibold">{labels.yourAnswer}: </span>
                                    {isAr ? q.options[userAnswer].ar : q.options[userAnswer].en}
                                  </p>
                                )}
                                {!isCorrect && (
                                  <p className="text-green-400 text-xs mb-1">
                                    <span className="font-semibold">{labels.correctAnswer}: </span>
                                    {isAr ? q.options[q.correctIndex].ar : q.options[q.correctIndex].en}
                                  </p>
                                )}
                                {!isCorrect && (
                                  <div className="mt-2 p-3 rounded-lg bg-slate-700/60 border border-slate-600">
                                    <p className="text-slate-200 text-xs font-semibold mb-1">{labels.explanation}</p>
                                    <p className="text-slate-300 text-xs">{isAr ? q.explanationAr : q.explanation}</p>
                                    <p className="text-slate-500 text-xs mt-0.5">{isAr ? q.explanation : q.explanationAr}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* ── IMMEDIATE MODE: only show wrong answers ── */}
                {mode === "immediate" && (
                  <>
                    <h2 className="text-xl font-bold text-white mb-4">{labels.mistakesOnly}</h2>
                    {wrongQuestions.length === 0 ? (
                      <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-6 text-center mb-8">
                        <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-2" />
                        <p className="text-green-300 font-semibold">{labels.allCorrect}</p>
                      </div>
                    ) : (
                      <div className="space-y-4 mb-8">
                        {wrongQuestions.map(({ q, i, userAnswer }) => (
                          <div key={i} className="rounded-xl border-2 border-red-500/40 bg-red-500/5 p-4 md:p-5">
                            <div className="flex items-start gap-3">
                              <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-1" />
                              <div className="flex-1 min-w-0">
                                <p className="text-white font-medium text-sm mb-2">
                                  <span className="text-slate-400 mr-1">{i + 1}.</span>
                                  {isAr ? q.ar : q.en}
                                </p>
                                {userAnswer !== null && (
                                  <p className="text-red-400 text-xs mb-1">
                                    <span className="font-semibold">{labels.yourAnswer}: </span>
                                    {isAr ? q.options[userAnswer].ar : q.options[userAnswer].en}
                                  </p>
                                )}
                                <p className="text-green-400 text-xs mb-2">
                                  <span className="font-semibold">{labels.correctAnswer}: </span>
                                  {isAr ? q.options[q.correctIndex].ar : q.options[q.correctIndex].en}
                                </p>
                                <div className="p-3 rounded-lg bg-slate-700/60 border border-slate-600">
                                  <p className="text-slate-200 text-xs font-semibold mb-1">{labels.explanation}</p>
                                  <p className="text-slate-300 text-xs">{isAr ? q.explanationAr : q.explanation}</p>
                                  <p className="text-slate-500 text-xs mt-0.5">{isAr ? q.explanation : q.explanationAr}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                <div className={`flex flex-col sm:flex-row gap-3 ${isRtl ? "sm:flex-row-reverse" : ""}`}>
                  <Button
                    onClick={handleRestart}
                    size="lg"
                    className="rounded-full flex-1 bg-primary hover:bg-primary/90 text-white flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {labels.restart}
                  </Button>
                  <Button
                    onClick={() => setLocation("/")}
                    variant="outline"
                    size="lg"
                    className="rounded-full flex-1 border-slate-600 text-slate-300 hover:bg-slate-700 flex items-center justify-center gap-2"
                  >
                    <Home className="w-4 h-4" />
                    {labels.backHome}
                  </Button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </section>
    </Layout>
  );
}
