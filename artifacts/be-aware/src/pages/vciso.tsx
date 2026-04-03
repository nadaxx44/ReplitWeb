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
  Target,
  BarChart3,
  ClipboardList,
  AlertTriangle,
  TrendingUp,
  FileText,
  Users,
  Zap,
  DollarSign,
  Eye,
} from "lucide-react";
import { useState } from "react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.45, ease: "easeOut" },
  }),
};

const scopeItems = [
  {
    icon: Target,
    titleEn: "Cybersecurity Strategy & Planning",
    titleAr: "استراتيجية الأمن السيبراني والتخطيط",
    color: "bg-blue-50 border-blue-100",
    iconColor: "text-blue-600",
    pointsEn: [
      "Develop cybersecurity strategy",
      "Align security with business objectives",
      "Build a security roadmap",
      "Define KPIs and performance metrics",
    ],
    pointsAr: [
      "تطوير استراتيجية الأمن السيبراني",
      "مواءمة الأمن مع أهداف الأعمال",
      "إعداد خارطة طريق أمنية",
      "تحديد مؤشرات الأداء الرئيسية",
    ],
  },
  {
    icon: Shield,
    titleEn: "Governance, Risk & Compliance Oversight",
    titleAr: "الإشراف على الحوكمة والمخاطر والامتثال",
    color: "bg-indigo-50 border-indigo-100",
    iconColor: "text-indigo-600",
    pointsEn: [
      "Manage GRC program",
      "Monitor regulatory compliance",
      "Cybersecurity risk management",
      "Policy and procedure review",
    ],
    pointsAr: [
      "إدارة برنامج الحوكمة والمخاطر والامتثال",
      "متابعة الامتثال التنظيمي",
      "إدارة المخاطر السيبرانية",
      "مراجعة السياسات والإجراءات",
    ],
  },
  {
    icon: BarChart3,
    titleEn: "Executive Reporting & Stakeholder Management",
    titleAr: "إعداد التقارير للإدارة العليا وإدارة أصحاب المصلحة",
    color: "bg-violet-50 border-violet-100",
    iconColor: "text-violet-600",
    pointsEn: [
      "Periodic reports to senior leadership",
      "Executive dashboards",
      "Risk presentation and recommendations",
      "Decision-support advisory",
    ],
    pointsAr: [
      "تقارير دورية للإدارة العليا",
      "لوحات قياس تنفيذية",
      "عرض المخاطر والتوصيات",
      "دعم اتخاذ القرار الاستراتيجي",
    ],
  },
  {
    icon: ClipboardList,
    titleEn: "Cybersecurity Program Management",
    titleAr: "الإدارة المستمرة لبرنامج الأمن السيبراني",
    color: "bg-cyan-50 border-cyan-100",
    iconColor: "text-cyan-600",
    pointsEn: [
      "Oversee control implementation",
      "Track security projects",
      "Coordinate with technical teams",
      "Manage security vendors",
    ],
    pointsAr: [
      "الإشراف على تنفيذ الضوابط الأمنية",
      "متابعة المشاريع الأمنية",
      "التنسيق مع الفرق التقنية",
      "إدارة الموردين الأمنيين",
    ],
  },
  {
    icon: AlertTriangle,
    titleEn: "Incident Oversight & Advisory",
    titleAr: "الإشراف على الحوادث والاستجابة",
    color: "bg-orange-50 border-orange-100",
    iconColor: "text-orange-600",
    pointsEn: [
      "Oversee incident management",
      "Guidance during cyber crises",
      "Review incident reports",
      "Enhance security readiness",
    ],
    pointsAr: [
      "الإشراف على إدارة الحوادث الأمنية",
      "تقديم التوجيه أثناء الأزمات السيبرانية",
      "مراجعة تقارير الحوادث",
      "تحسين الجاهزية الأمنية",
    ],
  },
  {
    icon: TrendingUp,
    titleEn: "Continuous Improvement & Maturity Development",
    titleAr: "التحسين المستمر وتطوير النضج",
    color: "bg-green-50 border-green-100",
    iconColor: "text-green-600",
    pointsEn: [
      "Assess cybersecurity maturity level",
      "Improve security operations",
      "Continuously develop the program",
      "Align with best practices",
    ],
    pointsAr: [
      "تقييم مستوى النضج السيبراني",
      "تحسين العمليات الأمنية",
      "تطوير البرنامج الأمني بشكل مستمر",
      "المواءمة مع أفضل الممارسات",
    ],
  },
];

const deliverables = [
  {
    icon: FileText,
    en: "Cybersecurity Strategy & Roadmap",
    ar: "استراتيجية الأمن السيبراني وخارطة الطريق",
  },
  {
    icon: Shield,
    en: "Risk & Compliance Reports",
    ar: "تقارير المخاطر والامتثال",
  },
  {
    icon: BarChart3,
    en: "Executive-Level Reports",
    ar: "تقارير موجهة للإدارة العليا",
  },
  {
    icon: ClipboardList,
    en: "Cybersecurity Policies Oversight",
    ar: "الإشراف على السياسات الأمنية",
  },
  {
    icon: TrendingUp,
    en: "Maturity Assessment & Improvement Plan",
    ar: "تقييم النضج وخطة التحسين",
  },
];

const values = [
  { icon: Shield, en: "Reduced cybersecurity risks", ar: "تقليل المخاطر السيبرانية" },
  { icon: CheckCircle, en: "Stronger compliance posture", ar: "تعزيز الامتثال التنظيمي" },
  { icon: Eye, en: "Executive-level visibility", ar: "وضوح للإدارة العليا" },
  { icon: DollarSign, en: "Cost-effective leadership", ar: "قيادة فعالة بتكلفة أقل" },
  { icon: Zap, en: "Faster decision-making", ar: "تسريع اتخاذ القرار" },
];

function AccordionScope({
  item,
  ar,
  isRtl,
  index,
}: {
  item: (typeof scopeItems)[0];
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
        className="w-full flex items-center justify-between gap-4 p-5 text-start"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="flex items-center gap-3">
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
        <motion.ul
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="px-5 pb-5 space-y-2"
        >
          {(ar ? item.pointsAr : item.pointsEn).map((pt, i) => (
            <li key={i} className={`flex items-center gap-2 text-sm text-foreground ${isRtl ? "flex-row-reverse text-right" : ""}`}>
              <CheckCircle className={`w-4 h-4 shrink-0 ${item.iconColor}`} />
              {pt}
            </li>
          ))}
        </motion.ul>
      )}
    </motion.div>
  );
}

export default function VCISOPage() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const isRtl = ar;
  const [, setLocation] = useLocation();
  const ArrowIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <Layout>
    <div dir={isRtl ? "rtl" : "ltr"} className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20">
      {/* ── Hero ── */}
      <section className="pt-20 pb-16 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/60 to-transparent pointer-events-none" />
        <div className="relative max-w-3xl mx-auto space-y-6">
          <button
            onClick={() => setLocation("/")}
            className={`inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-blue-700 transition-colors mb-2 ${isRtl ? "flex-row-reverse" : ""}`}
          >
            <ArrowIcon className="w-4 h-4" />
            {ar ? "العودة إلى الرئيسية" : "Back to Home"}
          </button>

          <div className="inline-flex items-center gap-2 bg-white/70 border border-blue-100 rounded-full px-4 py-1.5 text-xs font-semibold text-blue-700 shadow-sm">
            <Users className="w-3.5 h-3.5" />
            {ar ? "خدماتنا" : "Our Services"}
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold font-display bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-500 bg-clip-text text-transparent leading-tight">
            {ar ? "مدير الأمن السيبراني الافتراضي" : "Virtual CISO (vCISO)"}
          </h1>

          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            {ar
              ? "مدير الأمن السيبراني الافتراضي يقدم قيادة استراتيجية للأمن السيبراني دون الحاجة إلى توظيف دائم، مما يمكّن الجهات من بناء وإدارة وتطوير برنامجها الأمني بكفاءة وبتكلفة أقل."
              : "A Virtual CISO provides strategic cybersecurity leadership without the need for a full-time executive — enabling organizations to build, manage, and mature their cybersecurity program efficiently and cost-effectively."}
          </p>

          <Button
            size="lg"
            className="rounded-2xl gap-2 font-semibold bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 text-white px-8 shadow-lg shadow-blue-200"
            onClick={() => setLocation("/book-a-session")}
          >
            <CalendarCheck className="w-4 h-4" />
            {ar ? "احجز جلسة" : "Book a Session"}
          </Button>
        </div>
      </section>

      {/* ── What is vCISO? ── */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <motion.div
          variants={fadeUp}
          custom={0}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="bg-white/80 backdrop-blur-sm rounded-3xl border border-blue-100 shadow-sm p-8 text-center"
        >
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-1.5 text-xs font-semibold text-blue-700 mb-4">
            <Shield className="w-3.5 h-3.5" />
            {ar ? "ما هو vCISO؟" : "What is vCISO?"}
          </div>
          <p className="text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            {ar
              ? "خدمة vCISO هي قيادة أمن سيبراني خارجية تتولى الإشراف الكامل على برنامج الأمن السيبراني داخل الجهة — بدءًا من الاستراتيجية والحوكمة وحتى التشغيل وإدارة المخاطر."
              : "vCISO is an outsourced cybersecurity leadership service responsible for overseeing the organization's entire cybersecurity program — from strategy and governance to operations and risk management."}
          </p>
        </motion.div>
      </section>

      {/* ── Core Service Description ── */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
        <motion.div
          variants={fadeUp}
          custom={0}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="bg-gradient-to-br from-blue-700 to-indigo-700 rounded-3xl p-8 md:p-10 text-white text-center shadow-xl shadow-blue-200"
        >
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            {ar ? "إدارة الأمن السيبراني" : "Cybersecurity Management"}
          </h2>
          <p className="text-blue-100 leading-relaxed max-w-2xl mx-auto">
            {ar
              ? "ندير برنامج الأمن السيبراني بالكامل داخل منظمتك — من وضع الاستراتيجية وحتى التشغيل اليومي — من خلال قيادة أمنية متخصصة تضمن الامتثال، وتقليل المخاطر، وتحسين مستوى النضج السيبراني، دون التكاليف الثابتة للوظائف القيادية."
              : "We manage your entire cybersecurity program — from strategy to operations — providing expert leadership that ensures compliance, reduces risk, and improves cybersecurity maturity, without the overhead of permanent staffing."}
          </p>
        </motion.div>
      </section>

      {/* ── Scope of Service ── */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-white/70 border border-blue-100 rounded-full px-4 py-1.5 text-xs font-semibold text-blue-700 shadow-sm mb-4">
            <ClipboardList className="w-3.5 h-3.5" />
            {ar ? "نطاق الخدمة" : "Scope of Service"}
          </div>
          <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground">
            {ar ? "ما الذي نقدمه" : "What We Cover"}
          </h2>
        </div>
        <div className="space-y-3">
          {scopeItems.map((item, i) => (
            <AccordionScope key={i} item={item} ar={ar} isRtl={isRtl} index={i} />
          ))}
        </div>
      </section>

      {/* ── Key Deliverables ── */}
      <section className="max-w-4xl mx-auto px-4 pb-20">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-white/70 border border-blue-100 rounded-full px-4 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm mb-4">
            <FileText className="w-3.5 h-3.5" />
            {ar ? "المخرجات الرئيسية" : "Key Deliverables"}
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
                key={i}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="bg-white/80 border border-indigo-100 rounded-2xl p-5 flex items-start gap-3 shadow-sm"
              >
                <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                  <IconComp className="w-4 h-4 text-indigo-600" />
                </div>
                <span className="text-sm font-semibold text-foreground leading-snug">
                  {ar ? d.ar : d.en}
                </span>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── Mid-page CTA ── */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <motion.div
          variants={fadeUp} custom={0} initial="hidden" whileInView="visible" viewport={{ once: true }}
          className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div>
            <p className="font-bold text-foreground text-base">
              {ar ? "هل أنت جاهز للبدء؟" : "Ready to get started?"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {ar
                ? "احجز جلسة استشارية مجانية لمناقشة احتياجات برنامجك الأمني."
                : "Book a free consultation to discuss your security programme needs."}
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

      {/* ── Business Value ── */}
      <section className="max-w-5xl mx-auto px-4 pb-20">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-white/70 border border-blue-100 rounded-full px-4 py-1.5 text-xs font-semibold text-blue-700 shadow-sm mb-4">
            <TrendingUp className="w-3.5 h-3.5" />
            {ar ? "القيمة التي تحصل عليها" : "Business Value"}
          </div>
          <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground">
            {ar ? "لماذا vCISO؟" : "Why Choose vCISO?"}
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {values.map((v, i) => {
            const IconComp = v.icon;
            return (
              <motion.div
                key={i}
                custom={i}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="bg-white/80 border border-blue-100 rounded-2xl p-5 flex flex-col items-center gap-3 text-center shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                  <IconComp className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-xs font-semibold text-foreground leading-snug">
                  {ar ? v.ar : v.en}
                </span>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="max-w-4xl mx-auto px-4 pb-24">
        <motion.div
          variants={fadeUp}
          custom={0}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 rounded-3xl p-10 text-center text-white shadow-2xl"
        >
          <CalendarCheck className="w-10 h-10 text-blue-400 mx-auto mb-4" />
          <h2 className="text-2xl md:text-3xl font-bold mb-3">
            {ar ? "احجز جلسة" : "Book a Session"}
          </h2>
          <p className="text-slate-300 leading-relaxed max-w-xl mx-auto mb-6 text-sm">
            {ar
              ? "احجز جلسة استشارية الآن لتقييم برنامج الأمن السيبراني لديك وتحديد خارطة الطريق نحو حوكمة أقوى وامتثال أفضل ونضج أعلى."
              : "Book a consultation session to assess your cybersecurity program and define your roadmap toward stronger governance, compliance, and maturity."}
          </p>
          <Button
            size="lg"
            className="rounded-2xl gap-2 font-semibold bg-white text-blue-900 hover:bg-blue-50 px-8 shadow-lg"
            onClick={() => setLocation("/book-a-session")}
          >
            <CalendarCheck className="w-4 h-4" />
            {ar ? "احجز جلسة استشارية" : "Book a Consultation"}
          </Button>
        </motion.div>
      </section>
    </div>
    </Layout>
  );
}
