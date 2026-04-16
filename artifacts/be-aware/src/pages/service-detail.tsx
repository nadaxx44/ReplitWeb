import { useState } from "react";
import { useLocation, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { api } from "@/lib/api";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft, ArrowRight, CalendarCheck, CheckCircle, ChevronDown, ChevronUp,
  Briefcase, UserCog, ShieldAlert, GraduationCap, ListChecks,
  Map, MonitorPlay, FileText, Shield, Lock, Globe, Users,
  BarChart2, Zap, Star, Server, Network, AlertTriangle,
} from "lucide-react";

// ── Icon registry matching admin-services-section ──────────────────────────────
const ICON_MAP: Record<string, React.ElementType> = {
  Briefcase, UserCog, ShieldAlert, GraduationCap, ListChecks,
  Map, MonitorPlay, FileText, Shield, Lock, Globe, Users,
  BarChart2, Zap, Star, Server, Network, AlertTriangle,
};

function DynIcon({ name, className }: { name?: string | null; className?: string }) {
  const C = (name && ICON_MAP[name]) ? ICON_MAP[name] : Shield;
  return <C className={className ?? "w-6 h-6"} />;
}

const SCOPE_COLORS = [
  "bg-blue-50 border-blue-100 text-blue-600",
  "bg-indigo-50 border-indigo-100 text-indigo-600",
  "bg-violet-50 border-violet-100 text-violet-600",
  "bg-teal-50 border-teal-100 text-teal-600",
  "bg-red-50 border-red-100 text-red-600",
  "bg-amber-50 border-amber-100 text-amber-600",
  "bg-cyan-50 border-cyan-100 text-cyan-600",
  "bg-emerald-50 border-emerald-100 text-emerald-600",
];
const STEP_COLORS = [
  "bg-blue-600", "bg-indigo-600", "bg-violet-600", "bg-teal-600", "bg-cyan-600",
];

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: (i: number = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.45 } }) };

// ── Scope item accordion ───────────────────────────────────────────────────────
function ScopeCard({ item, ar, isRtl, idx }: {
  item: { titleEn: string; titleAr: string; descEn?: string; descAr?: string; pointsEn: string[]; pointsAr: string[] };
  ar: boolean; isRtl: boolean; idx: number;
}) {
  const [open, setOpen] = useState(false);
  const palette = SCOPE_COLORS[idx % SCOPE_COLORS.length];
  const [bg, border, iconColor] = palette.split(" ");
  return (
    <motion.div custom={idx} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
      className={`rounded-2xl border ${border} ${bg} overflow-hidden`}>
      <button className="w-full flex items-center justify-between gap-4 p-5 text-start" onClick={() => setOpen(o => !o)}>
        <div className={`flex items-center gap-3 ${isRtl ? "flex-row-reverse" : ""}`}>
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center bg-white/60 border ${border} shrink-0`}>
            <CheckCircle className={`w-4 h-4 ${iconColor}`} />
          </div>
          <span className="font-semibold text-sm text-slate-800 leading-tight">{ar ? item.titleAr : item.titleEn}</span>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
      </button>
      {open && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="px-5 pb-5 space-y-2">
          {(ar ? item.descAr : item.descEn) && (
            <p className={`text-sm text-slate-600 mb-3 leading-relaxed ${isRtl ? "text-right" : ""}`}>
              {ar ? item.descAr : item.descEn}
            </p>
          )}
          {(ar ? item.pointsAr : item.pointsEn).map((pt, i) => (
            <div key={i} className={`flex items-center gap-2 text-sm text-slate-700 ${isRtl ? "flex-row-reverse text-right" : ""}`}>
              <CheckCircle className={`w-4 h-4 shrink-0 ${iconColor}`} />
              {pt}
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

// ── Skeleton loader ────────────────────────────────────────────────────────────
function Skeleton() {
  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-blue-50/60 via-white to-white">
        <div className="max-w-4xl mx-auto px-4 pt-24 pb-16 space-y-6 animate-pulse">
          <div className="h-8 bg-slate-200 rounded-xl w-48" />
          <div className="h-12 bg-slate-200 rounded-xl w-3/4" />
          <div className="h-6 bg-slate-200 rounded-xl w-1/2" />
          <div className="h-32 bg-slate-200 rounded-2xl w-full mt-8" />
          <div className="grid md:grid-cols-2 gap-4 mt-8">
            {[1,2,3,4].map(i => <div key={i} className="h-20 bg-slate-200 rounded-2xl" />)}
          </div>
        </div>
      </div>
    </Layout>
  );
}

// ── 404 fallback ───────────────────────────────────────────────────────────────
function NotFound({ ar, isRtl, goBack }: { ar: boolean; isRtl: boolean; goBack: () => void }) {
  return (
    <Layout>
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 py-20">
        <Shield className="w-16 h-16 text-slate-300 mb-6" />
        <h1 className="text-2xl font-bold text-slate-700 mb-2">{ar ? "الخدمة غير موجودة" : "Service Not Found"}</h1>
        <p className="text-slate-400 mb-8">{ar ? "لا يمكن العثور على هذه الخدمة." : "We couldn't find this service."}</p>
        <Button onClick={goBack} className="rounded-full gap-2">
          {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          {ar ? "العودة إلى الرئيسية" : "Back to Home"}
        </Button>
      </div>
    </Layout>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
export default function ServiceDetailPage({ slug: slugProp }: { slug?: string }) {
  const params = useParams<{ slug: string }>();
  const slug = slugProp ?? params.slug;
  const { language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const ar = language === "ar";
  const ArrowBack = isRtl ? ArrowRight : ArrowLeft;
  const ArrowFwd = isRtl ? ArrowLeft : ArrowRight;

  const { data: svc, isLoading, isError } = useQuery({
    queryKey: ["service-detail", slug],
    queryFn: () => api.getService(slug!),
    enabled: !!slug,
    staleTime: 60_000,
    retry: 1,
  });

  if (isLoading) return <Skeleton />;
  if (isError || !svc) return <NotFound ar={ar} isRtl={isRtl} goBack={() => setLocation("/")} />;

  const heroTitle = (ar ? svc.heroTitleAr : svc.heroTitleEn) || (ar ? svc.nameAr : svc.nameEn);
  const heroSubtitle = (ar ? svc.heroSubtitleAr : svc.heroSubtitleEn) || (ar ? svc.shortDescAr : svc.shortDescEn);
  const overview = ar ? svc.overviewAr : svc.overviewEn;
  const desc = ar ? svc.descAr : svc.descEn;
  const ctaText = ar ? (svc.ctaTextAr || "احجز استشارة") : (svc.ctaTextEn || "Book a Consultation");
  const hasScope = (svc.scopeItems ?? []).length > 0;
  const hasSteps = (svc.approachSteps ?? []).length > 0;
  const hasDeliverables = (svc.deliverables ?? []).length > 0;
  const hasValues = (svc.businessValues ?? []).length > 0;
  const hasBullets = (ar ? svc.pointsAr : svc.pointsEn).length > 0;

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-blue-50/60 via-white to-white">

        {/* ── HERO ───────────────────────────────────────────────────────────── */}
        <section className="relative overflow-hidden pt-20 pb-16 px-4">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0F4C81]/5 via-indigo-50/40 to-transparent pointer-events-none" />
          <div className="absolute top-0 end-0 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />

          <motion.div initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}
            className="max-w-4xl mx-auto text-center relative z-10">
            <motion.div variants={fadeUp}>
              <button onClick={() => setLocation("/")}
                className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-[#0F4C81] transition-colors mb-8 group">
                <ArrowBack className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                {ar ? "العودة إلى الرئيسية" : "Back to Home"}
              </button>
            </motion.div>

            <motion.div variants={fadeUp}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-[#0F4C81] font-semibold text-sm mb-5">
              <DynIcon name={svc.iconName} className="w-4 h-4" />
              {ar ? "خدماتنا" : "Our Services"}
            </motion.div>

            <motion.h1 variants={fadeUp}
              className="text-4xl md:text-5xl lg:text-6xl font-black font-display text-transparent bg-clip-text bg-gradient-to-br from-[#0F4C81] via-[#2E86C1] to-indigo-600 leading-tight mb-4"
              dir={ar ? "rtl" : "ltr"}>
              {heroTitle}
            </motion.h1>

            {heroSubtitle && (
              <motion.p variants={fadeUp} className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed mb-8" dir={ar ? "rtl" : "ltr"}>
                {heroSubtitle}
              </motion.p>
            )}

            <motion.div variants={fadeUp}>
              <Button onClick={() => svc.ctaLink ? setLocation(svc.ctaLink) : setLocation("/book-a-session")}
                className="rounded-full bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white font-bold px-8 py-3 text-base shadow-lg shadow-blue-900/20 hover:shadow-xl transition-all gap-2">
                <CalendarCheck className="w-5 h-5" />
                {ctaText}
                <ArrowFwd className="w-4 h-4" />
              </Button>
            </motion.div>
          </motion.div>
        </section>

        {/* ── OVERVIEW ───────────────────────────────────────────────────────── */}
        {(overview || desc) && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-14">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
              className="rounded-3xl border border-blue-100 bg-white/80 backdrop-blur-sm p-8 md:p-10 shadow-sm">
              <p className="text-base md:text-lg text-slate-700 leading-relaxed text-center" dir={ar ? "rtl" : "ltr"}>
                {overview || desc}
              </p>
            </motion.div>
          </section>
        )}

        {/* ── BULLET POINTS (if no scope items) ──────────────────────────────── */}
        {hasBullets && !hasScope && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-14">
            <div className="grid sm:grid-cols-2 gap-3">
              {(ar ? svc.pointsAr : svc.pointsEn).map((pt, i) => (
                <motion.div key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                  className="flex items-center gap-3 bg-white border border-blue-100 rounded-2xl px-5 py-4 shadow-sm">
                  <CheckCircle className="w-5 h-5 text-[#0F4C81] shrink-0" />
                  <span className="text-sm font-medium text-slate-700" dir={ar ? "rtl" : "ltr"}>{pt}</span>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* ── SCOPE ITEMS ─────────────────────────────────────────────────────── */}
        {hasScope && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
            <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-sm mb-4">
                <ListChecks className="w-4 h-4" />
                {ar ? "الخدمات المتضمنة" : "Services Included"}
              </div>
              <h2 className="text-3xl md:text-4xl font-bold font-display text-slate-800">
                {ar ? "ما الذي نقدمه؟" : "What We Deliver"}
              </h2>
            </motion.div>
            <div className="grid md:grid-cols-2 gap-4">
              {(svc.scopeItems ?? []).map((item, i) => (
                <ScopeCard key={i} item={item} ar={ar} isRtl={isRtl} idx={i} />
              ))}
            </div>
          </section>
        )}

        {/* ── APPROACH STEPS ──────────────────────────────────────────────────── */}
        {hasSteps && (
          <section className="bg-gradient-to-br from-[#0F4C81] to-indigo-700 py-20 px-4">
            <div className="max-w-5xl mx-auto">
              <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className="text-center mb-14">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white font-semibold text-sm mb-4">
                  <Zap className="w-4 h-4" />
                  {ar ? "منهجية العمل" : "Our Approach"}
                </div>
                <h2 className="text-3xl md:text-4xl font-bold font-display text-white">
                  {ar ? "كيف نعمل؟" : "How We Work"}
                </h2>
              </motion.div>
              <div className="flex flex-wrap justify-center gap-4">
                {(svc.approachSteps ?? []).map((step, i) => (
                  <motion.div key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                    className="flex flex-col items-center text-center gap-3 bg-white/10 border border-white/20 rounded-2xl p-5 w-40">
                    <div className={`w-10 h-10 rounded-full ${STEP_COLORS[i % STEP_COLORS.length]} flex items-center justify-center text-white font-bold text-sm shadow-lg`}>
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div>
                      <p className="text-white font-bold text-sm" dir={ar ? "rtl" : "ltr"}>{ar ? step.labelAr : step.labelEn}</p>
                      {(ar ? step.descAr : step.descEn) && (
                        <p className="text-white/60 text-xs mt-0.5 leading-snug" dir={ar ? "rtl" : "ltr"}>{ar ? step.descAr : step.descEn}</p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── DELIVERABLES & BUSINESS VALUES ──────────────────────────────────── */}
        {(hasDeliverables || hasValues) && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
            <div className={`grid ${hasDeliverables && hasValues ? "md:grid-cols-2" : "grid-cols-1 max-w-2xl mx-auto"} gap-10`}>

              {hasDeliverables && (
                <div>
                  <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-6">
                    <h3 className="text-xl font-bold font-display text-slate-800 mb-1">
                      {ar ? "المخرجات والتسليمات" : "Key Deliverables"}
                    </h3>
                    <div className="h-0.5 bg-gradient-to-r from-[#0F4C81] to-transparent w-20 rounded-full" />
                  </motion.div>
                  <ul className="space-y-3">
                    {(svc.deliverables ?? []).map((d, i) => (
                      <motion.li key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                        className={`flex items-center gap-3 bg-white border border-slate-100 rounded-2xl px-5 py-3.5 shadow-sm ${isRtl ? "flex-row-reverse" : ""}`}>
                        <CheckCircle className="w-4 h-4 text-[#0F4C81] shrink-0" />
                        <span className="text-sm font-medium text-slate-700" dir={ar ? "rtl" : "ltr"}>{ar ? d.ar : d.en}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}

              {hasValues && (
                <div>
                  <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-6">
                    <h3 className="text-xl font-bold font-display text-slate-800 mb-1">
                      {ar ? "القيمة المقدمة" : "Business Value"}
                    </h3>
                    <div className="h-0.5 bg-gradient-to-r from-[#0F4C81] to-transparent w-20 rounded-full" />
                  </motion.div>
                  <ul className="space-y-3">
                    {(svc.businessValues ?? []).map((v, i) => (
                      <motion.li key={i} custom={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                        className={`flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-2xl px-5 py-3.5 shadow-sm ${isRtl ? "flex-row-reverse" : ""}`}>
                        <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="text-sm font-medium text-slate-700" dir={ar ? "rtl" : "ltr"}>{ar ? v.ar : v.en}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── CTA ────────────────────────────────────────────────────────────── */}
        <section className="py-20 bg-gradient-to-br from-slate-50 to-blue-50/30 px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#0F4C81]/10 flex items-center justify-center mx-auto mb-6">
              <DynIcon name={svc.iconName} className="w-8 h-8 text-[#0F4C81]" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-slate-800 mb-4">
              {ar ? "هل أنت مستعد للبدء؟" : "Ready to Get Started?"}
            </h2>
            <p className="text-slate-500 mb-8 max-w-xl mx-auto">
              {ar ? "تواصل معنا اليوم لمناقشة احتياجاتك وكيف يمكننا مساعدتك." : "Reach out today to discuss your needs and how we can help."}
            </p>
            <Button
              onClick={() => svc.ctaLink ? setLocation(svc.ctaLink) : setLocation("/book-a-session")}
              size="lg"
              className="rounded-full bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white font-bold px-10 py-4 text-base shadow-lg shadow-blue-900/20 hover:shadow-xl transition-all gap-2">
              <CalendarCheck className="w-5 h-5" />
              {ctaText}
              <ArrowFwd className="w-4 h-4" />
            </Button>
          </motion.div>
        </section>

      </div>
    </Layout>
  );
}
