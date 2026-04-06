import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft, ArrowRight, CalendarCheck, CheckCircle, ShieldCheck,
  FileText, SearchCode, AlertTriangle, ClipboardCheck, Settings2,
  BarChart2, Users2, Target, TrendingUp, Building2, ChevronRight,
  BarChart3, ArrowUpRight,
} from "lucide-react";

const MATURITY_LEVELS = [
  { en: "Initial",    ar: "أولي",       color: "bg-red-100 text-red-700 border-red-200",    dot: "bg-red-500" },
  { en: "Developing", ar: "في النشوء",  color: "bg-orange-100 text-orange-700 border-orange-200", dot: "bg-orange-500" },
  { en: "Defined",    ar: "محدَّد",     color: "bg-yellow-100 text-yellow-700 border-yellow-200", dot: "bg-yellow-500" },
  { en: "Managed",    ar: "مُدار",      color: "bg-blue-100 text-blue-700 border-blue-200",  dot: "bg-blue-500" },
  { en: "Optimized",  ar: "مُحسَّن",   color: "bg-green-100 text-green-700 border-green-200", dot: "bg-green-500" },
];

const SURVEY_DOMAINS = [
  { en: "Security Governance & Policies", ar: "الحوكمة الأمنية والسياسات", icon: ShieldCheck },
  { en: "Access Control & Identity",      ar: "التحكم في الوصول والهوية",  icon: Users2 },
  { en: "Incident Response & Recovery",   ar: "الاستجابة للحوادث والتعافي", icon: AlertTriangle },
  { en: "Awareness & Training",           ar: "التوعية والتدريب الأمني",    icon: Target },
  { en: "Compliance & Risk Management",   ar: "الامتثال وإدارة المخاطر",    icon: ClipboardCheck },
];

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

interface Service {
  icon: React.ElementType;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  scope: { en: string; ar: string }[];
  color: { bg: string; icon: string; border: string; accent: string };
}

const SERVICES: Service[] = [
  {
    icon: Building2,
    titleEn: "Governance, Risk & Compliance (GRC)",
    titleAr: "الحوكمة والمخاطر والالتزام",
    descEn: "We establish a structured cybersecurity governance model that aligns security with business objectives and regulatory requirements.",
    descAr: "نقوم ببناء نموذج حوكمة سيبرانية متكامل يربط الأمن السيبراني بأهداف الأعمال ومتطلبات الامتثال.",
    scope: [
      { en: "Governance structure", ar: "هيكل الحوكمة" },
      { en: "Roles & responsibilities (RACI)", ar: "الأدوار والمسؤوليات (RACI)" },
      { en: "Security policies framework", ar: "إطار السياسات الأمنية" },
      { en: "Compliance alignment", ar: "مواءمة الامتثال" },
    ],
    color: { bg: "bg-blue-50", icon: "text-blue-600", border: "border-blue-100", accent: "bg-blue-600" },
  },
  {
    icon: FileText,
    titleEn: "Policy & Procedure Development",
    titleAr: "تطوير السياسات والإجراءات",
    descEn: "We design and develop comprehensive cybersecurity policies, standards, and procedures aligned with regulatory requirements and industry best practices.",
    descAr: "نقوم بإعداد وتطوير السياسات والمعايير والإجراءات الأمنية بما يتوافق مع الأنظمة والتشريعات وأفضل الممارسات.",
    scope: [
      { en: "Information Security Policy", ar: "سياسة أمن المعلومات" },
      { en: "Access Control Policy", ar: "سياسة التحكم في الوصول" },
      { en: "Incident Response Procedures", ar: "إجراءات الاستجابة للحوادث" },
      { en: "Business Continuity & DR", ar: "استمرارية الأعمال والتعافي من الكوارث" },
    ],
    color: { bg: "bg-indigo-50", icon: "text-indigo-600", border: "border-indigo-100", accent: "bg-indigo-600" },
  },
  {
    icon: SearchCode,
    titleEn: "Gap Assessment & Compliance Review",
    titleAr: "تقييم الفجوات والامتثال",
    descEn: "We assess your current cybersecurity posture against regulatory frameworks and identify gaps with actionable remediation plans.",
    descAr: "نقوم بتقييم الوضع الحالي للأمن السيبراني مقارنةً بالمتطلبات التنظيمية وتحديد الفجوات مع خطة معالجة واضحة.",
    scope: [
      { en: "NCA ECC assessment", ar: "تقييم إطار NCA ECC" },
      { en: "SAMA CSF assessment", ar: "تقييم إطار SAMA CSF" },
      { en: "ISO 27001 gap analysis", ar: "تحليل فجوات ISO 27001" },
      { en: "Compliance scoring", ar: "تقييم درجة الامتثال" },
    ],
    color: { bg: "bg-violet-50", icon: "text-violet-600", border: "border-violet-100", accent: "bg-violet-600" },
  },
  {
    icon: AlertTriangle,
    titleEn: "Cyber Risk Management",
    titleAr: "إدارة المخاطر السيبرانية",
    descEn: "We identify, assess, and manage cybersecurity risks to reduce potential impact on business operations.",
    descAr: "نقوم بتحديد وتقييم وإدارة المخاطر السيبرانية لتقليل تأثيرها على الأعمال.",
    scope: [
      { en: "Risk Register", ar: "سجل المخاطر" },
      { en: "Risk Assessment", ar: "تقييم المخاطر" },
      { en: "Risk Treatment Plans", ar: "خطط معالجة المخاطر" },
      { en: "KRIs & KPIs", ar: "مؤشرات المخاطر والأداء" },
    ],
    color: { bg: "bg-red-50", icon: "text-red-600", border: "border-red-100", accent: "bg-red-600" },
  },
  {
    icon: ClipboardCheck,
    titleEn: "Compliance & Audit Support",
    titleAr: "دعم الالتزام والتدقيق",
    descEn: "We prepare organizations for internal and external audits by ensuring readiness, documentation, and evidence availability.",
    descAr: "نساعد الجهات على الاستعداد لعمليات التدقيق الداخلي والخارجي من خلال تجهيز الأدلة والوثائق وضمان الجاهزية.",
    scope: [
      { en: "Audit readiness", ar: "الاستعداد للتدقيق" },
      { en: "Evidence preparation", ar: "تجهيز الأدلة والوثائق" },
      { en: "Internal audit support", ar: "دعم التدقيق الداخلي" },
      { en: "Regulatory reporting", ar: "التقارير التنظيمية" },
    ],
    color: { bg: "bg-teal-50", icon: "text-teal-600", border: "border-teal-100", accent: "bg-teal-600" },
  },
  {
    icon: Settings2,
    titleEn: "Framework Implementation",
    titleAr: "تطبيق الأطر والمعايير",
    descEn: "We implement cybersecurity frameworks and standards to establish a fully operational and compliant security program.",
    descAr: "نقوم بتطبيق أطر ومعايير الأمن السيبراني لبناء برنامج أمني متكامل وفعال.",
    scope: [
      { en: "ISO 27001 implementation (ISMS)", ar: "تطبيق ISO 27001 (ISMS)" },
      { en: "NCA framework alignment", ar: "مواءمة إطار الهيئة الوطنية" },
      { en: "SAMA CSF implementation", ar: "تطبيق إطار SAMA CSF" },
      { en: "Control implementation", ar: "تطبيق الضوابط الأمنية" },
    ],
    color: { bg: "bg-amber-50", icon: "text-amber-600", border: "border-amber-100", accent: "bg-amber-600" },
  },
  {
    icon: BarChart2,
    titleEn: "Cybersecurity Maturity Assessment (CMMI-Based)",
    titleAr: "تقييم نضج الأمن السيبراني",
    descEn: "We assess your cybersecurity maturity level and provide a structured roadmap to improve from current to target maturity.",
    descAr: "نقوم بتقييم مستوى نضج الأمن السيبراني وتقديم خارطة طريق واضحة للانتقال إلى مستوى أعلى.",
    scope: [
      { en: "Maturity assessment", ar: "تقييم مستوى النضج" },
      { en: "Gap analysis", ar: "تحليل الفجوات" },
      { en: "Maturity roadmap (1–3 years)", ar: "خارطة طريق النضج (1–3 سنوات)" },
      { en: "Target maturity definition", ar: "تحديد مستوى النضج المستهدف" },
    ],
    color: { bg: "bg-cyan-50", icon: "text-cyan-600", border: "border-cyan-100", accent: "bg-cyan-600" },
  },
  {
    icon: Users2,
    titleEn: "Third-Party Risk Management",
    titleAr: "إدارة مخاطر الأطراف الخارجية",
    descEn: "We assess and manage cybersecurity risks related to vendors and third parties to ensure secure external integrations.",
    descAr: "نقوم بتقييم وإدارة مخاطر الأمن السيبراني المرتبطة بالأطراف الخارجية لضمان تكامل آمن.",
    scope: [
      { en: "Vendor risk assessment", ar: "تقييم مخاطر الموردين" },
      { en: "Third-party compliance", ar: "امتثال الأطراف الخارجية" },
      { en: "Security questionnaires", ar: "الاستبيانات الأمنية" },
      { en: "Contractual security requirements", ar: "المتطلبات الأمنية التعاقدية" },
    ],
    color: { bg: "bg-emerald-50", icon: "text-emerald-600", border: "border-emerald-100", accent: "bg-emerald-600" },
  },
];

const APPROACH_STEPS = [
  {
    numEn: "01", numAr: "١",
    labelEn: "Assess", labelAr: "التقييم",
    subEn: "Current State & Gaps", subAr: "الوضع الحالي والفجوات",
    icon: SearchCode,
  },
  {
    numEn: "02", numAr: "٢",
    labelEn: "Design", labelAr: "التصميم",
    subEn: "Framework & Policies", subAr: "الأطر والسياسات",
    icon: FileText,
  },
  {
    numEn: "03", numAr: "٣",
    labelEn: "Implement", labelAr: "التطبيق",
    subEn: "Controls & Processes", subAr: "الضوابط والإجراءات",
    icon: Settings2,
  },
  {
    numEn: "04", numAr: "٤",
    labelEn: "Monitor", labelAr: "المتابعة",
    subEn: "KPIs & Risk Tracking", subAr: "المؤشرات والمخاطر",
    icon: BarChart2,
  },
  {
    numEn: "05", numAr: "٥",
    labelEn: "Improve", labelAr: "التحسين المستمر",
    subEn: "Continuous Enhancement", subAr: "التطوير المستمر",
    icon: TrendingUp,
  },
];

const VALUE_ITEMS = [
  { en: "Reduced cybersecurity risks", ar: "تقليل المخاطر السيبرانية" },
  { en: "Improved regulatory compliance", ar: "تحسين الامتثال التنظيمي" },
  { en: "Better executive visibility", ar: "وضوح أكبر للإدارة العليا" },
  { en: "Stronger security posture", ar: "تعزيز مستوى الأمن" },
  { en: "Structured decision-making", ar: "دعم اتخاذ القرار" },
];

export default function ConsultingPage() {
  const { language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const ar = language === "ar";
  const BookIcon = ar ? ArrowLeft : ArrowRight;
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const scrollToCta = () => {
    ctaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-blue-50/60 via-white to-white">

        {/* ── HERO ── */}
        <section className="relative overflow-hidden pt-20 pb-16 px-4">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0F4C81]/5 via-indigo-50/40 to-transparent pointer-events-none" />
          <div className="absolute top-0 end-0 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />

          <motion.div
            initial="hidden" animate="visible" variants={stagger}
            className="max-w-4xl mx-auto text-center relative z-10"
          >
            <motion.div variants={fadeUp}>
              <button
                onClick={() => setLocation("/")}
                className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#0F4C81] transition-colors mb-8 group"
              >
                {isRtl ? <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /> : <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />}
                {ar ? "العودة إلى الرئيسية" : "Back to Home"}
              </button>
            </motion.div>

            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-[#0F4C81] font-semibold text-sm mb-5">
              <ShieldCheck className="w-4 h-4" />
              {ar ? "خدماتنا" : "Our Services"}
            </motion.div>

            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-black font-display text-transparent bg-clip-text bg-gradient-to-br from-[#0F4C81] via-[#2E86C1] to-indigo-600 leading-tight mb-4">
              {ar ? "الاستشارات في الأمن السيبراني" : "Cybersecurity Consulting"}
            </motion.h1>

            <motion.p variants={fadeUp} className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed mb-8">
              {ar
                ? "نساعد المؤسسات على بناء بيئات أمن سيبراني آمنة ومتوافقة مع NCA وSAMA وISO ونظام PDPL"
                : "Helping organizations build secure, compliant environments aligned with NCA, SAMA, ISO, and PDPL"}
            </motion.p>

            <motion.div variants={fadeUp}>
              <Button
                onClick={() => setLocation("/book-a-session")}
                className="rounded-full bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white font-bold px-8 py-3 text-base shadow-lg shadow-blue-900/20 hover:shadow-xl hover:shadow-blue-900/30 transition-all gap-2"
              >
                <CalendarCheck className="w-5 h-5" />
                {ar ? "احجز جلسة" : "Book a Session"}
                <BookIcon className="w-4 h-4" />
              </Button>
            </motion.div>
          </motion.div>
        </section>

        {/* ── OVERVIEW ── */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5 }}
            className="rounded-3xl border border-blue-100 bg-white/80 backdrop-blur-sm p-8 md:p-10 shadow-sm"
          >
            <p className="text-base md:text-lg text-slate-700 leading-relaxed text-center">
              {ar
                ? "نساعد الجهات على بناء بيئات أمن سيبراني آمنة ومتوافقة وقادرة على مواجهة التهديدات، بما يتماشى مع أبرز الأطر المحلية والعالمية مثل الهيئة الوطنية للأمن السيبراني وساما وISO ونظام حماية البيانات الشخصية، مما يدعم إدارة المخاطر واتخاذ القرار والامتثال التنظيمي."
                : "We help organizations build secure, compliant, and resilient cybersecurity environments aligned with leading local and international frameworks such as NCA, SAMA, ISO, and PDPL — enabling better risk management, regulatory compliance, and informed decision-making."}
            </p>
          </motion.div>
        </section>

        {/* ── SERVICES ── */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.45 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-sm mb-4">
              <Target className="w-4 h-4" />
              {ar ? "الخدمات المتضمنة" : "Services Included"}
            </div>
            <h2 className="text-3xl md:text-4xl font-bold font-display text-slate-800">
              {ar ? "ما الذي نقدمه؟" : "What We Deliver"}
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-5">
            {SERVICES.map((svc, i) => {
              const IconComp = svc.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.04 }}
                >
                  <Card className={`h-full border ${svc.color.border} ${svc.color.bg} hover:shadow-lg transition-all duration-300`}>
                    <CardContent className="p-6 flex flex-col gap-4 h-full">
                      <div className="flex items-start gap-4">
                        <div className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center bg-white border ${svc.color.border} shadow-sm`}>
                          <IconComp className={`w-5 h-5 ${svc.color.icon}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base font-bold font-display text-slate-800 leading-snug">
                            {ar ? svc.titleAr : svc.titleEn}
                          </h3>
                          {ar && (
                            <p className="text-xs text-slate-400 mt-0.5">{svc.titleEn}</p>
                          )}
                          {!ar && (
                            <p className="text-xs text-slate-400 mt-0.5">{svc.titleAr}</p>
                          )}
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">
                        {ar ? svc.descAr : svc.descEn}
                      </p>

                      <div className="mt-auto pt-3 border-t border-black/5">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5">
                          {ar ? "نطاق الخدمة" : "Scope"}
                        </p>
                        <ul className="space-y-1.5">
                          {svc.scope.map((item, j) => (
                            <li key={j} className="flex items-center gap-2 text-sm text-slate-700">
                              <CheckCircle className={`w-3.5 h-3.5 shrink-0 ${svc.color.icon}`} />
                              {ar ? item.ar : item.en}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ── METHODOLOGY ── */}
        <section className="bg-gradient-to-br from-[#0F4C81] to-indigo-700 py-20 px-4">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.45 }}
              className="text-center mb-12"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white font-semibold text-sm mb-4">
                <ChevronRight className="w-4 h-4" />
                {ar ? "منهجية العمل" : "Our Approach"}
              </div>
              <h2 className="text-3xl md:text-4xl font-bold font-display text-white mb-3">
                {ar ? "كيف نعمل؟" : "How We Work"}
              </h2>
              <p className="text-white/70 max-w-xl mx-auto">
                {ar
                  ? "نتبع منهجية منظمة لضمان تحقيق نتائج فعالة ومستدامة"
                  : "We follow a structured approach to ensure measurable and sustainable cybersecurity outcomes"}
              </p>
            </motion.div>

            <div className="relative">
              {/* connector line */}
              <div className="hidden md:block absolute top-10 start-[10%] end-[10%] h-0.5 bg-white/20 z-0" />

              <div className="grid grid-cols-2 md:grid-cols-5 gap-5 md:gap-3 relative z-10">
                {APPROACH_STEPS.map((step, i) => {
                  const IconComp = step.icon;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.08 }}
                      className="flex flex-col items-center text-center gap-3"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shadow-lg backdrop-blur-sm">
                        <IconComp className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white/40 block mb-0.5">
                          {ar ? step.numAr : step.numEn}
                        </span>
                        <p className="text-sm font-bold text-white leading-tight">
                          {ar ? step.labelAr : step.labelEn}
                        </p>
                        <p className="text-xs text-white/60 mt-0.5">
                          {ar ? step.subAr : step.subEn}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── VALUE ── */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.45 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 font-semibold text-sm mb-4">
              <TrendingUp className="w-4 h-4" />
              {ar ? "القيمة المضافة" : "Business Value"}
            </div>
            <h2 className="text-3xl md:text-4xl font-bold font-display text-slate-800">
              {ar ? "ماذا تكسب؟" : "What You Gain"}
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VALUE_ITEMS.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }} transition={{ duration: 0.35, delay: i * 0.06 }}
                className="flex items-center gap-3 p-5 rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="shrink-0 w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-600" />
                </div>
                <p className="text-sm font-semibold text-slate-800 leading-snug">
                  {ar ? item.ar : item.en}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── MATURITY SURVEY ── */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 border-t border-slate-100">
          <motion.div
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.45 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-100 text-cyan-700 font-semibold text-sm mb-4">
              <BarChart3 className="w-4 h-4" />
              {ar ? "التقييم الذاتي" : "Self-Assessment"}
            </div>
            <h2 className="text-3xl md:text-4xl font-bold font-display text-slate-800 mb-3">
              {ar ? "استبيان نضج الأمن السيبراني" : "Security Maturity Survey"}
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-base leading-relaxed">
              {ar
                ? "قيّم مستوى نضج منظمتك الأمني عبر خمسة محاور رئيسية في أقل من 5 دقائق، واحصل على تقرير فوري مع مستوى نضجك وتوصيات للتحسين."
                : "Assess your organization's cybersecurity maturity across five key domains in under 5 minutes and receive an instant report with your maturity level and improvement roadmap."}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 mb-10">
            {/* Maturity levels */}
            <motion.div
              initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.4 }}
              className="rounded-2xl border border-slate-100 bg-white shadow-sm p-6"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-4">
                {ar ? "مستويات النضج الخمسة" : "5 Maturity Levels"}
              </p>
              <div className="space-y-2.5">
                {MATURITY_LEVELS.map((lvl, i) => (
                  <div key={i} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border ${lvl.color}`}>
                    <div className={`w-2 h-2 rounded-full ${lvl.dot} shrink-0`} />
                    <span className="text-sm font-semibold">{ar ? lvl.ar : lvl.en}</span>
                    <span className="ms-auto text-xs font-medium opacity-60">
                      {i === 0 ? "< 2.0" : i === 1 ? "2.0–2.9" : i === 2 ? "3.0–3.9" : i === 3 ? "4.0–4.4" : "4.5–5.0"}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Domains covered */}
            <motion.div
              initial={{ opacity: 0, x: 16 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.4 }}
              className="rounded-2xl border border-slate-100 bg-white shadow-sm p-6"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-4">
                {ar ? "المحاور المقيَّمة (5 محاور × 4 أسئلة)" : "Domains Assessed (5 domains × 4 questions)"}
              </p>
              <div className="space-y-3">
                {SURVEY_DOMAINS.map((d, i) => {
                  const Icon = d.icon;
                  const colors = ["text-blue-600 bg-blue-50 border-blue-100", "text-indigo-600 bg-indigo-50 border-indigo-100", "text-amber-600 bg-amber-50 border-amber-100", "text-green-600 bg-green-50 border-green-100", "text-purple-600 bg-purple-50 border-purple-100"];
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${colors[i]}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-medium text-slate-700">{ar ? d.ar : d.en}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.4 }}
            className="text-center"
          >
            <Button
              onClick={() => setLocation("/survey")}
              className="rounded-full bg-gradient-to-r from-cyan-600 to-blue-700 text-white font-bold px-10 py-3 text-base shadow-lg shadow-blue-900/20 hover:shadow-xl transition-all gap-2"
            >
              <BarChart3 className="w-5 h-5" />
              {ar ? "ابدأ تقييم النضج" : "Start Maturity Assessment"}
              <ArrowUpRight className="w-4 h-4" />
            </Button>
            <p className="text-xs text-slate-400 mt-3">
              {ar ? "مجاني • 20 سؤالاً • نتائج فورية" : "Free • 20 questions • Instant results"}
            </p>
          </motion.div>
        </section>

        {/* ── FINAL CTA ── */}
        <section ref={ctaRef} className="max-w-3xl mx-auto px-4 sm:px-6 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5 }}
            className="rounded-3xl bg-gradient-to-br from-[#0F4C81] to-indigo-700 p-10 md:p-14 text-center shadow-2xl shadow-blue-900/20"
          >
            <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center mx-auto mb-6">
              <CalendarCheck className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-black font-display text-white mb-3">
              {ar ? "احجز جلسة" : "Book a Session"}
            </h2>
            <p className="text-white/75 text-base md:text-lg max-w-xl mx-auto mb-8 leading-relaxed">
              {ar
                ? "احجز جلسة استشارية الآن لتقييم وضعك الحالي في الأمن السيبراني وتحديد خارطة الطريق نحو الامتثال والنضج."
                : "Book a consultation session to assess your cybersecurity posture and define your roadmap toward compliance and maturity."}
            </p>
            <Button
              onClick={() => setLocation("/book-a-session")}
              size="lg"
              className="rounded-full bg-white text-[#0F4C81] font-bold px-10 py-3 text-base hover:bg-blue-50 shadow-lg transition-all gap-2"
            >
              <CalendarCheck className="w-5 h-5" />
              {ar ? "احجز الآن" : "Book Now"}
              <BookIcon className="w-4 h-4" />
            </Button>
          </motion.div>
        </section>

      </div>
    </Layout>
  );
}
