import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { useUser } from "@clerk/react";
import { Layout } from "@/components/layout";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { examQuestions } from "@/data/exam-questions";
import { CheckCircle, XCircle, ArrowRight, ArrowLeft, RotateCcw, Trophy, Home } from "lucide-react";

const TOTAL = examQuestions.length;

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

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(TOTAL).fill(null));
  const [selected, setSelected] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const question = examQuestions[currentIndex];
  const isLast = currentIndex === TOTAL - 1;

  const handleSelect = (idx: number) => {
    if (!confirmed) setSelected(idx);
  };

  const handleNext = () => {
    if (selected === null) return;
    const newAnswers = [...answers];
    newAnswers[currentIndex] = selected;
    setAnswers(newAnswers);

    if (isLast) {
      const finalAnswers = [...newAnswers];
      const finalScore = examQuestions.filter((q, i) => finalAnswers[i] === q.correctIndex).length;
      const finalPct = Math.round((finalScore / TOTAL) * 100);
      const userName = user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || "User";
      api.saveQuizResult({ userName, score: finalScore, total: TOTAL, percentage: finalPct }).catch(() => {});
      setShowResults(true);
    } else {
      setCurrentIndex(currentIndex + 1);
      setSelected(null);
      setConfirmed(false);
    }
  };

  const handleConfirm = () => {
    if (selected === null) return;
    setConfirmed(true);
    const newAnswers = [...answers];
    newAnswers[currentIndex] = selected;
    setAnswers(newAnswers);
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setAnswers(Array(TOTAL).fill(null));
    setSelected(null);
    setConfirmed(false);
    setShowResults(false);
  };

  const score = answers.filter((a, i) => a === examQuestions[i].correctIndex).length;
  const percentage = Math.round((score / TOTAL) * 100);

  const labels = {
    title: isAr ? "اختبار أساسيات الأمن السيبراني" : "Cybersecurity Fundamentals Exam",
    question: isAr ? "سؤال" : "Question",
    of: isAr ? "من" : "of",
    confirmBtn: isAr ? "تأكيد الإجابة" : "Confirm Answer",
    nextBtn: isAr ? "السؤال التالي" : "Next Question",
    submitBtn: isAr ? "إنهاء الاختبار" : "Submit Exam",
    results: isAr ? "نتيجتك" : "Your Results",
    score: isAr ? "النتيجة" : "Score",
    review: isAr ? "مراجعة الإجابات" : "Answer Review",
    yourAnswer: isAr ? "إجابتك" : "Your answer",
    correctAnswer: isAr ? "الإجابة الصحيحة" : "Correct answer",
    explanation: isAr ? "الشرح" : "Explanation",
    restart: isAr ? "إعادة الاختبار" : "Restart Exam",
    backHome: isAr ? "العودة للرئيسية" : "Back to Home",
    selectPrompt: isAr ? "اختر إجابة للمتابعة" : "Select an answer to continue",
  };

  return (
    <Layout>
      <section className="min-h-screen py-16 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" dir={isRtl ? "rtl" : "ltr"}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

          {!showResults ? (
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: isRtl ? -40 : 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isRtl ? 40 : -40 }}
              transition={{ duration: 0.4 }}
            >
              <div className="text-center mb-8">
                <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 font-display">{labels.title}</h1>
                <p className="text-slate-400 text-sm">
                  {labels.question} {currentIndex + 1} {labels.of} {TOTAL}
                </p>
              </div>

              <div className="mb-6">
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <motion.div
                    className="bg-primary h-2 rounded-full"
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
                {isAr && (
                  <p className="text-slate-400 text-sm mb-6">{question.en}</p>
                )}
                {!isAr && (
                  <p className="text-slate-400 text-sm mb-6">{question.ar}</p>
                )}

                <div className="space-y-3">
                  {question.options.map((opt, i) => {
                    const isSelected = selected === i;
                    const isCorrect = i === question.correctIndex;
                    let cls = "border-slate-600 hover:border-primary/60 hover:bg-slate-700/50 cursor-pointer";
                    if (isSelected && !confirmed) cls = "border-primary bg-primary/10 ring-2 ring-primary/30 cursor-pointer";
                    if (confirmed && isCorrect) cls = "border-green-500 bg-green-500/10";
                    if (confirmed && isSelected && !isCorrect) cls = "border-red-500 bg-red-500/10";
                    if (confirmed && !isSelected && !isCorrect) cls = "border-slate-700 opacity-40";

                    return (
                      <div
                        key={i}
                        onClick={() => handleSelect(i)}
                        className={`p-4 rounded-xl border-2 transition-all duration-200 flex items-start gap-3 ${cls}`}
                      >
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5
                          ${isSelected && !confirmed ? "border-primary bg-primary/20" : "border-slate-500"}
                          ${confirmed && isCorrect ? "border-green-500 bg-green-500" : ""}
                          ${confirmed && isSelected && !isCorrect ? "border-red-500 bg-red-500" : ""}
                        `}>
                          {confirmed && isCorrect && <CheckCircle className="w-4 h-4 text-white" />}
                          {confirmed && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-white" />}
                          {!confirmed && isSelected && <div className="w-2 h-2 bg-primary rounded-full" />}
                        </div>
                        <div>
                          <p className={`font-medium text-sm md:text-base ${confirmed && isCorrect ? "text-green-400" : confirmed && isSelected && !isCorrect ? "text-red-400" : "text-slate-200"}`}>
                            {isAr ? opt.ar : opt.en}
                          </p>
                          <p className="text-slate-500 text-xs mt-0.5">{isAr ? opt.en : opt.ar}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {confirmed && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-5 p-4 rounded-xl bg-slate-700/50 border border-slate-600"
                  >
                    <p className="text-slate-300 text-sm">
                      <span className="font-semibold text-primary">{labels.explanation}: </span>
                      {question.explanation}
                    </p>
                  </motion.div>
                )}
              </div>

              <div className={`flex ${isRtl ? "flex-row-reverse" : "flex-row"} justify-end gap-3`}>
                {!confirmed ? (
                  <Button
                    onClick={handleConfirm}
                    disabled={selected === null}
                    size="lg"
                    className="rounded-full px-8 bg-primary hover:bg-primary/90 text-white"
                  >
                    {selected === null ? labels.selectPrompt : labels.confirmBtn}
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    size="lg"
                    className="rounded-full px-8 bg-primary hover:bg-primary/90 text-white flex items-center gap-2"
                  >
                    {isLast ? labels.submitBtn : labels.nextBtn}
                    {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                  </Button>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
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

              <h2 className="text-xl font-bold text-white mb-4">{labels.review}</h2>

              <div className="space-y-4 mb-8">
                {examQuestions.map((q, i) => {
                  const userAnswer = answers[i];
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
                          <p className="text-white font-medium text-sm mb-1">
                            <span className="text-slate-400 mr-1">{i + 1}.</span>
                            {isAr ? q.ar : q.en}
                          </p>

                          {userAnswer !== null && (
                            <p className={`text-xs mb-1 ${isCorrect ? "text-green-400" : "text-red-400"}`}>
                              <span className="font-semibold">{labels.yourAnswer}: </span>
                              {isAr ? q.options[userAnswer].ar : q.options[userAnswer].en}
                            </p>
                          )}
                          <p className="text-green-400 text-xs mb-1">
                            <span className="font-semibold">{labels.correctAnswer}: </span>
                            {isAr ? q.options[q.correctIndex].ar : q.options[q.correctIndex].en}
                          </p>
                          <p className="text-slate-400 text-xs">
                            <span className="font-semibold text-slate-300">{labels.explanation}: </span>
                            {q.explanation}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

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
        </div>
      </section>
    </Layout>
  );
}
