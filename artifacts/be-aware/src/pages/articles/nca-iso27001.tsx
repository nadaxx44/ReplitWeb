import { useEffect, useState, useRef, type ReactNode } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import {
  ArrowUp, ArrowRight, ArrowLeft,
  ShieldCheck, ListChecks, Target, Map,
  BookOpen, FileText, Layers, Paperclip,
} from "lucide-react";

type Coverage = "full" | "partial" | "gap" | "implicit";
type Lang = "ar" | "en";

type NcaFileMap = Record<string, { url: string; fileName: string }>;

function useNcaFiles(): NcaFileMap {
  const [map, setMap] = useState<NcaFileMap>({});
  const fetched = useRef(false);
  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;
    fetch("/api/hub/nca-files")
      .then(r => r.ok ? r.json() : {})
      .then(setMap)
      .catch(() => {});
  }, []);
  return map;
}

function ControlLink({
  controlId, lang, children, ncaFiles,
}: { controlId: string; lang: Lang; children: ReactNode; ncaFiles: NcaFileMap }) {
  const entry = ncaFiles[`${controlId}_${lang}`];
  if (!entry) return <>{children}</>;
  return (
    <a
      href={entry.url}
      download={entry.fileName}
      className="control-file-link"
      title={lang === "ar" ? "تنزيل الوثيقة الداعمة" : "Download supporting document"}
      onClick={e => e.stopPropagation()}
    >
      {children}
      <Paperclip className="control-file-icon" aria-hidden />
    </a>
  );
}

// ── Coverage Badge ─────────────────────────────────────────────────────────
function CoverageBadge({
  level, lang = "ar", children,
}: { level: Coverage; lang?: Lang; children?: ReactNode }) {
  const styles: Record<Coverage, string> = {
    full:     "bg-emerald-50 text-emerald-700 border-emerald-200",
    partial:  "bg-amber-50 text-amber-700 border-amber-200",
    gap:      "bg-rose-50 text-rose-700 border-rose-200",
    implicit: "bg-sky-50 text-sky-700 border-sky-200",
  };
  const dflt: Record<Coverage, Record<Lang, string>> = {
    full:     { ar: "كامل",  en: "Full" },
    partial:  { ar: "جزئي",  en: "Partial" },
    gap:      { ar: "فجوة",  en: "Gap" },
    implicit: { ar: "ضمني",  en: "Implicit" },
  };
  return (
    <span className={`inline-block px-3 py-0.5 rounded-full text-xs font-bold whitespace-nowrap border ${styles[level]}`}>
      {children ?? dflt[level][lang]}
    </span>
  );
}

function StatCard({ value, label, tone }: { value: string; label: string; tone: "blue"|"green"|"amber"|"rose" }) {
  const tones = {
    blue:  "bg-sky-50 border-sky-200 text-[#0F4C81]",
    green: "bg-emerald-50 border-emerald-200 text-emerald-700",
    amber: "bg-amber-50 border-amber-200 text-amber-700",
    rose:  "bg-rose-50 border-rose-200 text-rose-700",
  } as const;
  return (
    <div className={`rounded-xl border p-5 text-center ${tones[tone]} transition hover:-translate-y-0.5 hover:shadow-md`}>
      <div className="text-3xl md:text-4xl font-black leading-none">{value}</div>
      <div className="mt-2 text-xs md:text-sm font-medium text-slate-600">{label}</div>
    </div>
  );
}

function Section({ id, icon: Icon, title, backLabel, children }: {
  id: string; icon: typeof ShieldCheck; title: string; backLabel: string; children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <Card className="p-6 md:p-9 bg-white border-border/60 shadow-sm">
        <h2 className="flex items-center gap-3 text-xl md:text-2xl font-extrabold text-[#0F4C81] pb-3 mb-5 border-b-[3px] border-[#2E86C1]">
          <Icon className="w-6 h-6 shrink-0" />
          <span>{title}</span>
        </h2>
        <div className="space-y-4 text-slate-700 leading-relaxed text-[15px] md:text-base">
          {children}
        </div>
        <div className="mt-7">
          <a
            href="#toc"
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#0F4C81]/5 text-[#0F4C81] border border-[#0F4C81]/20 text-sm font-bold hover:bg-[#0F4C81] hover:text-white transition-colors"
          >
            <ArrowUp className="w-4 h-4" />
            {backLabel}
          </a>
        </div>
      </Card>
    </section>
  );
}

function SubHeading({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="scroll-mt-24 mt-7 mb-3 px-4 py-2.5 rounded-md bg-sky-50/70 border-s-4 border-[#2E86C1] text-[#0F4C81] font-bold text-base md:text-lg">
      {children}
    </h3>
  );
}

function MiniHeading({ children }: { children: ReactNode }) {
  return (
    <h4 className="mt-5 mb-2 ps-3 border-s-[3px] border-amber-300 text-[#0F4C81] font-bold text-[15px] md:text-base">
      {children}
    </h4>
  );
}

function Note({ children }: { children: ReactNode }) {
  return (
    <div className="my-4 rounded-md border-s-4 border-[#2E86C1] bg-sky-50/60 px-4 py-3 text-slate-700 text-sm md:text-[15px] leading-relaxed">
      {children}
    </div>
  );
}

function ScrollTable({ children }: { children: ReactNode }) {
  return (
    <div className="my-4 overflow-x-auto rounded-lg border border-border/70 shadow-sm [-webkit-overflow-scrolling:touch]">
      <table className="w-full border-collapse text-sm min-w-[520px]">{children}</table>
    </div>
  );
}

function THead({ cols }: { cols: string[] }) {
  return (
    <thead>
      <tr>
        {cols.map((c, i) => (
          <th key={i} className="bg-gradient-to-r from-[#0F4C81] to-[#2E86C1] text-white text-start font-bold text-[13px] md:text-sm px-3 py-3 whitespace-nowrap">
            {c}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function GroupRow({ children, span }: { children: ReactNode; span: number }) {
  return (
    <tr>
      <td colSpan={span} className="bg-gradient-to-r from-sky-100 to-sky-50 text-[#0F4C81] font-extrabold text-[13px] md:text-sm px-4 py-2.5 border-s-4 border-[#2E86C1]">
        {children}
      </td>
    </tr>
  );
}

function Row({ cells }: { cells: ReactNode[] }) {
  return (
    <tr className="even:bg-sky-50/40 hover:bg-sky-50">
      {cells.map((c, i) => (
        <td key={i} className="px-3 py-2.5 border-b border-border/60 align-top text-slate-700 leading-relaxed">{c}</td>
      ))}
    </tr>
  );
}

function RoadmapStep({ num, title, items }: { num: string; title: string; items: ReactNode[] }) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 my-4 p-5 rounded-xl border-s-[5px] border-[#2E86C1] bg-gradient-to-e from-sky-50/60 to-white shadow-sm hover:shadow-md transition-shadow">
      <div className="shrink-0 w-11 h-11 rounded-full bg-gradient-to-br from-[#0F4C81] to-[#2E86C1] text-white font-extrabold text-lg flex items-center justify-center shadow-md">
        {num}
      </div>
      <div className="flex-1">
        <h4 className="text-[#0F4C81] font-bold text-[15px] md:text-base mb-2">{title}</h4>
        <ul className="list-disc ps-5 space-y-1 text-slate-700 text-sm md:text-[15px]">
          {items.map((it, i) => <li key={i}>{it}</li>)}
        </ul>
      </div>
    </div>
  );
}

// ── Bilingual content ──────────────────────────────────────────────────────
const CONTENT = {
  ar: {
    dir: "rtl" as const,
    htmlLang: "ar",
    docTitle: "متطلبات NCA مقابل ISO 27001:2022 – مركز المعرفة السيبرانية | BeAware",
    backToHub: "مركز المعرفة السيبرانية",
    langToggle: "English",
    heroBadge: "مقالة تحليلية",
    heroTitle: "متطلبات الهيئة الوطنية للأمن السيبراني (NCA) مقابل ISO 27001:2022",
    heroSubtitle: "تحليل شامل للفجوات بين متطلبات الهيئة الوطنية للأمن السيبراني ومعيار ISO 27001:2022 — يغطي 8 وثائق رئيسية و 707+ ضابطاً.",
    heroDate: "تاريخ الإعداد: مارس 2026 · الإصدار 1.0",
    backToToc: "العودة للفهرس",

    tocTitle: "فهرس المحتويات",
    tocEntries: [
      { href: "#exec-summary", label: "١. الملخص التنفيذي",                         sub: false },
      { href: "#methodology",   label: "٢. منهجية التحليل",                           sub: false },
      { href: "#intersection",  label: "٣. نقاط التقاطع - الضوابط المشتركة",          sub: false },
      { href: "#int-ecc",       label: "٣.١ ECC-2-2024 ↔ ISO 27001",                sub: true  },
      { href: "#int-ccc",       label: "٣.٢ CCC-2-2024 ↔ ISO 27001",                sub: true  },
      { href: "#int-dcc",       label: "٣.٣ DCC ↔ ISO 27001",                       sub: true  },
      { href: "#int-other",     label: "٣.٤ الوثائق الأخرى ↔ ISO 27001",            sub: true  },
      { href: "#nca-gaps",      label: "٤. فجوات NCA الإضافية (غير مغطاة بـ ISO)",  sub: false },
      { href: "#iso-gaps",      label: "٥. فجوات ISO الإضافية (غير مغطاة بـ NCA)", sub: false },
      { href: "#roadmap",       label: "٦. خارطة طريق للامتثال",                     sub: false },
      { href: "#appendix",      label: "٧. ملحق: جدول المقارنة الكامل",              sub: false },
    ],

    s1Title: "١. الملخص التنفيذي",
    s1P1a: "يقدم هذا التقرير تحليلاً شاملاً للفجوات بين متطلبات الهيئة الوطنية للأمن السيبراني (NCA) ومعيار ISO 27001:2022. يغطي التحليل",
    s1P1b: "8 وثائق رئيسية",
    s1P1c: "صادرة عن الهيئة تتضمن ما يزيد عن",
    s1P1d: "707 ضوابط",
    s1P1e: "مقارنة بـ",
    s1P1f: "93 ضابطاً",
    s1P1g: "في الملحق A لمعيار ISO 27001:2022.",
    s1Stats1: [
      { value: "707+",  label: "إجمالي ضوابط NCA",          tone: "blue"  as const },
      { value: "93",    label: "ضوابط ISO 27001 Annex A",    tone: "blue"  as const },
      { value: "~68%",  label: "تقاطع كامل أو جزئي",         tone: "green" as const },
      { value: "~32%",  label: "فجوات NCA إضافية",            tone: "rose"  as const },
    ],
    s1Stats2: [
      { value: "~185", label: "ضوابط NCA بتغطية كاملة من ISO",  tone: "green" as const },
      { value: "~295", label: "ضوابط NCA بتغطية جزئية من ISO",  tone: "amber" as const },
      { value: "~227", label: "ضوابط NCA بدون تغطية ISO",       tone: "rose"  as const },
      { value: "~12",  label: "ضوابط ISO بدون تغطية NCA",      tone: "blue"  as const },
    ],
    s1Note: <>
      <strong>النتيجة الرئيسية:</strong> المنظمات الحاصلة على شهادة ISO 27001:2022 تغطي تقريباً 68% من متطلبات NCA.
      يتطلب الامتثال الكامل لـ NCA عملاً إضافياً كبيراً في مجالات: متطلبات السيادة الوطنية، حوكمة الأمن السيبراني الحكومي،
      أمن الحوسبة السحابية المتقدم، أمن البيانات المتخصص، وأمن التقنيات التشغيلية.
    </>,
    s1SubSummary: "ملخص الوثائق المحللة",
    s1TableHdr: ["الوثيقة", "الاختصار", "عدد الضوابط (تقريبي)", "نسبة التقاطع مع ISO"],

    s2Title: "٢. منهجية التحليل",
    s2Sub1: "إطار المقارنة",
    s2P1: "تم إجراء المقارنة بناءً على:",
    s2ISO: "ISO 27001:2022 Annex A",
    s2ISODesc: "- 93 ضابطاً في 4 مواضيع:",
    s2ISOItems: [
      "الضوابط التنظيمية (A.5): 37 ضابطاً",
      "ضوابط الأشخاص (A.6): 8 ضوابط",
      "الضوابط المادية (A.7): 14 ضابطاً",
      "الضوابط التقنية (A.8): 34 ضابطاً",
    ],
    s2NCA: "وثائق NCA",
    s2NCADesc: "- 8 وثائق رئيسية بأكثر من 707 ضابط",
    s2Sub2: "مستويات التغطية",
    s2CovHdr: ["المستوى", "الوصف", "الرمز"],
    s2CovRows: [
      "ضابط NCA مغطى بالكامل بضابط ISO مقابل",
      "ضابط NCA مغطى جزئياً - يتطلب ISO تعديلات/إضافات",
      "ضابط NCA غير مغطى بـ ISO - يتطلب عملاً إضافياً كاملاً",
    ],

    s3Title: "٣. نقاط التقاطع - الضوابط المشتركة",
    s3ECCSub: "٣.١ الضوابط الأساسية للأمن السيبراني (ECC-2-2024) ↔ ISO 27001:2022",
    s3ECCComp1: "المكون الأول: حوكمة الأمن السيبراني (Cybersecurity Governance)",
    s3ECCComp2: "المكون الثاني: تعزيز الأمن السيبراني (Cybersecurity Defence)",
    s3ECCComp3: "المكون الثالث: صمود الأمن السيبراني (Cybersecurity Resilience)",
    s3ECCComp4: "المكون الرابع: الأمن السيبراني المتعلق بالأطراف الخارجية والحوسبة السحابية",
    s3ECCHdr5: ["رقم ضابط NCA", "وصف ضابط NCA", "ضابط ISO", "وصف ضابط ISO", "التغطية"],
    s3CCCSub: "٣.٢ ضوابط الأمن السيبراني للحوسبة السحابية (CCC-2-2024) ↔ ISO 27001:2022",
    s3CCCHdr: ["مجال CCC", "وصف المتطلب", "ضابط ISO", "وصف ضابط ISO", "التغطية"],
    s3DCCSub: "٣.٣ ضوابط الأمن السيبراني للبيانات (DCC) ↔ ISO 27001:2022",
    s3DCCHdr: ["مجال DCC", "وصف المتطلب", "ضابط ISO", "وصف ضابط ISO", "التغطية"],
    s3OtherSub: "٣.٤ الوثائق الأخرى ↔ ISO 27001:2022",
    s3CSCCMini: "ضوابط الأنظمة الحساسة (CSCC)",
    s3OTCCMini: "ضوابط التقنيات التشغيلية (OTCC)",
    s3TCCMini: "ضوابط العمل عن بعد (TCC)",
    s3OSMACCMini: "ضوابط مراكز عمليات الأمن السيبراني المُدارة (OSMACC)",
    s3NCNICCMini: "ضوابط البنى التحتية الوطنية الحرجة (NCNICC)",
    s3Other4Hdr: ["مجال CSCC", "وصف المتطلب", "ضابط ISO", "التغطية"],
    s3OTCCHdr: ["مجال OTCC", "وصف المتطلب", "ضابط ISO", "التغطية"],
    s3TCCHdr: ["مجال TCC", "وصف المتطلب", "ضابط ISO", "التغطية"],
    s3OSMACCHdr: ["مجال OSMACC", "وصف المتطلب", "ضابط ISO", "التغطية"],
    s3NCNICCHdr: ["مجال NCNICC", "وصف المتطلب", "ضابط ISO", "التغطية"],

    s4Title: "٤. فجوات NCA الإضافية - متطلبات غير مغطاة بـ ISO 27001",
    s4Note: <>
      <strong>ملاحظة:</strong> هذه المتطلبات تمثل الفجوات التي يجب على المنظمات الحاصلة على ISO 27001 العمل عليها بشكل إضافي لتحقيق الامتثال لمتطلبات NCA.
    </>,
    s4Sub1: "أ. متطلبات السيادة والتوطين الوطني (جميع الوثائق)",
    s4Sub2: "ب. متطلبات الإبلاغ والتنسيق مع الهيئة",
    s4Sub3: "ج. متطلبات التقنيات التشغيلية (OTCC)",
    s4Sub4: "د. متطلبات الحوسبة السحابية المتقدمة (CCC)",
    s4Sub5: "هـ. متطلبات خاصة بالأنظمة الحساسة (CSCC)",
    s4Hdr3: ["الوثيقة", "المتطلب", "التفاصيل"],
    s4Hdr2: ["المتطلب", "التفاصيل"],

    s5Title: "٥. فجوات ISO الإضافية - ضوابط ISO غير مغطاة صراحة بـ NCA",
    s5Note: <>
      <strong>ملاحظة:</strong> هذه ضوابط في ISO 27001 لا تتناولها وثائق NCA بشكل صريح. تطبيقها يمنح المنظمة تغطية أمنية إضافية.
    </>,
    s5Hdr: ["ضابط ISO", "العنوان", "الملاحظة"],
    s5Conclusion: <>
      <strong>الخلاصة:</strong> تغطي وثائق NCA معظم ضوابط ISO 27001 بشكل مباشر أو ضمني. الفجوات محدودة (~12 ضابط) وأغلبها مغطى
      ضمنياً ضمن ضوابط أخرى. تطبيق ISO 27001 يضيف عمقاً في مجالات مثل فصل المهام، التعلم من الحوادث، وجمع الأدلة.
    </>,

    s6Title: "٦. خارطة طريق للامتثال - للمنظمات الحاصلة على ISO 27001",
    s6Intro: "للمنظمات الحاصلة بالفعل على شهادة ISO 27001:2022، يلخص هذا القسم الخطوات اللازمة لتحقيق الامتثال الكامل لمتطلبات NCA.",
    s6Note: <>
      <strong>الجدول الزمني المقدر:</strong> 10-12 شهراً للمنظمات الحاصلة على ISO 27001. قد يختلف حسب حجم المنظمة وتعقيد بنيتها التحتية
      ومدى جاهزية الكوادر الوطنية. المنظمات غير الحاصلة على ISO قد تحتاج 18-24 شهراً.
    </>,

    s7Title: "٧. ملحق: جدول المقارنة الكامل - ضوابط ISO 27001 Annex A مع NCA",
    s7Sub5: "الضوابط التنظيمية (Organizational Controls) - A.5",
    s7Sub6: "ضوابط الأشخاص (People Controls) - A.6",
    s7Sub7: "الضوابط المادية (Physical Controls) - A.7",
    s7Sub8: "الضوابط التقنية (Technological Controls) - A.8",
    s7Hdr: ["ISO Control", "العنوان", "ضوابط NCA المقابلة", "التغطية"],

    footerTitle: "تحليل الفجوات - متطلبات NCA مقابل ISO 27001:2022",
    footerWarn: "⚠️ هذا التحليل استرشادي ولا يغني عن الاستشارة المتخصصة والتقييم التفصيلي",
    ariaBackTop: "العودة للأعلى",
    noISOEquiv: "لا يوجد مقابل",
    noISOSovereign: "لا يوجد مقابل (متطلب سيادي)",
    noISONational: "لا يوجد مقابل (متطلب وطني)",
    noISORegional: "لا يوجد مقابل (متطلب تنظيمي وطني)",
    noDirectEquiv: "لا يوجد مقابل مباشر",
  },

  en: {
    dir: "ltr" as const,
    htmlLang: "en",
    docTitle: "NCA Requirements vs ISO 27001:2022 – Cyber Knowledge Hub | BeAware",
    backToHub: "Cyber Knowledge Hub",
    langToggle: "العربية",
    heroBadge: "Analytical Article",
    heroTitle: "National Cybersecurity Authority (NCA) Requirements vs ISO 27001:2022",
    heroSubtitle: "A comprehensive gap analysis between NCA requirements and ISO 27001:2022 — covering 8 key documents and 707+ controls.",
    heroDate: "Prepared: March 2026 · Version 1.0",
    backToToc: "Back to Contents",

    tocTitle: "Table of Contents",
    tocEntries: [
      { href: "#exec-summary", label: "1. Executive Summary",              sub: false },
      { href: "#methodology",   label: "2. Analysis Methodology",           sub: false },
      { href: "#intersection",  label: "3. Intersection – Shared Controls", sub: false },
      { href: "#int-ecc",       label: "3.1 ECC-2-2024 ↔ ISO 27001",      sub: true  },
      { href: "#int-ccc",       label: "3.2 CCC-2-2024 ↔ ISO 27001",      sub: true  },
      { href: "#int-dcc",       label: "3.3 DCC ↔ ISO 27001",             sub: true  },
      { href: "#int-other",     label: "3.4 Other Documents ↔ ISO 27001", sub: true  },
      { href: "#nca-gaps",      label: "4. NCA Additional Gaps",           sub: false },
      { href: "#iso-gaps",      label: "5. ISO Additional Gaps",           sub: false },
      { href: "#roadmap",       label: "6. Compliance Roadmap",            sub: false },
      { href: "#appendix",      label: "7. Appendix: Full Comparison",     sub: false },
    ],

    s1Title: "1. Executive Summary",
    s1P1a: "This report presents a comprehensive gap analysis between the National Cybersecurity Authority (NCA) requirements and ISO 27001:2022. The analysis covers",
    s1P1b: "8 key documents",
    s1P1c: "issued by NCA containing over",
    s1P1d: "707 controls",
    s1P1e: "compared to",
    s1P1f: "93 controls",
    s1P1g: "in Annex A of ISO 27001:2022.",
    s1Stats1: [
      { value: "707+",  label: "Total NCA Controls",          tone: "blue"  as const },
      { value: "93",    label: "ISO 27001 Annex A Controls",  tone: "blue"  as const },
      { value: "~68%",  label: "Full or Partial Intersection",tone: "green" as const },
      { value: "~32%",  label: "NCA Additional Gaps",         tone: "rose"  as const },
    ],
    s1Stats2: [
      { value: "~185", label: "NCA Controls Fully Covered by ISO",    tone: "green" as const },
      { value: "~295", label: "NCA Controls Partially Covered by ISO",tone: "amber" as const },
      { value: "~227", label: "NCA Controls With No ISO Coverage",    tone: "rose"  as const },
      { value: "~12",  label: "ISO Controls With No NCA Coverage",    tone: "blue"  as const },
    ],
    s1Note: <>
      <strong>Key Finding:</strong> Organisations certified against ISO 27001:2022 cover approximately 68% of NCA requirements.
      Full NCA compliance requires significant additional work in: national sovereignty requirements, government cybersecurity governance,
      advanced cloud security, specialised data security, and operational technology security.
    </>,
    s1SubSummary: "Summary of Analysed Documents",
    s1TableHdr: ["Document", "Abbreviation", "Controls (approx.)", "Intersection with ISO"],

    s2Title: "2. Analysis Methodology",
    s2Sub1: "Comparison Framework",
    s2P1: "The comparison was conducted based on:",
    s2ISO: "ISO 27001:2022 Annex A",
    s2ISODesc: "– 93 controls across 4 themes:",
    s2ISOItems: [
      "Organisational controls (A.5): 37 controls",
      "People controls (A.6): 8 controls",
      "Physical controls (A.7): 14 controls",
      "Technological controls (A.8): 34 controls",
    ],
    s2NCA: "NCA Documents",
    s2NCADesc: "– 8 key documents with over 707 controls",
    s2Sub2: "Coverage Levels",
    s2CovHdr: ["Level", "Description", "Symbol"],
    s2CovRows: [
      "NCA control fully covered by an equivalent ISO control",
      "NCA control partially covered – ISO requires additions/modifications",
      "NCA control not covered by ISO – requires full additional work",
    ],

    s3Title: "3. Intersection – Shared Controls",
    s3ECCSub: "3.1 Essential Cybersecurity Controls (ECC-2-2024) ↔ ISO 27001:2022",
    s3ECCComp1: "Component 1: Cybersecurity Governance",
    s3ECCComp2: "Component 2: Cybersecurity Defence",
    s3ECCComp3: "Component 3: Cybersecurity Resilience",
    s3ECCComp4: "Component 4: Third-Party & Cloud Security",
    s3ECCHdr5: ["NCA Control #", "NCA Control Description", "ISO Control", "ISO Control Description", "Coverage"],
    s3CCCSub: "3.2 Cloud Cybersecurity Controls (CCC-2-2024) ↔ ISO 27001:2022",
    s3CCCHdr: ["CCC Domain", "Requirement Description", "ISO Control", "ISO Control Description", "Coverage"],
    s3DCCSub: "3.3 Data Cybersecurity Controls (DCC) ↔ ISO 27001:2022",
    s3DCCHdr: ["DCC Domain", "Requirement Description", "ISO Control", "ISO Control Description", "Coverage"],
    s3OtherSub: "3.4 Other Documents ↔ ISO 27001:2022",
    s3CSCCMini: "Critical Systems Cybersecurity Controls (CSCC)",
    s3OTCCMini: "Operational Technology Cybersecurity Controls (OTCC)",
    s3TCCMini: "Telework Cybersecurity Controls (TCC)",
    s3OSMACCMini: "Managed Security Operations Centres Controls (OSMACC)",
    s3NCNICCMini: "National Critical Infrastructure Controls (NCNICC)",
    s3Other4Hdr: ["CSCC Domain", "Requirement Description", "ISO Control", "Coverage"],
    s3OTCCHdr: ["OTCC Domain", "Requirement Description", "ISO Control", "Coverage"],
    s3TCCHdr: ["TCC Domain", "Requirement Description", "ISO Control", "Coverage"],
    s3OSMACCHdr: ["OSMACC Domain", "Requirement Description", "ISO Control", "Coverage"],
    s3NCNICCHdr: ["NCNICC Domain", "Requirement Description", "ISO Control", "Coverage"],

    s4Title: "4. NCA Additional Gaps – Requirements Not Covered by ISO 27001",
    s4Note: <>
      <strong>Note:</strong> These requirements represent gaps that ISO 27001-certified organisations must additionally address to achieve full NCA compliance.
    </>,
    s4Sub1: "A. Sovereignty & Nationalisation Requirements (All Documents)",
    s4Sub2: "B. Reporting & Coordination with NCA",
    s4Sub3: "C. Operational Technology Requirements (OTCC)",
    s4Sub4: "D. Advanced Cloud Security Requirements (CCC)",
    s4Sub5: "E. Critical System Requirements (CSCC)",
    s4Hdr3: ["Document", "Requirement", "Details"],
    s4Hdr2: ["Requirement", "Details"],

    s5Title: "5. ISO Additional Gaps – ISO Controls Not Explicitly Covered by NCA",
    s5Note: <>
      <strong>Note:</strong> These ISO 27001 controls are not explicitly addressed in NCA documents. Implementing them provides additional security coverage.
    </>,
    s5Hdr: ["ISO Control", "Title", "Observation"],
    s5Conclusion: <>
      <strong>Conclusion:</strong> NCA documents cover most ISO 27001 controls directly or implicitly. Gaps are limited (~12 controls) and most are implicitly covered within other controls. Implementing ISO 27001 adds depth in areas such as segregation of duties, learning from incidents, and evidence collection.
    </>,

    s6Title: "6. Compliance Roadmap – For ISO 27001-Certified Organisations",
    s6Intro: "For organisations already certified against ISO 27001:2022, this section summarises the steps needed to achieve full NCA compliance.",
    s6Note: <>
      <strong>Estimated Timeline:</strong> 10–12 months for ISO 27001-certified organisations. This may vary based on organisation size, infrastructure complexity, and availability of qualified national personnel. Non-certified organisations may require 18–24 months.
    </>,

    s7Title: "7. Appendix: Full Comparison Table – ISO 27001 Annex A Controls vs NCA",
    s7Sub5: "Organisational Controls – A.5",
    s7Sub6: "People Controls – A.6",
    s7Sub7: "Physical Controls – A.7",
    s7Sub8: "Technological Controls – A.8",
    s7Hdr: ["ISO Control", "Title", "Corresponding NCA Controls", "Coverage"],

    footerTitle: "Gap Analysis – NCA Requirements vs ISO 27001:2022",
    footerWarn: "⚠️ This analysis is for guidance only and does not replace specialist consultation and detailed assessment",
    ariaBackTop: "Back to top",
    noISOEquiv: "No equivalent",
    noISOSovereign: "No equivalent (sovereign requirement)",
    noISONational: "No equivalent (national requirement)",
    noISORegional: "No equivalent (national regulatory requirement)",
    noDirectEquiv: "No direct equivalent",
  },
};

// ── Main component ─────────────────────────────────────────────────────────
export default function NcaIsoArticle() {
  const { language } = useLanguage();
  const lang = language as Lang;
  const [showTop, setShowTop] = useState(false);
  const ncaFiles = useNcaFiles();

  const t = CONTENT[lang];

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.title = t.docTitle;
  }, [t]);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  // Inline helpers that close over `lang`
  const CB = (level: Coverage, children?: ReactNode) =>
    <CoverageBadge level={level} lang={lang}>{children}</CoverageBadge>;

  // Bilingual cell: picks arText or enText based on lang
  const bi = (arText: string, enText: string) => lang === "ar" ? arText : enText;

  // Wrap a description with a file link when a matching NCA document exists
  const CL = (controlId: string, arText: string, enText: string) => (
    <ControlLink controlId={controlId} lang={lang} ncaFiles={ncaFiles}>
      {bi(arText, enText)}
    </ControlLink>
  );

  return (
    <Layout>
      <article dir={t.dir} lang={t.htmlLang} className="bg-gradient-to-b from-sky-50/60 to-white min-h-screen">

        {/* Breadcrumb */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <Link href="/knowledge-hub" className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F4C81] hover:text-[#2E86C1] transition-colors">
            {lang === "ar"
              ? <ArrowRight className="w-4 h-4 rotate-180" />
              : <ArrowLeft className="w-4 h-4" />}
            {t.backToHub}
          </Link>
        </div>

        {/* Hero */}
        <header className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-5 mb-7">
          <div className="rounded-2xl overflow-hidden shadow-lg relative bg-gradient-to-br from-[#061520] via-[#0F2D5A] to-[#0F4C81] text-white p-8 md:p-12 text-center">
            <div className="absolute inset-0 opacity-30 pointer-events-none"
                 style={{ backgroundImage: "radial-gradient(circle at 20% 50%, rgba(46,134,193,.35) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(99,179,237,.25) 0%, transparent 50%)" }} />
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold mb-4">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t.heroBadge}
              </div>
              <h1 className="text-2xl md:text-4xl font-black leading-tight mb-3 font-display">
                {t.heroTitle}
              </h1>
              <p className="mt-3 text-white/60 text-xs md:text-sm">
                {t.heroDate}
              </p>
            </div>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-6">

          {/* TOC */}
          <Card id="toc" className="scroll-mt-24 p-6 md:p-8 bg-white border-border/60 shadow-sm">
            <h2 className="flex items-center gap-3 text-xl md:text-2xl font-extrabold text-[#0F4C81] pb-3 mb-5 border-b-[3px] border-[#2E86C1]">
              <ListChecks className="w-6 h-6" />
              {t.tocTitle}
            </h2>
            <nav className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[15px]">
              {t.tocEntries.map(({ href, label, sub }) => (
                <a key={href} href={href}
                   className={`block px-3 py-2 rounded-md font-semibold text-[#0F4C81] hover:bg-sky-50 hover:text-[#2E86C1] transition-colors border border-transparent hover:border-sky-200 ${sub ? "text-sm font-normal text-slate-600 ps-7" : ""}`}>
                  {label}
                </a>
              ))}
            </nav>
          </Card>

          {/* ── Section 1: Executive Summary ─────────────────────────────── */}
          <Section id="exec-summary" icon={FileText} title={t.s1Title} backLabel={t.backToToc}>
            <p>
              {t.s1P1a} <strong>{t.s1P1b}</strong> {t.s1P1c} <strong>{t.s1P1d}</strong> {t.s1P1e} <strong>{t.s1P1f}</strong> {t.s1P1g}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 my-4">
              {t.s1Stats1.map((s, i) => <StatCard key={i} {...s} />)}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 my-4">
              {t.s1Stats2.map((s, i) => <StatCard key={i} {...s} />)}
            </div>

            <Note>{t.s1Note}</Note>

            <SubHeading>{t.s1SubSummary}</SubHeading>
            <ScrollTable>
              <THead cols={t.s1TableHdr} />
              <tbody>
                <Row cells={[bi("الضوابط الأساسية للأمن السيبراني", "Essential Cybersecurity Controls"), "ECC-2-2024", bi("108 ضوابط + 92 فرعي", "108 + 92 sub-controls"), CB("full", "75%")]} />
                <Row cells={[bi("ضوابط الأمن السيبراني للحوسبة السحابية", "Cloud Cybersecurity Controls"), "CCC-2-2024", "~85", CB("partial", "55%")]} />
                <Row cells={[bi("ضوابط الأمن السيبراني للبيانات", "Data Cybersecurity Controls"), "DCC", "~70", CB("partial", "60%")]} />
                <Row cells={[bi("ضوابط الأمن السيبراني للأنظمة الحساسة", "Critical Systems Cybersecurity Controls"), "CSCC", "~90", CB("partial", "50%")]} />
                <Row cells={[bi("ضوابط الأمن السيبراني للتقنيات التشغيلية", "OT Cybersecurity Controls"), "OTCC", "~100", CB("gap", "35%")]} />
                <Row cells={[bi("ضوابط الأمن السيبراني للعمل عن بعد", "Telework Cybersecurity Controls"), "TCC", "~55", CB("full", "70%")]} />
                <Row cells={[bi("ضوابط مراكز عمليات الأمن السيبراني المُدارة", "Managed SOC Controls"), "OSMACC", "~60", CB("partial", "45%")]} />
                <Row cells={[bi("ضوابط الأمن السيبراني للبنى التحتية الوطنية الحرجة", "National Critical Infrastructure Controls"), "NCNICC", "~80", CB("gap", "40%")]} />
              </tbody>
            </ScrollTable>
          </Section>

          {/* ── Section 2: Methodology ───────────────────────────────────── */}
          <Section id="methodology" icon={Target} title={t.s2Title} backLabel={t.backToToc}>
            <SubHeading>{t.s2Sub1}</SubHeading>
            <p>{t.s2P1}</p>
            <ul className="list-disc ps-6 space-y-1.5">
              <li>
                <strong>{t.s2ISO}</strong> {t.s2ISODesc}
                <ul className="list-[circle] ps-6 mt-1 space-y-0.5 text-slate-600">
                  {t.s2ISOItems.map((it, i) => <li key={i}>{it}</li>)}
                </ul>
              </li>
              <li><strong>{t.s2NCA}</strong> {t.s2NCADesc}</li>
            </ul>

            <SubHeading>{t.s2Sub2}</SubHeading>
            <ScrollTable>
              <THead cols={t.s2CovHdr} />
              <tbody>
                <Row cells={[CB("full"),     t.s2CovRows[0], "🟢"]} />
                <Row cells={[CB("partial"),  t.s2CovRows[1], "🟡"]} />
                <Row cells={[CB("gap"),      t.s2CovRows[2], "🔴"]} />
              </tbody>
            </ScrollTable>
          </Section>

          {/* ── Section 3: Intersection ──────────────────────────────────── */}
          <Section id="intersection" icon={Layers} title={t.s3Title} backLabel={t.backToToc}>

            <SubHeading id="int-ecc">{t.s3ECCSub}</SubHeading>

            {/* Component 1 */}
            <MiniHeading>{t.s3ECCComp1}</MiniHeading>
            <ScrollTable>
              <THead cols={t.s3ECCHdr5} />
              <tbody>
                <GroupRow span={5}>{bi("١-١ إستراتيجية الأمن السيبراني (Cybersecurity Strategy)", "1-1 Cybersecurity Strategy")}</GroupRow>
                <Row cells={["1-1-1", CL("1-1-1","تحديد وتوثيق واعتماد إستراتيجية الأمن السيبراني", "Define, document and approve the cybersecurity strategy"), "A.5.1", "Policies for information security", CB("partial")]} />
                <Row cells={["1-1-2", CL("1-1-2","تنفيذ خطة عمل لتطبيق إستراتيجية الأمن السيبراني", "Implement an action plan for the cybersecurity strategy"), "A.5.1", "Policies for information security", CB("partial")]} />
                <Row cells={["1-1-3", CL("1-1-3","مراجعة إستراتيجية الأمن السيبراني دورياً", "Periodically review the cybersecurity strategy"), "A.5.1", "Policies for information security", CB("partial")]} />

                <GroupRow span={5}>{bi("١-٢ إدارة الأمن السيبراني (Cybersecurity Management)", "1-2 Cybersecurity Management")}</GroupRow>
                <Row cells={["1-2-1", CL("1-2-1","إنشاء إدارة معنية بالأمن السيبراني مستقلة عن IT", "Establish a cybersecurity department independent of IT"), "A.5.2", "Information security roles and responsibilities", CB("partial")]} />
                <Row cells={["1-2-2", bi("شغل وظائف الأمن السيبراني من مواطنين متفرغين", "Staff cybersecurity roles with full-time Saudi nationals"), "-", t.noISOSovereign, CB("gap")]} />
                <Row cells={["1-2-3", CL("1-2-3","إنشاء لجنة إشرافية للأمن السيبراني", "Establish a cybersecurity oversight committee"), "A.5.2", "Information security roles and responsibilities", CB("partial")]} />

                <GroupRow span={5}>{bi("١-٣ سياسات وإجراءات الأمن السيبراني", "1-3 Cybersecurity Policies and Procedures")}</GroupRow>
                <Row cells={["1-3-1", CL("1-3-1","تحديد وتوثيق واعتماد سياسات وإجراءات الأمن السيبراني", "Define, document and approve cybersecurity policies and procedures"), "A.5.1", "Policies for information security", CB("full")]} />
                <Row cells={["1-3-2", CL("1-3-2","ضمان تطبيق السياسات والإجراءات", "Ensure policies and procedures are implemented"), "A.5.36", "Compliance with policies, rules and standards", CB("full")]} />
                <Row cells={["1-3-3", CL("1-3-3","دعم السياسات بمعايير تقنية أمنية", "Back policies with technical security standards"), "A.5.1, A.8.9", "Policies + Configuration management", CB("full")]} />
                <Row cells={["1-3-4", CL("1-3-4","مراجعة السياسات وتحديثها دورياً", "Periodically review and update policies"), "A.5.1", "Policies for information security", CB("full")]} />

                <GroupRow span={5}>{bi("١-٤ أدوار ومسؤوليات الأمن السيبراني", "1-4 Cybersecurity Roles and Responsibilities")}</GroupRow>
                <Row cells={["1-4-1", CL("1-4-1","تحديد وتوثيق الهيكل التنظيمي والأدوار والمسؤوليات", "Define and document organisational structure, roles and responsibilities"), "A.5.2", "Information security roles and responsibilities", CB("full")]} />
                <Row cells={["1-4-2", CL("1-4-2","مراجعة الأدوار والمسؤوليات دورياً", "Periodically review roles and responsibilities"), "A.5.2", "Information security roles and responsibilities", CB("full")]} />

                <GroupRow span={5}>{bi("١-٥ إدارة مخاطر الأمن السيبراني", "1-5 Cybersecurity Risk Management")}</GroupRow>
                <Row cells={["1-5-1", CL("1-5-1","تحديد وتوثيق منهجية إدارة مخاطر الأمن السيبراني", "Define and document a cybersecurity risk management methodology"), "A.5.7 (+ 6.1)", "Threat intelligence + Risk assessment", CB("full")]} />
                <Row cells={["1-5-2", CL("1-5-2","تطبيق منهجية إدارة المخاطر", "Apply the risk management methodology"), "6.1, 8.2", "Risk assessment process", CB("full")]} />
                <Row cells={["1-5-3", CL("1-5-3","تقييم المخاطر في المشاريع والتغييرات", "Assess risks in projects and changes"), "A.5.8", "Information security in project management", CB("full")]} />
                <Row cells={["1-5-4", CL("1-5-4","مراجعة منهجية المخاطر دورياً", "Periodically review the risk methodology"), "8.2, 10.1", "Risk assessment + Continual improvement", CB("full")]} />

                <GroupRow span={5}>{bi("١-٦ الأمن السيبراني ضمن إدارة المشاريع", "1-6 Cybersecurity in Project Management")}</GroupRow>
                <Row cells={["1-6-1", CL("1-6-1","تضمين متطلبات الأمن السيبراني في إدارة المشاريع", "Embed cybersecurity requirements in project management"), "A.5.8", "Information security in project management", CB("full")]} />
                <Row cells={["1-6-2", CL("1-6-2","تقييم الثغرات والتحصين قبل إطلاق المشاريع", "Assess vulnerabilities and harden before project launch"), "A.8.8, A.8.9", "Technical vulnerability mgmt + Config mgmt", CB("full")]} />
                <Row cells={["1-6-3", CL("1-6-3","متطلبات التطوير الآمن للتطبيقات", "Secure application development requirements"), "A.8.25, A.8.26, A.8.27", "Secure development lifecycle", CB("full")]} />
                <Row cells={["1-6-4", CL("1-6-4","مراجعة متطلبات الأمن في المشاريع دورياً", "Periodically review security requirements in projects"), "A.5.8", "Information security in project management", CB("full")]} />

                <GroupRow span={5}>{bi("١-٧ الالتزام بالتشريعات والتنظيمات", "1-7 Compliance with Legislation and Regulations")}</GroupRow>
                <Row cells={["1-7-1", CL("1-7-1","حصر والالتزام بالمتطلبات الدولية للأمن السيبراني", "Identify and comply with international cybersecurity requirements"), "A.5.31", "Legal, statutory, regulatory and contractual requirements", CB("full")]} />

                <GroupRow span={5}>{bi("١-٨ المراجعة والتدقيق الدوري", "1-8 Periodic Review and Audit")}</GroupRow>
                <Row cells={["1-8-1", CL("1-8-1","مراجعة تطبيق الضوابط دورياً", "Periodically review controls implementation"), "A.5.35", "Independent review of information security", CB("full")]} />
                <Row cells={["1-8-2", CL("1-8-2","مراجعة مستقلة من أطراف مستقلة", "Independent review by independent parties"), "A.5.35", "Independent review of information security", CB("full")]} />
                <Row cells={["1-8-3", CL("1-8-3","توثيق نتائج المراجعة والتوصيات", "Document review findings and recommendations"), "A.5.35, 9.2", "Independent review + Internal audit", CB("full")]} />

                <GroupRow span={5}>{bi("١-٩ الأمن السيبراني المتعلق بالموارد البشرية", "1-9 Human Resources Cybersecurity")}</GroupRow>
                <Row cells={["1-9-1", CL("1-9-1","التحقق من خلفيات العاملين قبل التوظيف", "Verify employee backgrounds before hiring"), "A.6.1", "Screening", CB("full")]} />
                <Row cells={["1-9-2", CL("1-9-2","توقيع اتفاقيات عدم الإفصاح والالتزام", "Sign non-disclosure and commitment agreements"), "A.6.2, A.6.6", "Terms of employment + Confidentiality agreements", CB("full")]} />
                <Row cells={["1-9-3", bi("إجراءات عند انتهاء/إنهاء العمل", "Procedures upon termination or change of employment"), "A.6.5", "Responsibilities after termination", CB("full")]} />
                <Row cells={["1-9-4", bi("إجراءات تأديبية عند مخالفة السياسات", "Disciplinary procedures for policy violations"), "A.6.4", "Disciplinary process", CB("full")]} />

                <GroupRow span={5}>{bi("١-١٠ برنامج التوعية والتدريب", "1-10 Awareness and Training Programme")}</GroupRow>
                <Row cells={["1-10-1", bi("برنامج توعية وتدريب بالأمن السيبراني", "Cybersecurity awareness and training programme"), "A.6.3", "Information security awareness, education and training", CB("full")]} />
                <Row cells={["1-10-2", bi("تدريب متخصص للعاملين في الأمن السيبراني", "Specialised training for cybersecurity personnel"), "A.6.3", "Information security awareness, education and training", CB("partial")]} />
              </tbody>
            </ScrollTable>

            {/* Component 2 */}
            <MiniHeading>{t.s3ECCComp2}</MiniHeading>
            <ScrollTable>
              <THead cols={t.s3ECCHdr5} />
              <tbody>
                <GroupRow span={5}>{bi("٢-١ إدارة الأصول (Asset Management)", "2-1 Asset Management")}</GroupRow>
                <Row cells={["2-1-1", CL("2-1-1","تحديد وتوثيق جرد الأصول المعلوماتية والتقنية", "Identify and document an inventory of information and technology assets"), "A.5.9", "Inventory of information and other associated assets", CB("full")]} />
                <Row cells={["2-1-2", CL("2-1-2","تصنيف الأصول وتحديد مالكيها", "Classify assets and assign owners"), "A.5.9, A.5.10, A.5.12", "Inventory + Acceptable use + Classification", CB("full")]} />
                <Row cells={["2-1-3", CL("2-1-3","مراجعة جرد الأصول دورياً", "Periodically review the asset inventory"), "A.5.9", "Inventory of information and other associated assets", CB("full")]} />

                <GroupRow span={5}>{bi("٢-٢ إدارة هويات الدخول والصلاحيات (IAM)", "2-2 Identity and Access Management (IAM)")}</GroupRow>
                <Row cells={["2-2-1", CL("2-2-1","سياسة إدارة الهويات والصلاحيات", "Identity and access management policy"), "A.5.15", "Access control", CB("full")]} />
                <Row cells={["2-2-2", CL("2-2-2","تحديد الصلاحيات بناءً على مبدأ الحاجة للمعرفة", "Define access rights based on need-to-know principle"), "A.5.15, A.5.16", "Access control + Identity management", CB("full")]} />
                <Row cells={["2-2-3", CL("2-2-3","إدارة الحسابات المميزة (Privileged Access)", "Manage privileged access accounts"), "A.8.2", "Privileged access rights", CB("full")]} />
                <Row cells={["2-2-4", CL("2-2-4","المصادقة متعددة العوامل (MFA)", "Multi-factor authentication (MFA)"), "A.8.5", "Secure authentication", CB("partial")]} />
                <Row cells={["2-2-5", CL("2-2-5","مراجعة الصلاحيات دورياً", "Periodically review access rights"), "A.5.18", "Access rights", CB("full")]} />

                <GroupRow span={5}>{bi("٢-٣ حماية الأنظمة وأجهزة معالجة المعلومات", "2-3 System and Information Processing Device Protection")}</GroupRow>
                <Row cells={["2-3-1", CL("2-3-1","التحصين الأمني للأنظمة (Hardening)", "System hardening"), "A.8.9", "Configuration management", CB("full")]} />
                <Row cells={["2-3-2", CL("2-3-2","إدارة التحديثات والتصحيحات الأمنية", "Manage security updates and patches"), "A.8.8", "Management of technical vulnerabilities", CB("full")]} />
                <Row cells={["2-3-3", CL("2-3-3","حماية من البرامج الضارة (Antimalware)", "Malware protection"), "A.8.7", "Protection against malware", CB("full")]} />
                <Row cells={["2-3-4", bi("إدارة التغييرات على الأنظمة", "System change management"), "A.8.32", "Change management", CB("full")]} />

                <GroupRow span={5}>{bi("٢-٤ حماية البريد الإلكتروني", "2-4 Email Security")}</GroupRow>
                <Row cells={["2-4-1", CL("2-4-1","حماية البريد الإلكتروني (SPF, DKIM, DMARC)", "Email security (SPF, DKIM, DMARC)"), "A.8.7", "Protection against malware (partial)", CB("partial")]} />

                <GroupRow span={5}>{bi("٢-٥ إدارة أمن الشبكات", "2-5 Network Security Management")}</GroupRow>
                <Row cells={["2-5-1", CL("2-5-1","حماية الشبكات وتجزئتها", "Network protection and segmentation"), "A.8.20, A.8.22", "Networks security + Segregation of networks", CB("full")]} />
                <Row cells={["2-5-2", CL("2-5-2","مراقبة حركة الشبكات", "Monitor network traffic"), "A.8.16", "Monitoring activities", CB("full")]} />
                <Row cells={["2-5-3", CL("2-5-3","حماية الشبكات اللاسلكية", "Wireless network security"), "A.8.20", "Networks security", CB("partial")]} />

                <GroupRow span={5}>{bi("٢-٦ أمن الأجهزة المحمولة", "2-6 Mobile Device Security")}</GroupRow>
                <Row cells={["2-6-1", CL("2-6-1","سياسة أمن الأجهزة المحمولة", "Mobile device security policy"), "A.8.1", "User endpoint devices", CB("full")]} />

                <GroupRow span={5}>{bi("٢-٧ حماية البيانات والمعلومات", "2-7 Data and Information Protection")}</GroupRow>
                <Row cells={["2-7-1", CL("2-7-1","تصنيف البيانات وحمايتها", "Classify and protect data"), "A.5.12, A.5.13", "Classification + Labelling", CB("full")]} />
                <Row cells={["2-7-2", CL("2-7-2","حماية البيانات من التسرب (DLP)", "Data leakage prevention (DLP)"), "A.8.12", "Data leakage prevention", CB("full")]} />
                <Row cells={["2-7-3", CL("2-7-3","إتلاف البيانات بشكل آمن", "Secure data disposal"), "A.8.10", "Information deletion", CB("full")]} />

                <GroupRow span={5}>{bi("٢-٨ التشفير (Cryptography)", "2-8 Cryptography")}</GroupRow>
                <Row cells={["2-8-1", CL("2-8-1","سياسة استخدام التشفير وإدارة المفاتيح", "Cryptography usage and key management policy"), "A.8.24", "Use of cryptography", CB("full")]} />

                <GroupRow span={5}>{bi("٢-٩ إدارة النسخ الاحتياطية", "2-9 Backup Management")}</GroupRow>
                <Row cells={["2-9-1", CL("2-9-1","سياسة النسخ الاحتياطي والاسترجاع", "Backup and recovery policy"), "A.8.13", "Information backup", CB("full")]} />

                <GroupRow span={5}>{bi("٢-١٠ إدارة الثغرات", "2-10 Vulnerability Management")}</GroupRow>
                <Row cells={["2-10-1", CL("2-10-1","اكتشاف الثغرات ومعالجتها", "Discover and remediate vulnerabilities"), "A.8.8", "Management of technical vulnerabilities", CB("full")]} />

                <GroupRow span={5}>{bi("٢-١١ اختبار الاختراق", "2-11 Penetration Testing")}</GroupRow>
                <Row cells={["2-11-1", CL("2-11-1","إجراء اختبارات اختراق دورية", "Conduct periodic penetration tests"), "A.8.34 (+ A.8.8)", "Protection of info systems during audit testing", CB("partial")]} />

                <GroupRow span={5}>{bi("٢-١٢ إدارة سجلات الأحداث ومراقبة الأمن السيبراني", "2-12 Event Logging and Security Monitoring")}</GroupRow>
                <Row cells={["2-12-1", CL("2-12-1","تفعيل وحماية سجلات الأحداث", "Enable and protect event logs"), "A.8.15", "Logging", CB("full")]} />
                <Row cells={["2-12-2", CL("2-12-2","مراقبة الأحداث الأمنية (SOC)", "Monitor security events (SOC)"), "A.8.16", "Monitoring activities", CB("partial")]} />
                <Row cells={["2-12-3", CL("2-12-3","ربط وتحليل الأحداث (SIEM)", "Correlate and analyse events (SIEM)"), "A.8.16", "Monitoring activities", CB("partial")]} />

                <GroupRow span={5}>{bi("٢-١٣ إدارة حوادث وتهديدات الأمن السيبراني", "2-13 Cybersecurity Incident and Threat Management")}</GroupRow>
                <Row cells={["2-13-1", CL("2-13-1","خطة الاستجابة للحوادث", "Incident response plan"), "A.5.24, A.5.25, A.5.26", "Incident management planning + Assessment + Response", CB("full")]} />
                <Row cells={["2-13-2", bi("الإبلاغ عن الحوادث للهيئة", "Report incidents to NCA"), "-", t.noISORegional, CB("gap")]} />
                <Row cells={["2-13-3", bi("الاستخبارات السيبرانية (Threat Intelligence)", "Threat intelligence"), "A.5.7", "Threat intelligence", CB("full")]} />

                <GroupRow span={5}>{bi("٢-١٤ الأمن المادي", "2-14 Physical Security")}</GroupRow>
                <Row cells={["2-14-1", CL("2-14-1","حماية مادية لمرافق معالجة المعلومات", "Physical protection of information processing facilities"), "A.7.1-A.7.14", "Physical security controls", CB("full")]} />

                <GroupRow span={5}>{bi("٢-١٥ حماية تطبيقات الويب", "2-15 Web Application Security")}</GroupRow>
                <Row cells={["2-15-1", CL("2-15-1","حماية تطبيقات الويب (WAF, OWASP)", "Web application security (WAF, OWASP)"), "A.8.26", "Application security requirements", CB("partial")]} />
              </tbody>
            </ScrollTable>

            {/* Component 3 */}
            <MiniHeading>{t.s3ECCComp3}</MiniHeading>
            <ScrollTable>
              <THead cols={t.s3ECCHdr5} />
              <tbody>
                <GroupRow span={5}>{bi("٣-١ صمود الأمن السيبراني في إدارة استمرارية الأعمال", "3-1 Cybersecurity Resilience in Business Continuity")}</GroupRow>
                <Row cells={["3-1-1", bi("خطة استمرارية الأعمال والتعافي من الكوارث", "Business continuity and disaster recovery plan"), "A.5.29, A.5.30", "ICT readiness for business continuity + BC planning", CB("full")]} />
                <Row cells={["3-1-2", bi("اختبار خطط الاستمرارية دورياً", "Periodically test continuity plans"), "A.5.29", "ICT readiness for business continuity", CB("full")]} />
                <Row cells={["3-1-3", bi("تحديد خدمات تقنية المعلومات الحرجة", "Identify critical IT services"), "A.8.14", "Redundancy of information processing facilities", CB("partial")]} />
              </tbody>
            </ScrollTable>

            {/* Component 4 */}
            <MiniHeading>{t.s3ECCComp4}</MiniHeading>
            <ScrollTable>
              <THead cols={t.s3ECCHdr5} />
              <tbody>
                <GroupRow span={5}>{bi("٤-١ الأمن السيبراني المتعلق بالأطراف الخارجية", "4-1 Third-Party Cybersecurity")}</GroupRow>
                <Row cells={["4-1-1", bi("سياسة أمن الأطراف الخارجية", "Third-party security policy"), "A.5.19, A.5.20, A.5.21", "Supplier relationships security", CB("full")]} />
                <Row cells={["4-1-2", bi("تضمين متطلبات الأمن في العقود", "Embed security requirements in contracts"), "A.5.20", "Addressing security within supplier agreements", CB("full")]} />
                <Row cells={["4-1-3", bi("مراقبة ومراجعة أداء الأطراف الخارجية", "Monitor and review third-party performance"), "A.5.22", "Monitoring, review and change management of supplier services", CB("full")]} />
                <GroupRow span={5}>{bi("٤-٢ الأمن السيبراني للحوسبة السحابية والاستضافة", "4-2 Cloud and Hosting Security")}</GroupRow>
                <Row cells={["4-2-1", bi("سياسة الحوسبة السحابية الأمنية", "Cloud security policy"), "A.5.23", "Information security for use of cloud services", CB("partial")]} />
                <Row cells={["4-2-2", bi("تصنيف البيانات قبل النقل للسحابة", "Classify data before migration to cloud"), "A.5.12, A.5.23", "Classification + Cloud services", CB("partial")]} />
                <Row cells={["4-2-3", bi("استضافة البيانات داخل المملكة (Data Residency)", "Host data within the Kingdom (Data Residency)"), "-", t.noISOSovereign, CB("gap")]} />
              </tbody>
            </ScrollTable>

            {/* CCC */}
            <SubHeading id="int-ccc">{t.s3CCCSub}</SubHeading>
            <ScrollTable>
              <THead cols={t.s3CCCHdr} />
              <tbody>
                {([
                  ["CCC 1-1", bi("إستراتيجية الأمن السيبراني للحوسبة السحابية", "Cloud cybersecurity strategy"), "A.5.1, A.5.23", "Policies + Cloud services", "partial"],
                  ["CCC 1-2", bi("إدارة الأمن السيبراني لمقدمي خدمات السحابة", "Cybersecurity management of cloud service providers"), "A.5.19-A.5.22", "Supplier security management", "partial"],
                  ["CCC 1-3", bi("سياسات وإجراءات أمن السحابة", "Cloud security policies and procedures"), "A.5.1", "Policies for information security", "partial"],
                  ["CCC 2-1", bi("إدارة أصول الحوسبة السحابية", "Cloud asset management"), "A.5.9", "Inventory of assets", "partial"],
                  ["CCC 2-2", bi("إدارة الهويات والصلاحيات (Cloud IAM)", "Cloud identity and access management (IAM)"), "A.5.15, A.8.2, A.8.5", "Access control + Privileged access + Authentication", "partial"],
                  ["CCC 2-3", bi("حماية الأنظمة السحابية وتحصينها", "Cloud system hardening and protection"), "A.8.9", "Configuration management", "partial"],
                  ["CCC 2-4", bi("حماية الشبكات السحابية (Virtual Networks)", "Cloud virtual network security"), "A.8.20, A.8.22", "Network security + Segregation", "partial"],
                  ["CCC 2-5", bi("حماية البيانات في السحابة والتشفير", "Cloud data protection and encryption"), "A.8.24, A.8.12", "Cryptography + DLP", "partial"],
                  ["CCC 2-6", bi("حماية الحاويات (Containers) وServerless", "Containers and serverless security"), "-", t.noDirectEquiv, "gap"],
                  ["CCC 2-7", bi("سجلات أحداث السحابة ومراقبتها", "Cloud event logging and monitoring"), "A.8.15, A.8.16", "Logging + Monitoring", "partial"],
                  ["CCC 3-1", bi("إدارة حوادث السحابة والتعافي", "Cloud incident management and recovery"), "A.5.24-A.5.26, A.5.29", "Incident management + BC", "partial"],
                  ["CCC 4-1", bi("أمن واجهات التطبيقات السحابية (APIs)", "Cloud API security"), "A.8.26", "Application security requirements", "partial"],
                  ["CCC 4-2", bi("متطلبات توطين البيانات (Data Localization)", "Data localisation requirements"), "-", t.noISOSovereign, "gap"],
                  ["CCC 4-3", bi("الامتثال والتدقيق لمقدمي الخدمات السحابية", "Compliance and audit of cloud service providers"), "A.5.22", "Monitoring of supplier services", "partial"],
                ] as [string, string, string, string, string][]).map(([a, b, c, d, lvl], i) => (
                  <Row key={i} cells={[a, b, c, d, CB(lvl as Coverage)]} />
                ))}
              </tbody>
            </ScrollTable>

            {/* DCC */}
            <SubHeading id="int-dcc">{t.s3DCCSub}</SubHeading>
            <ScrollTable>
              <THead cols={t.s3DCCHdr} />
              <tbody>
                {([
                  ["DCC 1-1", bi("حوكمة البيانات وسياسة تصنيفها", "Data governance and classification policy"), "A.5.12, A.5.13", "Classification + Labelling", "full"],
                  ["DCC 1-2", bi("أدوار ومسؤوليات حماية البيانات", "Data protection roles and responsibilities"), "A.5.2", "Roles and responsibilities", "full"],
                  ["DCC 2-1", bi("حماية البيانات أثناء الإنشاء والجمع", "Protect data during creation and collection"), "A.5.14", "Information transfer", "partial"],
                  ["DCC 2-2", bi("حماية البيانات أثناء التخزين", "Protect data at rest"), "A.8.24, A.8.10", "Cryptography + Information deletion", "partial"],
                  ["DCC 2-3", bi("حماية البيانات أثناء المعالجة", "Protect data during processing"), "A.8.11", "Data masking", "partial"],
                  ["DCC 2-4", bi("حماية البيانات أثناء النقل والمشاركة", "Protect data in transit and sharing"), "A.5.14, A.8.24", "Information transfer + Cryptography", "full"],
                  ["DCC 2-5", bi("حماية البيانات أثناء الإتلاف", "Protect data during disposal"), "A.8.10", "Information deletion", "full"],
                  ["DCC 2-6", bi("منع تسرب البيانات (DLP)", "Data leakage prevention (DLP)"), "A.8.12", "Data leakage prevention", "full"],
                  ["DCC 2-7", bi("إخفاء هوية البيانات (Anonymization/Pseudonymization)", "Data anonymisation/pseudonymisation"), "A.8.11", "Data masking", "partial"],
                  ["DCC 3-1", bi("متطلبات توطين البيانات الوطنية", "National data localisation requirements"), "-", t.noISOEquiv, "gap"],
                  ["DCC 3-2", bi("ضوابط نقل البيانات عبر الحدود", "Cross-border data transfer controls"), "-", bi("لا يوجد مقابل (قد يُفهم ضمنياً من A.5.31)", "No equivalent (implicitly covered by A.5.31)"), "gap"],
                  ["DCC 3-3", bi("متطلبات خاصة بالبيانات الحكومية الحساسة", "Requirements specific to sensitive government data"), "-", t.noISONational, "gap"],
                ] as [string, string, string, string, string][]).map(([a, b, c, d, lvl], i) => (
                  <Row key={i} cells={[a, b, c, d, CB(lvl as Coverage)]} />
                ))}
              </tbody>
            </ScrollTable>

            {/* Other documents */}
            <SubHeading id="int-other">{t.s3OtherSub}</SubHeading>

            <MiniHeading>{t.s3CSCCMini}</MiniHeading>
            <ScrollTable>
              <THead cols={t.s3Other4Hdr} />
              <tbody>
                {([
                  [bi("CSCC - الحوكمة", "CSCC - Governance"), bi("حوكمة الأمن السيبراني للأنظمة الحساسة", "Cybersecurity governance for critical systems"), "A.5.1, A.5.2", "partial"],
                  [bi("CSCC - التصنيف", "CSCC - Classification"), bi("تصنيف الأنظمة حسب الحساسية والأهمية", "Classify systems by sensitivity and criticality"), "A.5.12", "partial"],
                  [bi("CSCC - العزل", "CSCC - Isolation"), bi("عزل الأنظمة الحساسة (Air-gap / Isolation)", "Isolate critical systems (Air-gap / Isolation)"), "A.8.22", "partial"],
                  [bi("CSCC - الوصول", "CSCC - Access"), bi("ضوابط وصول مشددة للأنظمة الحساسة", "Strict access controls for critical systems"), "A.8.2, A.8.5", "partial"],
                  [bi("CSCC - المراقبة", "CSCC - Monitoring"), bi("مراقبة مستمرة ٢٤/٧ للأنظمة الحساسة", "Continuous 24/7 monitoring of critical systems"), "A.8.16", "partial"],
                  [bi("CSCC - الاستجابة", "CSCC - Response"), bi("استجابة سريعة وإبلاغ فوري للهيئة", "Rapid response and immediate NCA notification"), "A.5.24-A.5.26", "partial"],
                ] as [string, string, string, string][]).map(([a, b, c, lvl], i) => (
                  <Row key={i} cells={[a, b, c, CB(lvl as Coverage)]} />
                ))}
              </tbody>
            </ScrollTable>

            <MiniHeading>{t.s3OTCCMini}</MiniHeading>
            <ScrollTable>
              <THead cols={t.s3OTCCHdr} />
              <tbody>
                {([
                  [bi("OTCC - الحوكمة", "OTCC - Governance"), bi("حوكمة أمن OT/ICS منفصلة عن IT", "OT/ICS security governance separate from IT"), "A.5.1, A.5.2", "partial"],
                  [bi("OTCC - الجرد", "OTCC - Inventory"), bi("جرد أصول التقنيات التشغيلية (SCADA, PLC, etc.)", "OT asset inventory (SCADA, PLC, etc.)"), "A.5.9", "partial"],
                  [bi("OTCC - العزل", "OTCC - Isolation"), bi("عزل شبكات OT عن IT (DMZ صناعي)", "Isolate OT networks from IT (Industrial DMZ)"), "A.8.22", "partial"],
                  [bi("OTCC - الوصول عن بعد", "OTCC - Remote Access"), bi("ضوابط الوصول عن بعد لأنظمة OT", "Remote access controls for OT systems"), "A.8.5", "partial"],
                  [bi("OTCC - البروتوكولات", "OTCC - Protocols"), bi("حماية بروتوكولات OT (Modbus, DNP3, etc.)", "OT protocol security (Modbus, DNP3, etc.)"), "-", "gap"],
                  [bi("OTCC - السلامة", "OTCC - Safety"), bi("أنظمة السلامة الوظيفية (SIS) والحماية", "Functional safety systems (SIS) and protection"), "-", "gap"],
                  [bi("OTCC - الاستمرارية", "OTCC - Continuity"), bi("استمرارية العمليات التشغيلية والصناعية", "Operational and industrial continuity"), "A.5.29", "partial"],
                ] as [string, string, string, string][]).map(([a, b, c, lvl], i) => (
                  <Row key={i} cells={[a, b, c, CB(lvl as Coverage)]} />
                ))}
              </tbody>
            </ScrollTable>

            <MiniHeading>{t.s3TCCMini}</MiniHeading>
            <ScrollTable>
              <THead cols={t.s3TCCHdr} />
              <tbody>
                {([
                  [bi("TCC - السياسة", "TCC - Policy"), bi("سياسة العمل عن بعد الأمنية", "Remote work security policy"), "A.6.7", "full"],
                  [bi("TCC - VPN", "TCC - VPN"), bi("استخدام VPN مشفر", "Use of encrypted VPN"), "A.8.24, A.6.7", "full"],
                  [bi("TCC - الأجهزة", "TCC - Devices"), bi("حماية أجهزة العمل عن بعد", "Protect remote work devices"), "A.8.1", "full"],
                  [bi("TCC - MFA", "TCC - MFA"), bi("المصادقة متعددة العوامل للوصول عن بعد", "MFA for remote access"), "A.8.5", "full"],
                  [bi("TCC - التخزين", "TCC - Storage"), bi("منع تخزين البيانات محلياً على الأجهزة الشخصية", "Prevent local storage on personal devices"), "A.8.1", "partial"],
                ] as [string, string, string, string][]).map(([a, b, c, lvl], i) => (
                  <Row key={i} cells={[a, b, c, CB(lvl as Coverage)]} />
                ))}
              </tbody>
            </ScrollTable>

            <MiniHeading>{t.s3OSMACCMini}</MiniHeading>
            <ScrollTable>
              <THead cols={t.s3OSMACCHdr} />
              <tbody>
                {([
                  [bi("OSMACC - الترخيص", "OSMACC - Licensing"), bi("ترخيص مراكز SOC المُدارة من الهيئة", "NCA licensing for managed SOC centres"), "-", "gap"],
                  [bi("OSMACC - الكوادر", "OSMACC - Personnel"), bi("متطلبات الكوادر الوطنية المؤهلة", "Qualified national personnel requirements"), "-", "gap"],
                  [bi("OSMACC - المراقبة", "OSMACC - Monitoring"), bi("قدرات المراقبة والرصد والاستجابة", "Monitoring, detection and response capabilities"), "A.8.16, A.5.24", "partial"],
                  [bi("OSMACC - الإبلاغ", "OSMACC - Reporting"), bi("الإبلاغ عن الحوادث للهيئة خلال مدة محددة", "Report incidents to NCA within a defined timeframe"), "-", "gap"],
                  [bi("OSMACC - السرية", "OSMACC - Confidentiality"), bi("حماية بيانات العملاء والسرية", "Client data and confidentiality protection"), "A.5.34, A.6.6", "partial"],
                ] as [string, string, string, string][]).map(([a, b, c, lvl], i) => (
                  <Row key={i} cells={[a, b, c, CB(lvl as Coverage)]} />
                ))}
              </tbody>
            </ScrollTable>

            <MiniHeading>{t.s3NCNICCMini}</MiniHeading>
            <ScrollTable>
              <THead cols={t.s3NCNICCHdr} />
              <tbody>
                {([
                  [bi("NCNICC - الحوكمة", "NCNICC - Governance"), bi("حوكمة أمن البنى التحتية الحرجة", "Critical infrastructure security governance"), "A.5.1, A.5.2", "partial"],
                  [bi("NCNICC - التنسيق", "NCNICC - Coordination"), bi("التنسيق مع الهيئة والجهات الوطنية", "Coordination with NCA and national agencies"), "-", "gap"],
                  [bi("NCNICC - المرونة", "NCNICC - Resilience"), bi("متطلبات المرونة والصمود العالية", "High resilience and robustness requirements"), "A.5.29, A.5.30", "partial"],
                  [bi("NCNICC - الإبلاغ", "NCNICC - Reporting"), bi("الإبلاغ الفوري عن الحوادث (ساعة واحدة)", "Immediate incident reporting (within one hour)"), "-", "gap"],
                  [bi("NCNICC - التمارين", "NCNICC - Exercises"), bi("المشاركة في التمارين السيبرانية الوطنية", "Participate in national cyber exercises"), "-", "gap"],
                  [bi("NCNICC - التقييم", "NCNICC - Assessment"), bi("تقييم دوري من الهيئة والتدقيق", "Periodic NCA assessment and audit"), "A.5.35", "partial"],
                ] as [string, string, string, string][]).map(([a, b, c, lvl], i) => (
                  <Row key={i} cells={[a, b, c, CB(lvl as Coverage)]} />
                ))}
              </tbody>
            </ScrollTable>
          </Section>

          {/* ── Section 4: NCA Gaps ──────────────────────────────────────── */}
          <Section id="nca-gaps" icon={ShieldCheck} title={t.s4Title} backLabel={t.backToToc}>
            <Note>{t.s4Note}</Note>

            <SubHeading>{t.s4Sub1}</SubHeading>
            <ScrollTable>
              <THead cols={t.s4Hdr3} />
              <tbody>
                {([
                  ["ECC 1-2-2",  bi("شغل وظائف الأمن السيبراني من مواطنين سعوديين متفرغين", "Staff cybersecurity roles with full-time Saudi nationals"), bi("متطلب سيادي لا نظير له في ISO. يتطلب خطة توطين وتأهيل كوادر وطنية.", "A sovereign requirement with no ISO equivalent. Requires a nationalisation plan and qualification of national personnel.")],
                  ["ECC 4-2-3",  bi("استضافة البيانات داخل المملكة (Data Residency)", "Host data within the Kingdom (Data Residency)"), bi("يتطلب ضمان تخزين ومعالجة البيانات داخل الحدود السعودية.", "Requires ensuring data is stored and processed within Saudi borders.")],
                  ["CCC 4-2",    bi("توطين البيانات في السحابة (Data Localization)", "Cloud data localisation (Data Localization)"), bi("يشمل متطلبات محددة لمقدمي خدمات السحابة بشأن مواقع مراكز البيانات.", "Includes specific requirements for cloud providers regarding data centre locations.")],
                  ["DCC 3-1/3-2",bi("توطين البيانات الوطنية ونقلها عبر الحدود", "National data localisation and cross-border transfer"), bi("قيود صارمة على نقل البيانات الحكومية والحساسة خارج المملكة.", "Strict restrictions on transferring government and sensitive data outside the Kingdom.")],
                  ["DCC 3-3",    bi("متطلبات البيانات الحكومية الحساسة", "Requirements for sensitive government data"), bi("تصنيف وحماية إضافية للبيانات الحكومية تتجاوز ISO.", "Additional classification and protection of government data beyond ISO.")],
                  ["OSMACC",     bi("متطلبات الكوادر الوطنية في مراكز SOC", "National personnel requirements in SOC centres"), bi("نسب محددة للتوطين في المناصب الفنية والإدارية.", "Specific nationalisation quotas for technical and managerial positions.")],
                ]).map((cells, i) => <Row key={i} cells={cells} />)}
              </tbody>
            </ScrollTable>

            <SubHeading>{t.s4Sub2}</SubHeading>
            <ScrollTable>
              <THead cols={t.s4Hdr3} />
              <tbody>
                {([
                  ["ECC 2-13-2", bi("الإبلاغ عن الحوادث للهيئة الوطنية", "Report incidents to the National Authority"), bi("إبلاغ إلزامي خلال مدد محددة (1-72 ساعة حسب الخطورة).", "Mandatory reporting within defined timeframes (1–72 hours depending on severity).")],
                  ["NCNICC",     bi("الإبلاغ الفوري عن حوادث البنى الحرجة", "Immediate reporting of critical infrastructure incidents"), bi("إبلاغ خلال ساعة واحدة للحوادث الحرجة.", "Report within one hour for critical incidents.")],
                  ["NCNICC",     bi("المشاركة في التمارين السيبرانية الوطنية", "Participate in national cyber exercises"), bi("المشاركة الإلزامية في تمارين الهيئة.", "Mandatory participation in NCA exercises.")],
                  ["NCNICC",     bi("التنسيق مع الجهات الوطنية", "Coordination with national agencies"), bi("آليات تنسيق مع الهيئة وCERT الوطني.", "Coordination mechanisms with NCA and the national CERT.")],
                  ["OSMACC",     bi("ترخيص مراكز SOC من الهيئة", "NCA licensing for SOC centres"), bi("الحصول على ترخيص رسمي لتشغيل مراكز SOC المُدارة.", "Obtain official licence to operate managed SOC centres.")],
                  ["OSMACC",     bi("الإبلاغ عن الحوادث المكتشفة", "Report discovered incidents"), bi("إبلاغ الهيئة عن الحوادث المكتشفة خلال مدة محددة.", "Notify NCA of discovered incidents within a defined timeframe.")],
                ]).map((cells, i) => <Row key={i} cells={cells} />)}
              </tbody>
            </ScrollTable>

            <SubHeading>{t.s4Sub3}</SubHeading>
            <ScrollTable>
              <THead cols={t.s4Hdr2} />
              <tbody>
                {([
                  [bi("حماية بروتوكولات OT", "OT Protocol Security"), bi("متطلبات خاصة بحماية بروتوكولات مثل Modbus, DNP3, OPC UA, BACnet وهي خارج نطاق ISO تماماً.", "Requirements specific to securing protocols such as Modbus, DNP3, OPC UA, BACnet — entirely outside ISO scope.")],
                  [bi("أنظمة السلامة الوظيفية (SIS)", "Functional Safety Systems (SIS)"), bi("حماية أنظمة Safety Instrumented Systems وفصلها عن أنظمة التحكم.", "Secure and segregate Safety Instrumented Systems from control systems.")],
                  [bi("أمن SCADA/DCS", "SCADA/DCS Security"), bi("متطلبات متخصصة لأنظمة SCADA وDCS لا تغطيها ISO 27001.", "Specialised requirements for SCADA and DCS systems not covered by ISO 27001.")],
                  [bi("DMZ صناعي", "Industrial DMZ"), bi("إنشاء منطقة عازلة بين شبكات IT وOT بمواصفات محددة.", "Establish a demilitarised zone between IT and OT networks with defined specifications.")],
                  [bi("إدارة التصحيحات لأنظمة OT", "OT Patch Management"), bi("عملية خاصة لتصحيحات أنظمة OT تختلف عن IT بسبب متطلبات التوافر.", "Special patch process for OT systems, differing from IT due to availability requirements.")],
                  [bi("أمن الأجهزة الميدانية", "Field Device Security"), bi("حماية أجهزة مثل RTU, PLC, HMI من التلاعب.", "Protect field devices such as RTU, PLC, HMI from tampering.")],
                ]).map((cells, i) => <Row key={i} cells={cells} />)}
              </tbody>
            </ScrollTable>

            <SubHeading>{t.s4Sub4}</SubHeading>
            <ScrollTable>
              <THead cols={t.s4Hdr2} />
              <tbody>
                {([
                  [bi("أمن الحاويات (Containers)", "Container Security"), bi("متطلبات خاصة بأمن Docker, Kubernetes وبيئات containerized.", "Requirements specific to Docker, Kubernetes and containerised environment security.")],
                  [bi("أمن Serverless", "Serverless Security"), bi("ضوابط محددة لبيئات serverless computing.", "Defined controls for serverless computing environments.")],
                  [bi("مستويات مقدمي الخدمات", "Service Provider Levels"), bi("تصنيف مقدمي خدمات السحابة وفق مستويات (Level 1-4) بمتطلبات متدرجة.", "Classify cloud service providers into levels (Level 1–4) with tiered requirements.")],
                  [bi("Multi-tenancy Security", "Multi-tenancy Security"), bi("متطلبات عزل محددة بين المستأجرين في بيئات السحابة المشتركة.", "Specific isolation requirements between tenants in shared cloud environments.")],
                  [bi("Cloud Security Posture Management", "Cloud Security Posture Management"), bi("متطلبات CSPM لمراقبة الوضع الأمني المستمر للسحابة.", "CSPM requirements for continuous cloud security posture monitoring.")],
                ]).map((cells, i) => <Row key={i} cells={cells} />)}
              </tbody>
            </ScrollTable>

            <SubHeading>{t.s4Sub5}</SubHeading>
            <ScrollTable>
              <THead cols={t.s4Hdr2} />
              <tbody>
                {([
                  [bi("تصنيف حساسية الأنظمة", "System Sensitivity Classification"), bi("منهجية تصنيف خاصة بـ NCA تتجاوز تصنيف ISO.", "NCA-specific classification methodology that exceeds ISO classification.")],
                  [bi("Air-gap للأنظمة عالية الحساسية", "Air-gap for High-Sensitivity Systems"), bi("متطلبات فصل فيزيائي كامل لأنظمة محددة.", "Full physical isolation requirements for specific systems.")],
                  [bi("تقييم من الهيئة", "NCA Assessment"), bi("خضوع الأنظمة الحساسة لتقييم مباشر من الهيئة.", "Critical systems must undergo direct assessment by NCA.")],
                ]).map((cells, i) => <Row key={i} cells={cells} />)}
              </tbody>
            </ScrollTable>
          </Section>

          {/* ── Section 5: ISO Gaps ──────────────────────────────────────── */}
          <Section id="iso-gaps" icon={BookOpen} title={t.s5Title} backLabel={t.backToToc}>
            <Note>{t.s5Note}</Note>
            <ScrollTable>
              <THead cols={t.s5Hdr} />
              <tbody>
                {([
                  ["A.5.3",  "Segregation of duties",                                  bi("مُضمّن ضمنياً في NCA لكن ليس كضابط مستقل بذاته",                   "Implicitly embedded in NCA but not as a standalone control")],
                  ["A.5.4",  "Management responsibilities",                             bi("مغطى ضمنياً في حوكمة NCA لكن بدون ضابط مخصص",                     "Implicitly covered in NCA governance but without a dedicated control")],
                  ["A.5.5",  "Contact with authorities",                                bi("NCA يركز على الإبلاغ للهيئة فقط، لا يغطي التواصل مع جهات أخرى",  "NCA focuses on NCA reporting only; does not cover contact with other authorities")],
                  ["A.5.6",  "Contact with special interest groups",                    bi("غير مذكور صراحة في وثائق NCA",                                    "Not explicitly mentioned in NCA documents")],
                  ["A.5.10", "Acceptable use of information and other associated assets",bi("مغطى ضمنياً لكن ليس كضابط مستقل",                                  "Implicitly covered but not as a standalone control")],
                  ["A.5.11", "Return of assets",                                        bi("غير مذكور صراحة - مغطى جزئياً في HR",                              "Not explicitly mentioned – partially covered in HR")],
                  ["A.5.27", "Learning from information security incidents",             bi("مُشار إليه ضمنياً في إدارة الحوادث لكن ليس كضابط مستقل",           "Implicitly referenced in incident management but not as a standalone control")],
                  ["A.5.28", "Collection of evidence",                                  bi("غير مذكور صراحة في NCA كضابط مستقل",                               "Not explicitly mentioned in NCA as a standalone control")],
                  ["A.5.33", "Protection of records",                                   bi("مغطى جزئياً في DCC لكن ليس بالتحديد ISO",                          "Partially covered in DCC but not to the ISO standard")],
                  ["A.7.5",  "Protecting against physical and environmental threats",   bi("مذكور ضمنياً لكن ليس بالتفصيل الذي يقدمه ISO",                     "Mentioned implicitly but not with the detail ISO provides")],
                  ["A.8.17", "Clock synchronization",                                   bi("غير مذكور صراحة كضابط مستقل في NCA",                               "Not explicitly mentioned as a standalone control in NCA")],
                  ["A.8.23", "Web filtering",                                           bi("مغطى ضمنياً في أمن الشبكات لكن ليس كضابط مخصص",                    "Implicitly covered in network security but not as a dedicated control")],
                ]).map((cells, i) => <Row key={i} cells={cells} />)}
              </tbody>
            </ScrollTable>
            <p className="mt-3">{t.s5Conclusion}</p>
          </Section>

          {/* ── Section 6: Roadmap ───────────────────────────────────────── */}
          <Section id="roadmap" icon={Map} title={t.s6Title} backLabel={t.backToToc}>
            <p>{t.s6Intro}</p>

            {lang === "ar" ? <>
              <RoadmapStep num="١" title="تحليل الفجوات التفصيلي (شهر ١-٢)" items={[
                "تحديد وثائق NCA المطبقة على المنظمة (ECC إلزامي، والباقي حسب القطاع)",
                "مقارنة الضوابط المطبقة حالياً مع متطلبات NCA التفصيلية",
                "تحديد الفجوات وتقييم مستوى الجهد المطلوب لكل فجوة",
                "إعداد تقرير تحليل الفجوات ورفعه للإدارة العليا",
              ]} />
              <RoadmapStep num="٢" title="الحوكمة والمتطلبات التنظيمية (شهر ٢-٤)" items={[
                <><strong>إنشاء إدارة مستقلة للأمن السيبراني</strong> (منفصلة عن IT) إذا لم تكن موجودة</>,
                "تعيين لجنة إشرافية للأمن السيبراني مرتبطة بالإدارة العليا",
                "إعداد إستراتيجية أمن سيبراني مستقلة (ليس فقط سياسة أمن معلومات)",
                "مراجعة الأدوار والمسؤوليات لتتوافق مع هيكلية NCA",
              ]} />
              <RoadmapStep num="٣" title="التوطين والكوادر الوطنية (شهر ٣-٨)" items={[
                "وضع خطة لتوطين وظائف الأمن السيبراني بكوادر سعودية",
                "استقطاب وتأهيل الكفاءات الوطنية",
                "برامج تدريب متخصصة (GIAC, OSCP, CISSP, etc.)",
                "الالتزام بنسب التوطين المطلوبة حسب كل وثيقة",
              ]} />
              <RoadmapStep num="٤" title="السياسات والإجراءات الإضافية (شهر ٤-٦)" items={[
                "إعداد سياسة الإبلاغ عن الحوادث للهيئة (مع SLAs محددة)",
                "سياسة توطين البيانات واستضافتها داخل المملكة",
                "سياسة الحوسبة السحابية وفق متطلبات CCC",
                "سياسة أمن البيانات وفق متطلبات DCC",
                "تحديث سياسات الأطراف الخارجية لتشمل متطلبات NCA",
              ]} />
              <RoadmapStep num="٥" title="التنفيذ التقني (شهر ٥-١٠)" items={[
                "تطبيق ضوابط حماية البريد الإلكتروني (SPF, DKIM, DMARC) إن لم تكن مطبقة",
                "تعزيز قدرات SOC (إن وُجد) أو التعاقد مع مركز SOC مرخص",
                "تطبيق ضوابط DLP متقدمة وفق DCC",
                "ضمان استضافة البيانات داخل المملكة",
                "تطبيق ضوابط أمن الحوسبة السحابية إن كانت تُستخدم",
                "تطبيق ضوابط OT/ICS إن كانت منطبقة (OTCC)",
              ]} />
              <RoadmapStep num="٦" title="آليات الإبلاغ والتنسيق (شهر ٦-٨)" items={[
                "إنشاء آلية إبلاغ فوري عن الحوادث للهيئة",
                "التسجيل في منصة الهيئة للإبلاغ عن الحوادث",
                "تحديد فريق التنسيق مع الهيئة وCERT الوطني",
                "إعداد قوالب وإجراءات الإبلاغ",
              ]} />
              <RoadmapStep num="٧" title="التقييم والاختبار (شهر ٩-١١)" items={[
                "إجراء تقييم ذاتي باستخدام أداة الهيئة (ECC Assessment Tool)",
                "اختبارات اختراق شاملة",
                "مراجعة داخلية مستقلة للامتثال",
                "معالجة الملاحظات والفجوات المتبقية",
              ]} />
              <RoadmapStep num="٨" title="الاستعداد لتقييم الهيئة (شهر ١١-١٢)" items={[
                "مراجعة نهائية شاملة لجميع الضوابط",
                "إعداد الوثائق والأدلة لتقييم الهيئة الميداني",
                "الاستعداد للمشاركة في التمارين السيبرانية الوطنية",
                "إنشاء برنامج امتثال مستمر ودوري",
              ]} />
            </> : <>
              <RoadmapStep num="1" title="Detailed Gap Analysis (Months 1–2)" items={[
                "Identify NCA documents applicable to the organisation (ECC is mandatory; others depend on sector)",
                "Compare currently implemented controls against detailed NCA requirements",
                "Identify gaps and assess the level of effort required for each",
                "Produce a gap analysis report and present it to senior management",
              ]} />
              <RoadmapStep num="2" title="Governance and Regulatory Requirements (Months 2–4)" items={[
                <><strong>Establish an independent cybersecurity department</strong> (separate from IT) if not already in place</>,
                "Appoint a cybersecurity oversight committee linked to senior management",
                "Develop a dedicated cybersecurity strategy (not merely an information security policy)",
                "Review roles and responsibilities to align with the NCA structure",
              ]} />
              <RoadmapStep num="3" title="Nationalisation and National Personnel (Months 3–8)" items={[
                "Develop a plan to staff cybersecurity roles with Saudi nationals",
                "Attract and develop national talent",
                "Deliver specialist training programmes (GIAC, OSCP, CISSP, etc.)",
                "Comply with nationalisation quotas required by each document",
              ]} />
              <RoadmapStep num="4" title="Additional Policies and Procedures (Months 4–6)" items={[
                "Develop an incident reporting policy to NCA (with defined SLAs)",
                "Data localisation and in-Kingdom hosting policy",
                "Cloud security policy in accordance with CCC requirements",
                "Data security policy in accordance with DCC requirements",
                "Update third-party policies to incorporate NCA requirements",
              ]} />
              <RoadmapStep num="5" title="Technical Implementation (Months 5–10)" items={[
                "Implement email security controls (SPF, DKIM, DMARC) if not already in place",
                "Enhance SOC capabilities (if existing) or contract a licensed SOC centre",
                "Deploy advanced DLP controls per DCC",
                "Ensure data is hosted within the Kingdom",
                "Apply cloud security controls if cloud services are used",
                "Apply OT/ICS controls where applicable (OTCC)",
              ]} />
              <RoadmapStep num="6" title="Reporting and Coordination Mechanisms (Months 6–8)" items={[
                "Establish an immediate incident reporting mechanism to NCA",
                "Register on the NCA's incident reporting platform",
                "Identify the coordination team with NCA and the national CERT",
                "Prepare reporting templates and procedures",
              ]} />
              <RoadmapStep num="7" title="Assessment and Testing (Months 9–11)" items={[
                "Conduct a self-assessment using the NCA tool (ECC Assessment Tool)",
                "Comprehensive penetration testing",
                "Independent internal compliance review",
                "Address remaining observations and gaps",
              ]} />
              <RoadmapStep num="8" title="Readiness for NCA Assessment (Months 11–12)" items={[
                "Comprehensive final review of all controls",
                "Prepare documentation and evidence for the NCA field assessment",
                "Prepare to participate in national cyber exercises",
                "Establish a continuous and periodic compliance programme",
              ]} />
            </>}

            <Note>{t.s6Note}</Note>
          </Section>

          {/* ── Section 7: Appendix ──────────────────────────────────────── */}
          <Section id="appendix" icon={ListChecks} title={t.s7Title} backLabel={t.backToToc}>

            <SubHeading>{t.s7Sub5}</SubHeading>
            <ScrollTable>
              <THead cols={t.s7Hdr} />
              <tbody>
                {([
                  ["A.5.1",  "Policies for information security",                                  "ECC 1-1, 1-3 | CCC 1-3 | DCC 1-1 | OTCC | CSCC | TCC", "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.2",  "Information security roles and responsibilities",                    "ECC 1-2, 1-4 | CCC 1-2 | DCC 1-2",                      "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.3",  "Segregation of duties",                                             bi("ECC 1-2-1 (ضمنياً - فصل IT عن أمن سيبراني)", "ECC 1-2-1 (implicitly – separation of IT from cybersecurity)"), "implicit", bi("ضمني", "Implicit")],
                  ["A.5.4",  "Management responsibilities",                                       bi("ECC 1-2-3 (لجنة إشرافية)", "ECC 1-2-3 (oversight committee)"),  "implicit", bi("ضمني", "Implicit")],
                  ["A.5.5",  "Contact with authorities",                                          bi("ECC 2-13-2, NCNICC (إبلاغ الهيئة)", "ECC 2-13-2, NCNICC (NCA reporting)"), "partial",  bi("جزئي", "Partial")],
                  ["A.5.6",  "Contact with special interest groups",                              "-",                                                       "gap",      bi("غير مغطى", "Not Covered")],
                  ["A.5.7",  "Threat intelligence",                                               "ECC 2-13-3",                                              "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.8",  "Information security in project management",                        "ECC 1-6",                                                 "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.9",  "Inventory of information and other associated assets",              "ECC 2-1 | CCC 2-1 | OTCC",                               "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.10", "Acceptable use of information and associated assets",               bi("ECC 1-3 (ضمنياً)", "ECC 1-3 (implicitly)"),            "implicit", bi("ضمني", "Implicit")],
                  ["A.5.11", "Return of assets",                                                  bi("ECC 1-9-3 (ضمنياً)", "ECC 1-9-3 (implicitly)"),       "implicit", bi("ضمني", "Implicit")],
                  ["A.5.12", "Classification of information",                                     "ECC 2-7-1 | DCC 1-1, 2-1 | CSCC",                       "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.13", "Labelling of information",                                          "DCC 1-1",                                                 "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.14", "Information transfer",                                              "DCC 2-4 | ECC 2-8",                                       "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.15", "Access control",                                                    "ECC 2-2 | CCC 2-2 | OTCC | CSCC",                        "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.16", "Identity management",                                               "ECC 2-2-2",                                               "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.17", "Authentication information",                                        "ECC 2-2-4 (MFA)",                                         "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.18", "Access rights",                                                     "ECC 2-2-5",                                               "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.19", "Information security in supplier relationships",                    "ECC 4-1 | CCC 4-3",                                       "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.20", "Addressing information security within supplier agreements",         "ECC 4-1-2",                                               "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.21", "Managing information security in the ICT supply chain",             "ECC 4-1",                                                 "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.22", "Monitoring, review and change management of supplier services",     "ECC 4-1-3 | CCC 4-3",                                     "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.23", "Information security for use of cloud services",                   bi("ECC 4-2 | CCC (كامل)", "ECC 4-2 | CCC (full)"),         "full",     bi("مغطى بالكامل+", "Fully Covered+")],
                  ["A.5.24", "Information security incident management planning and preparation","ECC 2-13-1 | OSMACC",                                      "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.25", "Assessment and decision on information security events",            "ECC 2-13-1",                                               "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.26", "Response to information security incidents",                       "ECC 2-13-1 | NCNICC",                                      "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.27", "Learning from information security incidents",                     "-",                                                        "gap",      bi("غير مغطى صراحة", "Not Explicitly Covered")],
                  ["A.5.28", "Collection of evidence",                                           "-",                                                        "gap",      bi("غير مغطى صراحة", "Not Explicitly Covered")],
                  ["A.5.29", "Information security during disruption",                           "ECC 3-1 | NCNICC",                                         "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.30", "ICT readiness for business continuity",                            "ECC 3-1",                                                  "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.31", "Legal, statutory, regulatory and contractual requirements",        "ECC 1-7",                                                  "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.32", "Intellectual property rights",                                     bi("ECC 1-7 (ضمنياً)", "ECC 1-7 (implicitly)"),             "implicit", bi("ضمني", "Implicit")],
                  ["A.5.33", "Protection of records",                                            bi("DCC (ضمنياً)", "DCC (implicitly)"),                     "implicit", bi("ضمني", "Implicit")],
                  ["A.5.34", "Privacy and protection of PII",                                    "DCC 2-7 | PDPL compliance",                                "partial",  bi("جزئي", "Partial")],
                  ["A.5.35", "Independent review of information security",                       "ECC 1-8",                                                  "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.36", "Compliance with policies, rules and standards for info security",  "ECC 1-3-2, 1-7",                                           "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.5.37", "Documented operating procedures",                                  "ECC 1-3",                                                  "full",     bi("مغطى بالكامل", "Fully Covered")],
                ] as const).map(([a, b, c, lvl, lab], i) => (
                  <Row key={i} cells={[a, b, c, CB(lvl as Coverage, lab as string)]} />
                ))}
              </tbody>
            </ScrollTable>

            <SubHeading>{t.s7Sub6}</SubHeading>
            <ScrollTable>
              <THead cols={t.s7Hdr} />
              <tbody>
                {([
                  ["A.6.1", "Screening",                                                       "ECC 1-9-1",          "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.6.2", "Terms and conditions of employment",                              "ECC 1-9-2",          "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.6.3", "Information security awareness, education and training",          "ECC 1-10",           "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.6.4", "Disciplinary process",                                            "ECC 1-9-4",          "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.6.5", "Responsibilities after termination or change of employment",      "ECC 1-9-3",          "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.6.6", "Confidentiality or non-disclosure agreements",                    "ECC 1-9-2",          "full",     bi("مغطى بالكامل", "Fully Covered")],
                  ["A.6.7", "Remote working",                                                  bi("TCC (كامل)", "TCC (full)"), "full", bi("مغطى بالكامل+", "Fully Covered+")],
                  ["A.6.8", "Information security event reporting",                            "ECC 2-13 | OSMACC",  "full",     bi("مغطى بالكامل", "Fully Covered")],
                ] as const).map(([a, b, c, lvl, lab], i) => (
                  <Row key={i} cells={[a, b, c, CB(lvl as Coverage, lab as string)]} />
                ))}
              </tbody>
            </ScrollTable>

            <SubHeading>{t.s7Sub7}</SubHeading>
            <ScrollTable>
              <THead cols={t.s7Hdr} />
              <tbody>
                {([
                  ["A.7.1",  "Physical security perimeters",                          "ECC 2-14",           "full",     bi("مغطى", "Covered")],
                  ["A.7.2",  "Physical entry",                                         "ECC 2-14",           "full",     bi("مغطى", "Covered")],
                  ["A.7.3",  "Securing offices, rooms and facilities",                 "ECC 2-14",           "full",     bi("مغطى", "Covered")],
                  ["A.7.4",  "Physical security monitoring",                           "ECC 2-14",           "full",     bi("مغطى", "Covered")],
                  ["A.7.5",  "Protecting against physical and environmental threats",  bi("ECC 2-14 (ضمنياً)", "ECC 2-14 (implicitly)"), "implicit", bi("ضمني", "Implicit")],
                  ["A.7.6",  "Working in secure areas",                                "ECC 2-14 | CSCC",    "full",     bi("مغطى", "Covered")],
                  ["A.7.7",  "Clear desk and clear screen",                            bi("ECC 1-3 (ضمنياً)", "ECC 1-3 (implicitly)"), "implicit", bi("ضمني", "Implicit")],
                  ["A.7.8",  "Equipment siting and protection",                        "ECC 2-14",           "full",     bi("مغطى", "Covered")],
                  ["A.7.9",  "Security of assets off-premises",                        "ECC 2-6 | TCC",      "full",     bi("مغطى", "Covered")],
                  ["A.7.10", "Storage media",                                          "ECC 2-7, DCC 2-5",   "full",     bi("مغطى", "Covered")],
                  ["A.7.11", "Supporting utilities",                                   "ECC 2-14",           "implicit", bi("ضمني", "Implicit")],
                  ["A.7.12", "Cabling security",                                       "ECC 2-14",           "implicit", bi("ضمني", "Implicit")],
                  ["A.7.13", "Equipment maintenance",                                  "ECC 2-14 | OTCC",    "full",     bi("مغطى", "Covered")],
                  ["A.7.14", "Secure disposal or re-use of equipment",                 "ECC 2-7-3 | DCC 2-5","full",     bi("مغطى", "Covered")],
                ] as const).map(([a, b, c, lvl, lab], i) => (
                  <Row key={i} cells={[a, b, c, CB(lvl as Coverage, lab as string)]} />
                ))}
              </tbody>
            </ScrollTable>

            <SubHeading>{t.s7Sub8}</SubHeading>
            <ScrollTable>
              <THead cols={t.s7Hdr} />
              <tbody>
                {([
                  ["A.8.1",  "User endpoint devices",                                        "ECC 2-6 | TCC",               "full",     bi("مغطى", "Covered")],
                  ["A.8.2",  "Privileged access rights",                                     "ECC 2-2-3",                    "full",     bi("مغطى", "Covered")],
                  ["A.8.3",  "Information access restriction",                               "ECC 2-2 | DCC",                "full",     bi("مغطى", "Covered")],
                  ["A.8.4",  "Access to source code",                                        bi("ECC 1-6-3 (ضمنياً)", "ECC 1-6-3 (implicitly)"), "implicit", bi("ضمني", "Implicit")],
                  ["A.8.5",  "Secure authentication",                                        "ECC 2-2-4 | CCC 2-2 | TCC",   "full",     bi("مغطى", "Covered")],
                  ["A.8.6",  "Capacity management",                                          bi("ECC 3-1 (ضمنياً)", "ECC 3-1 (implicitly)"), "implicit", bi("ضمني", "Implicit")],
                  ["A.8.7",  "Protection against malware",                                   "ECC 2-3-3",                    "full",     bi("مغطى", "Covered")],
                  ["A.8.8",  "Management of technical vulnerabilities",                      "ECC 2-10",                     "full",     bi("مغطى", "Covered")],
                  ["A.8.9",  "Configuration management",                                     "ECC 2-3-1",                    "full",     bi("مغطى", "Covered")],
                  ["A.8.10", "Information deletion",                                         "ECC 2-7-3 | DCC 2-5",          "full",     bi("مغطى", "Covered")],
                  ["A.8.11", "Data masking",                                                 "DCC 2-3, 2-7",                 "full",     bi("مغطى", "Covered")],
                  ["A.8.12", "Data leakage prevention",                                      "ECC 2-7-2 | DCC 2-6",          "full",     bi("مغطى", "Covered")],
                  ["A.8.13", "Information backup",                                           "ECC 2-9",                      "full",     bi("مغطى", "Covered")],
                  ["A.8.14", "Redundancy of information processing facilities",              "ECC 3-1",                      "full",     bi("مغطى", "Covered")],
                  ["A.8.15", "Logging",                                                      "ECC 2-12-1 | CCC 2-7 | OSMACC","full",     bi("مغطى", "Covered")],
                  ["A.8.16", "Monitoring activities",                                        "ECC 2-12-2 | OSMACC",          "full",     bi("مغطى", "Covered")],
                  ["A.8.17", "Clock synchronization",                                        "-",                            "gap",      bi("غير مغطى صراحة", "Not Explicitly Covered")],
                  ["A.8.18", "Use of privileged utility programs",                           bi("ECC 2-2-3 (ضمنياً)", "ECC 2-2-3 (implicitly)"), "implicit", bi("ضمني", "Implicit")],
                  ["A.8.19", "Installation of software on operational systems",              "ECC 2-3-4",                    "full",     bi("مغطى", "Covered")],
                  ["A.8.20", "Networks security",                                            "ECC 2-5 | CCC 2-4 | OTCC",     "full",     bi("مغطى", "Covered")],
                  ["A.8.21", "Security of network services",                                 "ECC 2-5",                      "full",     bi("مغطى", "Covered")],
                  ["A.8.22", "Segregation of networks",                                      "ECC 2-5-1 | CCC 2-4 | OTCC",   "full",     bi("مغطى", "Covered")],
                  ["A.8.23", "Web filtering",                                                bi("ECC 2-5 (ضمنياً)", "ECC 2-5 (implicitly)"), "implicit", bi("ضمني", "Implicit")],
                  ["A.8.24", "Use of cryptography",                                         "ECC 2-8 | CCC 2-5 | DCC 2-2",  "full",     bi("مغطى", "Covered")],
                  ["A.8.25", "Secure development life cycle",                                "ECC 1-6-3",                    "full",     bi("مغطى", "Covered")],
                  ["A.8.26", "Application security requirements",                            "ECC 1-6-3, 2-15 | CCC 4-1",    "full",     bi("مغطى", "Covered")],
                  ["A.8.27", "Secure system architecture and engineering principles",        "ECC 1-6, 2-3",                 "full",     bi("مغطى", "Covered")],
                  ["A.8.28", "Secure coding",                                                "ECC 1-6-3-1",                  "full",     bi("مغطى", "Covered")],
                  ["A.8.29", "Security testing in development and acceptance",              "ECC 1-6-3-3",                  "full",     bi("مغطى", "Covered")],
                  ["A.8.30", "Outsourced development",                                       "ECC 4-1",                      "full",     bi("مغطى", "Covered")],
                  ["A.8.31", "Separation of development, test and production environments", bi("ECC 1-6 (ضمنياً)", "ECC 1-6 (implicitly)"), "implicit", bi("ضمني", "Implicit")],
                  ["A.8.32", "Change management",                                            "ECC 2-3-4",                    "full",     bi("مغطى", "Covered")],
                  ["A.8.33", "Test information",                                             bi("DCC 2-3 (ضمنياً)", "DCC 2-3 (implicitly)"), "implicit", bi("ضمني", "Implicit")],
                  ["A.8.34", "Protection of information systems during audit testing",       "ECC 2-11",                     "full",     bi("مغطى", "Covered")],
                ] as const).map(([a, b, c, lvl, lab], i) => (
                  <Row key={i} cells={[a, b, c, CB(lvl as Coverage, lab as string)]} />
                ))}
              </tbody>
            </ScrollTable>
          </Section>

          {/* Footer disclaimer */}
          <div className="text-center pt-4 pb-2 text-slate-500 text-sm leading-relaxed">
            <p className="font-semibold text-slate-600">{t.footerTitle}</p>
            <p className="mt-2 text-amber-700 font-semibold">{t.footerWarn}</p>
          </div>

        </div>

        {/* Back to top */}
        {showTop && (
          <Button
            onClick={scrollTop}
            size="icon"
            className="fixed bottom-6 left-6 z-40 rounded-full w-12 h-12 bg-[#0F4C81] hover:bg-[#2E86C1] text-white shadow-lg"
            aria-label={t.ariaBackTop}
          >
            <ArrowUp className="w-5 h-5" />
          </Button>
        )}
      </article>
    </Layout>
  );
}
