import { useState, useMemo, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Layout } from "@/components/layout";
import { useUser } from "@clerk/react";
import {
  Shield, ShieldCheck, BookOpen, Eye, Cloud, BarChart3,
  ClipboardList, FileCheck, ChevronRight, ChevronLeft,
  CheckCircle, XCircle, ArrowLeft, Trophy, AlertCircle,
  Plus, Minus, RefreshCw, Home, Layers, Zap, UserCheck, Award, Activity,
} from "lucide-react";
import questionsRaw from "@/data/questions.json";

type Difficulty = "Easy" | "Medium" | "Hard" | "Expert";
type Screen = "builder" | "mode-select" | "test" | "results";
type QuizMode = "immediate" | "endOfQuiz";

interface Question {
  id: number;
  level: string;
  difficulty: string;
  domain: string;
  category: string;
  question: string;
  options: { A: string; B: string; C: string; D: string; E?: string; F?: string };
  correct: string;
  explanation?: string;
  explanationAr?: string;
}

const allQuestions = questionsRaw as Question[];

function isCorrectAnswer(q: Question, answer: string | undefined): boolean {
  if (!answer) return false;
  if (!q.correct.includes(",")) return answer === q.correct;
  return answer.split(",").sort().join(",") === q.correct.split(",").sort().join(",");
}

const CATEGORIES = [
  { key: "Cybersecurity Fundamentals", icon: Shield,      color: "blue",   bg: "bg-blue-50",   border: "border-blue-200",   iconBg: "bg-blue-100",   iconColor: "text-blue-600" },
  { key: "GRC",                         icon: BarChart3,   color: "indigo", bg: "bg-indigo-50", border: "border-indigo-200", iconBg: "bg-indigo-100", iconColor: "text-indigo-600" },
  { key: "ISO 27001",                   icon: FileCheck,   color: "violet", bg: "bg-violet-50", border: "border-violet-200", iconBg: "bg-violet-100", iconColor: "text-violet-600" },
  { key: "SOC",                         icon: Eye,         color: "teal",   bg: "bg-teal-50",   border: "border-teal-200",   iconBg: "bg-teal-100",   iconColor: "text-teal-600" },
  { key: "Cloud Security",              icon: Cloud,       color: "cyan",   bg: "bg-cyan-50",   border: "border-cyan-200",   iconBg: "bg-cyan-100",   iconColor: "text-cyan-700" },
  { key: "NCA Frameworks",              icon: ShieldCheck, color: "orange", bg: "bg-orange-50", border: "border-orange-200", iconBg: "bg-orange-100", iconColor: "text-orange-600" },
  { key: "Scenario Questions",          icon: ClipboardList,color:"green",  bg: "bg-green-50",  border: "border-green-200",  iconBg: "bg-green-100",  iconColor: "text-green-600" },
  { key: "Security+",                   icon: Award,       color: "rose",   bg: "bg-rose-50",   border: "border-rose-200",   iconBg: "bg-rose-100",   iconColor: "text-rose-600" },
  { key: "CySA+",                       icon: Activity,    color: "purple", bg: "bg-purple-50", border: "border-purple-200", iconBg: "bg-purple-100", iconColor: "text-purple-600" },
];

const DIFFICULTIES: { key: Difficulty; label: string; labelAr: string; color: string; activeBg: string }[] = [
  { key: "Easy",   label: "Easy",   labelAr: "سهل",   color: "text-green-600",  activeBg: "bg-green-500 text-white" },
  { key: "Medium", label: "Medium", labelAr: "متوسط", color: "text-amber-600",  activeBg: "bg-amber-500 text-white" },
  { key: "Hard",   label: "Hard",   labelAr: "صعب",   color: "text-red-600",    activeBg: "bg-red-500 text-white" },
  { key: "Expert", label: "Expert", labelAr: "خبير",  color: "text-violet-600", activeBg: "bg-violet-600 text-white" },
];

const DIFFICULTY_ORDER: Difficulty[] = ["Easy", "Medium", "Hard", "Expert"];

const PRESET_EXAMS = [
  {
    key: "cf-exam",
    title: "Cybersecurity Fundamentals Exam",
    titleAr: "اختبار أساسيات الأمن السيبراني",
    desc: "A comprehensive 40-question exam covering core cybersecurity concepts, CIA Triad, threats, and best practices.",
    descAr: "اختبار شامل من 40 سؤالاً يغطي مفاهيم الأمن السيبراني الأساسية، مثلث CIA، التهديدات، والممارسات الفضلى.",
    questionCount: 40,
    difficulty: "Hard" as Difficulty,
    counts: { "Cybersecurity Fundamentals": 40 },
    icon: Shield,
    bg: "bg-blue-50",
    border: "border-blue-200",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
  },
];

function getAvailable(category: string, difficulty: Difficulty) {
  const included = DIFFICULTY_ORDER.slice(0, DIFFICULTY_ORDER.indexOf(difficulty) + 1);
  return allQuestions.filter(q => q.category === category && included.includes(q.difficulty as Difficulty));
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

export default function QuestionBankPage() {
  const { language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const ar = language === "ar";
  const { user, isLoaded } = useUser();

  const [screen, setScreen] = useState<Screen>("builder");
  const [quizMode, setQuizMode] = useState<QuizMode>("endOfQuiz");
  const [userName, setUserName] = useState("");
  const [isAutoFilled, setIsAutoFilled] = useState(false);

  useEffect(() => {
    if (!isLoaded || !user) return;
    const derived =
      user.fullName?.trim() ||
      [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
      user.firstName?.trim() ||
      "";
    if (derived && userName === "") {
      setUserName(derived);
      setIsAutoFilled(true);
    }
  }, [isLoaded, user?.fullName, user?.firstName, user?.lastName]);

  const handleUserName = (v: string) => {
    setUserName(v);
    setIsAutoFilled(false);
  };

  const [difficulty, setDifficulty] = useState<Difficulty>("Easy");
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [testQuestions, setTestQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const totalSelected = useMemo(() => Object.values(counts).reduce((s, v) => s + v, 0), [counts]);

  const selectedCategories = useMemo(() =>
    CATEGORIES.filter(c => (counts[c.key] || 0) > 0), [counts]);

  const handleCount = useCallback((cat: string, delta: number) => {
    const avail = getAvailable(cat, difficulty).length;
    setCounts(prev => {
      const cur = prev[cat] || 0;
      const next = Math.max(0, Math.min(avail, cur + delta));
      return { ...prev, [cat]: next };
    });
  }, [difficulty]);

  const handleDifficultyChange = (d: Difficulty) => {
    setDifficulty(d);
    setCounts({});
  };

  const handlePreset = useCallback((presetDifficulty: Difficulty, presetCounts: Record<string, number>) => {
    setDifficulty(presetDifficulty);
    setCounts(presetCounts);
  }, []);

  const buildTest = () => {
    if (totalSelected === 0 || userName.trim() === "") return;
    const questions: Question[] = [];
    CATEGORIES.forEach(c => {
      const n = counts[c.key] || 0;
      if (n > 0) {
        const pool = shuffleArray(getAvailable(c.key, difficulty));
        questions.push(...pool.slice(0, n));
      }
    });
    setTestQuestions(shuffleArray(questions));
    setCurrentIdx(0);
    setAnswers({});
    setSubmitted(false);
    setScreen("mode-select");
  };

  const startTest = (mode: QuizMode) => {
    setQuizMode(mode);
    setScreen("test");
  };

  const handleAnswer = (qId: number, opt: string) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qId]: opt }));
  };

  const score = useMemo(() =>
    testQuestions.filter(q => isCorrectAnswer(q, answers[q.id])).length,
  [testQuestions, answers]);

  const pct = testQuestions.length > 0 ? Math.round((score / testQuestions.length) * 100) : 0;

  const catBreakdown = useMemo(() => {
    const map: Record<string, { total: number; correct: number }> = {};
    testQuestions.forEach(q => {
      if (!map[q.category]) map[q.category] = { total: 0, correct: 0 };
      map[q.category].total++;
      if (isCorrectAnswer(q, answers[q.id])) map[q.category].correct++;
    });
    return map;
  }, [testQuestions, answers]);

  const goToResults = () => {
    api.saveAssessmentResult({
      userName: userName.trim() || (ar ? "المتقدم" : "Candidate"),
      difficulty,
      score,
      total: testQuestions.length,
      percentage: pct,
      categoryBreakdown: catBreakdown,
    }).catch(() => {});
    setScreen("results");
  };

  const submitTest = () => {
    setSubmitted(true);
    goToResults();
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-blue-50/60 to-white pt-6">
        <AnimatePresence mode="wait">
          {screen === "builder" && (
            <BuilderScreen
              key="builder"
              ar={ar} isRtl={isRtl}
              isSignedIn={!!user}
              difficulty={difficulty} onDifficultyChange={handleDifficultyChange}
              counts={counts} onCount={handleCount}
              userName={userName} onUserName={handleUserName}
              isAutoFilled={isAutoFilled}
              totalSelected={totalSelected}
              onBuild={buildTest}
              onBack={() => setLocation("/")}
              onPreset={handlePreset}
            />
          )}
          {screen === "mode-select" && (
            <ModeSelectScreen
              key="mode-select"
              ar={ar} isRtl={isRtl}
              questionCount={testQuestions.length}
              onSelect={startTest}
              onBack={() => setScreen("builder")}
            />
          )}
          {screen === "test" && (
            <TestScreen
              key="test"
              ar={ar} isRtl={isRtl}
              quizMode={quizMode}
              testName={userName.trim() || (ar ? "المتقدم" : "Candidate")}
              difficulty={difficulty}
              questions={testQuestions}
              currentIdx={currentIdx}
              onIdx={setCurrentIdx}
              answers={answers}
              onAnswer={handleAnswer}
              submitted={submitted}
              onSubmit={submitTest}
              onResults={goToResults}
              onBack={() => setScreen("mode-select")}
            />
          )}
          {screen === "results" && (
            <ResultsScreen
              key="results"
              ar={ar} isRtl={isRtl}
              userName={userName.trim() || (ar ? "المتقدم" : "Candidate")}
              difficulty={difficulty}
              questions={testQuestions}
              answers={answers}
              score={score} pct={pct}
              catBreakdown={catBreakdown}
              onRetry={() => { setScreen("test"); setAnswers({}); setSubmitted(false); setCurrentIdx(0); }}
              onNew={() => { setScreen("builder"); setCounts({}); setUserName(""); setIsAutoFilled(false); }}
              onHome={() => setLocation("/")}
            />
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

/* ── MODE SELECT SCREEN ── */
function ModeSelectScreen({ ar, isRtl, questionCount, onSelect, onBack }: {
  ar: boolean; isRtl: boolean; questionCount: number;
  onSelect: (mode: QuizMode) => void; onBack: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto px-4 sm:px-6 py-14"
    >
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-[#0F4C81] text-sm mb-8 transition-colors">
        {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        {ar ? "العودة" : "Back"}
      </button>

      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-[#0F4C81] font-semibold text-sm mb-4">
          <Layers className="w-4 h-4" />
          {ar ? "مركز التقييم" : "Assessment Hub"}
        </div>
        <h1 className="text-3xl md:text-4xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-br from-[#0F4C81] via-[#2E86C1] to-indigo-600 mb-3">
          {ar ? "اختر تجربة التقييم" : "Choose Your Assessment Experience"}
        </h1>
        <p className="text-slate-500">
          {ar
            ? "اختر الطريقة التي تريد من خلالها خوض تقييمك واستقبال التغذية الراجعة."
            : "Select how you want to experience your assessment and receive feedback."}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        {/* Training Mode */}
        <button
          onClick={() => onSelect("immediate")}
          className="group text-start p-7 rounded-3xl border-2 border-slate-200 bg-white hover:border-[#0F4C81] hover:shadow-lg hover:shadow-blue-900/8 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
        >
          <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center mb-5 group-hover:bg-blue-200 transition-colors">
            <Zap className="w-6 h-6 text-[#0F4C81]" />
          </div>
          <h3 className="text-slate-800 font-bold text-lg mb-2">
            {ar ? "وضع التدريب" : "Training Mode"}
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed">
            {ar
              ? "تلقَّ تغذية راجعة فورية بعد كل سؤال لتتعلم وتتحسن مع تقدمك."
              : "Receive instant feedback after each question to learn and improve as you progress."}
          </p>
        </button>

        {/* Assessment Mode */}
        <button
          onClick={() => onSelect("endOfQuiz")}
          className="group text-start p-7 rounded-3xl border-2 border-slate-200 bg-white hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-900/8 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        >
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center mb-5 group-hover:bg-indigo-200 transition-colors">
            <ClipboardList className="w-6 h-6 text-indigo-600" />
          </div>
          <h3 className="text-slate-800 font-bold text-lg mb-2">
            {ar ? "وضع التقييم" : "Assessment Mode"}
          </h3>
          <p className="text-slate-500 text-sm leading-relaxed">
            {ar
              ? "أكمل التقييم كاملاً واستقبل تقييمًا تفصيليًا شاملاً في النهاية."
              : "Complete the full assessment and receive a detailed evaluation at the end."}
          </p>
        </button>
      </div>
    </motion.div>
  );
}

/* ── BUILDER SCREEN ── */
function BuilderScreen({ ar, isRtl, isSignedIn, isAutoFilled, difficulty, onDifficultyChange, counts, onCount, userName, onUserName, totalSelected, onBuild, onBack, onPreset }: {
  ar: boolean; isRtl: boolean; isSignedIn: boolean; isAutoFilled: boolean;
  difficulty: Difficulty; onDifficultyChange: (d: Difficulty) => void;
  counts: Record<string, number>; onCount: (cat: string, delta: number) => void;
  userName: string; onUserName: (v: string) => void;
  totalSelected: number; onBuild: () => void; onBack: () => void;
  onPreset: (difficulty: Difficulty, counts: Record<string, number>) => void;
}) {
  return (
    <motion.div initial="hidden" animate="visible" exit={{ opacity: 0 }} variants={stagger}
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* Header */}
      <motion.div variants={fadeUp} className="mb-10">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-[#0F4C81] text-sm mb-6 transition-colors">
          {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {ar ? "العودة إلى الرئيسية" : "Back to Home"}
        </button>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-[#0F4C81] font-semibold text-sm mb-4">
          <Layers className="w-4 h-4" />
          {ar ? "مركز التقييم" : "Assessment Hub"}
        </div>
        <h1 className="text-4xl md:text-5xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-br from-[#0F4C81] via-[#2E86C1] to-indigo-600 mb-3">
          {ar ? "أنشئ اختبارك المخصص" : "Build Your Custom Test"}
        </h1>
        <p className="text-slate-500 text-lg max-w-2xl">
          {ar ? "اختر المستوى والفئات وعدد الأسئلة لكل فئة لبناء اختبار مخصص خاص بك"
               : "Choose difficulty, categories, and how many questions per category to build your personalized test."}
        </p>
      </motion.div>

      {/* Your Name (required) */}
      <motion.div variants={fadeUp} className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <label className="block text-sm font-semibold text-slate-700">
            {ar ? "اسمك" : "Your Name"} <span className="text-red-500">*</span>
          </label>
          {isAutoFilled && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
              <UserCheck className="w-3 h-3" />
              {ar ? "مُعبَّأ من ملفك الشخصي" : "Auto-filled from your profile"}
            </span>
          )}
        </div>
        <p className="text-xs text-slate-400 mb-2">
          {isSignedIn
            ? (ar ? "يمكنك تعديل الاسم إن أردت" : "You can still edit it if you'd like")
            : (ar ? "يُستخدم لإنشاء تقرير التقييم الشخصي الخاص بك" : "Used to generate your personalized assessment report")}
        </p>
        <Input
          value={userName}
          onChange={e => onUserName(e.target.value)}
          placeholder={ar ? "أدخل اسمك الكامل" : "Enter your full name"}
          className={`max-w-lg bg-white rounded-2xl h-12 text-base transition-colors ${
            userName.trim() === ""
              ? "border-slate-200 focus:border-[#0F4C81]"
              : "border-green-400 focus:border-green-500"
          }`}
        />
        {userName.trim() === "" && (
          <p className="text-xs text-red-400 mt-1.5">{ar ? "الاسم مطلوب للمتابعة" : "Name is required to proceed"}</p>
        )}
      </motion.div>

      {/* ── Preset Exams ── */}
      <motion.div variants={fadeUp} className="mb-10">
        <div className="flex items-center gap-3 mb-5">
          <h2 className="text-lg font-bold text-slate-800">
            {ar ? "الاختبارات الجاهزة" : "Ready-Made Exams"}
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
            {ar ? "جديد" : "Quick Start"}
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PRESET_EXAMS.map((preset) => {
            const IconComp = preset.icon;
            const isActive = counts[Object.keys(preset.counts)[0]] === preset.questionCount && difficulty === preset.difficulty;
            return (
              <button
                key={preset.key}
                onClick={() => onPreset(preset.difficulty, preset.counts)}
                className={`group text-start p-5 rounded-2xl border-2 transition-all duration-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-300 ${
                  isActive
                    ? `${preset.border} ${preset.bg} shadow-md`
                    : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/50"
                }`}
              >
                <div className={`w-10 h-10 rounded-xl ${preset.iconBg} flex items-center justify-center mb-3 group-hover:scale-105 transition-transform`}>
                  <IconComp className={`w-5 h-5 ${preset.iconColor}`} />
                </div>
                <h3 className={`font-bold text-sm mb-1 ${isActive ? preset.iconColor : "text-slate-800"}`}>
                  {ar ? preset.titleAr : preset.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-2">
                  {ar ? preset.descAr : preset.desc}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${preset.iconBg} ${preset.iconColor}`}>
                    {preset.questionCount} {ar ? "سؤال" : "questions"}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-600">
                    {ar ? "صعب" : "Hard"}
                  </span>
                  {isActive && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-green-50 text-green-600">
                      {ar ? "محدد" : "Selected"}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-400 mt-3">
          {ar
            ? "* يمكنك تخصيص الاختبار يدوياً بالضغط على الخيارات أدناه."
            : "* You can still customize the test manually using the options below."}
        </p>
      </motion.div>

      {/* Difficulty */}
      <motion.div variants={fadeUp} className="mb-10">
        <h2 className="text-lg font-bold text-slate-800 mb-4">
          {ar ? "١. اختر مستوى الصعوبة" : "1. Select Difficulty Level"}
        </h2>
        <div className="flex flex-wrap gap-3">
          {DIFFICULTIES.map(d => (
            <button
              key={d.key}
              onClick={() => onDifficultyChange(d.key)}
              className={`px-6 py-3 rounded-2xl text-sm font-bold border-2 transition-all duration-200 ${
                difficulty === d.key
                  ? d.activeBg + " border-transparent shadow-md scale-105"
                  : `bg-white ${d.color} border-slate-200 hover:border-slate-300 hover:shadow-sm`
              }`}
            >
              {ar ? d.labelAr : d.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-2">
          {ar
            ? "* المستويات الأعلى تتضمن أسئلة أكثر تقدمًا قائمة على السيناريوهات والتحليل."
            : "* Higher levels include more advanced, scenario-based, and analytical questions."}
        </p>
      </motion.div>

      {/* Categories */}
      <motion.div variants={fadeUp} className="mb-10">
        <h2 className="text-lg font-bold text-slate-800 mb-5">
          {ar ? "٢. اختر الفئات وعدد الأسئلة" : "2. Select Categories & Question Count"}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map(cat => {
            const available = getAvailable(cat.key, difficulty).length;
            const count = counts[cat.key] || 0;
            const unavailable = available === 0;
            const IconComp = cat.icon;
            return (
              <motion.div key={cat.key} variants={fadeUp}>
                <Card className={`border-2 transition-all duration-300 ${
                  count > 0
                    ? `${cat.border} shadow-md`
                    : unavailable
                      ? "border-slate-100 opacity-60"
                      : "border-slate-100 hover:border-slate-200 hover:shadow-sm"
                } rounded-3xl`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3 mb-4">
                      <div className={`shrink-0 w-10 h-10 rounded-xl ${cat.iconBg} flex items-center justify-center`}>
                        <IconComp className={`w-5 h-5 ${cat.iconColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-800 text-sm leading-tight">{cat.key}</h3>
                        <p className={`text-xs mt-0.5 font-medium ${unavailable ? "text-red-400" : "text-slate-400"}`}>
                          {unavailable
                            ? (ar ? "غير متاح بهذا المستوى" : "Not available at this level")
                            : `${available} ${ar ? "سؤال متاح" : "questions available"}`}
                        </p>
                      </div>
                    </div>

                    {/* Stepper */}
                    <div className="flex items-center justify-between">
                      <button
                        disabled={count === 0 || unavailable}
                        onClick={() => onCount(cat.key, -1)}
                        className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <Minus className="w-4 h-4 text-slate-600" />
                      </button>
                      <div className="text-center">
                        <span className={`text-2xl font-black font-display ${count > 0 ? cat.iconColor : "text-slate-300"}`}>
                          {count}
                        </span>
                        <span className="text-xs text-slate-400 block">{ar ? "سؤال" : "questions"}</span>
                      </div>
                      <button
                        disabled={count >= available || unavailable}
                        onClick={() => onCount(cat.key, 1)}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed transition-colors ${
                          count > 0 ? `${cat.iconBg} ${cat.iconColor} hover:opacity-80` : "bg-slate-100 hover:bg-slate-200"
                        }`}
                      >
                        <Plus className={`w-4 h-4 ${count > 0 ? cat.iconColor : "text-slate-600"}`} />
                      </button>
                    </div>

                    {/* Mini progress bar */}
                    {!unavailable && (
                      <div className="mt-3 h-1 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${cat.iconBg.replace("bg-", "bg-").replace("-50", "-400")}`}
                          style={{ width: `${available > 0 ? (count / available) * 100 : 0}%` }}
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Bottom strip */}
      <motion.div variants={fadeUp}
        className="sticky bottom-4 bg-white/90 backdrop-blur-md rounded-3xl border border-slate-100 shadow-xl p-5 flex flex-col sm:flex-row items-center gap-4">
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-700">
            {totalSelected > 0
              ? (ar ? `${totalSelected} سؤال محدد` : `${totalSelected} questions selected`)
              : (ar ? "لم يتم تحديد أسئلة بعد" : "No questions selected yet")}
          </p>
          {totalSelected > 0 && (
            <p className="text-xs text-slate-400 mt-0.5">
              {ar ? `الوقت التقديري: ${totalSelected * 2} دقيقة` : `Estimated time: ~${totalSelected * 2} min`}
            </p>
          )}
        </div>
        <Button
          onClick={onBuild}
          disabled={totalSelected === 0 || userName.trim() === ""}
          className="bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white rounded-full px-8 h-12 font-bold shadow-lg disabled:opacity-40 hover:-translate-y-0.5 transition-all"
        >
          {ar ? "المتابعة إلى إعداد التقييم" : "Continue to Assessment Setup"}
          {isRtl ? <ChevronLeft className="w-4 h-4 ms-1" /> : <ChevronRight className="w-4 h-4 ms-1" />}
        </Button>
      </motion.div>
    </motion.div>
  );
}

/* ── TEST SCREEN ── */
function TestScreen({ ar, isRtl, quizMode, testName, difficulty, questions, currentIdx, onIdx, answers, onAnswer, submitted, onSubmit, onResults, onBack }: {
  ar: boolean; isRtl: boolean; quizMode: QuizMode; testName: string; difficulty: Difficulty;
  questions: Question[]; currentIdx: number; onIdx: (i: number) => void;
  answers: Record<number, string>; onAnswer: (id: number, opt: string) => void;
  submitted: boolean; onSubmit: () => void; onResults: () => void; onBack: () => void;
}) {
  const [revealedIds, setRevealedIds] = useState<Set<number>>(new Set());

  const q = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const progress = quizMode === "immediate"
    ? ((currentIdx + 1) / questions.length) * 100
    : (answeredCount / questions.length) * 100;

  const catMeta = CATEGORIES.find(c => c.key === q.category) || CATEGORIES[0];
  const IconComp = catMeta.icon;
  const opts = (["A", "B", "C", "D", "E", "F"] as const).filter(k => !!q.options[k]);
  const isRevealed = quizMode === "immediate" ? revealedIds.has(q.id) : submitted;
  const isLast = currentIdx === questions.length - 1;

  const isMulti = q.correct.includes(",");
  const correctSet = new Set(q.correct.split(","));
  const selectedSet = new Set((answers[q.id] || "").split(",").filter(Boolean));

  const diffColor: Record<Difficulty, string> = {
    Easy: "bg-green-100 text-green-700",
    Medium: "bg-amber-100 text-amber-700",
    Hard: "bg-red-100 text-red-700",
    Expert: "bg-violet-100 text-violet-700",
  };

  const handleOptionClick = (opt: string) => {
    if (isRevealed || submitted) return;
    if (isMulti) {
      const next = new Set(selectedSet);
      if (next.has(opt)) next.delete(opt); else next.add(opt);
      const val = [...next].sort().join(",");
      onAnswer(q.id, val);
      if (quizMode === "immediate" && next.size === correctSet.size) {
        setRevealedIds(prev => new Set(prev).add(q.id));
      }
    } else {
      onAnswer(q.id, opt);
      if (quizMode === "immediate") {
        setRevealedIds(prev => new Set(prev).add(q.id));
      }
    }
  };

  const handleNext = () => {
    if (isLast) {
      onResults();
    } else {
      onIdx(currentIdx + 1);
    }
  };

  const modeLabel = quizMode === "immediate"
    ? (ar ? "فوري" : "Immediate")
    : (ar ? "في النهاية" : "End Review");

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="max-w-3xl mx-auto px-4 sm:px-6 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-[#0F4C81] text-sm transition-colors">
          {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {ar ? "العودة" : "Back"}
        </button>
        <div className="text-center">
          <h1 className="font-bold text-[#0F4C81] text-base">{testName}</h1>
          <div className="flex items-center justify-center gap-2 mt-0.5">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${diffColor[difficulty]}`}>
              {ar ? DIFFICULTIES.find(d => d.key === difficulty)?.labelAr : difficulty}
            </span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${quizMode === "immediate" ? "bg-blue-100 text-[#0F4C81]" : "bg-indigo-100 text-indigo-600"}`}>
              {modeLabel}
            </span>
          </div>
        </div>
        <span className="text-sm font-medium text-slate-500">
          {currentIdx + 1} / {questions.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-slate-100 rounded-full mb-8 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${quizMode === "immediate" ? "bg-gradient-to-r from-[#0F4C81] to-blue-400" : "bg-gradient-to-r from-[#0F4C81] to-indigo-500"}`}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      {/* Question card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: isRtl ? -30 : 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: isRtl ? 30 : -30 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="rounded-3xl border border-slate-100 shadow-lg shadow-blue-900/5 mb-6 overflow-hidden">
            {/* Category header */}
            <div className={`${catMeta.bg} px-6 py-4 flex items-center gap-3 border-b ${catMeta.border}`}>
              <div className={`w-8 h-8 rounded-xl ${catMeta.iconBg} flex items-center justify-center shrink-0`}>
                <IconComp className={`w-4 h-4 ${catMeta.iconColor}`} />
              </div>
              <span className={`text-sm font-bold ${catMeta.iconColor}`}>{q.category}</span>
              <span className="ms-auto text-xs text-slate-400 font-medium">#{q.id}</span>
            </div>

            <CardContent className="p-6">
              <p className="text-base font-semibold text-slate-800 leading-relaxed mb-2">{q.question}</p>
              {isMulti && (
                <p className="text-xs font-semibold text-purple-600 bg-purple-50 border border-purple-200 rounded-lg px-3 py-1.5 mb-5 inline-block">
                  {ar ? `اختر ${correctSet.size} إجابات` : `Select ${correctSet.size} answers`}
                </p>
              )}
              {!isMulti && <div className="mb-5" />}

              <div className="space-y-3">
                {opts.map(opt => {
                  const isSelected = selectedSet.has(opt);
                  const isCorrectOpt = correctSet.has(opt);
                  let cls = "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 cursor-pointer";
                  if (isSelected && !isRevealed) cls = `${catMeta.border} ${catMeta.bg} cursor-pointer`;
                  if (isRevealed && isCorrectOpt) cls = "border-green-400 bg-green-50 cursor-default";
                  if (isRevealed && isSelected && !isCorrectOpt) cls = "border-red-400 bg-red-50 cursor-default";
                  if (isRevealed && !isSelected && !isCorrectOpt) cls = "border-slate-100 bg-slate-50/50 opacity-60 cursor-default";

                  return (
                    <button
                      key={opt}
                      onClick={() => handleOptionClick(opt)}
                      disabled={isRevealed}
                      className={`w-full flex items-start gap-4 p-4 rounded-2xl border-2 transition-all duration-150 text-start ${cls}`}
                    >
                      <span className={`shrink-0 w-7 h-7 ${isMulti ? "rounded-lg" : "rounded-full"} text-xs font-black flex items-center justify-center transition-colors ${
                        isSelected && !isRevealed ? `${catMeta.iconBg} ${catMeta.iconColor}` :
                        isRevealed && isCorrectOpt ? "bg-green-500 text-white" :
                        isRevealed && isSelected && !isCorrectOpt ? "bg-red-500 text-white" :
                        "bg-slate-100 text-slate-500"
                      }`}>
                        {opt}
                      </span>
                      <span className="text-sm font-medium text-slate-700 leading-relaxed flex-1">{q.options[opt]}</span>
                      {isRevealed && isCorrectOpt && <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />}
                      {isRevealed && isSelected && !isCorrectOpt && <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />}
                    </button>
                  );
                })}
              </div>

              {/* Feedback banner */}
              {isRevealed && (() => {
                const answered = isCorrectAnswer(q, answers[q.id]);
                const explanation = ar ? (q.explanationAr || q.explanation) : (q.explanation || q.explanationAr);
                const explanationSecondary = ar ? q.explanation : q.explanationAr;
                const correctLetters = q.correct.split(",");
                const correctTexts = correctLetters.map(l => {
                  const raw = q.options[l as keyof typeof q.options] || "";
                  const parts = raw.split(" / ");
                  return ar ? (parts[1]?.trim() || parts[0]?.trim() || raw) : (parts[0]?.trim() || raw);
                });
                return (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className={`mt-4 p-4 rounded-2xl flex items-start gap-3 ${
                      answered ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
                    }`}
                  >
                    {answered
                      ? <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                      : <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold ${answered ? "text-green-800" : "text-red-700"}`}>
                        {answered
                          ? (ar ? "إجابة صحيحة!" : "Correct!")
                          : (ar ? "إجابة خاطئة" : "Incorrect")}
                      </p>
                      {!answered && (
                        <div className="mt-2 space-y-1">
                          <p className="text-xs font-semibold text-red-600">
                            {ar ? (isMulti ? "الإجابات الصحيحة:" : "الإجابة الصحيحة:") : (isMulti ? "Correct answers:" : "Correct answer:")}
                          </p>
                          {correctTexts.map((t, i) => (
                            <p key={i} className="text-sm font-bold text-slate-800">{correctLetters[i]}. {t}</p>
                          ))}
                          {explanation && (
                            <div className="mt-3 pt-3 border-t border-red-200">
                              <p className="text-xs font-semibold text-red-600 mb-1">
                                {ar ? "السبب:" : "Why:"}
                              </p>
                              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{explanation}</p>
                              {explanationSecondary && (
                                <p className="text-xs text-slate-400 mt-1 leading-relaxed whitespace-pre-line">{explanationSecondary}</p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })()}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      {quizMode === "immediate" ? (
        /* ── IMMEDIATE MODE: linear Next / View Results ── */
        <div className="flex justify-end">
          <Button
            onClick={handleNext}
            disabled={!revealedIds.has(q.id)}
            className="rounded-full bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white font-bold px-8 disabled:opacity-40"
          >
            {isLast
              ? (ar ? "عرض النتائج" : "View Results")
              : (ar ? "السؤال التالي" : "Next Question")}
            {isRtl ? <ChevronLeft className="w-4 h-4 ms-1" /> : <ChevronRight className="w-4 h-4 ms-1" />}
          </Button>
        </div>
      ) : (
        /* ── END-OF-QUIZ MODE: free navigation + Submit ── */
        <>
          <div className="flex items-center justify-between gap-3">
            <Button
              variant="outline"
              onClick={() => onIdx(Math.max(0, currentIdx - 1))}
              disabled={currentIdx === 0}
              className="rounded-full border-slate-200"
            >
              {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              {ar ? "السابق" : "Previous"}
            </Button>

            {/* Question dots (max 12 visible) */}
            <div className="flex flex-wrap gap-1.5 justify-center max-w-xs">
              {questions.slice(0, Math.min(12, questions.length)).map((qItem, i) => (
                <button
                  key={i}
                  onClick={() => onIdx(i)}
                  className={`w-7 h-7 rounded-full text-[11px] font-bold transition-all ${
                    i === currentIdx ? "bg-[#0F4C81] text-white scale-110 shadow-md" :
                    answers[qItem.id] ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
                  }`}
                >{i + 1}</button>
              ))}
              {questions.length > 12 && (
                <span className="text-xs text-slate-400 flex items-center">+{questions.length - 12}</span>
              )}
            </div>

            {currentIdx < questions.length - 1 ? (
              <Button
                onClick={() => onIdx(currentIdx + 1)}
                className="rounded-full bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white"
              >
                {ar ? "التالي" : "Next"}
                {isRtl ? <ChevronLeft className="w-4 h-4 ms-1" /> : <ChevronRight className="w-4 h-4 ms-1" />}
              </Button>
            ) : (
              <Button
                onClick={submitted ? onResults : onSubmit}
                className={`rounded-full font-bold ${submitted ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white" : "bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white"}`}
              >
                {submitted ? (ar ? "عرض النتائج" : "View Results") : (ar ? "إنهاء الاختبار" : "Submit Test")}
              </Button>
            )}
          </div>

          {/* Unanswered warning */}
          {!submitted && answeredCount < questions.length && (
            <p className="text-center text-xs text-amber-600 mt-4 flex items-center justify-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              {ar ? `${questions.length - answeredCount} أسئلة غير مجابة` : `${questions.length - answeredCount} questions unanswered`}
            </p>
          )}
        </>
      )}
    </motion.div>
  );
}

/* ── RESULTS SCREEN ── */
function ResultsScreen({ ar, isRtl, userName, difficulty, questions, answers, score, pct, catBreakdown, onRetry, onNew, onHome }: {
  ar: boolean; isRtl: boolean; userName: string; difficulty: Difficulty;
  questions: Question[]; answers: Record<number, string>;
  score: number; pct: number;
  catBreakdown: Record<string, { total: number; correct: number }>;
  onRetry: () => void; onNew: () => void; onHome: () => void;
}) {
  const grade = pct >= 90 ? { label: ar ? "ممتاز" : "Excellent", color: "text-green-600", bg: "bg-green-50 border-green-200", icon: "🏆" }
    : pct >= 75 ? { label: ar ? "جيد جداً" : "Very Good", color: "text-blue-600", bg: "bg-blue-50 border-blue-200", icon: "🥈" }
    : pct >= 60 ? { label: ar ? "جيد" : "Good", color: "text-amber-600", bg: "bg-amber-50 border-amber-200", icon: "🥉" }
    : { label: ar ? "يحتاج مراجعة" : "Needs Improvement", color: "text-red-600", bg: "bg-red-50 border-red-200", icon: "📚" };

  const diffColor: Record<Difficulty, string> = {
    Easy: "bg-green-100 text-green-700",
    Medium: "bg-amber-100 text-amber-700",
    Hard: "bg-red-100 text-red-700",
    Expert: "bg-violet-100 text-violet-700",
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto px-4 sm:px-6 py-10">

      {/* Score card */}
      <Card className="rounded-3xl border border-slate-100 shadow-xl shadow-blue-900/8 overflow-hidden mb-8">
        <div className="bg-gradient-to-br from-[#0F4C81] to-indigo-700 px-8 py-10 text-center text-white">
          <div className="text-5xl mb-3">{grade.icon}</div>
          <p className="text-white/60 text-sm font-medium mb-1">{ar ? "المتقدم" : "Candidate"}</p>
          <h1 className="text-3xl font-black font-display mb-1">{userName}</h1>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${diffColor[difficulty]} mt-2 inline-block`}>
            {ar ? DIFFICULTIES.find(d => d.key === difficulty)?.labelAr : difficulty}
          </span>
          <div className="mt-8 flex items-end justify-center gap-2">
            <span className="text-7xl font-black">{pct}</span>
            <span className="text-3xl font-bold mb-3">%</span>
          </div>
          <p className="text-white/75 text-base mt-1">
            {score} / {questions.length} {ar ? "إجابة صحيحة" : "correct answers"}
          </p>
        </div>
        <div className={`px-8 py-5 flex items-center justify-center gap-3 ${grade.bg} border-t`}>
          <Trophy className={`w-5 h-5 ${grade.color}`} />
          <span className={`text-base font-bold ${grade.color}`}>{grade.label}</span>
        </div>
      </Card>

      {/* Category breakdown */}
      <h2 className="text-lg font-bold text-slate-800 mb-4">
        {ar ? "التفصيل حسب الفئة" : "Breakdown by Category"}
      </h2>
      <div className="space-y-3 mb-8">
        {Object.entries(catBreakdown).map(([cat, data]) => {
          const catMeta = CATEGORIES.find(c => c.key === cat) || CATEGORIES[0];
          const catPct = Math.round((data.correct / data.total) * 100);
          const IconComp = catMeta.icon;
          return (
            <div key={cat} className={`flex items-center gap-4 p-4 rounded-2xl border ${catMeta.border} ${catMeta.bg}`}>
              <div className={`shrink-0 w-9 h-9 rounded-xl ${catMeta.iconBg} flex items-center justify-center`}>
                <IconComp className={`w-4.5 h-4.5 ${catMeta.iconColor}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800">{cat}</p>
                <div className="mt-1.5 h-1.5 bg-white/80 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${catPct >= 75 ? "bg-green-500" : catPct >= 50 ? "bg-amber-500" : "bg-red-500"}`}
                    style={{ width: `${catPct}%` }}
                  />
                </div>
              </div>
              <div className="text-end shrink-0">
                <span className={`text-sm font-black ${catMeta.iconColor}`}>{catPct}%</span>
                <p className="text-xs text-slate-500">{data.correct}/{data.total}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Wrong Answers Review */}
      {questions.filter(q => answers[q.id] && !isCorrectAnswer(q, answers[q.id])).length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <XCircle className="w-5 h-5 text-red-500" />
            {ar ? "مراجعة الإجابات الخاطئة" : "Wrong Answers Review"}
          </h2>
          <div className="space-y-4">
            {questions.filter(q => answers[q.id] && !isCorrectAnswer(q, answers[q.id])).map((q, idx) => {
              const isMultiQ = q.correct.includes(",");
              const correctLetters = q.correct.split(",");
              const correctTexts = correctLetters.map(l => {
                const raw = q.options[l as keyof typeof q.options] || "";
                const parts = raw.split(" / ");
                return ar ? (parts[1]?.trim() || parts[0]?.trim() || raw) : (parts[0]?.trim() || raw);
              });
              const explanation = ar ? (q.explanationAr || q.explanation) : (q.explanation || q.explanationAr);
              const explanationSecondary = ar ? q.explanation : q.explanationAr;
              return (
                <div key={q.id} className="rounded-2xl border border-red-200 bg-red-50 p-4">
                  <p className="text-xs text-slate-400 mb-1">Q{idx + 1} · {q.category}{isMultiQ ? (ar ? " · اختر متعدد" : " · Multi-select") : ""}</p>
                  <p className="text-sm font-semibold text-slate-800 mb-3">{q.question}</p>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-red-600">
                      {ar ? (isMultiQ ? "الإجابات الصحيحة:" : "الإجابة الصحيحة:") : (isMultiQ ? "Correct answers:" : "Correct answer:")}
                    </p>
                    {correctTexts.map((t, i) => (
                      <p key={i} className="text-sm font-bold text-slate-800">{correctLetters[i]}. {t}</p>
                    ))}
                    {explanation && (
                      <div className="mt-2 pt-2 border-t border-red-200">
                        <p className="text-xs font-semibold text-red-600 mb-1">{ar ? "السبب:" : "Why:"}</p>
                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{explanation}</p>
                        {explanationSecondary && (
                          <p className="text-xs text-slate-400 mt-1 leading-relaxed whitespace-pre-line">{explanationSecondary}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3 justify-center">
        <Button onClick={onRetry} variant="outline" className="rounded-full border-slate-200 gap-2">
          <RefreshCw className="w-4 h-4" />
          {ar ? "إعادة الاختبار" : "Retry Test"}
        </Button>
        <Button onClick={onNew} className="rounded-full bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white gap-2">
          <Layers className="w-4 h-4" />
          {ar ? "اختبار جديد" : "New Test"}
        </Button>
        <Button onClick={onHome} variant="outline" className="rounded-full border-slate-200 gap-2">
          <Home className="w-4 h-4" />
          {ar ? "الرئيسية" : "Home"}
        </Button>
      </div>
    </motion.div>
  );
}
