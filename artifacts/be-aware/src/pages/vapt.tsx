import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Shield,
  Globe,
  Smartphone,
  Network,
  Server,
  Code,
  Search,
  RotateCcw,
  FileText,
  AlertTriangle,
  Eye,
  Lock,
  Users,
  Megaphone,
  Wifi,
  Cloud,
  Zap,
  Target,
  TrendingUp,
  ClipboardList,
  BarChart3,
} from "lucide-react";
import { useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.42, ease: "easeOut" },
  }),
};

const coreServices = [
  {
    icon: Globe,
    color: "bg-red-50 border-red-100",
    iconColor: "text-red-600",
    titleEn: "Web Application Penetration Testing",
    titleAr: "اختبار اختراق تطبيقات الويب",
    descEn: "In-depth assessment of web applications for OWASP Top 10 vulnerabilities, logic flaws, authentication weaknesses, and injection attacks.",
    descAr: "تقييم معمّق لتطبيقات الويب بحثًا عن ثغرات OWASP Top 10 وإشكاليات المنطق وضعف المصادقة وهجمات الحقن.",
    pointsEn: ["OWASP Top 10 coverage", "Authentication & session testing", "Input validation & injection", "Business logic flaws", "Access control assessment"],
    pointsAr: ["تغطية OWASP Top 10", "اختبار المصادقة والجلسات", "التحقق من المدخلات وهجمات الحقن", "إشكاليات منطق الأعمال", "تقييم التحكم في الوصول"],
  },
  {
    icon: Smartphone,
    color: "bg-orange-50 border-orange-100",
    iconColor: "text-orange-600",
    titleEn: "Mobile Application Penetration Testing",
    titleAr: "اختبار اختراق تطبيقات الجوال",
    descEn: "Security assessment of iOS and Android applications covering local storage, inter-process communication, API calls, and binary analysis.",
    descAr: "تقييم أمني لتطبيقات iOS وAndroid يشمل التخزين المحلي والاتصال بين العمليات واستدعاءات API وتحليل البيانات الثنائية.",
    pointsEn: ["iOS & Android coverage", "Local data storage analysis", "API communication testing", "Authentication & session management", "Reverse engineering checks"],
    pointsAr: ["تغطية iOS وAndroid", "تحليل بيانات التخزين المحلي", "اختبار اتصالات API", "إدارة المصادقة والجلسات", "فحوصات الهندسة العكسية"],
  },
  {
    icon: Network,
    color: "bg-blue-50 border-blue-100",
    iconColor: "text-blue-600",
    titleEn: "Internal Network Penetration Testing",
    titleAr: "اختبار اختراق الشبكات الداخلية",
    descEn: "Simulated insider threat scenario assessing internal network segmentation, privilege escalation paths, and lateral movement opportunities.",
    descAr: "محاكاة سيناريو تهديد داخلي لتقييم تجزئة الشبكة الداخلية ومسارات تصعيد الصلاحيات وفرص الانتشار الجانبي.",
    pointsEn: ["Network segmentation testing", "Active Directory assessment", "Privilege escalation paths", "Lateral movement simulation", "Credential exposure checks"],
    pointsAr: ["اختبار تجزئة الشبكة", "تقييم Active Directory", "مسارات تصعيد الصلاحيات", "محاكاة الانتشار الجانبي", "فحوصات تعرض بيانات الاعتماد"],
  },
  {
    icon: Server,
    color: "bg-indigo-50 border-indigo-100",
    iconColor: "text-indigo-600",
    titleEn: "External Network Penetration Testing",
    titleAr: "اختبار اختراق الشبكات الخارجية",
    descEn: "Reconnaissance-led assessment of externally exposed assets — IPs, domains, services, and attack surface exposed to the internet.",
    descAr: "تقييم قائم على الاستطلاع للأصول المعرضة خارجيًا — عناوين IP والنطاقات والخدمات وسطح الهجوم المكشوف على الإنترنت.",
    pointsEn: ["External attack surface mapping", "Service fingerprinting", "Exposed credential checks", "Firewall & filtering analysis", "Known CVE exploitation testing"],
    pointsAr: ["رسم خريطة سطح الهجوم الخارجي", "تحديد بصمة الخدمات", "فحوصات بيانات الاعتماد المكشوفة", "تحليل الجدران النارية والتصفية", "اختبار استغلال الثغرات المعروفة (CVE)"],
  },
  {
    icon: Code,
    color: "bg-violet-50 border-violet-100",
    iconColor: "text-violet-600",
    titleEn: "API Security Testing",
    titleAr: "اختبار أمن واجهات API",
    descEn: "Comprehensive testing of REST, GraphQL, and SOAP APIs for authentication weaknesses, data exposure, rate limiting, and injection vulnerabilities.",
    descAr: "اختبار شامل لـ REST وGraphQL وSOAP APIs للكشف عن ضعف المصادقة وتسرب البيانات وإشكاليات تحديد المعدل وثغرات الحقن.",
    pointsEn: ["Authentication & authorisation flaws", "Broken object-level access", "Excessive data exposure", "Rate limiting & abuse testing", "Injection & parameter tampering"],
    pointsAr: ["عيوب المصادقة والتفويض", "الوصول المكسور على مستوى الكائنات", "تعرض البيانات المفرط", "اختبار تحديد المعدل والإساءة", "الحقن والتلاعب بالمعاملات"],
  },
  {
    icon: Search,
    color: "bg-teal-50 border-teal-100",
    iconColor: "text-teal-600",
    titleEn: "Vulnerability Assessment",
    titleAr: "تقييم الثغرات",
    descEn: "Systematic scanning and analysis of IT assets to identify, classify, and prioritize vulnerabilities based on risk and exploitability.",
    descAr: "فحص وتحليل منهجي لأصول تقنية المعلومات للكشف عن الثغرات وتصنيفها وترتيبها حسب المخاطر وقابلية الاستغلال.",
    pointsEn: ["Automated & manual scanning", "CVE identification & scoring", "Risk-based prioritisation", "Configuration weakness review", "Actionable findings report"],
    pointsAr: ["الفحص الآلي واليدوي", "تحديد CVE وتقييمها", "الترتيب القائم على المخاطر", "مراجعة ضعف الإعدادات", "تقرير نتائج قابل للتنفيذ"],
  },
  {
    icon: RotateCcw,
    color: "bg-green-50 border-green-100",
    iconColor: "text-green-600",
    titleEn: "Remediation Validation & Retesting",
    titleAr: "التحقق من المعالجة وإعادة الاختبار",
    descEn: "After remediation, we retest confirmed vulnerabilities to validate that fixes are effective and no regressions have been introduced.",
    descAr: "بعد المعالجة، نُعيد اختبار الثغرات المؤكدة للتحقق من فعالية الإصلاحات وعدم ظهور انتكاسات جديدة.",
    pointsEn: ["Targeted retesting of fixed findings", "Regression validation", "Closure evidence documentation", "Updated risk status", "Final validation report"],
    pointsAr: ["إعادة اختبار مستهدفة للنتائج المُصلحة", "التحقق من عدم الانتكاس", "توثيق دليل الإغلاق", "حالة المخاطر المحدّثة", "تقرير التحقق النهائي"],
  },
];

const engagementModels = [
  {
    icon: Eye,
    color: "bg-slate-50 border-slate-200",
    iconColor: "text-slate-600",
    titleEn: "Black Box Testing",
    titleAr: "الاختبار بالصندوق الأسود",
    descEn: "No prior knowledge of the target environment. Simulates an external attacker starting from zero — ideal for realistic attack simulation.",
    descAr: "بدون معرفة مسبقة بالبيئة المستهدفة. يحاكي المهاجم الخارجي الذي يبدأ من الصفر — مثالي لمحاكاة هجوم واقعي.",
  },
  {
    icon: Shield,
    color: "bg-slate-50 border-slate-200",
    iconColor: "text-slate-600",
    titleEn: "Gray Box Testing",
    titleAr: "الاختبار بالصندوق الرمادي",
    descEn: "Partial knowledge of the target — such as user credentials or basic architecture. Balances realism with efficiency.",
    descAr: "معرفة جزئية بالهدف — مثل بيانات اعتماد المستخدم أو البنية الأساسية. يوازن بين الواقعية والكفاءة.",
  },
  {
    icon: Lock,
    color: "bg-slate-50 border-slate-200",
    iconColor: "text-slate-600",
    titleEn: "White Box Testing",
    titleAr: "الاختبار بالصندوق الأبيض",
    descEn: "Full access to architecture, source code, and credentials. Maximises coverage and depth — ideal for thorough secure code review.",
    descAr: "وصول كامل إلى البنية والكود المصدري وبيانات الاعتماد. يعظّم التغطية والعمق — مثالي لمراجعة الكود الآمن الشاملة.",
  },
];

const accessModes = [
  {
    titleEn: "Authenticated Testing",
    titleAr: "اختبار موثق",
    descEn: "Testing is performed with valid user credentials. Reveals vulnerabilities accessible after login — including broken access control and privilege issues.",
    descAr: "يُجرى الاختبار باستخدام بيانات اعتماد مستخدم صالحة. يكشف الثغرات التي يمكن الوصول إليها بعد تسجيل الدخول — بما في ذلك مشاكل التحكم بالوصول والصلاحيات.",
    iconColor: "text-green-600",
    bg: "bg-green-50 border-green-100",
  },
  {
    titleEn: "Unauthenticated Testing",
    titleAr: "اختبار غير موثق",
    descEn: "Testing without any login credentials. Simulates an external unauthenticated attacker and uncovers publicly exploitable weaknesses.",
    descAr: "اختبار بدون أي بيانات اعتماد لتسجيل الدخول. يحاكي المهاجم الخارجي غير الموثق ويكشف الثغرات القابلة للاستغلال علنًا.",
    iconColor: "text-red-600",
    bg: "bg-red-50 border-red-100",
  },
];

const scopeItems = [
  { en: "In-scope assets", ar: "الأصول المشمولة" },
  { en: "Out-of-scope assets", ar: "الأصول المستثناة" },
  { en: "Testing windows & approved times", ar: "أوقات الاختبار والفترات المعتمدة" },
  { en: "Communication points & escalation process", ar: "نقاط التواصل وآلية التصعيد" },
  { en: "Authorization and legal approval documentation", ar: "توثيق التفويض والموافقة القانونية" },
  { en: "Safety controls to prevent service disruption", ar: "ضوابط الأمان لمنع انقطاع الخدمة" },
];

const severityLevels = [
  { label: "Critical", labelAr: "حرج", color: "bg-red-600", desc: "Immediate exploitation risk — requires urgent remediation.", descAr: "خطر استغلال فوري — يتطلب معالجة عاجلة." },
  { label: "High", labelAr: "مرتفع", color: "bg-orange-500", desc: "Significant risk with likely exploitability.", descAr: "خطر كبير مع احتمالية استغلال مرتفعة." },
  { label: "Medium", labelAr: "متوسط", color: "bg-yellow-500", desc: "Exploitable under specific conditions.", descAr: "قابل للاستغلال في ظروف محددة." },
  { label: "Low", labelAr: "منخفض", color: "bg-green-500", desc: "Minimal impact — address in routine cycle.", descAr: "تأثير محدود — تُعالج في دورة الصيانة الاعتيادية." },
];

const deliverables = [
  { icon: FileText, en: "Executive Summary Report", ar: "ملخص تنفيذي" },
  { icon: ClipboardList, en: "Technical Findings Report", ar: "تقرير فني تفصيلي" },
  { icon: AlertTriangle, en: "Risk Severity Classification", ar: "تصنيف شدة المخاطر" },
  { icon: CheckCircle, en: "Remediation Recommendations", ar: "توصيات المعالجة" },
  { icon: RotateCcw, en: "Retest Validation Report", ar: "تقرير التحقق بعد إعادة الاختبار" },
];

const addons = [
  { icon: Users, en: "Social Engineering Assessment", ar: "تقييم الهندسة الاجتماعية" },
  { icon: Megaphone, en: "Phishing Simulation", ar: "محاكاة التصيد الاحتيالي" },
  { icon: Wifi, en: "Wireless Security Testing", ar: "اختبار أمن الشبكات اللاسلكية" },
  { icon: Globe, en: "External Attack Surface Review", ar: "مراجعة السطح الخارجي للهجوم" },
  { icon: Cloud, en: "Cloud Security Configuration Review", ar: "مراجعة إعدادات أمن السحابة" },
];

const postSupport = [
  { icon: Users, en: "Remediation workshop", ar: "ورشة معالجة الثغرات" },
  { icon: Eye, en: "Findings clarification session", ar: "جلسة شرح النتائج" },
  { icon: RotateCcw, en: "Retesting and closure validation", ar: "إعادة الاختبار والتحقق من الإغلاق" },
];

const businessValues = [
  { icon: Target, en: "Identify exploitable weaknesses early", ar: "اكتشاف الثغرات القابلة للاستغلال مبكرًا" },
  { icon: Shield, en: "Reduce the likelihood of compromise", ar: "تقليل احتمالية الاختراق" },
  { icon: TrendingUp, en: "Improve technical & regulatory readiness", ar: "تحسين الجاهزية التقنية والتنظيمية" },
  { icon: BarChart3, en: "Support risk-based remediation", ar: "دعم المعالجة المبنية على المخاطر" },
  { icon: Zap, en: "Strengthen overall security posture", ar: "تعزيز الوضع الأمني العام" },
];

function AccordionService({
  item,
  ar,
  isRtl,
  index,
}: {
  item: (typeof coreServices)[0];
  ar: boolean;
  isRtl: boolean;
  index: number;
}) {
  const [open, setOpen] = useState(false);
  const IconComp = item.icon;
  return (
    <motion.div
      custom={index}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className={`rounded-2xl border ${item.color} overflow-hidden`}
    >
      <button
        className={`w-full flex items-center justify-between gap-4 p-5 text-start ${isRtl ? "flex-row-reverse" : ""}`}
        onClick={() => setOpen((o) => !o)}
      >
        <div className={`flex items-center gap-3 ${isRtl ? "flex-row-reverse" : ""}`}>
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-white/60 border ${item.color}`}>
            <IconComp className={`w-4.5 h-4.5 ${item.iconColor}`} />
          </div>
          <span className="font-semibold text-sm text-foreground leading-tight">
            {ar ? item.titleAr : item.titleEn}
          </span>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
        )}
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="px-5 pb-5 space-y-3"
        >
          <p className="text-sm text-muted-foreground leading-relaxed">
            {ar ? item.descAr : item.descEn}
          </p>
          <ul className="space-y-1.5">
            {(ar ? item.pointsAr : item.pointsEn).map((pt, i) => (
              <li key={i} className={`flex items-center gap-2 text-sm text-foreground/80 ${isRtl ? "flex-row-reverse text-right" : ""}`}>
                <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${item.iconColor}`} />
                {pt}
              </li>
            ))}
          </ul>
        </motion.div>
      )}
    </motion.div>
  );
}

export default function VAPTPage() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const isRtl = ar;
  const [, setLocation] = useLocation();
  const ArrowIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <Layout>
      <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50/20 to-orange-50/10">

        {/* ── Hero ── */}
        <section className="pt-20 pb-16 px-4 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-red-50/50 to-transparent pointer-events-none" />
          <div className="relative max-w-3xl mx-auto space-y-6">
            <button
              onClick={() => setLocation("/")}
              className={`inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-red-700 transition-colors mb-2 ${isRtl ? "flex-row-reverse" : ""}`}
            >
              <ArrowIcon className="w-4 h-4" />
              {ar ? "العودة إلى الرئيسية" : "Back to Home"}
            </button>

            <div className="inline-flex items-center gap-2 bg-white/70 border border-red-100 rounded-full px-4 py-1.5 text-xs font-semibold text-red-700 shadow-sm">
              <Shield className="w-3.5 h-3.5" />
              {ar ? "خدماتنا" : "Our Services"}
            </div>

            <h1 className="text-4xl md:text-5xl font-extrabold font-display bg-gradient-to-r from-red-700 via-orange-600 to-red-500 bg-clip-text text-transparent leading-tight">
              {ar ? "اختبار الاختراق وتقييم الثغرات" : "Penetration Testing & Vulnerability Assessment"}
            </h1>

            <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              {ar
                ? "نقوم باكتشاف وتأكيد نقاط الضعف الأمنية قبل استغلالها من قبل المهاجمين، من خلال محاكاة هجمات واقعية وتقديم إرشادات عملية للمعالجة عبر التطبيقات والشبكات وواجهات API والبيئات المعرضة للهجوم."
                : "We identify and validate security weaknesses before attackers do — through real-world attack simulations and actionable remediation guidance across applications, networks, APIs, and exposed environments."}
            </p>

            <Button
              size="lg"
              className="rounded-2xl gap-2 font-semibold bg-gradient-to-r from-red-700 to-orange-600 hover:from-red-800 hover:to-orange-700 text-white px-8 shadow-lg shadow-red-200"
              onClick={() => setLocation("/book-a-session")}
            >
              <CalendarCheck className="w-4 h-4" />
              {ar ? "احجز جلسة" : "Book a Session"}
            </Button>
          </div>
        </section>

        {/* ── Overview ── */}
        <section className="max-w-4xl mx-auto px-4 pb-16">
          <motion.div
            variants={fadeUp} custom={0} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="bg-white/80 backdrop-blur-sm rounded-3xl border border-red-100 shadow-sm p-8 text-center"
          >
            <div className="inline-flex items-center gap-2 bg-red-50 border border-red-100 rounded-full px-4 py-1.5 text-xs font-semibold text-red-700 mb-4">
              <Target className="w-3.5 h-3.5" />
              {ar ? "نظرة عامة" : "Overview"}
            </div>
            <p className="text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              {ar
                ? "تساعد خدمات اختبار الاختراق وتقييم الثغرات الجهات على اكتشاف الثغرات القابلة للاستغلال، والتحقق من مسارات الهجوم الفعلية، وترتيب المعالجة حسب المخاطر التقنية وتأثيرها على الأعمال."
                : "Our penetration testing and vulnerability assessment services help organizations identify exploitable weaknesses, validate real attack paths, and prioritize remediation based on technical risk and business impact."}
            </p>
          </motion.div>
        </section>

        {/* ── Core Services ── */}
        <section className="max-w-4xl mx-auto px-4 pb-20">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-white/70 border border-red-100 rounded-full px-4 py-1.5 text-xs font-semibold text-red-700 shadow-sm mb-4">
              <ClipboardList className="w-3.5 h-3.5" />
              {ar ? "الخدمات الأساسية" : "Core Services"}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground">
              {ar ? "ما الذي نختبره" : "What We Test"}
            </h2>
          </div>
          <div className="space-y-3">
            {coreServices.map((item, i) => (
              <AccordionService key={i} item={item} ar={ar} isRtl={isRtl} index={i} />
            ))}
          </div>
        </section>

        {/* ── Engagement Models ── */}
        <section className="max-w-4xl mx-auto px-4 pb-20">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-white/70 border border-orange-100 rounded-full px-4 py-1.5 text-xs font-semibold text-orange-700 shadow-sm mb-4">
              <Eye className="w-3.5 h-3.5" />
              {ar ? "نماذج الاختبار" : "Engagement Models"}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground">
              {ar ? "كيف نُجري الاختبار" : "How We Test"}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {engagementModels.map((m, i) => {
              const IconComp = m.icon;
              return (
                <motion.div
                  key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                  className={`rounded-2xl border ${m.color} p-5 flex flex-col gap-3`}
                >
                  <div className={`w-9 h-9 rounded-xl bg-white/60 border flex items-center justify-center`}>
                    <IconComp className={`w-4 h-4 ${m.iconColor}`} />
                  </div>
                  <h3 className="font-bold text-sm text-foreground">{ar ? m.titleAr : m.titleEn}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{ar ? m.descAr : m.descEn}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── Access Mode ── */}
        <section className="max-w-4xl mx-auto px-4 pb-20">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-white/70 border border-slate-200 rounded-full px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-sm mb-4">
              <Lock className="w-3.5 h-3.5" />
              {ar ? "وضع الوصول" : "Access Mode"}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground">
              {ar ? "نطاق الوصول للاختبار" : "Testing Access Scope"}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accessModes.map((m, i) => (
              <motion.div
                key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                className={`rounded-2xl border ${m.bg} p-6 flex flex-col gap-3`}
              >
                <h3 className={`font-bold text-base ${m.iconColor}`}>{ar ? m.titleAr : m.titleEn}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{ar ? m.descAr : m.descEn}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── Rules of Engagement ── */}
        <section className="max-w-4xl mx-auto px-4 pb-20">
          <motion.div
            variants={fadeUp} custom={0} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 md:p-10 text-white"
          >
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-xs font-semibold text-slate-300 mb-4">
                <ClipboardList className="w-3.5 h-3.5" />
                {ar ? "قواعد الاشتباك" : "Rules of Engagement"}
              </div>
              <h2 className="text-2xl font-bold text-white">
                {ar ? "تعريف النطاق والتفويض" : "Scope Definition & Authorization"}
              </h2>
              <p className="text-slate-400 text-sm mt-2 max-w-xl mx-auto">
                {ar
                  ? "كل اختبار يعمل ضمن نطاق متفق عليه ومُفوَّض قانونيًا لضمان سلامة البيئة وحماية الأطراف."
                  : "Every engagement operates within an agreed, legally authorized scope to ensure environment safety and protect all parties."}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {scopeItems.map((s, i) => (
                <div key={i} className={`flex items-center gap-3 ${isRtl ? "flex-row-reverse" : ""}`}>
                  <CheckCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span className="text-sm text-slate-200">{ar ? s.ar : s.en}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        {/* ── Severity Methodology ── */}
        <section className="max-w-4xl mx-auto px-4 pb-20">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-white/70 border border-red-100 rounded-full px-4 py-1.5 text-xs font-semibold text-red-700 shadow-sm mb-4">
              <AlertTriangle className="w-3.5 h-3.5" />
              {ar ? "منهجية التصنيف" : "Severity Methodology"}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground">
              {ar ? "كيف نُصنّف النتائج" : "How We Rate Findings"}
            </h2>
            <p className="text-sm text-muted-foreground mt-2">
              {ar
                ? "يتم تصنيف النتائج باستخدام منهجية CVSS (نظام تقييم الثغرات الشائعة) للحصول على تقييمات موحدة وقابلة للمقارنة."
                : "Findings are classified using CVSS (Common Vulnerability Scoring System) for standardised, comparable risk ratings."}
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {severityLevels.map((s, i) => (
              <motion.div
                key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                className="bg-white/80 border border-slate-100 rounded-2xl p-4 flex flex-col gap-2 shadow-sm"
              >
                <div className={`w-3 h-3 rounded-full ${s.color}`} />
                <span className="font-bold text-sm text-foreground">{ar ? s.labelAr : s.label}</span>
                <p className="text-xs text-muted-foreground leading-snug">{ar ? s.descAr : s.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── Reporting Deliverables ── */}
        <section className="max-w-4xl mx-auto px-4 pb-20">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-white/70 border border-indigo-100 rounded-full px-4 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm mb-4">
              <FileText className="w-3.5 h-3.5" />
              {ar ? "المخرجات" : "Reporting Deliverables"}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground">
              {ar ? "ما ستحصل عليه" : "What You'll Receive"}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {deliverables.map((d, i) => {
              const IconComp = d.icon;
              return (
                <motion.div
                  key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                  className="bg-white/80 border border-indigo-100 rounded-2xl p-5 flex items-start gap-3 shadow-sm"
                >
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                    <IconComp className="w-4 h-4 text-indigo-600" />
                  </div>
                  <span className="text-sm font-semibold text-foreground leading-snug mt-1">{ar ? d.ar : d.en}</span>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── Mid-page CTA ── */}
        <section className="max-w-4xl mx-auto px-4 pb-16">
          <motion.div
            variants={fadeUp} custom={0} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 rounded-2xl px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4"
          >
            <div>
              <p className="font-bold text-foreground text-base">
                {ar ? "هل أنت جاهز لاختبار دفاعاتك؟" : "Ready to test your defences?"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {ar
                  ? "احجز جلسة لتحديد نطاق الاختبار وتقييم مستوى تعرضك السيبراني."
                  : "Book a scoping session to assess your security exposure and define your test scope."}
              </p>
            </div>
            <Button
              onClick={() => setLocation("/book-a-session")}
              className="bg-[#0F4C81] hover:bg-[#0d3d68] text-white rounded-full px-6 h-11 font-semibold shrink-0 flex items-center gap-2 shadow-md shadow-[#0F4C81]/20"
            >
              <CalendarCheck className="w-4 h-4" />
              {ar ? "احجز جلسة" : "Book a Session"}
            </Button>
          </motion.div>
        </section>

        {/* ── Optional Add-ons ── */}
        <section className="max-w-4xl mx-auto px-4 pb-20">
          <div className="bg-amber-50/60 border border-amber-100 rounded-3xl p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 bg-amber-100 border border-amber-200 rounded-full px-4 py-1.5 text-xs font-semibold text-amber-800 mb-4">
                <Zap className="w-3.5 h-3.5" />
                {ar ? "اختياري" : "Optional"}
              </div>
              <h2 className="text-2xl font-bold font-display text-foreground">
                {ar ? "خدمات إضافية اختيارية" : "Optional Add-ons"}
              </h2>
              <p className="text-sm text-muted-foreground mt-2">
                {ar
                  ? "هذه الخدمات ليست جزءًا من نطاق VAPT الأساسي، ويمكن إضافتها حسب الحاجة."
                  : "These services are not part of the core VAPT scope and can be added based on your needs."}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {addons.map((a, i) => {
                const IconComp = a.icon;
                return (
                  <motion.div
                    key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                    className={`bg-white border border-amber-100 rounded-2xl p-4 flex items-center gap-3 shadow-sm ${isRtl ? "flex-row-reverse" : ""}`}
                  >
                    <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                      <IconComp className="w-4 h-4 text-amber-700" />
                    </div>
                    <span className="text-sm font-medium text-foreground">{ar ? a.ar : a.en}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Post-Assessment Support ── */}
        <section className="max-w-4xl mx-auto px-4 pb-20">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-white/70 border border-teal-100 rounded-full px-4 py-1.5 text-xs font-semibold text-teal-700 shadow-sm mb-4">
              <CheckCircle className="w-3.5 h-3.5" />
              {ar ? "الدعم ما بعد التقييم" : "Post-Assessment Support"}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground">
              {ar ? "ماذا يحدث بعد الاختبار" : "After the Assessment"}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {postSupport.map((p, i) => {
              const IconComp = p.icon;
              return (
                <motion.div
                  key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                  className="bg-white/80 border border-teal-100 rounded-2xl p-5 flex flex-col items-center gap-3 text-center shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center">
                    <IconComp className="w-5 h-5 text-teal-600" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">{ar ? p.ar : p.en}</span>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── Business Value ── */}
        <section className="max-w-5xl mx-auto px-4 pb-20">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-white/70 border border-red-100 rounded-full px-4 py-1.5 text-xs font-semibold text-red-700 shadow-sm mb-4">
              <TrendingUp className="w-3.5 h-3.5" />
              {ar ? "القيمة التي تحصل عليها" : "Business Value"}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground">
              {ar ? "لماذا VAPT؟" : "Why Invest in VAPT?"}
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {businessValues.map((v, i) => {
              const IconComp = v.icon;
              return (
                <motion.div
                  key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                  className="bg-white/80 border border-red-100 rounded-2xl p-5 flex flex-col items-center gap-3 text-center shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center">
                    <IconComp className="w-5 h-5 text-red-600" />
                  </div>
                  <span className="text-xs font-semibold text-foreground leading-snug">{ar ? v.ar : v.en}</span>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="max-w-4xl mx-auto px-4 pb-24">
          <motion.div
            variants={fadeUp} custom={0} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="bg-gradient-to-br from-slate-900 via-red-950 to-orange-950 rounded-3xl p-10 text-center text-white shadow-2xl"
          >
            <CalendarCheck className="w-10 h-10 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              {ar ? "احجز جلسة استشارية" : "Book a Session"}
            </h2>
            <p className="text-slate-300 leading-relaxed max-w-xl mx-auto mb-6 text-sm">
              {ar
                ? "احجز جلسة استشارية الآن لتحديد نطاق الاختبار وتقييم مدى تعرض بيئتك الأمنية قبل استغلالها من قبل المهاجمين."
                : "Book a consultation session to define your testing scope and assess your security exposure before attackers do."}
            </p>
            <Button
              size="lg"
              className="rounded-2xl gap-2 font-semibold bg-white text-red-900 hover:bg-red-50 px-8 shadow-lg"
              onClick={() => setLocation("/book-a-session")}
            >
              <CalendarCheck className="w-4 h-4" />
              {ar ? "احجز جلسة الآن" : "Book a Consultation"}
            </Button>
          </motion.div>
        </section>

      </div>
    </Layout>
  );
}
