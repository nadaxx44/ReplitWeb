import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { track } from "@/lib/analytics";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  ShieldCheck, FileText, ListChecks, MessageSquare, 
  Target, BarChart, Briefcase, MonitorPlay, 
  Image as ImageIcon, Newspaper, Video, CheckCircle, CheckCircle2, Shield, ArrowRight, ArrowLeft,
  Clock, X, Play, BookOpen, TrendingUp, AlertTriangle, Radio, ChevronRight, Zap,
  UserCog, GraduationCap, Layers, ShieldAlert, Eye, Heart, CalendarCheck,
  Building2, User, Users, Map, Library
} from "lucide-react";

const FRAMEWORK_LINKS: Record<string, string> = {
  // NCA
  "NCA ECC":                              "https://nca.gov.sa/en/pages/ecc",
  "CCC":                                  "https://nca.gov.sa/en/pages/ccc",
  "OTCC":                                 "https://nca.gov.sa/en/pages/otcc",
  "DCC":                                  "https://nca.gov.sa/en/pages/dcc",
  // SAMA
  "SAMA CSF":                             "https://www.sama.gov.sa/en-US/RulesInstructions/BankingRules/Cyber_Security_Framework.pdf",
  "Third Party Risk Mgmt":                "https://www.sama.gov.sa",
  "Fraud Risk Controls":                  "https://www.sama.gov.sa",
  // SDAIA
  "PDPL":                                 "https://sdaia.gov.sa/en/SDAIA/about/Pages/PersonalDataProtection.aspx",
  "National Data Governance Policies":    "https://sdaia.gov.sa",
  "سياسات حوكمة البيانات الوطنية":       "https://sdaia.gov.sa",
  // CST
  "Cloud Computing Regulatory Framework": "https://www.cst.gov.sa/en/regulations/Pages/CloudComputingRegulatory.aspx",
  "ICT Regulations":                      "https://www.cst.gov.sa",
  "Service Provider Security Requirements": "https://www.cst.gov.sa",
  "متطلبات أمن مزودي الخدمة":            "https://www.cst.gov.sa",
  // ISO
  "ISO/IEC 27001":                        "https://www.iso.org/standard/27001",
  "ISO/IEC 27002":                        "https://www.iso.org/standard/75652.html",
  "ISO/IEC 27701":                        "https://www.iso.org/standard/71670.html",
  // NIST
  "NIST CSF":                             "https://www.nist.gov/cyberframework",
  "NIST SP 800-53":                       "https://csrc.nist.gov/publications/detail/sp/800-53/rev-5/final",
  "Risk Management Framework (RMF)":      "https://csrc.nist.gov/projects/risk-management/about-rmf",
  // CIS
  "CIS Critical Security Controls v8":    "https://www.cisecurity.org/controls/v8",
  "CIS Benchmarks":                       "https://www.cisecurity.org/cis-benchmarks",
};

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

function ThreatTicker() {
  const { t, language } = useLanguage();
  const [current, setCurrent] = useState(0);
  const fallbackTicker = t.hero.ticker as string[];

  const { data: apiStats } = useQuery({
    queryKey: ["public-stats"],
    queryFn: api.getPublicStats,
    staleTime: 5 * 60 * 1000,
  });

  const items: Array<{ text: string; sourceName?: string; sourceUrl?: string }> = (apiStats && apiStats.length > 0)
    ? apiStats.map(s => ({
        text: `${s.value} ${language === "ar" && s.textAr ? s.textAr : s.textEn}`,
        sourceName: s.sourceName,
        sourceUrl: s.sourceUrl,
      }))
    : fallbackTicker.map(txt => ({ text: txt }));

  useEffect(() => {
    if (items.length === 0) return;
    const id = setInterval(() => setCurrent(c => (c + 1) % items.length), 5000);
    return () => clearInterval(id);
  }, [items.length]);

  const active = items[current % items.length];

  return (
    <div className="bg-blue-50 border-b border-blue-100 text-blue-700 text-xs py-2 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-3">
        <span className="flex items-center gap-1.5 shrink-0 font-bold uppercase tracking-widest text-[10px] text-[#0F4C81] bg-blue-100 px-2 py-0.5 rounded-full">
          <Radio className="w-3 h-3 animate-pulse" />
          STATS
        </span>
        <div className="h-3 w-px bg-blue-200 shrink-0" />
        <motion.span
          key={current}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.4 }}
          className="font-medium text-blue-700 flex-1 min-w-0 truncate"
        >
          {active?.text}
        </motion.span>
        {active?.sourceName && active.sourceUrl && (
          <a
            href={active.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-[10px] text-[#0F4C81]/60 hover:text-[#0F4C81] hover:underline transition-colors font-medium hidden sm:block"
          >
            {active.sourceName} ↗
          </a>
        )}
      </div>
    </div>
  );
}

export function Hero() {
  const { t, language } = useLanguage();
  const [, setLocation] = useLocation();
  const isAr = language === "ar";

  const { data: settings = [] } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => api.getSettings(),
    staleTime: 60_000,
  });
  const sv = (key: string) =>
    (settings as { key: string; value: string }[]).find(s => s.key === key)?.value?.trim() || "";

  const headline   = isAr ? (sv("hero_headline_ar")   || t.hero.title)       : (sv("hero_headline_en")   || t.hero.title);
  const subtext    = isAr ? (sv("hero_subtext_ar")    || t.hero.desc)        : (sv("hero_subtext_en")    || t.hero.desc);
  const ctaPrimary = isAr ? (sv("hero_cta_primary_ar") || t.hero.ctaServices) : (sv("hero_cta_primary_en") || t.hero.ctaServices);
  const ctaSecondary = isAr ? (sv("hero_cta_secondary_ar") || "احجز جلسة")     : (sv("hero_cta_secondary_en") || "Book a Session");

  return (
    <>
      <ThreatTicker />
      <section id="explore" className="relative pt-16 pb-24 overflow-hidden">
        {/* Light gradient background */}
        <div className="absolute inset-0 -z-0 bg-gradient-to-b from-blue-50 via-indigo-50/60 to-white" />
        {/* Soft blobs */}
        <div className="absolute -top-24 -start-24 w-[600px] h-[600px] bg-blue-200/40 rounded-full blur-[100px] -z-0 pointer-events-none" />
        <div className="absolute top-40 -end-20 w-[500px] h-[500px] bg-violet-200/30 rounded-full blur-[120px] -z-0 pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-[#0F4C81] font-semibold text-sm mb-8"
          >
            <Shield className="w-4 h-4" />
            <span>{t.hero.subtitle}</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl lg:text-7xl font-bold font-display leading-[1.1] mb-6 text-transparent bg-clip-text bg-gradient-to-br from-[#0F4C81] via-[#2E86C1] to-indigo-600"
          >
            {headline}
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            {subtext}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap gap-4 justify-center mb-16"
          >
            <Button size="lg"
              onClick={() => { track("cta_click", { label: "explore_services" }); document.querySelector('#services')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white rounded-full px-8 h-14 text-base font-bold shadow-lg shadow-[#0F4C81]/25 hover:shadow-xl hover:shadow-[#0F4C81]/30 hover:-translate-y-0.5 transition-all">
              {ctaPrimary}
              <ChevronRight className="w-4 h-4 ms-1" />
            </Button>
            <Button size="lg"
              onClick={() => { track("cta_click", { label: "book_session" }); setLocation("/book-a-session"); }}
              className="rounded-full px-8 h-14 text-base font-bold border-2 border-[#0F4C81] text-[#0F4C81] bg-white hover:bg-blue-50 shadow-sm hover:-translate-y-0.5 transition-all flex items-center gap-2">
              <CalendarCheck className="w-5 h-5" />
              {ctaSecondary}
            </Button>
          </motion.div>

        </div>
      </section>
    </>
  );
}

export function TrustBadges() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const items = [
    { en: "NCA ECC Aligned", ar: "متوافق مع ضوابط الهيئة الوطنية للأمن السيبراني" },
    { en: "SAMA CSF Aware",  ar: "متوافق مع إطار البنك المركزي السعودي" },
    { en: "ISO/IEC 27001",   ar: "ISO/IEC 27001" },
    { en: "Saudi PDPL",      ar: "نظام حماية البيانات الشخصية" },
  ];
  return (
    <section aria-label={ar ? "الأطر التنظيمية" : "Compliance frameworks"} className="py-10 bg-white border-y border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-semibold text-slate-500 uppercase tracking-wider mb-5">
          {ar ? "متوافق مع الأطر التنظيمية الرئيسية في المملكة" : "Aligned with key Saudi regulatory frameworks"}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {items.map((it, i) => (
            <div
              key={i}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700"
            >
              <ShieldCheck className="w-4 h-4 text-[#0F4C81]" />
              <span>{ar ? it.ar : it.en}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function QuickFeatures() {
  const { t } = useLanguage();
  const features = [
    { icon: ShieldCheck, title: t.features.f1.title, desc: t.features.f1.desc },
    { icon: FileText, title: t.features.f2.title, desc: t.features.f2.desc },
    { icon: ListChecks, title: t.features.f3.title, desc: t.features.f3.desc },
    { icon: MessageSquare, title: t.features.f4.title, desc: t.features.f4.desc },
  ];

  return (
    <section className="py-16 bg-background relative z-20 -mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((f, i) => (
            <motion.div key={i} variants={fadeUpVariant}>
              <Card className="border border-border/50 shadow-lg shadow-black/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-card">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <f.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg font-display">{f.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function AnimatedNumber({ end, suffix = "" }: { end: number, suffix?: string }) {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const stepTime = Math.max(10, Math.floor(duration / end));
    
    const timer = setInterval(() => {
      start += Math.ceil(end / 50);
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, stepTime);
    
    return () => clearInterval(timer);
  }, [end]);

  return <span>{count}{suffix}</span>;
}

const METRIC_DEFAULTS: Record<string, { value: number; suffix: string }> = {
  service_areas: { value: 15, suffix: "+" },
  content_pieces: { value: 100, suffix: "+" },
};

export function Stats() {
  const { t, language } = useLanguage();
  const isAr = language === "ar";

  const { data: metrics } = useQuery({
    queryKey: ["site-metrics"],
    queryFn: () => api.getMetrics(),
    staleTime: 30_000,
    retry: false,
  });

  const { data: beneficiaryData } = useQuery({
    queryKey: ["beneficiaries"],
    queryFn: () => api.getBeneficiaries(),
    staleTime: 60_000,
    retry: false,
  });

  const get = (key: string) => {
    const m = metrics?.find(x => x.key === key);
    return m
      ? { value: m.value, suffix: m.suffix, label: isAr ? m.labelAr : m.labelEn }
      : { ...METRIC_DEFAULTS[key], label: "" };
  };

  const serviceAreas = get("service_areas");
  const contentPieces = get("content_pieces");
  const beneficiaryValue = beneficiaryData?.total ?? 0;

  const beneficiariesMetric = metrics?.find(x => x.key === "beneficiaries");
  const beneficiaryLabel = beneficiariesMetric
    ? (isAr ? beneficiariesMetric.labelAr : beneficiariesMetric.labelEn)
    : "";

  const cards = [
    { ...serviceAreas, label: serviceAreas.label || t.stats.s1Label, color: "text-[#0F4C81]", bg: "bg-blue-50", border: "border-blue-100", delay: 0 },
    { ...contentPieces, label: contentPieces.label || t.stats.s2Label, color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-100", delay: 0.1 },
    { value: beneficiaryValue, suffix: "+", label: beneficiaryLabel || t.stats.s3Label, color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-100", delay: 0.2 },
  ];

  return (
    <section className="py-20 bg-white border-b border-slate-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-3 gap-6">
          {cards.map((c, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: c.delay }}
              className={`text-center p-8 rounded-3xl ${c.bg} border ${c.border} hover:shadow-md hover:-translate-y-0.5 transition-all duration-200`}
            >
              <div className={`text-5xl font-black font-display ${c.color} mb-2`}>
                <AnimatedNumber end={c.value} suffix={c.suffix} />
              </div>
              <div className="text-sm font-medium text-slate-600">{c.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Icon registry for DB-driven icon names ───────────────────────────────────
const ICON_MAP: Record<string, React.ElementType> = {
  Briefcase, UserCog, ShieldAlert, GraduationCap, ListChecks,
  Map, MonitorPlay, FileText, Shield, AlertTriangle,
};

function DynIcon({ name, className }: { name?: string | null; className?: string }) {
  const C = (name && ICON_MAP[name]) ? ICON_MAP[name] : Shield;
  return <C className={className ?? "w-6 h-6"} />;
}

const SERVICE_COLORS = [
  { bg: "bg-blue-50",    border: "border-blue-200",   iconBg: "bg-blue-100",    icon: "text-blue-600",    accent: "bg-blue-600",    pill: "bg-blue-50 border-blue-200 text-blue-700" },
  { bg: "bg-indigo-50",  border: "border-indigo-200", iconBg: "bg-indigo-100",  icon: "text-indigo-600",  accent: "bg-indigo-600",  pill: "bg-indigo-50 border-indigo-200 text-indigo-700" },
  { bg: "bg-red-50",     border: "border-red-200",    iconBg: "bg-red-100",     icon: "text-red-600",     accent: "bg-red-600",     pill: "bg-red-50 border-red-200 text-red-700" },
  { bg: "bg-teal-50",    border: "border-teal-200",   iconBg: "bg-teal-100",    icon: "text-teal-600",    accent: "bg-teal-600",    pill: "bg-teal-50 border-teal-200 text-teal-700" },
  { bg: "bg-violet-50",  border: "border-violet-200", iconBg: "bg-violet-100",  icon: "text-violet-600",  accent: "bg-violet-600",  pill: "bg-violet-50 border-violet-200 text-violet-700" },
  { bg: "bg-amber-50",   border: "border-amber-200",  iconBg: "bg-amber-100",   icon: "text-amber-600",   accent: "bg-amber-600",   pill: "bg-amber-50 border-amber-200 text-amber-700" },
  { bg: "bg-cyan-50",    border: "border-cyan-200",   iconBg: "bg-cyan-100",    icon: "text-cyan-700",    accent: "bg-cyan-700",    pill: "bg-cyan-50 border-cyan-200 text-cyan-700" },
  { bg: "bg-emerald-50", border: "border-emerald-200",iconBg: "bg-emerald-100", icon: "text-emerald-600", accent: "bg-emerald-600", pill: "bg-emerald-50 border-emerald-200 text-emerald-700" },
];


export function Services() {
  const { t, language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const ar = language === "ar";
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const { data: settings = [] } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => api.getSettings(),
    staleTime: 60_000,
  });
  const orgVisibility = (settings as { key: string; value: string }[]).find(s => s.key === "section_org_visibility")?.value ?? "hidden";
  const showOrg = orgVisibility === "published";
  const showLearningPortal = ((settings as { key: string; value: string }[]).find(s => s.key === "showLearningPortalCard")?.value ?? "published") === "published";

  const { data: dbServices = [], isLoading } = useQuery({
    queryKey: ["services-public"],
    queryFn: () => api.getServices(false),
    staleTime: 60_000,
  });

  const enterprise = dbServices.filter(s => s.category === "enterprise" && s.isVisible);
  const individual = dbServices.filter(s => s.category === "individual" && s.isVisible && s.slug !== "awareness");
  const both       = dbServices.filter(s => s.category === "both" && s.isVisible && s.slug !== "knowledge-hub" && s.slug !== "library-hub" && s.slug !== "hub");

  function CategoryHeader({ label, icon: Icon, iconBg, iconColor }: { label: string; icon: React.ElementType; iconBg: string; iconColor: string }) {
    return (
      <div className="flex items-center gap-3 mb-6">
        <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${iconBg}`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        <h3 className="text-xl font-bold font-display text-foreground">{label}</h3>
        <div className="flex-1 h-px bg-border" />
      </div>
    );
  }

  function ServiceCard({ svc, colorIdx }: { svc: typeof dbServices[0]; colorIdx: number }) {
    const colors = SERVICE_COLORS[colorIdx % SERVICE_COLORS.length];
    const title   = ar ? svc.nameAr    : svc.nameEn;
    const subtitle = ar ? (svc.shortDescAr ?? svc.descAr ?? "") : (svc.shortDescEn ?? svc.descEn ?? "");

    const handleClick = () => {
      track("service_click", { service: svc.nameEn, slug: svc.slug });
      setLocation(svc.ctaLink || `/service/${svc.slug}`);
    };

    return (
      <button
        onClick={handleClick}
        className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl border-2 border-slate-100 bg-white hover:border-slate-200 hover:shadow-md transition-all duration-200 cursor-pointer group text-inherit"
      >
        <div className="shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-100 group-hover:bg-slate-200 transition-colors">
          <DynIcon name={svc.iconName} className="w-6 h-6 text-slate-500 group-hover:text-slate-700 transition-colors" />
        </div>
        <div className={`flex-1 min-w-0 ${isRtl ? "text-right" : "text-left"}`}>
          <p className="font-bold text-sm text-slate-700 leading-tight mb-0.5">{title}</p>
          <p className="text-xs text-muted-foreground line-clamp-2">{subtitle}</p>
        </div>
        <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 text-slate-400 group-hover:bg-slate-200 transition-all">
          <ArrowIcon className="w-4 h-4" />
        </div>
      </button>
    );
  }

  if (isLoading) {
    return (
      <section id="services" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <div className="h-8 bg-slate-200 rounded-xl w-48 mx-auto animate-pulse" />
            <div className="h-4 bg-slate-200 rounded-xl w-72 mx-auto animate-pulse" />
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="services" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="text-center mb-16 space-y-4"
        >
          <h2 className="text-3xl md:text-4xl font-bold font-display text-foreground">{t.services.title}</h2>
          <div className="w-24 h-1 bg-primary mx-auto rounded-full" />
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">{t.services.subtitle}</p>
        </motion.div>

        {/* Organizations — admin-controlled visibility */}
        {showOrg && enterprise.length > 0 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="mb-8">
            <CategoryHeader label={(t.services as any).orgLabel} icon={Building2} iconBg="bg-blue-100" iconColor="text-blue-600" />
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid md:grid-cols-2 gap-3">
              {enterprise.map((svc, i) => (
                <motion.div key={svc.slug} variants={fadeUpVariant}>
                  <ServiceCard svc={svc} colorIdx={i} />
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {/* Individuals */}
        {individual.length > 0 && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="mb-8">
            <CategoryHeader label={(t.services as any).indLabel} icon={User} iconBg="bg-violet-100" iconColor="text-violet-600" />
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid md:grid-cols-2 gap-3">
              {individual.map((svc, i) => (
                <motion.div key={svc.slug} variants={fadeUpVariant}>
                  <ServiceCard svc={svc} colorIdx={i + enterprise.length} />
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {/* For Everyone */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="mb-8">
          <CategoryHeader label={(t.services as any).bothLabel} icon={Users} iconBg="bg-cyan-100" iconColor="text-cyan-700" />
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid md:grid-cols-2 gap-3">
            {both.map((svc, i) => (
              <motion.div key={svc.slug} variants={fadeUpVariant}>
                <ServiceCard svc={svc} colorIdx={i + enterprise.length + individual.length} />
              </motion.div>
            ))}
            {/* Cyber Knowledge Hub — hardcoded hub card */}
            <motion.div variants={fadeUpVariant}>
              <button
                onClick={() => { track("service_click", { service: "Cyber Knowledge Hub", slug: "knowledge-hub" }); setLocation("/knowledge-hub"); }}
                className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl border-2 border-teal-100 bg-white hover:border-teal-300 hover:shadow-md transition-all duration-200 cursor-pointer group text-inherit"
              >
                <div className="shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center bg-teal-50 group-hover:bg-teal-100 transition-colors">
                  <BookOpen className="w-6 h-6 text-teal-600 group-hover:text-teal-700 transition-colors" />
                </div>
                <div className={`flex-1 min-w-0 ${isRtl ? "text-right" : "text-left"}`}>
                  <p className="font-bold text-sm text-slate-700 leading-tight mb-0.5">{(t.services as any).knowledgeHubTitle}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{(t.services as any).knowledgeHubDesc}</p>
                </div>
                <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-teal-50 text-teal-500 group-hover:bg-teal-100 transition-all">
                  <ArrowIcon className="w-4 h-4" />
                </div>
              </button>
            </motion.div>
            {/* Cyber Library Hub — hardcoded hub card */}
            <motion.div variants={fadeUpVariant}>
              <button
                onClick={() => { track("service_click", { service: "Cyber Library Hub", slug: "library-hub" }); setLocation("/library-hub"); }}
                className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl border-2 border-emerald-100 bg-white hover:border-emerald-300 hover:shadow-md transition-all duration-200 cursor-pointer group text-inherit"
              >
                <div className="shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center bg-emerald-50 group-hover:bg-emerald-100 transition-colors">
                  <Library className="w-6 h-6 text-emerald-600 group-hover:text-emerald-700 transition-colors" />
                </div>
                <div className={`flex-1 min-w-0 ${isRtl ? "text-right" : "text-left"}`}>
                  <p className="font-bold text-sm text-slate-700 leading-tight mb-0.5">{(t.services as any).libraryHubTitle}</p>
                  <p className="text-xs text-muted-foreground line-clamp-2">{(t.services as any).libraryHubDesc}</p>
                </div>
                <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-emerald-50 text-emerald-500 group-hover:bg-emerald-100 transition-all">
                  <ArrowIcon className="w-4 h-4" />
                </div>
              </button>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Learning Portal CTA */}
        {showLearningPortal && (
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
            <button
              onClick={() => { track("service_click", { service: "Learning Portal", slug: "lms" }); setLocation("/lms"); }}
              className="w-full flex items-center gap-4 px-6 py-5 rounded-2xl bg-gradient-to-r from-[#0F4C81] to-[#1a6bb5] text-white hover:from-[#0a3a6b] hover:to-[#0F4C81] transition-all duration-300 shadow-md hover:shadow-lg cursor-pointer group"
            >
              <div className="shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center bg-white/20 group-hover:bg-white/30 transition-colors">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div className={`flex-1 min-w-0 ${isRtl ? "text-right" : "text-left"}`}>
                <p className="font-bold text-sm text-white leading-tight mb-0.5">
                  {ar ? "بوابة التعلم الإلكتروني" : "Learning Portal"}
                </p>
                <p className="text-xs text-white/70">
                  {ar ? "دورات تدريبية تفاعلية معتمدة في الأمن السيبراني" : "Accredited interactive cybersecurity training courses"}
                </p>
              </div>
              <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-white/20 text-white group-hover:bg-white/30 transition-all">
                <ArrowIcon className="w-4 h-4" />
              </div>
            </button>
          </motion.div>
        )}

      </div>
    </section>
  );
}

type LibraryTab = "posters" | "articles" | "videos" | "compliance";

export function UnifiedHub() {
  const { t, language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  // Library state
  const [activeTab, setActiveTab] = useState<LibraryTab>("posters");
  const [openItem, setOpenItem] = useState<{ type: LibraryTab; index: number } | null>(null);
  // Knowledge Hub state
  const [openArticle, setOpenArticle] = useState<number | null>(null);

  const tabs: { key: LibraryTab; label: string; icon: React.ElementType; color: string; bg: string }[] = [
    { key: "posters", label: t.library.t1, icon: ImageIcon, color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20 hover:border-blue-500/50" },
    { key: "articles", label: t.library.t2, icon: Newspaper, color: "text-indigo-500", bg: "bg-indigo-500/10 border-indigo-500/20 hover:border-indigo-500/50" },
    { key: "videos", label: t.library.t3, icon: Video, color: "text-teal-500", bg: "bg-teal-500/10 border-teal-500/20 hover:border-teal-500/50" },
    { key: "compliance", label: t.library.t4, icon: ShieldCheck, color: "text-cyan-600", bg: "bg-cyan-600/10 border-cyan-600/20 hover:border-cyan-600/50" },
  ];
  const activeTabMeta = tabs.find(tab => tab.key === activeTab)!;
  const openData = openItem ? (t.library[openItem.type] as any[])[openItem.index] : null;

  const cardImages = ["article-1.png", "article-2.png"];
  const cardTitles = [t.hub.a1, t.hub.a2];
  const articles = t.hub.articles;
  const openHubData = openArticle !== null ? articles[openArticle] : null;

  return (
    <section id="hub" className="py-24 bg-slate-50">
      {/* Alias anchor so #content nav link also scrolls here */}
      <span id="content" className="block" style={{ marginTop: "-80px", paddingTop: "80px" }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-16 space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold font-display text-foreground">
            {language === "ar" ? "مركز المعرفة السيبراني" : "Cyber Knowledge Hub"}
          </h2>
          <div className="w-24 h-1 bg-primary mx-auto rounded-full" />
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            {language === "ar"
              ? "مقالات متعمقة ومكتبة موارد توعوية شاملة في مكان واحد"
              : "In-depth articles and a full awareness resource library — all in one place"}
          </p>
        </motion.div>

        {/* ── Featured Articles ── */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center bg-primary/10">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-xl font-bold font-display text-foreground">
              {language === "ar" ? "مقالات مميزة" : "Featured Articles"}
            </h3>
            <div className="flex-1 h-px bg-border" />
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {cardTitles.map((title, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
                <Card className="overflow-hidden border-border shadow-md hover:shadow-xl transition-all duration-300 group cursor-pointer bg-white" onClick={() => setOpenArticle(i)}>
                  <div className="h-56 overflow-hidden relative">
                    <img src={`${import.meta.env.BASE_URL}images/${cardImages[i]}`} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-4 start-4 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary">{articles[i]?.tag}</div>
                    <div className="absolute top-4 end-4 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" /><span>{articles[i]?.readTime} {t.hub.minRead}</span>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2 leading-relaxed">{articles[i]?.excerpt}</p>
                    <h3 className="text-lg font-bold font-display mb-4 line-clamp-2 leading-tight group-hover:text-primary transition-colors">{title}</h3>
                    <Button variant="link" className="px-0 text-primary font-bold hover:no-underline flex items-center gap-2">
                      {t.hub.readMore}
                      <ArrowLeft className={`w-4 h-4 transition-transform ${isRtl ? "group-hover:-translate-x-1" : "group-hover:translate-x-1 rotate-180"}`} />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button onClick={() => setLocation("/knowledge-hub")} size="lg" className="rounded-full px-10 bg-primary hover:bg-primary/90 text-white flex items-center gap-2 mx-auto">
              {t.hub.viewAll}
              {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </Button>
          </div>
        </motion.div>

        {/* ── Resource Library ── */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
          <div className="flex items-center gap-3 mb-8">
            <div className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center bg-indigo-100">
              <ImageIcon className="w-5 h-5 text-indigo-600" />
            </div>
            <h3 className="text-xl font-bold font-display text-foreground">
              {language === "ar" ? "مكتبة الموارد" : "Resource Library"}
            </h3>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Tab Bar */}
          <div className="flex flex-wrap gap-3 mb-10">
            {tabs.map((tab) => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-3 rounded-full border text-sm font-bold transition-all duration-200
                  ${activeTab === tab.key ? `${tab.bg} ${tab.color} shadow-sm scale-105` : "bg-muted/50 border-border text-muted-foreground hover:bg-muted"}`}>
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Grid */}
          <motion.div key={activeTab} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {activeTab === "posters" && t.library.posters.map((item, i) => (
            <div key={i} onClick={() => setOpenItem({ type: "posters", index: i })}
              className="group cursor-pointer rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-card">
              <div className="h-48 overflow-hidden relative">
                <img src={`${import.meta.env.BASE_URL}images/${item.img}`} alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-3 start-3 flex flex-wrap gap-1">
                  {item.tags.slice(0,1).map((tag, ti) => (
                    <span key={ti} className="bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-bold text-sm leading-tight group-hover:text-primary transition-colors">{item.title}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2">{item.desc}</p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-500 mt-1">{t.library.viewPoster} →</span>
              </div>
            </div>
          ))}

          {activeTab === "articles" && t.library.articles.map((item, i) => (
            <div key={i} onClick={() => setOpenItem({ type: "articles", index: i })}
              className="group cursor-pointer rounded-2xl border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-card p-5 flex flex-col gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                {item.tags.slice(0,1).map((tag, ti) => (
                  <span key={ti} className="bg-indigo-500/10 text-indigo-600 text-xs font-bold px-2 py-0.5 rounded-full border border-indigo-500/20">{tag}</span>
                ))}
                <span className="text-xs text-muted-foreground flex items-center gap-1 ms-auto">
                  <Clock className="w-3 h-3" /> {item.readTime} {t.library.minutes}
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 shrink-0">
                <Newspaper className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm leading-tight group-hover:text-primary transition-colors flex-1">{item.title}</h3>
              <p className="text-xs text-muted-foreground line-clamp-3">{item.excerpt}</p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-500 mt-auto">{t.library.readArticle} →</span>
            </div>
          ))}

          {activeTab === "videos" && t.library.videos.map((item, i) => (
            <div key={i} onClick={() => setOpenItem({ type: "videos", index: i })}
              className="group cursor-pointer rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-card">
              <div className="h-44 overflow-hidden relative">
                <img src={`${import.meta.env.BASE_URL}images/${item.img}`} alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                    <Video className="w-5 h-5 text-teal-600 ms-0.5" />
                  </div>
                </div>
                <div className="absolute bottom-2 end-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded font-mono">{item.duration}</div>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex flex-wrap gap-1">
                  {item.tags.slice(0,1).map((tag, ti) => (
                    <span key={ti} className="bg-teal-500/10 text-teal-600 text-xs font-bold px-2 py-0.5 rounded-full border border-teal-500/20">{tag}</span>
                  ))}
                </div>
                <h3 className="font-bold text-sm leading-tight group-hover:text-primary transition-colors">{item.title}</h3>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-500">{t.library.watchVideo} →</span>
              </div>
            </div>
          ))}

          {activeTab === "compliance" && t.library.compliance.map((item, i) => (
            <div key={i} onClick={() => setOpenItem({ type: "compliance", index: i })}
              className="group cursor-pointer rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-card">
              <div className="h-44 overflow-hidden relative">
                <img src={`${import.meta.env.BASE_URL}images/${item.img}`} alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>
              <div className="p-4 space-y-2">
                <div className="flex flex-wrap gap-1">
                  {item.tags.slice(0,1).map((tag, ti) => (
                    <span key={ti} className="bg-cyan-600/10 text-cyan-700 text-xs font-bold px-2 py-0.5 rounded-full border border-cyan-600/20">{tag}</span>
                  ))}
                </div>
                <h3 className="font-bold text-sm leading-tight group-hover:text-primary transition-colors">{item.title}</h3>
                <p className="text-xs text-muted-foreground line-clamp-2">{item.excerpt}</p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-cyan-600">{t.library.download} →</span>
              </div>
            </div>
          ))}
          </motion.div>
        </motion.div>

        {/* Back to top */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mt-10">
          <button
            onClick={() => document.querySelector('#explore')?.scrollIntoView({ behavior: 'smooth' })}
            className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-1 mx-auto"
          >
            ↑ {language === "ar" ? "العودة إلى الأعلى" : "Back to top"}
          </button>
        </motion.div>
      </div>

      {/* Library Item Dialog */}
      <Dialog open={openItem !== null} onOpenChange={(open) => !open && setOpenItem(null)}>
        <DialogContent className="max-w-2xl w-full p-0 overflow-hidden max-h-[88vh] flex flex-col">
          {openData && openItem && (
            <>
              <div className="h-52 relative shrink-0">
                <img src={`${import.meta.env.BASE_URL}images/${openData.img}`} alt={openData.title}
                  className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                <div className="absolute bottom-4 start-6 flex items-center gap-2 flex-wrap">
                  {openData.tags?.map((tag: string, ti: number) => (
                    <span key={ti} className={`text-xs font-bold px-3 py-1 rounded-full ${activeTabMeta.bg} ${activeTabMeta.color} border`}>{tag}</span>
                  ))}
                  {openData.duration && (
                    <span className="bg-black/70 text-white text-xs font-mono px-2 py-1 rounded">{openData.duration}</span>
                  )}
                  {openData.readTime && (
                    <span className="bg-background/90 text-muted-foreground text-xs px-2 py-1 rounded-full flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {openData.readTime} {t.library.minutes}
                    </span>
                  )}
                </div>
              </div>
              <ScrollArea className="flex-1">
                <div className="p-8 space-y-5">
                  <DialogHeader>
                    <DialogTitle className="text-xl md:text-2xl font-bold font-display leading-tight text-start">
                      {openData.title}
                    </DialogTitle>
                  </DialogHeader>
                  {openData.desc && (
                    <p className="text-muted-foreground leading-relaxed border-s-4 border-primary/40 ps-4 italic">
                      {openData.desc || openData.excerpt}
                    </p>
                  )}
                  {(openData.content || openData.excerpt) && (
                    <div className="space-y-4">
                      {(openData.content || openData.excerpt).split("\n\n").map((para: string, pi: number) => (
                        <p key={pi} className="text-foreground/80 leading-relaxed whitespace-pre-line">{para}</p>
                      ))}
                    </div>
                  )}
                  {openItem.type === "videos" && (
                    <div className="bg-muted/50 rounded-2xl p-6 text-center space-y-3">
                      <div className="w-16 h-16 rounded-full bg-teal-500/10 flex items-center justify-center mx-auto">
                        <Video className="w-8 h-8 text-teal-500" />
                      </div>
                      <p className="text-muted-foreground text-sm">{openData.desc}</p>
                      <Button className="bg-primary text-white rounded-full px-8" disabled>
                        {t.library.watchVideo} — {t.library.close}
                      </Button>
                    </div>
                  )}
                  <div className="pt-2">
                    <Button variant="outline" onClick={() => setOpenItem(null)} className="rounded-full">
                      {t.library.close}
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Article Reader Dialog */}
      <Dialog open={openArticle !== null} onOpenChange={(open) => !open && setOpenArticle(null)}>
        <DialogContent className="max-w-3xl w-full p-0 overflow-hidden max-h-[90vh] flex flex-col">
          {openHubData && openArticle !== null && (
            <>
              <div className="h-56 relative shrink-0">
                <img src={`${import.meta.env.BASE_URL}images/${cardImages[openArticle]}`} alt={cardTitles[openArticle]} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                <div className="absolute bottom-4 start-6 flex items-center gap-3">
                  <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">{openHubData.tag}</span>
                  <span className="text-xs text-white/80 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {openHubData.readTime} {t.hub.minRead}
                  </span>
                </div>
              </div>
              <ScrollArea className="flex-1 overflow-auto">
                <div className="p-8 space-y-8">
                  <DialogHeader>
                    <DialogTitle className="text-2xl md:text-3xl font-bold font-display leading-tight text-start">
                      {cardTitles[openArticle]}
                    </DialogTitle>
                  </DialogHeader>
                  <p className="text-lg text-muted-foreground leading-relaxed border-s-4 border-primary ps-5 italic">
                    {openHubData.intro}
                  </p>
                  <div className="space-y-8">
                    {openHubData.sections.map((section: any, si: number) => (
                      <div key={si} className="space-y-3">
                        <h3 className="text-xl font-bold text-foreground font-display flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center shrink-0">{si + 1}</span>
                          {section.heading}
                        </h3>
                        <div className="text-muted-foreground leading-relaxed space-y-3 ps-11">
                          {section.body.split("\n\n").map((para: string, pi: number) => (
                            <p key={pi}>{para}</p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-primary/5 border border-primary/15 rounded-2xl p-6">
                    <div className="flex items-start gap-3">
                      <Shield className="w-6 h-6 text-primary mt-0.5 shrink-0" />
                      <p className="text-foreground font-medium leading-relaxed">{openHubData.conclusion}</p>
                    </div>
                  </div>
                  <div className="pb-4">
                    <Button variant="outline" onClick={() => setOpenArticle(null)} className="rounded-full">
                      {t.hub.close}
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

export function AwarenessVideo() {
  const { t } = useLanguage();

  return (
    <section className="py-24 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Play className="w-4 h-4" />
            {t.video.title}
          </div>
          <h2 className="text-3xl md:text-4xl font-bold font-display text-foreground mb-4">{t.video.title}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t.video.subtitle}</p>
          <div className="w-24 h-1 bg-primary mx-auto mt-4 rounded-full"></div>
        </motion.div>

        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/20 border border-border"
        >
          <div className="aspect-video">
            <iframe
              className="w-full h-full"
              src="https://www.youtube.com/embed/inWWhr5tnEA"
              title="Cybersecurity Awareness Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </motion.div>

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="mt-8 text-center">
          <div className="inline-flex items-center gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" /> CIA Triad</span>
            <span className="flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Threats & Attacks</span>
            <span className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-primary" /> Best Practices</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function QuizSection() {
  const { t, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSelect = (idx: number) => {
    if (!submitted) setSelected(idx);
  };

  const handleSubmit = () => {
    if (selected !== null) setSubmitted(true);
  };

  const resetQuiz = () => {
    setSelected(null);
    setSubmitted(false);
  };

  const options = [t.quiz.opt1, t.quiz.opt2, t.quiz.opt3];
  const correctIndex = 2;

  return (
    <section className="py-24 bg-gradient-to-br from-blue-50 to-indigo-50 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div 
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="bg-background text-foreground rounded-3xl p-8 md:p-12 shadow-2xl shadow-black/20"
        >
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-xs font-semibold mb-4 uppercase tracking-wider">
              <ListChecks className="w-3.5 h-3.5" />
              {t.quiz.sampleLabel}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-primary mb-2">{t.quiz.title}</h2>
            <p className="text-muted-foreground text-sm mb-6">{t.quiz.subtitle}</p>
            <p className="text-xl font-medium">{t.quiz.question}</p>
          </div>

          <div className="space-y-4 mb-8">
            {options.map((opt, i) => {
              const isSelected = selected === i;
              const isCorrect = i === correctIndex;
              
              let styleClass = "border-border hover:border-primary/50 hover:bg-muted";
              if (isSelected && !submitted) styleClass = "border-primary bg-primary/5 ring-2 ring-primary/20";
              if (submitted && isCorrect) styleClass = "border-green-500 bg-green-50 text-green-900";
              if (submitted && isSelected && !isCorrect) styleClass = "border-red-500 bg-red-50 text-red-900";
              if (submitted && !isSelected && !isCorrect) styleClass = "opacity-50";

              return (
                <div 
                  key={i}
                  onClick={() => handleSelect(i)}
                  className={`p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-center gap-4 ${styleClass}`}
                >
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0
                    ${isSelected && !submitted ? "border-primary" : "border-muted-foreground/30"}
                    ${submitted && isCorrect ? "border-green-500 bg-green-500" : ""}
                    ${submitted && isSelected && !isCorrect ? "border-red-500 bg-red-500" : ""}
                  `}>
                    {submitted && isCorrect && <CheckCircle className="w-4 h-4 text-white" />}
                  </div>
                  <span className="font-medium">{opt}</span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-center gap-4">
            {!submitted ? (
              <Button 
                onClick={handleSubmit} 
                disabled={selected === null}
                size="lg"
                className="w-full md:w-auto px-12 rounded-full h-14 text-lg bg-primary hover:bg-primary/90 text-white"
              >
                {t.quiz.checkBtn}
              </Button>
            ) : (
              <div className="w-full">
                <div className={`p-4 rounded-xl mb-6 text-center font-bold ${selected === correctIndex ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                  {selected === correctIndex ? t.quiz.correctMsg : t.quiz.wrongMsg}
                </div>
                <Button onClick={resetQuiz} variant="outline" className="w-full md:w-auto mx-auto block rounded-full">
                  {t.quiz.tryAgain}
                </Button>
              </div>
            )}

            <div className="w-full border-t border-border pt-6 mt-2">
              <div className="bg-primary/5 rounded-2xl p-6 text-center border border-primary/10">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  <span className="font-bold text-primary text-sm">{t.quiz.questionCount}</span>
                </div>
                <p className="text-muted-foreground text-sm mb-5">{t.quiz.examCta}</p>
                <Button
                  onClick={() => setLocation("/question-bank")}
                  size="lg"
                  className="rounded-full px-10 h-13 text-base bg-primary hover:bg-primary/90 text-white flex items-center gap-2 mx-auto"
                >
                  {t.quiz.startExam}
                  {isRtl ? null : <ArrowRight className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Bridge CTA → Services */}
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="mt-16 rounded-2xl bg-gradient-to-r from-[#0F4C81] to-[#2E86C1] p-px shadow-lg shadow-primary/20"
        >
          <div className={`rounded-2xl bg-white/95 px-8 py-6 flex flex-col sm:flex-row items-center gap-5 ${isRtl ? "text-right" : "text-left"}`}>
            <div className="flex-1">
              <p className="text-base font-bold text-foreground">
                {language === "ar" ? "هل أنت مستعد لحماية مؤسستك؟" : "Ready to strengthen your organization's security posture?"}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {language === "ar"
                  ? "اكتشف خدماتنا المتخصصة في الاستشارات والحوكمة والتوعية"
                  : "Discover our specialized consulting, governance, and awareness services"}
              </p>
            </div>
            <Button
              onClick={() => document.querySelector('#services')?.scrollIntoView({ behavior: 'smooth' })}
              className="rounded-full bg-gradient-to-r from-[#0F4C81] to-[#2E86C1] text-white hover:opacity-90 flex items-center gap-2 shrink-0 shadow-md px-6"
            >
              {language === "ar" ? "استكشف خدماتنا" : "Explore Our Services"}
              {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </Button>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
// KnowledgeHub is now part of UnifiedHub
export const KnowledgeHub = UnifiedHub;

// ── Standalone Awareness Videos section ──────────────────────────────────────
export function AwarenessVideos() {
  const { t, language } = useLanguage();
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const { data: apiVideos = [], isLoading } = useQuery({
    queryKey: ["homepage-videos"],
    queryFn: api.getHomepageVideos,
    staleTime: 5 * 60 * 1000,
  });

  const openVideo = openIdx !== null ? apiVideos[openIdx] : null;

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="flex items-center gap-3 mb-10"
        >
          <div className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center bg-teal-500/10">
            <Video className="w-5 h-5 text-teal-600" />
          </div>
          <h3 className="text-xl font-bold font-display text-foreground">
            {language === "ar" ? "فيديوهات التوعية" : "Awareness Videos"}
          </h3>
          <div className="flex-1 h-px bg-border" />
        </motion.div>

        {/* Video Cards Grid */}
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="rounded-2xl bg-muted/50 h-48 animate-pulse" />
            ))}
          </div>
        ) : (
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }}
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07 } } }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {apiVideos.map((item, i) => {
            const displayTitle = language === "ar" && item.titleAr ? item.titleAr : item.titleEn;
            const displayTags = language === "ar" && item.tagsAr.length > 0 ? item.tagsAr : item.tags;
            return (
            <motion.div key={item.id} variants={fadeUpVariant}>
              <div
                onClick={() => setOpenIdx(i)}
                className="group cursor-pointer rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-card"
              >
                <div className="h-44 overflow-hidden relative">
                  <img
                    src={item.img.startsWith("http") ? item.img : `${import.meta.env.BASE_URL}images/${item.img}`}
                    alt={displayTitle}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                      <Video className="w-5 h-5 text-teal-600 ms-0.5" />
                    </div>
                  </div>
                  {item.duration && (
                    <div className="absolute bottom-2 end-2 bg-black/70 text-white text-xs px-2 py-0.5 rounded font-mono">
                      {item.duration}
                    </div>
                  )}
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex flex-wrap gap-1">
                    {displayTags.slice(0, 1).map((tag, ti) => (
                      <span key={ti} className="bg-teal-500/10 text-teal-600 text-xs font-bold px-2 py-0.5 rounded-full border border-teal-500/20">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="font-bold text-sm leading-tight group-hover:text-primary transition-colors">
                    {displayTitle}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-500">
                    {t.library.watchVideo} →
                  </span>
                </div>
              </div>
            </motion.div>
            );
          })}
        </motion.div>
        )}
      </div>

      {/* Video Detail Dialog */}
      <Dialog open={openIdx !== null} onOpenChange={(open) => !open && setOpenIdx(null)}>
        <DialogContent className="max-w-2xl w-full p-0 overflow-hidden max-h-[88vh] flex flex-col">
          {openVideo && (() => {
            const title = language === "ar" && openVideo.titleAr ? openVideo.titleAr : openVideo.titleEn;
            const desc = language === "ar" && openVideo.descAr ? openVideo.descAr : openVideo.descEn;
            const tags = language === "ar" && openVideo.tagsAr.length > 0 ? openVideo.tagsAr : openVideo.tags;
            const imgSrc = openVideo.img.startsWith("http") ? openVideo.img : `${import.meta.env.BASE_URL}images/${openVideo.img}`;
            return (
            <>
              <div className="h-52 relative shrink-0">
                <img src={imgSrc} alt={title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                <div className="absolute bottom-4 start-6 flex items-center gap-2 flex-wrap">
                  {tags.map((tag, ti) => (
                    <span key={ti} className="bg-teal-500/10 text-teal-600 text-xs font-bold px-3 py-1 rounded-full border border-teal-500/20">
                      {tag}
                    </span>
                  ))}
                  {openVideo.duration && (
                    <span className="bg-black/70 text-white text-xs font-mono px-2 py-1 rounded">
                      {openVideo.duration}
                    </span>
                  )}
                </div>
              </div>
              <ScrollArea className="flex-1">
                <div className="p-8 space-y-5">
                  <DialogHeader>
                    <DialogTitle className="text-xl md:text-2xl font-bold font-display leading-tight text-start">
                      {title}
                    </DialogTitle>
                  </DialogHeader>
                  {openVideo.videoUrl && openVideo.sourceType === "youtube" ? (
                    <div className="rounded-xl overflow-hidden aspect-video bg-black">
                      <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${openVideo.videoUrl}`}
                        title={title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="bg-muted/50 rounded-2xl p-6 text-center space-y-3">
                      <div className="w-16 h-16 rounded-full bg-teal-500/10 flex items-center justify-center mx-auto">
                        <Video className="w-8 h-8 text-teal-500" />
                      </div>
                      <p className="text-muted-foreground text-sm">{desc}</p>
                    </div>
                  )}
                  {desc && !openVideo.videoUrl && <p className="text-muted-foreground text-sm">{desc}</p>}
                  <div className="pt-2">
                    <Button variant="outline" onClick={() => setOpenIdx(null)} className="rounded-full">
                      {t.library.close}
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </section>
  );
}


export function About() {
  const { t } = useLanguage();
  const about = t.about as any;
  const valueIcons = [Zap, Eye, Heart];

  return (
    <section id="about" className="py-24 bg-gradient-to-br from-[#0F4C81] to-[#1a2c50] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="text-center mb-16 space-y-4"
        >
          <div className="inline-flex items-center gap-2 bg-white/15 text-white px-4 py-2 rounded-full text-sm font-semibold mb-4 border border-white/20">
            <Shield className="w-4 h-4" />
            {about.companyName}
          </div>
          <h2 className="text-3xl md:text-4xl font-bold font-display text-white">{about.title}</h2>
          <div className="w-24 h-1 bg-white/40 mx-auto rounded-full"></div>
          <p className="text-white/75 max-w-3xl mx-auto text-lg leading-relaxed">{about.desc}</p>
        </motion.div>

        {/* Vision & Mission */}
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
          className="grid md:grid-cols-2 gap-6 mb-10"
        >
          {[about.vision, about.mission].map((item: any, i: number) => (
            <motion.div key={i} variants={fadeUpVariant}>
              <Card className="h-full border-0 shadow-lg bg-white/10 backdrop-blur-sm border border-white/20 text-white">
                <CardContent className="p-8 space-y-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/20">
                    {i === 0 ? <TrendingUp className="w-5 h-5 text-white" /> : <Target className="w-5 h-5 text-white" />}
                  </div>
                  <h3 className="text-xl font-bold font-display text-white">{item.label}</h3>
                  <p className="leading-relaxed text-white/80">{item.text}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Approach + Target Audience */}
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
          className="grid md:grid-cols-2 gap-6 mb-10"
        >
          <motion.div variants={fadeUpVariant}>
            <Card className="h-full border border-white/15 shadow-sm bg-white/8 backdrop-blur-sm">
              <CardContent className="p-8 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold font-display text-white">{about.approach.label}</h3>
                <p className="text-white/70 leading-relaxed">{about.approach.text}</p>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={fadeUpVariant}>
            <Card className="h-full border border-white/15 shadow-sm bg-white/8 backdrop-blur-sm">
              <CardContent className="p-8 space-y-4">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold font-display text-white">{about.audience.label}</h3>
                <ul className="space-y-2 mt-2">
                  {(about.audience.items as string[]).map((item: string, i: number) => (
                    <li key={i} className="flex items-center gap-3 text-white/80">
                      <CheckCircle className="w-5 h-5 text-blue-300 shrink-0" />
                      <span className="font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Core Values */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
          <h3 className="text-2xl font-bold font-display text-center text-white mb-8">{about.values.label}</h3>
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="grid sm:grid-cols-3 gap-6"
          >
            {(about.values.items as Array<{ title: string; desc: string }>).map((v, i) => {
              const ValIcon = valueIcons[i];
              return (
                <motion.div key={i} variants={fadeUpVariant}>
                  <Card className="h-full border border-white/15 shadow-sm text-center group hover:bg-white/20 transition-all duration-300 bg-white/10 backdrop-blur-sm">
                    <CardContent className="p-8 space-y-4">
                      <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center mx-auto group-hover:bg-white/30 transition-colors duration-300">
                        <ValIcon className="w-7 h-7 text-white" />
                      </div>
                      <h4 className="text-lg font-bold font-display text-white">{v.title}</h4>
                      <p className="text-white/65 text-sm leading-relaxed">{v.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

const contactSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().trim().optional().or(z.literal("")),
  type: z.string().min(1),
  message: z.string().min(10)
});

type ContactFormValues = z.infer<typeof contactSchema>;

type RegulatoryBody = {
  flag: string; logo?: string; name: string; nameAr: string; abbr: string;
  desc: string; frameworks: string[]; url: string;
  color: string; border: string; badge: string; icon: string;
};

export function RegulatoryReferences() {
  const { t, language } = useLanguage();
  const reg = (t as any).regulatory as {
    title: string; subtitle: string;
    tabSaudi: string; tabGlobal: string;
    frameworksLabel: string; visitSite: string;
    saudi: RegulatoryBody[]; global: RegulatoryBody[];
  };
  const [activeTab, setActiveTab] = useState<"saudi" | "global">("saudi");
  const bodies = activeTab === "saudi" ? reg.saudi : reg.global;

  return (
    <section className="py-24 bg-white relative overflow-hidden">
      {/* subtle dot grid */}
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{ backgroundImage: "radial-gradient(circle, #0F4C81 1px, transparent 1px)", backgroundSize: "32px 32px" }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Header */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer} className="text-center mb-12">
          <motion.div variants={fadeUpVariant}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-semibold text-sm mb-5">
            <ShieldCheck className="w-4 h-4" />
            <span>{language === "ar" ? "المراجع والأطر" : "Frameworks & References"}</span>
          </motion.div>
          <motion.h2 variants={fadeUpVariant} className="text-3xl md:text-4xl font-bold font-display text-foreground mb-4">
            {reg.title}
          </motion.h2>
          <motion.p variants={fadeUpVariant} className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {reg.subtitle}
          </motion.p>
        </motion.div>

        {/* Tab toggle */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex bg-white border border-border rounded-2xl p-1.5 shadow-sm gap-1">
            <button
              onClick={() => setActiveTab("saudi")}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeTab === "saudi"
                  ? "bg-gradient-to-r from-[#0F4C81] to-[#2E86C1] text-white shadow-md shadow-[#0F4C81]/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              {reg.tabSaudi}
            </button>
            <button
              onClick={() => setActiveTab("global")}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeTab === "global"
                  ? "bg-gradient-to-r from-[#0F4C81] to-[#2E86C1] text-white shadow-md shadow-[#0F4C81]/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              {reg.tabGlobal}
            </button>
          </div>
        </div>

        {/* Cards grid */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="grid sm:grid-cols-2 lg:grid-cols-2 gap-6"
        >
          {bodies.map((body, i) => (
            <motion.div
              key={body.abbr}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className={`bg-gradient-to-br ${body.color} border ${body.border} rounded-2xl p-6 hover:shadow-lg transition-all duration-300 group`}
            >
              {/* Card header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {body.logo ? (
                    <div className="w-14 h-14 flex items-center justify-center bg-white rounded-xl border border-slate-200 shadow-sm p-2 shrink-0 overflow-hidden">
                      <img
                        src={body.logo}
                        alt={body.abbr}
                        className="max-w-full max-h-full object-contain"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                      />
                    </div>
                  ) : (
                    <span className="text-3xl leading-none">{body.flag}</span>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-black tracking-widest uppercase px-2 py-0.5 rounded-md bg-white/70 border ${body.border} ${body.icon}`}>
                        {body.abbr}
                      </span>
                    </div>
                    <p className={`font-bold text-sm mt-1 ${body.icon}`}>
                      {language === "ar" ? body.nameAr : body.name}
                    </p>
                  </div>
                </div>
              </div>

              {/* Arabic name (EN mode) or EN name (AR mode) as subtitle */}
              <p className="text-xs text-muted-foreground mb-3 font-medium">
                {language === "ar" ? body.name : body.nameAr}
              </p>

              {/* Description */}
              <p className="text-sm text-slate-600 leading-relaxed mb-5">
                {body.desc}
              </p>

              {/* Frameworks */}
              <div className="mb-5">
                <p className={`text-[11px] font-bold uppercase tracking-widest mb-2.5 ${body.icon}`}>
                  {reg.frameworksLabel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {body.frameworks.map((fw) => (
                    <span key={fw} className={`text-xs font-semibold px-2.5 py-1 rounded-full ${body.badge}`}>
                      {fw}
                    </span>
                  ))}
                </div>
              </div>

              {/* Official website link */}
              <a
                href={body.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 text-xs font-bold border rounded-full px-4 py-2 transition-all hover:shadow-md bg-white/70 hover:bg-white ${body.border} ${body.icon}`}
              >
                <ArrowRight className="w-3.5 h-3.5" />
                {reg.visitSite}
              </a>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

const HARDCODED_TESTIMONIALS = [
  {
    quoteEn: "Implemented ISO 27001 framework and achieved a structured cybersecurity maturity level within 4 months.",
    quoteAr: "تم تطبيق إطار ISO 27001 وتحقيق مستوى نضج سيبراني منظم خلال 4 أشهر.",
    roleEn: "Government Entity", roleAr: "جهة حكومية",
    rating: 5,
  },
  {
    quoteEn: "Improved cybersecurity governance and reduced critical risks across core systems.",
    quoteAr: "تم تحسين حوكمة الأمن السيبراني وتقليل المخاطر الحرجة عبر الأنظمة الأساسية.",
    roleEn: "Financial Institution", roleAr: "مؤسسة مالية",
    rating: 5,
  },
  {
    quoteEn: "Enhanced compliance readiness with NCA and SAMA requirements through structured gap assessment and remediation.",
    quoteAr: "تم تعزيز الجاهزية للامتثال لمتطلبات الهيئة الوطنية للأمن السيبراني وساما من خلال تقييم فجوات منظم وخطة معالجة فعالة.",
    roleEn: "Banking Sector", roleAr: "القطاع المصرفي",
    rating: 5,
  },
];

export function SocialProof() {
  const { language } = useLanguage();
  const ar = language === "ar";

  const { data: settings = [] } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => api.getSettings(),
    staleTime: 60_000,
  });
  const socialProofVisibility = (settings as { key: string; value: string }[])
    .find(s => s.key === "section_social_proof_visibility")?.value ?? "published";

  const { data: apiTestimonials = [] } = useQuery({
    queryKey: ["testimonials-public"],
    queryFn: () => api.getTestimonials(false),
    staleTime: 60_000,
  });

  const items = apiTestimonials.length > 0
    ? apiTestimonials.map(t => ({
        quoteEn: t.quoteEn ?? "", quoteAr: t.quoteAr ?? "",
        roleEn: [t.roleEn, t.orgEn].filter(Boolean).join(" · ") || "",
        roleAr: [t.roleAr, t.orgAr].filter(Boolean).join(" · ") || "",
        rating: t.rating ?? 5,
      }))
    : HARDCODED_TESTIMONIALS;

  if (socialProofVisibility !== "published") return null;

  return (
    <section className="py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUpVariant}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-1.5 text-xs font-semibold text-blue-700 shadow-sm mb-4">
            <Shield className="w-3.5 h-3.5" />
            {ar ? "محل ثقة الجهات" : "Trusted by Organizations"}
          </div>
          <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground">
            {ar ? "ما يقوله عملاؤنا" : "What Our Clients Achieved"}
          </h2>
          <p className="text-muted-foreground mt-3 max-w-xl mx-auto text-sm leading-relaxed">
            {ar
              ? "نتائج حقيقية من جهات موثوقة تعمل في بيئات متطلبة."
              : "Real outcomes from trusted organisations operating in demanding environments."}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((item, i) => (
            <motion.div
              key={i}
              custom={i}
              variants={fadeUpVariant}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="bg-blue-50/60 border border-blue-100 rounded-2xl p-7 flex flex-col gap-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex gap-1">
                {[...Array(item.rating)].map((_, s) => (
                  <svg key={s} className="w-4 h-4 text-[#0F4C81] fill-current" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.448a1 1 0 00-.364 1.118l1.286 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.448a1 1 0 00-1.175 0l-3.368 2.448c-.784.57-1.838-.197-1.539-1.118l1.286-3.957a1 1 0 00-.364-1.118L2.062 9.384c-.783-.57-.38-1.81.588-1.81h4.163a1 1 0 00.95-.69L9.049 2.927z" />
                  </svg>
                ))}
              </div>
              <p className="text-slate-700 text-sm leading-relaxed flex-1 italic">
                "{ar ? item.quoteAr : item.quoteEn}"
              </p>
              <div className="flex items-center gap-3 pt-2 border-t border-blue-100">
                <div className="w-9 h-9 rounded-full bg-[#0F4C81]/10 border border-blue-200 flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4 text-[#0F4C81]" />
                </div>
                <span className="text-xs font-semibold text-[#0F4C81]">
                  {ar ? item.roleAr : item.roleEn}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    setSubmitError(null);
    track("cta_click", { label: "contact_submit_attempt", type: data.type });
    try {
      await api.sendContactForm(data);
      setSubmitted(true);
      track("cta_click", { label: "contact_submit_success", type: data.type });
      form.reset();
      toast({
        title: t.contact.successTitle,
        description: t.contact.successDesc,
        variant: "default",
      });
    } catch (err: any) {
      track("cta_click", { label: "contact_submit_error" });
      const msg = err?.message || (language === "ar" ? "حدث خطأ. يرجى المحاولة مرة أخرى." : "Something went wrong. Please try again.");
      setSubmitError(msg);
    }
  };

  return (
    <section id="contact" className="py-24 bg-blue-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">{t.contact.title}</h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          </div>

          <Card className="border-none shadow-xl bg-background rounded-3xl overflow-hidden">
            <CardContent className="p-8 md:p-12">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">{t.contact.fname}</label>
                    <Input {...form.register("firstName")} className="bg-muted/50 border-transparent focus:border-primary focus:ring-primary/20 h-12" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">{t.contact.lname}</label>
                    <Input {...form.register("lastName")} className="bg-muted/50 border-transparent focus:border-primary focus:ring-primary/20 h-12" />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">{t.contact.email}</label>
                    <Input type="email" {...form.register("email")} className="bg-muted/50 border-transparent focus:border-primary focus:ring-primary/20 h-12" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">
                      {t.contact.phone}{" "}
                      <span className="text-xs font-normal text-slate-400">
                        ({language === "ar" ? "اختياري" : "optional"})
                      </span>
                    </label>
                    <Input type="tel" {...form.register("phone")} className="bg-muted/50 border-transparent focus:border-primary focus:ring-primary/20 h-12" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">{t.contact.type}</label>
                  <select 
                    {...form.register("type")} 
                    className="w-full h-12 px-4 rounded-md border-transparent bg-muted/50 focus:border-primary focus:ring-primary/20 focus:outline-none focus:ring-2 transition-all"
                  >
                    <option value="">{t.contact.placeholderType}</option>
                    <option value="consult">{t.contact.types.t1}</option>
                    <option value="design">{t.contact.types.t2}</option>
                    <option value="survey">{t.contact.types.t3}</option>
                    <option value="other">{t.contact.types.t4}</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">{t.contact.msg}</label>
                  <Textarea {...form.register("message")} className="min-h-[150px] bg-muted/50 border-transparent focus:border-primary focus:ring-primary/20" />
                </div>

                {submitError && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
                    {submitError}
                  </div>
                )}

                {submitted && (
                  <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700 font-medium flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {language === "ar"
                      ? "تم إرسال رسالتك بنجاح! سنتواصل معك قريبًا."
                      : "Your message was sent successfully! We'll get back to you shortly."}
                  </div>
                )}

                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full h-14 text-lg rounded-full bg-primary hover:bg-primary/90 text-white shadow-lg"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting
                    ? (language === "ar" ? "جارٍ الإرسال..." : "Sending...")
                    : t.contact.submit}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
