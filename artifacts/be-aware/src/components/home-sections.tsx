import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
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
  Image as ImageIcon, Newspaper, Video, CheckCircle, Shield, ArrowRight, ArrowLeft,
  Clock, X, Play, BookOpen, TrendingUp, AlertTriangle, Radio, ChevronRight, Zap,
  UserCog, GraduationCap, Layers, ShieldAlert, Eye, Heart, CalendarCheck
} from "lucide-react";

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

function ThreatTicker() {
  const { t } = useLanguage();
  const [current, setCurrent] = useState(0);
  const ticker = t.hero.ticker as string[];

  useEffect(() => {
    const id = setInterval(() => setCurrent(c => (c + 1) % ticker.length), 4000);
    return () => clearInterval(id);
  }, [ticker.length]);

  return (
    <div className="bg-blue-50 border-b border-blue-100 text-blue-700 text-xs py-2 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-4">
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
          className="font-medium text-blue-700"
        >
          {ticker[current]}
        </motion.span>
      </div>
    </div>
  );
}

export function Hero() {
  const { t, language } = useLanguage();
  const [, setLocation] = useLocation();
  const [guideOpen, setGuideOpen] = useState(false);
  const fc = (t.hero as any).featuredContent as {
    intro: string;
    section1Title: string; section1: string;
    section2Title: string; section2Items: string[];
    section3Title: string; section3: string;
    section4Title: string; section4Items: string[];
    closingTitle: string; closing: string;
  };

  return (
    <>
      {/* Spacer for fixed navbar height */}
      <div className="h-[65px]" />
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
            {t.hero.title}
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            {t.hero.desc}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap gap-4 justify-center mb-16"
          >
            <Button size="lg"
              onClick={() => document.querySelector('#services')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white rounded-full px-8 h-14 text-base font-bold shadow-lg shadow-[#0F4C81]/25 hover:shadow-xl hover:shadow-[#0F4C81]/30 hover:-translate-y-0.5 transition-all">
              {t.hero.ctaServices}
              <ChevronRight className="w-4 h-4 ms-1" />
            </Button>
            <Button size="lg"
              onClick={() => setLocation("/book-a-session")}
              className="rounded-full px-8 h-14 text-base font-bold border-2 border-[#0F4C81] text-[#0F4C81] bg-white hover:bg-blue-50 shadow-sm hover:-translate-y-0.5 transition-all flex items-center gap-2">
              <CalendarCheck className="w-5 h-5" />
              {language === "ar" ? "احجز جلسة" : "Book a Session"}
            </Button>
            <Button size="lg" variant="outline"
              onClick={() => document.querySelector('#content')?.scrollIntoView({ behavior: 'smooth' })}
              className="rounded-full px-8 h-14 text-base font-semibold border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm">
              {t.hero.ctaContent}
            </Button>
          </motion.div>

          {/* Featured content card — light style */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="max-w-2xl mx-auto"
          >
            <div className="bg-white rounded-3xl shadow-xl shadow-blue-900/8 border border-slate-100 p-7 text-start">
              <div className="flex items-center justify-between mb-5">
                <span className="inline-flex items-center gap-1.5 text-[#0F4C81] text-[11px] font-bold uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                  <Zap className="w-3.5 h-3.5" />
                  {t.hero.featuredLabel}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-slate-500 bg-slate-50 border border-slate-100 px-2 py-1 rounded-full">
                    {(t.hero as any).featuredTag}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500 bg-slate-50 border border-slate-100 px-2 py-1 rounded-full flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {(t.hero as any).featuredReadTime}
                  </span>
                </div>
              </div>

              <h4 className="text-[#0F4C81] font-bold font-display text-xl mb-3">{t.hero.featuredTitle}</h4>
              <p className="text-slate-500 text-sm leading-relaxed mb-6">{t.hero.featuredDesc}</p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => setGuideOpen(true)}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#0F4C81] to-indigo-600 hover:from-[#0d3d68] hover:to-indigo-700 text-white text-sm font-bold px-5 py-2.5 rounded-full transition-all shadow-md shadow-[#0F4C81]/20 group"
                >
                  <BookOpen className="w-4 h-4" />
                  {t.hero.featuredCta}
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex-1 min-w-0">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                  <p className="text-amber-700 text-xs leading-tight line-clamp-1">{t.hero.ticker[0]}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Read the Guide Dialog */}
      <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
        <DialogContent className="max-w-2xl w-full p-0 overflow-hidden bg-white border border-slate-200 shadow-2xl rounded-2xl">
          {/* Dialog hero banner */}
          <div className="bg-gradient-to-br from-[#0F4C81] to-[#061520] px-8 py-7">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1 text-cyan-300 text-[11px] font-bold uppercase tracking-widest">
                <Zap className="w-3 h-3" />
                {t.hero.featuredLabel}
              </span>
            </div>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-white font-display leading-tight">
                {t.hero.featuredTitle}
              </DialogTitle>
            </DialogHeader>
            <div className="flex items-center gap-3 mt-3">
              <span className="text-[11px] font-semibold text-slate-400 bg-white/10 px-2.5 py-1 rounded-full">
                {(t.hero as any).featuredTag}
              </span>
              <span className="text-[11px] font-semibold text-slate-400 bg-white/10 px-2.5 py-1 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {(t.hero as any).featuredReadTime}
              </span>
            </div>
          </div>

          <ScrollArea className="max-h-[60vh] px-8 py-6">
            <div className="space-y-6 text-slate-700 text-sm leading-relaxed">
              {/* Intro */}
              <p className="text-base text-slate-600 leading-relaxed border-s-4 border-[#2E86C1] ps-4 bg-blue-50 py-3 pe-4 rounded-e-xl">
                {fc?.intro}
              </p>

              {/* Section 1 */}
              <div>
                <h3 className="font-bold text-[#0F4C81] text-base mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  {fc?.section1Title}
                </h3>
                <p>{fc?.section1}</p>
              </div>

              {/* Section 2 */}
              <div>
                <h3 className="font-bold text-[#0F4C81] text-base mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  {fc?.section2Title}
                </h3>
                <ul className="space-y-2">
                  {fc?.section2Items?.map((item: string, i: number) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-1 w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Section 3 */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <h3 className="font-bold text-amber-800 text-base mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-amber-600" />
                  {fc?.section3Title}
                </h3>
                <p className="text-amber-900/80">{fc?.section3}</p>
              </div>

              {/* Section 4 */}
              <div>
                <h3 className="font-bold text-[#0F4C81] text-base mb-3 flex items-center gap-2">
                  <ListChecks className="w-4 h-4" />
                  {fc?.section4Title}
                </h3>
                <ol className="space-y-2 counter-reset-list">
                  {fc?.section4Items?.map((item: string, i: number) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="shrink-0 w-6 h-6 rounded-full bg-[#0F4C81] text-white text-[11px] font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{item}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Closing */}
              <div className="bg-gradient-to-br from-[#0F4C81]/8 to-[#2E86C1]/8 border border-[#2E86C1]/20 rounded-xl p-5">
                <h3 className="font-bold text-[#0F4C81] text-base mb-2">
                  {fc?.closingTitle}
                </h3>
                <p>{fc?.closing}</p>
              </div>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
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

export function Stats() {
  const { t } = useLanguage();
  return (
    <section className="py-16 bg-white border-b border-slate-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0 }}
            className="text-center p-8 rounded-3xl bg-blue-50 border border-blue-100"
          >
            <div className="text-5xl font-black font-display text-[#0F4C81] mb-2">
              <AnimatedNumber end={15} suffix="+" />
            </div>
            <div className="text-sm font-medium text-slate-600">{t.stats.s1Label}</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
            className="text-center p-8 rounded-3xl bg-indigo-50 border border-indigo-100"
          >
            <div className="text-5xl font-black font-display text-indigo-600 mb-2">
              <AnimatedNumber end={100} suffix="+" />
            </div>
            <div className="text-sm font-medium text-slate-600">{t.stats.s2Label}</div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
            className="text-center p-8 rounded-3xl bg-violet-50 border border-violet-100"
          >
            <div className="text-5xl font-black font-display text-violet-600 mb-2">
              <AnimatedNumber end={50} suffix="+" />
            </div>
            <div className="text-sm font-medium text-slate-600">{t.stats.s3Label}</div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const SERVICE_ICONS = [Briefcase, UserCog, ShieldAlert, GraduationCap, ListChecks, MonitorPlay, Layers];
const SERVICE_COLORS = [
  { bg: "bg-blue-50 border-blue-100", icon: "text-blue-600", accent: "bg-blue-600", hover: "group-hover:border-blue-300 group-hover:shadow-blue-100" },
  { bg: "bg-indigo-50 border-indigo-100", icon: "text-indigo-600", accent: "bg-indigo-600", hover: "group-hover:border-indigo-300 group-hover:shadow-indigo-100" },
  { bg: "bg-red-50 border-red-100", icon: "text-red-600", accent: "bg-red-600", hover: "group-hover:border-red-200 group-hover:shadow-red-100" },
  { bg: "bg-teal-50 border-teal-100", icon: "text-teal-600", accent: "bg-teal-600", hover: "group-hover:border-teal-300 group-hover:shadow-teal-100" },
  { bg: "bg-violet-50 border-violet-100", icon: "text-violet-600", accent: "bg-violet-600", hover: "group-hover:border-violet-300 group-hover:shadow-violet-100" },
  { bg: "bg-cyan-50 border-cyan-100", icon: "text-cyan-700", accent: "bg-cyan-700", hover: "group-hover:border-cyan-300 group-hover:shadow-cyan-100" },
  { bg: "bg-amber-50 border-amber-100", icon: "text-amber-600", accent: "bg-amber-600", hover: "group-hover:border-amber-300 group-hover:shadow-amber-100" },
];

export function Services() {
  const { t, language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const [expanded, setExpanded] = useState<number | null>(null);
  const services = t.services.services as Array<{ title: string; short: string; desc: string; points: string[] }>;
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section id="services" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="text-center mb-16 space-y-4"
        >
          <h2 className="text-3xl md:text-4xl font-bold font-display text-foreground">{t.services.title}</h2>
          <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">{t.services.subtitle}</p>
        </motion.div>

        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {services.map((s, i) => {
            const IconComp = SERVICE_ICONS[i];
            const colors = SERVICE_COLORS[i];
            const isOpen = expanded === i;
            return (
              <motion.div key={i} variants={fadeUpVariant} className={i === 6 ? "sm:col-span-2 lg:col-span-1" : ""}>
                <Card
                  className={`h-full border ${colors.bg} ${colors.hover} shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group`}
                  onClick={() => setExpanded(isOpen ? null : i)}
                >
                  <CardContent className="p-6 flex flex-col gap-4 h-full">
                    <div className="flex items-start justify-between gap-3">
                      <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${colors.bg} border`}>
                        <IconComp className={`w-6 h-6 ${colors.icon}`} />
                      </div>
                      <div className={`mt-1 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ${isOpen ? colors.accent + " text-white rotate-90" : "bg-white/60 text-muted-foreground"}`}>
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="flex-1 space-y-2">
                      <h3 className="text-base font-bold font-display text-foreground leading-tight">{s.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{s.short}</p>
                    </div>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-3 pt-3 border-t border-black/5"
                      >
                        <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                        <ul className="space-y-1.5">
                          {s.points.map((pt, j) => (
                            <li key={j} className="flex items-center gap-2 text-sm font-medium text-foreground">
                              <CheckCircle className={`w-4 h-4 shrink-0 ${colors.icon}`} />
                              {pt}
                            </li>
                          ))}
                        </ul>
                        {i === 4 && (
                          <div className="flex flex-col gap-2 pt-2" onClick={e => e.stopPropagation()}>
                            <Button
                              size="sm"
                              className={`w-full rounded-xl gap-2 text-xs font-semibold ${colors.accent} text-white`}
                              onClick={() => setLocation("/question-bank")}
                            >
                              <ListChecks className="w-3.5 h-3.5" />
                              {language === "ar" ? "ابدأ اختبار المعرفة" : "Take the Knowledge Quiz"}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className={`w-full rounded-xl gap-2 text-xs font-semibold ${colors.icon} border-current`}
                              onClick={() => setLocation("/survey")}
                            >
                              <BarChart className="w-3.5 h-3.5" />
                              {language === "ar" ? "ابدأ استبيان النضج" : "Take the Maturity Survey"}
                            </Button>
                          </div>
                        )}
                      </motion.div>
                    )}
                    <div className={`flex items-center gap-1 text-xs font-semibold ${colors.icon} mt-auto`}>
                      <span>{isOpen ? "−" : t.services.learnMore}</span>
                      {!isOpen && <ArrowIcon className="w-3 h-3" />}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Book a Session CTA */}
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="mt-10 flex justify-center"
        >
          <div className="w-full max-w-3xl bg-gradient-to-r from-[#0F4C81] to-indigo-700 rounded-3xl px-8 py-8 shadow-xl shadow-[#0F4C81]/20 flex flex-col sm:flex-row items-center gap-6">
            <div className="shrink-0 w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center">
              <CalendarCheck className="w-7 h-7 text-white" />
            </div>
            <div className={`flex-1 text-white ${isRtl ? "text-right" : "text-left"}`}>
              <p className="text-lg font-bold mb-1">
                {language === "ar" ? "هل أنت مستعد للبدء؟" : "Ready to get started?"}
              </p>
              <p className="text-white/70 text-sm">
                {language === "ar"
                  ? "احجز جلسة استشارية مجانية مع خبرائنا واكتشف الحل المناسب لاحتياجاتك."
                  : "Book a free consultation with our experts and discover the right solution for your needs."}
              </p>
            </div>
            <Button
              onClick={() => setLocation("/book-a-session")}
              className="shrink-0 bg-white text-[#0F4C81] hover:bg-blue-50 rounded-full px-7 h-12 font-bold shadow-lg flex items-center gap-2 transition-all hover:-translate-y-0.5"
            >
              {language === "ar" ? "احجز جلسة" : "Book a Session"}
              {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </Button>
          </div>
        </motion.div>

        {/* Bridge CTA → Knowledge Hub */}
        <motion.div
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="mt-6 flex justify-center"
        >
          <div className="flex flex-col sm:flex-row items-center gap-5 bg-gradient-to-r from-primary/8 to-secondary/8 border border-primary/20 rounded-2xl px-8 py-5 shadow-sm w-full max-w-2xl">
            <div className={`flex-1 ${isRtl ? "text-right" : "text-left"}`}>
              <p className="text-sm font-bold text-foreground">
                {language === "ar" ? "هل تريد التعمق أكثر؟" : "Want to go deeper?"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {language === "ar"
                  ? "استكشف مقاطع الفيديو والممارسات الفضلى والمفاهيم الأساسية في مركز المعرفة"
                  : "Explore videos, best practices, and core concepts in our Knowledge Hub"}
              </p>
            </div>
            <Button
              onClick={() => setLocation("/knowledge-hub")}
              className="rounded-full bg-primary text-white hover:bg-primary/90 flex items-center gap-2 shrink-0 shadow-md"
            >
              {t.nav.hub}
              {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
            </Button>
          </div>
        </motion.div>

      </div>
    </section>
  );
}

type LibraryTab = "posters" | "articles" | "videos" | "compliance";

export function AwarenessLibrary() {
  const { t, language, isRtl } = useLanguage();
  const [activeTab, setActiveTab] = useState<LibraryTab>("posters");
  const [openItem, setOpenItem] = useState<{ type: LibraryTab; index: number } | null>(null);

  const tabs: { key: LibraryTab; label: string; icon: React.ElementType; color: string; bg: string }[] = [
    { key: "posters", label: t.library.t1, icon: ImageIcon, color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20 hover:border-blue-500/50" },
    { key: "articles", label: t.library.t2, icon: Newspaper, color: "text-indigo-500", bg: "bg-indigo-500/10 border-indigo-500/20 hover:border-indigo-500/50" },
    { key: "videos", label: t.library.t3, icon: Video, color: "text-teal-500", bg: "bg-teal-500/10 border-teal-500/20 hover:border-teal-500/50" },
    { key: "compliance", label: t.library.t4, icon: ShieldCheck, color: "text-cyan-600", bg: "bg-cyan-600/10 border-cyan-600/20 hover:border-cyan-600/50" },
  ];

  const activeTabMeta = tabs.find(t => t.key === activeTab)!;
  const openData = openItem ? (t.library[openItem.type] as any[])[openItem.index] : null;

  return (
    <section id="content" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="mb-12">
          <h2 className="text-3xl md:text-4xl font-bold font-display text-foreground mb-4">{t.library.title}</h2>
          <div className="w-24 h-1 bg-primary rounded-full"></div>
        </motion.div>

        {/* Tab Bar */}
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="flex flex-wrap gap-3 mb-10">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-3 rounded-full border text-sm font-bold transition-all duration-200
                ${activeTab === tab.key
                  ? `${tab.bg} ${tab.color} shadow-sm scale-105`
                  : "bg-muted/50 border-border text-muted-foreground hover:bg-muted"}`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* Content Grid */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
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
      </div>

      {/* Detail Dialog */}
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

export function KnowledgeHub() {
  const { t, language, isRtl } = useLanguage();
  const [openArticle, setOpenArticle] = useState<number | null>(null);
  const [, setLocation] = useLocation();

  const cardImages = ["article-1.png", "article-2.png"];
  const cardTitles = [t.hub.a1, t.hub.a2];
  const articles = t.hub.articles;
  const openData = openArticle !== null ? articles[openArticle] : null;

  return (
    <section id="hub" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold font-display">{t.hub.title}</h2>
          <div className="w-24 h-1 bg-primary mx-auto mt-4 rounded-full"></div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {cardTitles.map((title, i) => (
            <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
              <Card className="overflow-hidden border-border shadow-md hover:shadow-xl transition-all duration-300 group cursor-pointer" onClick={() => setOpenArticle(i)}>
                <div className="h-64 overflow-hidden relative">
                  <img 
                    src={`${import.meta.env.BASE_URL}images/${cardImages[i]}`} 
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 start-4 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary">
                    {articles[i]?.tag}
                  </div>
                  <div className="absolute top-4 end-4 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{articles[i]?.readTime} {t.hub.minRead}</span>
                  </div>
                </div>
                <CardContent className="p-8">
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2 leading-relaxed">
                    {articles[i]?.excerpt}
                  </p>
                  <h3 className="text-xl font-bold font-display mb-6 line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                    {title}
                  </h3>
                  <Button variant="link" className="px-0 text-primary font-bold hover:no-underline flex items-center gap-2">
                    {t.hub.readMore}
                    <ArrowLeft className={`w-4 h-4 transition-transform ${isRtl ? "group-hover:-translate-x-1" : "group-hover:translate-x-1 rotate-180"}`} />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mt-12 space-y-5">
          <Button
            onClick={() => setLocation("/knowledge-hub")}
            size="lg"
            className="rounded-full px-10 bg-primary hover:bg-primary/90 text-white flex items-center gap-2 mx-auto"
          >
            {t.hub.viewAll}
            {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </Button>
          <button
            onClick={() => document.querySelector('#explore')?.scrollIntoView({ behavior: 'smooth' })}
            className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-1 mx-auto"
          >
            ↑ {language === "ar" ? "العودة إلى الأعلى" : "Back to top"}
          </button>
        </motion.div>
      </div>

      {/* Article Reader Dialog */}
      <Dialog open={openArticle !== null} onOpenChange={(open) => !open && setOpenArticle(null)}>
        <DialogContent className="max-w-3xl w-full p-0 overflow-hidden max-h-[90vh] flex flex-col">
          {openData && openArticle !== null && (
            <>
              {/* Hero image */}
              <div className="h-56 relative shrink-0">
                <img
                  src={`${import.meta.env.BASE_URL}images/${cardImages[openArticle]}`}
                  alt={cardTitles[openArticle]}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                <div className="absolute bottom-4 start-6 flex items-center gap-3">
                  <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">{openData.tag}</span>
                  <span className="text-xs text-white/80 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {openData.readTime} {t.hub.minRead}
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

                  {/* Intro */}
                  <p className="text-lg text-muted-foreground leading-relaxed border-s-4 border-primary ps-5 italic">
                    {openData.intro}
                  </p>

                  {/* Sections */}
                  <div className="space-y-8">
                    {openData.sections.map((section, si) => (
                      <div key={si} className="space-y-3">
                        <h3 className="text-xl font-bold text-foreground font-display flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center shrink-0">
                            {si + 1}
                          </span>
                          {section.heading}
                        </h3>
                        <div className="text-muted-foreground leading-relaxed space-y-3 ps-11">
                          {section.body.split("\n\n").map((para, pi) => (
                            <p key={pi}>{para}</p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Conclusion */}
                  <div className="bg-primary/5 border border-primary/15 rounded-2xl p-6">
                    <div className="flex items-start gap-3">
                      <Shield className="w-6 h-6 text-primary mt-0.5 shrink-0" />
                      <p className="text-foreground font-medium leading-relaxed">{openData.conclusion}</p>
                    </div>
                  </div>

                  <div className="pb-4">
                    <Button
                      variant="outline"
                      onClick={() => setOpenArticle(null)}
                      className="rounded-full"
                    >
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
  phone: z.string().min(5),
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

export function ContactSection() {
  const { t } = useLanguage();
  const { toast } = useToast();
  
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema)
  });

  const onSubmit = (data: ContactFormValues) => {
    console.log("Form data:", data);
    toast({
      title: t.contact.successTitle,
      description: t.contact.successDesc,
      variant: "default",
    });
    form.reset();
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
                    <label className="text-sm font-semibold">{t.contact.phone}</label>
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

                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full h-14 text-lg rounded-full bg-primary hover:bg-primary/90 text-white shadow-lg"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? "..." : t.contact.submit}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
