import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { track } from "@/lib/analytics";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { api } from "@/lib/api";
import type { MaturitySurveyQuestion, MaturityScoreConfig } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ChevronRight, ChevronLeft, CheckCircle2, CalendarCheck,
  BarChart3, ShieldCheck, Users, AlertTriangle, FileText, Target,
  ArrowLeft, ArrowRight, WifiOff, TrendingUp, TrendingDown,
  Lightbulb, Clock, Award,
} from "lucide-react";

// ── Domain Colours & Icons ────────────────────────────────────────────────────
const CATEGORY_ICONS = [ShieldCheck, Target, AlertTriangle, Users, FileText];

const CATEGORY_COLORS = [
  { bg: "bg-blue-50",   border: "border-blue-200",   icon: "text-blue-600",   bar: "bg-blue-500",   badge: "bg-blue-100 text-blue-700"   },
  { bg: "bg-indigo-50", border: "border-indigo-200", icon: "text-indigo-600", bar: "bg-indigo-500", badge: "bg-indigo-100 text-indigo-700" },
  { bg: "bg-amber-50",  border: "border-amber-200",  icon: "text-amber-600",  bar: "bg-amber-500",  badge: "bg-amber-100 text-amber-700"  },
  { bg: "bg-green-50",  border: "border-green-200",  icon: "text-green-600",  bar: "bg-green-500",  badge: "bg-green-100 text-green-700"  },
  { bg: "bg-purple-50", border: "border-purple-200", icon: "text-purple-600", bar: "bg-purple-500", badge: "bg-purple-100 text-purple-700" },
];

// ── Scale Labels (per spec) ───────────────────────────────────────────────────
const SCALE_EN = [
  "Not implemented",
  "Partially implemented",
  "Defined but inconsistent",
  "Implemented and monitored",
  "Fully optimized and continuously improved",
];
const SCALE_AR = [
  "غير مطبَّق",
  "مطبَّق جزئياً",
  "محدَّد لكن غير متسق",
  "مطبَّق ومراقَب",
  "مُحسَّن بالكامل ومستمر التطوير",
];

// ── Maturity Level Definitions ────────────────────────────────────────────────
const MATURITY_EN = [
  { label: "Initial",    desc: "Cybersecurity practices are largely ad-hoc. Immediate action is recommended.", color: "text-red-600",    bg: "bg-red-50",    border: "border-red-200"    },
  { label: "Developing", desc: "Some controls exist but are inconsistent. A structured approach is needed.",   color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200" },
  { label: "Defined",    desc: "Documented policies and processes are in place. Focus on consistency.",         color: "text-yellow-700", bg: "bg-yellow-50", border: "border-yellow-200" },
  { label: "Managed",    desc: "Controls are well-implemented and monitored. Continue to refine and measure.", color: "text-blue-700",   bg: "bg-blue-50",   border: "border-blue-200"   },
  { label: "Optimized",  desc: "Industry-leading security posture. Maintain continuous improvement.",          color: "text-green-700",  bg: "bg-green-50",  border: "border-green-200"  },
];
const MATURITY_AR = [
  { label: "أولي",            desc: "الممارسات الأمنية غير منهجية إلى حد بعيد. يوصى بمعالجة فورية.",              color: "text-red-600",    bg: "bg-red-50",    border: "border-red-200"    },
  { label: "في طور النشوء",    desc: "بعض الضوابط موجودة لكنها غير متسقة. يُنصح ببناء نهج منظم.",                 color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200" },
  { label: "محدَّد",           desc: "السياسات والإجراءات موثقة. ركّز على الاتساق والتطبيق الفعلي.",               color: "text-yellow-700", bg: "bg-yellow-50", border: "border-yellow-200" },
  { label: "مُدار",            desc: "الضوابط مطبقة ومراقبة بشكل جيد. استمر في التحسين والقياس.",                 color: "text-blue-700",   bg: "bg-blue-50",   border: "border-blue-200"   },
  { label: "مُحسَّن",          desc: "مستوى أمني متقدم ورائد في الصناعة. حافظ على التحسين المستمر.",               color: "text-green-700",  bg: "bg-green-50",  border: "border-green-200"  },
];

// ── Default Domain Weights (used as fallback) ─────────────────────────────────
const DEFAULT_DOMAIN_WEIGHTS: Record<string, number> = {
  "Governance & Policy":          0.25,
  "Access Control & Identity":    0.20,
  "Incident Response & Recovery": 0.25,
  "Awareness & Training":         0.10,
  "Risk & Compliance":            0.20,
};

// ── Survey Type ───────────────────────────────────────────────────────────────
type SurveyCategory = { title: string; short: string; domainKey: string; questions: string[] };
type SurveyData = {
  title: string; subtitle: string; start: string; next: string; back: string;
  submit: string; retake: string; bookCta: string; bookDesc: string;
  resultsTitle: string; overallScore: string; maturityLevel: string;
  categoryBreakdown: string; keyInsights: string; recommendation: string;
  outOf: string; progress: string; of: string; step: string; domain: string;
  selectAnswer: string; strongestDomain: string; weakestDomain: string;
  frameworks: string; timeEst: string;
  categories: SurveyCategory[];
};

// ── Hardcoded English Survey ──────────────────────────────────────────────────
const SURVEY_EN: SurveyData = {
  title: "Quick Cybersecurity Maturity Assessment",
  subtitle: "Assess your organization's security posture across 5 key domains in ~2–3 minutes.",
  frameworks: "Aligned with ISO 27001 · NIST CSF · NCA ECC · SAMA CSF",
  timeEst: "~2–3 min",
  start: "Start Assessment",
  next: "Next Domain",
  back: "Back",
  submit: "View My Results",
  retake: "Retake Assessment",
  bookCta: "Book a Consultation Session",
  bookDesc: "Get expert guidance to improve your cybersecurity maturity based on your results.",
  resultsTitle: "Your Maturity Assessment Results",
  overallScore: "Overall Score",
  maturityLevel: "Maturity Level",
  categoryBreakdown: "Domain Breakdown",
  keyInsights: "Key Insights",
  recommendation: "Recommendation",
  strongestDomain: "Strongest Domain",
  weakestDomain: "Needs Most Attention",
  outOf: "out of 5",
  progress: "Domain",
  of: "of",
  step: "Step",
  domain: "Domain",
  selectAnswer: "Please answer all questions in this domain before continuing.",
  categories: [
    {
      title: "Governance & Policy",
      short: "Governance",
      domainKey: "Governance & Policy",
      questions: [
        "Our organization has a documented and approved cybersecurity policy.",
        "Security roles and responsibilities are formally defined and communicated across all teams.",
        "Cybersecurity policies are reviewed, updated, and approved at least annually.",
        "Leadership actively sponsors and allocates dedicated budget for cybersecurity initiatives.",
      ],
    },
    {
      title: "Access Control & Identity",
      short: "Access & Identity",
      domainKey: "Access Control & Identity",
      questions: [
        "Access controls are consistently enforced based on the principle of least privilege.",
        "Multi-factor authentication (MFA) is enforced for all critical systems and remote access.",
        "User access rights are periodically reviewed and promptly revoked upon employee departure.",
        "Privileged accounts are separately managed, monitored, and subject to additional controls.",
      ],
    },
    {
      title: "Incident Response & Recovery",
      short: "Incident Response",
      domainKey: "Incident Response & Recovery",
      questions: [
        "A documented and approved incident response plan is in place and accessible to relevant teams.",
        "The incident response plan is tested regularly through drills, tabletop exercises, or simulations.",
        "Security incidents are formally logged, tracked, analyzed, and escalated through defined channels.",
        "A business continuity and disaster recovery plan exists and has been tested within the past year.",
      ],
    },
    {
      title: "Awareness & Training",
      short: "Awareness",
      domainKey: "Awareness & Training",
      questions: [
        "All employees receive structured cybersecurity awareness training at least annually.",
        "Employees are trained to recognize and report phishing, social engineering, and insider threats.",
        "Security training content is regularly updated to reflect current threats and regulatory changes.",
        "Phishing simulations and targeted awareness campaigns are conducted regularly and tracked.",
      ],
    },
    {
      title: "Risk & Compliance",
      short: "Risk & Compliance",
      domainKey: "Risk & Compliance",
      questions: [
        "Formal cybersecurity risk assessments are conducted at defined intervals and documented.",
        "Security controls are mapped and tracked against relevant frameworks (NCA ECC, SAMA CSF, ISO 27001).",
        "Audit findings are tracked in a formal register and remediated within agreed timelines.",
        "Third-party and vendor cybersecurity risks are assessed before onboarding and reviewed periodically.",
      ],
    },
  ],
};

// ── Hardcoded Arabic Survey ───────────────────────────────────────────────────
const SURVEY_AR: SurveyData = {
  title: "تقييم سريع لنضج الأمن السيبراني",
  subtitle: "قيّم وضع منظمتك الأمني عبر 5 محاور رئيسية في دقيقتين إلى ثلاث دقائق.",
  frameworks: "متوافق مع ISO 27001 · NIST CSF · NCA ECC · SAMA CSF",
  timeEst: "٢–٣ دقائق",
  start: "ابدأ التقييم",
  next: "المحور التالي",
  back: "السابق",
  submit: "عرض نتائجي",
  retake: "إعادة التقييم",
  bookCta: "احجز جلسة استشارية",
  bookDesc: "احصل على إرشادات خبراء لتحسين نضجك الأمني بناءً على نتائجك.",
  resultsTitle: "نتائج تقييم نضجك الأمني",
  overallScore: "النتيجة الإجمالية",
  maturityLevel: "مستوى النضج",
  categoryBreakdown: "التفصيل حسب المحور",
  keyInsights: "أبرز النتائج",
  recommendation: "التوصية",
  strongestDomain: "أقوى محور",
  weakestDomain: "يحتاج إلى اهتمام",
  outOf: "من 5",
  progress: "محور",
  of: "من",
  step: "خطوة",
  domain: "المحور",
  selectAnswer: "يرجى الإجابة على جميع أسئلة هذا المحور قبل المتابعة.",
  categories: [
    {
      title: "الحوكمة والسياسات",
      short: "الحوكمة",
      domainKey: "Governance & Policy",
      questions: [
        "تمتلك منظمتنا سياسة أمن سيبراني موثقة ومعتمدة.",
        "تم تحديد الأدوار والمسؤوليات الأمنية رسمياً وإيصالها إلى جميع الفرق.",
        "تُراجع سياسات الأمن السيبراني وتُحدَّث وتُعتمد مرة على الأقل سنوياً.",
        "تدعم القيادة العليا مبادرات الأمن السيبراني وتخصص لها ميزانية مخصصة.",
      ],
    },
    {
      title: "التحكم في الوصول وإدارة الهوية",
      short: "الوصول والهوية",
      domainKey: "Access Control & Identity",
      questions: [
        "تُطبَّق ضوابط الوصول باستمرار وفق مبدأ الحد الأدنى من الصلاحيات.",
        "يُفرض التحقق متعدد العوامل (MFA) على جميع الأنظمة الحساسة والوصول عن بُعد.",
        "تُراجع حقوق وصول المستخدمين دورياً وتُلغى فوراً عند انتهاء خدمة الموظفين.",
        "تُدار الحسابات ذات الصلاحيات العليا وتُراقَب بشكل منفصل وتخضع لضوابط إضافية.",
      ],
    },
    {
      title: "الاستجابة للحوادث والتعافي",
      short: "الاستجابة للحوادث",
      domainKey: "Incident Response & Recovery",
      questions: [
        "تتوفر خطة استجابة للحوادث موثقة ومعتمدة ومتاحة للفرق المعنية.",
        "تُختبر خطة الاستجابة للحوادث بانتظام عبر تمارين المحاكاة وجلسات الطاولة.",
        "توثَّق الحوادث الأمنية وتُتبَع وتُحلَّل وتُصعَّد عبر قنوات رسمية محددة.",
        "تتوفر خطة استمرارية الأعمال والتعافي من الكوارث وقد اختُبرت خلال العام الماضي.",
      ],
    },
    {
      title: "التوعية والتدريب",
      short: "التوعية",
      domainKey: "Awareness & Training",
      questions: [
        "يتلقى جميع الموظفون تدريباً منظماً على الوعي الأمني مرة على الأقل سنوياً.",
        "يُدرَّب الموظفون على التعرف على التصيّد والهندسة الاجتماعية والتهديدات الداخلية والإبلاغ عنها.",
        "يُحدَّث محتوى التدريب الأمني بانتظام ليعكس التهديدات والتغييرات التنظيمية الحالية.",
        "تُنفَّذ محاكاة التصيّد وحملات التوعية المستهدفة بانتظام ويُتتبع أثرها.",
      ],
    },
    {
      title: "إدارة المخاطر والامتثال",
      short: "المخاطر والامتثال",
      domainKey: "Risk & Compliance",
      questions: [
        "تُجرى تقييمات رسمية لمخاطر الأمن السيبراني على فترات محددة وتوثَّق نتائجها.",
        "ترتبط الضوابط الأمنية بالأطر التنظيمية ذات الصلة وتُتتبع (مثل ECC وSAMA وISO 27001).",
        "تُتتبع نتائج التدقيق في سجل رسمي وتُعالَج ضمن الجداول الزمنية المتفق عليها.",
        "تُقيَّم مخاطر الأمن السيبراني للجهات الخارجية والموردين قبل التعاقد وتُراجع دورياً.",
      ],
    },
  ],
};

// ── Build survey from DB questions ────────────────────────────────────────────
function buildSurveyFromDb(questions: MaturitySurveyQuestion[], isAr: boolean): SurveyData {
  const domainMap = new Map<string, SurveyCategory>();
  for (const q of questions) {
    const domainKey = q.domain ?? "General";
    const title    = isAr ? (q.domainAr ?? domainKey) : domainKey;
    const short    = isAr ? (q.shortDomainAr ?? title) : (q.shortDomain ?? title);
    if (!domainMap.has(domainKey)) domainMap.set(domainKey, { title, short, domainKey, questions: [] });
    domainMap.get(domainKey)!.questions.push(isAr ? (q.textAr ?? q.text) : q.text);
  }
  const base = isAr ? SURVEY_AR : SURVEY_EN;
  return { ...base, categories: Array.from(domainMap.values()) };
}

// ── Helpers ───────────────────────────────────────────────────────────────────
type Answers = Record<string, number>;

function getMaturityIndex(score: number): number {
  if (score < 2)   return 0;
  if (score < 3)   return 1;
  if (score < 4)   return 2;
  if (score < 4.5) return 3;
  return 4;
}

// ── Score Ring ────────────────────────────────────────────────────────────────
function ScoreRing({ score }: { score: number }) {
  const pct  = ((score - 1) / 4) * 100;
  const r    = 48;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <div className="relative w-36 h-36 mx-auto">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <motion.circle
          cx="60" cy="60" r={r} fill="none"
          stroke="url(#scoreGrad)" strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${circ}`}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-foreground">{score.toFixed(1)}</span>
        <span className="text-xs text-muted-foreground">/ 5.0</span>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function SurveyPage() {
  const { language, isRtl } = useLanguage();
  const [, setLocation]     = useLocation();
  const ar                  = language === "ar";
  const scale               = ar ? SCALE_AR : SCALE_EN;
  const maturityLevels      = ar ? MATURITY_AR : MATURITY_EN;

  // Load survey from DB (auto-seeds + auto-patches scoreConfig)
  const { data: dbSurvey, isLoading: dbLoading } = useQuery({
    queryKey: ["maturity-survey-db"],
    queryFn:  api.getMaturitySurveyDb,
    staleTime: 5 * 60_000,
    retry: false,
  });

  const scoreConfig: MaturityScoreConfig | null = dbSurvey?.scoreConfig ?? null;

  // Build survey data: prefer DB questions if available and published
  const s: SurveyData = (() => {
    if (dbSurvey?.isPublished && dbSurvey.questions?.length > 0) {
      return buildSurveyFromDb(dbSurvey.questions, ar);
    }
    return ar ? SURVEY_AR : SURVEY_EN;
  })();

  const [phase, setPhase]           = useState<"intro" | "survey" | "results">("intro");
  const [step, setStep]             = useState(0);
  const [answers, setAnswers]       = useState<Answers>({});
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    setPhase("intro");
    setStep(0);
    setAnswers({});
    setShowWarning(false);
  }, []);

  const totalCategories = s.categories.length;
  const currentCategory = s.categories[step];
  const ArrowNext    = isRtl ? ChevronLeft  : ChevronRight;
  const ArrowPrev    = isRtl ? ChevronRight : ChevronLeft;
  const ArrowIconNav = isRtl ? ArrowLeft    : ArrowRight;

  function answerKey(catIdx: number, qIdx: number) { return `${catIdx}-${qIdx}`; }

  function allAnsweredInStep() {
    return currentCategory.questions.every((_, qi) => answers[answerKey(step, qi)] !== undefined);
  }

  function handleSelect(qIdx: number, val: number) {
    setAnswers(prev => ({ ...prev, [answerKey(step, qIdx)]: val }));
    setShowWarning(false);
  }

  // ── Scoring ─────────────────────────────────────────────────────────────────
  function getCategoryScore(catIdx: number): number {
    const qs   = s.categories[catIdx].questions;
    const vals = qs.map((_, qi) => answers[answerKey(catIdx, qi)] ?? 0).filter(v => v > 0);
    if (vals.length === 0) return 0;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }

  function getOverallScore(): number {
    const weights = scoreConfig?.weights ?? DEFAULT_DOMAIN_WEIGHTS;
    let totalWeighted = 0;
    let totalWeight   = 0;
    s.categories.forEach((cat, i) => {
      const score = getCategoryScore(i);
      if (score > 0) {
        const w = weights[cat.domainKey] ?? (1 / s.categories.length);
        totalWeighted += score * w;
        totalWeight   += w;
      }
    });
    return totalWeight > 0 ? totalWeighted / totalWeight : 0;
  }

  function getDomainRecommendation(catIdx: number, score: number): string {
    const cat  = s.categories[catIdx];
    const recs = scoreConfig?.recommendations?.[cat.domainKey];
    if (recs) {
      if (score < 2.5) return ar ? recs.lowAr    : recs.low;
      if (score < 4.0) return ar ? recs.mediumAr : recs.medium;
      return ar ? recs.highAr : recs.high;
    }
    // Fallback generic
    if (score < 2.5) return ar
      ? "ابدأ بتأسيس الضوابط الأساسية لهذا المجال فوراً."
      : "Establish basic controls for this domain immediately.";
    if (score < 4.0) return ar
      ? "حسّن الاتساق والتطبيق الفعلي لضوابط هذا المجال."
      : "Improve consistency and enforcement of controls in this domain.";
    return ar
      ? "حسّن وأتمت هذا المجال للوصول إلى مستوى التميز."
      : "Optimize and automate this domain for continuous excellence.";
  }

  // ── Navigation ───────────────────────────────────────────────────────────────
  function handleNext() {
    if (!allAnsweredInStep()) { setShowWarning(true); return; }
    setShowWarning(false);
    if (step < totalCategories - 1) {
      setStep(s => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      const overallScore  = Math.round(getOverallScore() * 10) / 10;
      const domainScores  = s.categories.reduce((acc: Record<string, number>, _c, i) => {
        acc[i] = Math.round(getCategoryScore(i) * 10) / 10;
        return acc;
      }, {});
      api.saveSurveyResponse({ answers, overallScore: Math.round(overallScore * 100), domainScores }).catch(() => {});
      track("survey_complete", { score: overallScore });
      setPhase("results");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleBack() {
    if (step > 0) { setStep(s => s - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else setPhase("intro");
  }

  function handleRetake() {
    setPhase("intro"); setStep(0); setAnswers({}); setShowWarning(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ── Computed values for results ───────────────────────────────────────────────
  const overallScore  = getOverallScore();
  const maturityIdx   = getMaturityIndex(overallScore);
  const maturity      = maturityLevels[maturityIdx];

  const catScores     = s.categories.map((_, i) => getCategoryScore(i));
  const validScores   = catScores.filter(v => v > 0);
  const strongestIdx  = validScores.length > 0 ? catScores.indexOf(Math.max(...validScores)) : -1;
  const weakestIdx    = validScores.length > 0 ? catScores.indexOf(Math.min(...validScores)) : -1;

  // ── Disabled State ────────────────────────────────────────────────────────────
  const isSurveyDisabled = !dbLoading && dbSurvey !== null && dbSurvey !== undefined && dbSurvey.isPublished === false;

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-10 px-4">
        <div className="max-w-3xl mx-auto">

          {/* ── DISABLED STATE ── */}
          {isSurveyDisabled && (
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 pt-8">
              <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 text-slate-600 text-sm font-semibold">
                  <WifiOff className="w-4 h-4" />
                  {ar ? "غير متاح حالياً" : "Currently Unavailable"}
                </div>
                <h1 className="text-3xl md:text-4xl font-bold font-display text-slate-700">
                  {ar ? "التقييم غير متاح مؤقتاً" : "Assessment Temporarily Unavailable"}
                </h1>
                <p className="text-muted-foreground text-lg max-w-xl mx-auto">
                  {ar
                    ? "تقييم نضج الأمن السيبراني غير متاح في الوقت الحالي. يمكنك حجز جلسة استشارية للحصول على تقييم مخصص."
                    : "The cybersecurity maturity assessment is not currently available. Book a consultation session for a personalized evaluation."}
                </p>
              </div>
              <div className="flex justify-center gap-4 flex-wrap">
                <Button onClick={() => setLocation("/book-a-session")} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-2xl font-semibold gap-2">
                  <CalendarCheck className="w-4 h-4" />
                  {ar ? "احجز جلسة استشارية" : "Book a Consultation"}
                </Button>
                <Button variant="outline" onClick={() => setLocation("/")} className="rounded-2xl border-slate-200 gap-2">
                  {ar ? "العودة للرئيسية" : "Back to Home"}
                </Button>
              </div>
            </motion.div>
          )}

          {/* ── INTRO ── */}
          {!isSurveyDisabled && phase === "intro" && (
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="text-center space-y-4 pt-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold">
                  <BarChart3 className="w-4 h-4" />
                  {ar ? "تقييم سريع للنضج الأمني" : "Quick Maturity Assessment"}
                </div>
                <h1 className="text-3xl md:text-4xl font-bold font-display bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {s.title}
                </h1>
                <p className="text-muted-foreground text-lg max-w-xl mx-auto">{s.subtitle}</p>
                <p className="text-xs text-muted-foreground/70">{s.frameworks}</p>
              </div>

              <Card className="border border-blue-100 shadow-lg rounded-3xl overflow-hidden">
                <CardContent className="p-8 space-y-6">
                  {/* Domain previews */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {s.categories.map((cat, i) => {
                      const Icon = CATEGORY_ICONS[i];
                      const col  = CATEGORY_COLORS[i];
                      const w    = scoreConfig?.weights?.[cat.domainKey] ?? DEFAULT_DOMAIN_WEIGHTS[cat.domainKey] ?? (1 / s.categories.length);
                      return (
                        <div key={i} className={`flex flex-col items-center gap-2 p-3 rounded-2xl ${col.bg} border ${col.border} text-center`}>
                          <Icon className={`w-5 h-5 ${col.icon}`} />
                          <span className="text-[11px] font-semibold text-foreground leading-tight">{cat.short}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${col.badge}`}>{Math.round(w * 100)}%</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Meta row */}
                  <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground pt-1">
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-500" /> {ar ? "20 سؤالاً" : "20 questions"}</span>
                    <span className="flex items-center gap-1.5"><BarChart3 className="w-4 h-4 text-blue-500" /> {ar ? "5 محاور" : "5 domains"}</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-indigo-500" /> {s.timeEst}</span>
                  </div>

                  <div className="flex justify-center">
                    <Button
                      onClick={() => { track("survey_start"); setPhase("survey"); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-10 py-3 rounded-2xl text-base font-semibold gap-2"
                    >
                      {s.start}
                      <ArrowIconNav className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ── SURVEY ── */}
          {!isSurveyDisabled && phase === "survey" && (
            <motion.div key={step} initial={{ opacity: 0, x: isRtl ? -20 : 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              {/* Progress bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{s.domain} {step + 1} {s.of} {totalCategories}</span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {Math.round(((step) / totalCategories) * 100)}% {ar ? "مكتمل" : "complete"}
                  </span>
                </div>
                <div className="w-full h-2 bg-blue-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                    initial={{ width: `${(step / totalCategories) * 100}%` }}
                    animate={{ width: `${((step + 1) / totalCategories) * 100}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
                <div className="flex gap-1.5">
                  {s.categories.map((_, i) => {
                    const col = CATEGORY_COLORS[i];
                    return (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= step ? col.bar : "bg-slate-200"}`} />
                    );
                  })}
                </div>
              </div>

              {/* Domain header */}
              <div className={`flex items-center gap-3 p-4 rounded-2xl ${CATEGORY_COLORS[step].bg} border ${CATEGORY_COLORS[step].border}`}>
                {(() => { const Icon = CATEGORY_ICONS[step]; return <Icon className={`w-6 h-6 ${CATEGORY_COLORS[step].icon}`} />; })()}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{s.domain} {step + 1} — {Math.round((scoreConfig?.weights?.[currentCategory.domainKey] ?? DEFAULT_DOMAIN_WEIGHTS[currentCategory.domainKey] ?? 0.2) * 100)}% {ar ? "من الوزن الكلي" : "weight"}</p>
                  <h2 className="text-lg font-bold font-display text-foreground">{currentCategory.title}</h2>
                </div>
              </div>

              {/* Questions */}
              <div className="space-y-4">
                {currentCategory.questions.map((q, qi) => {
                  const selected = answers[answerKey(step, qi)];
                  const col      = CATEGORY_COLORS[step];
                  return (
                    <Card key={qi} className={`border ${selected !== undefined ? col.border : "border-slate-200"} rounded-2xl transition-all shadow-sm`}>
                      <CardContent className="p-5 space-y-3">
                        <p className="font-semibold text-sm text-foreground leading-relaxed">
                          <span className={`inline-block w-6 h-6 rounded-full text-xs font-bold ${col.badge} text-center leading-6 ${isRtl ? "ml-2" : "mr-2"}`}>{qi + 1}</span>
                          {q}
                        </p>
                        <div className="grid gap-2">
                          {scale.map((label, val) => {
                            const v          = val + 1;
                            const isSelected = selected === v;
                            return (
                              <button
                                key={v}
                                onClick={() => handleSelect(qi, v)}
                                className={`w-full text-start px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 ${
                                  isSelected
                                    ? `${col.bg} ${col.border} ${col.icon} border-2 shadow-sm`
                                    : "border-slate-200 text-muted-foreground hover:border-slate-300 hover:bg-slate-50"
                                }`}
                              >
                                <span className={`font-bold ${isRtl ? "ml-2" : "mr-2"}`}>{v}.</span>
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {showWarning && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm font-medium text-center">
                  {s.selectAnswer}
                </motion.p>
              )}

              {/* Navigation */}
              <div className={`flex ${isRtl ? "flex-row-reverse" : "flex-row"} justify-between gap-3 pt-2`}>
                <Button variant="outline" onClick={handleBack} className="rounded-2xl gap-2 border-slate-200">
                  <ArrowPrev className="w-4 h-4" />
                  {s.back}
                </Button>
                <Button onClick={handleNext} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl gap-2">
                  {step === totalCategories - 1 ? s.submit : s.next}
                  <ArrowNext className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ── RESULTS ── */}
          {!isSurveyDisabled && phase === "results" && (
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="text-center space-y-2 pt-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 text-green-700 text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  {ar ? "اكتمل التقييم" : "Assessment Complete"}
                </div>
                <h1 className="text-2xl md:text-3xl font-bold font-display text-foreground">{s.resultsTitle}</h1>
              </div>

              {/* Overall score card */}
              <Card className={`border ${maturity.border} ${maturity.bg} rounded-3xl shadow-lg`}>
                <CardContent className="p-8">
                  <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="flex flex-col items-center gap-3">
                      <ScoreRing score={overallScore} />
                      <span className="text-sm text-muted-foreground">{s.overallScore}</span>
                    </div>
                    <div className="flex-1 text-center md:text-start space-y-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">{s.maturityLevel}</p>
                        <p className={`text-3xl font-bold font-display ${maturity.color}`}>{maturity.label}</p>
                      </div>
                      <p className="text-muted-foreground leading-relaxed">{maturity.desc}</p>
                      <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                        {["ISO 27001", "NIST CSF", "NCA ECC", "SAMA CSF"].map(f => (
                          <span key={f} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/70 border border-slate-200 text-slate-600">{f}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Key Insights: Strongest + Weakest */}
              {strongestIdx !== -1 && weakestIdx !== -1 && strongestIdx !== weakestIdx && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <Card className="border border-green-200 bg-green-50 rounded-2xl shadow-sm">
                    <CardContent className="p-5 flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-green-100 border border-green-200 flex items-center justify-center shrink-0">
                        <TrendingUp className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-green-600 uppercase tracking-wider mb-0.5">{s.strongestDomain}</p>
                        <p className="font-bold text-sm text-foreground">{s.categories[strongestIdx].title}</p>
                        <p className="text-xs text-green-700 font-semibold mt-0.5">{catScores[strongestIdx].toFixed(1)} / 5.0</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="border border-red-200 bg-red-50 rounded-2xl shadow-sm">
                    <CardContent className="p-5 flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-red-100 border border-red-200 flex items-center justify-center shrink-0">
                        <TrendingDown className="w-5 h-5 text-red-600" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-0.5">{s.weakestDomain}</p>
                        <p className="font-bold text-sm text-foreground">{s.categories[weakestIdx].title}</p>
                        <p className="text-xs text-red-700 font-semibold mt-0.5">{catScores[weakestIdx].toFixed(1)} / 5.0</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Domain breakdown with recommendations */}
              <Card className="border border-slate-200 rounded-3xl shadow-sm">
                <CardContent className="p-6 space-y-6">
                  <h3 className="font-bold font-display text-foreground">{s.categoryBreakdown}</h3>
                  {s.categories.map((cat, i) => {
                    const catScore = catScores[i];
                    const pct      = ((catScore - 1) / 4) * 100;
                    const col      = CATEGORY_COLORS[i];
                    const Icon     = CATEGORY_ICONS[i];
                    const mIdx     = getMaturityIndex(catScore);
                    const mLabel   = maturityLevels[mIdx].label;
                    const rec      = getDomainRecommendation(i, catScore);
                    const w        = scoreConfig?.weights?.[cat.domainKey] ?? DEFAULT_DOMAIN_WEIGHTS[cat.domainKey] ?? 0.2;
                    const isStrongest = i === strongestIdx;
                    const isWeakest   = i === weakestIdx;
                    return (
                      <div key={i} className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${col.bg} border ${col.border} shrink-0`}>
                              <Icon className={`w-4 h-4 ${col.icon}`} />
                            </div>
                            <div>
                              <span className="text-sm font-semibold text-foreground">{cat.short}</span>
                              {isStrongest && <span className="ml-1.5 text-[10px] font-bold text-green-600 bg-green-100 px-1.5 py-0.5 rounded-full">▲</span>}
                              {isWeakest   && <span className="ml-1.5 text-[10px] font-bold text-red-600   bg-red-100   px-1.5 py-0.5 rounded-full">▼</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground">{Math.round(w * 100)}%</span>
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${col.badge}`}>{mLabel}</span>
                            <span className="text-sm font-bold text-foreground w-10 text-end">{catScore.toFixed(1)}/5</span>
                          </div>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${col.bar}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.max(pct, 2)}%` }}
                            transition={{ duration: 0.8, delay: i * 0.1 }}
                          />
                        </div>
                        {/* Per-domain recommendation */}
                        <div className={`flex items-start gap-2 mt-1 p-2.5 rounded-xl ${col.bg} border ${col.border}`}>
                          <Lightbulb className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${col.icon}`} />
                          <p className={`text-xs leading-relaxed ${col.icon}`}>{rec}</p>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Book a session CTA */}
              <Card className="border border-blue-200 bg-gradient-to-r from-[#0F4C81] to-indigo-700 rounded-3xl shadow-lg text-white overflow-hidden">
                <CardContent className="p-8 flex flex-col md:flex-row items-center gap-6">
                  <Award className="w-10 h-10 opacity-80 shrink-0" />
                  <div className="flex-1 text-center md:text-start space-y-2">
                    <h3 className="text-xl font-bold font-display">{s.bookCta}</h3>
                    <p className="text-blue-100 text-sm">{s.bookDesc}</p>
                  </div>
                  <Button onClick={() => setLocation("/book-a-session")} className="bg-white text-[#0F4C81] hover:bg-blue-50 rounded-2xl font-semibold gap-2 px-6 shrink-0">
                    <CalendarCheck className="w-4 h-4" />
                    {ar ? "احجز الآن" : "Book Now"}
                  </Button>
                </CardContent>
              </Card>

              {/* Retake */}
              <div className="flex justify-center pb-8">
                <Button variant="outline" onClick={handleRetake} className="rounded-2xl border-slate-200 text-muted-foreground gap-2">
                  <BarChart3 className="w-4 h-4" />
                  {s.retake}
                </Button>
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </Layout>
  );
}
