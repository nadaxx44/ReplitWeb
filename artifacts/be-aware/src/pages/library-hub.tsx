import { motion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { useLocation } from "wouter";
import {
  FileText,
  FileSpreadsheet,
  ListChecks,
  ExternalLink,
  BookMarked,
  ArrowLeft,
  Library,
} from "lucide-react";
import { Layout } from "@/components/layout";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

interface ResourceCategory {
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  examplesEn: string[];
  examplesAr: string[];
}

const CATEGORIES: ResourceCategory[] = [
  {
    icon: FileText,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
    titleEn: "PDF Documents",
    titleAr: "وثائق PDF",
    descEn: "Official reports, whitepapers, and regulatory guidelines in PDF format.",
    descAr: "تقارير رسمية وأوراق بيضاء وإرشادات تنظيمية بصيغة PDF.",
    examplesEn: ["Compliance guides", "Security policies", "Audit reports", "Regulatory frameworks"],
    examplesAr: ["أدلة الامتثال", "سياسات الأمن", "تقارير التدقيق", "الأطر التنظيمية"],
  },
  {
    icon: FileSpreadsheet,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
    titleEn: "Excel Templates",
    titleAr: "قوالب Excel",
    descEn: "Ready-to-use spreadsheet templates for risk registers, assessments, and tracking.",
    descAr: "قوالب جداول بيانات جاهزة للاستخدام في سجلات المخاطر والتقييمات والمتابعة.",
    examplesEn: ["Risk registers", "Asset inventories", "Gap analysis sheets", "Control trackers"],
    examplesAr: ["سجلات المخاطر", "جرد الأصول", "أوراق تحليل الفجوات", "متتبعات الضوابط"],
  },
  {
    icon: ListChecks,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
    titleEn: "Checklists",
    titleAr: "قوائم التحقق",
    descEn: "Structured checklists to verify security controls, hardening steps, and compliance readiness.",
    descAr: "قوائم تحقق منظمة للتحقق من ضوابط الأمن وخطوات التصليب واستعداد الامتثال.",
    examplesEn: ["Server hardening", "Incident response", "Security review checklists", "PDPL readiness"],
    examplesAr: ["تصليب الخوادم", "الاستجابة للحوادث", "قوائم مراجعة الأمن", "جاهزية نظام PDPL"],
  },
  {
    icon: ExternalLink,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
    titleEn: "External References",
    titleAr: "المراجع الخارجية",
    descEn: "Curated links to official standards bodies, regulatory authorities, and trusted cybersecurity resources.",
    descAr: "روابط منتقاة لهيئات المعايير الرسمية والجهات التنظيمية وموارد الأمن السيبراني الموثوقة.",
    examplesEn: ["NCA portal", "SAMA guidelines", "NIST resources", "ISO standards catalog"],
    examplesAr: ["بوابة الهيئة الوطنية للأمن السيبراني", "إرشادات ساما", "موارد NIST", "كتالوج معايير ISO"],
  },
  {
    icon: BookMarked,
    iconBg: "bg-cyan-50",
    iconColor: "text-cyan-700",
    titleEn: "Framework Documents",
    titleAr: "وثائق الأطر",
    descEn: "Full framework mappings and implementation guides for NCA ECC, SAMA CSF, ISO 27001, and PDPL.",
    descAr: "مخططات أطر كاملة وأدلة تنفيذية لـ NCA ECC وSAMA CSF وISO 27001 ونظام حماية البيانات الشخصية.",
    examplesEn: ["NCA ECC control mapping", "SAMA CSF implementation", "ISO 27001 annex A", "PDPL obligations guide"],
    examplesAr: ["مخطط ضوابط NCA ECC", "تنفيذ SAMA CSF", "ملحق A من ISO 27001", "دليل التزامات PDPL"],
  },
];

export default function LibraryHubPage() {
  const { language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const ar = language === "ar";

  return (
    <Layout>
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <section className="bg-white border-b border-border">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="text-center space-y-4"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-50 mb-2">
                <Library className="w-7 h-7 text-emerald-600" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold font-display text-foreground">
                {ar ? "مكتبة الأمن السيبراني" : "Cyber Library Hub"}
              </h1>
              <div className="w-24 h-1 bg-emerald-500 mx-auto rounded-full" />
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg leading-relaxed">
                {ar
                  ? "مكتبة مركزية لموارد الأمن السيبراني تشمل الأطر ومراجعات التحقق والقوالب والمواد المرجعية."
                  : "A centralized library of cybersecurity resources including frameworks, checklists, templates, and reference materials."}
              </p>
            </motion.div>
          </div>
        </section>

        {/* Categories Grid */}
        <section className="py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={stagger}
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <motion.div
                    key={cat.titleEn}
                    variants={fadeUp}
                    className="bg-white rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-200 p-6 flex flex-col gap-4"
                  >
                    {/* Icon + Title */}
                    <div className="flex items-center gap-3">
                      <div className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${cat.iconBg}`}>
                        <Icon className={`w-5 h-5 ${cat.iconColor}`} />
                      </div>
                      <h3 className={`font-bold text-base text-foreground ${isRtl ? "text-right" : "text-left"}`}>
                        {ar ? cat.titleAr : cat.titleEn}
                      </h3>
                    </div>

                    {/* Description */}
                    <p className={`text-sm text-muted-foreground leading-relaxed ${isRtl ? "text-right" : "text-left"}`}>
                      {ar ? cat.descAr : cat.descEn}
                    </p>

                    {/* Examples */}
                    <ul className={`space-y-1 mt-auto ${isRtl ? "text-right" : "text-left"}`}>
                      {(ar ? cat.examplesAr : cat.examplesEn).map((ex) => (
                        <li key={ex} className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span className={`shrink-0 w-1.5 h-1.5 rounded-full ${cat.iconColor.replace("text-", "bg-")}`} />
                          {ex}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Back to services */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="mt-12 text-center"
            >
              <button
                onClick={() => setLocation("/")}
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className={`w-4 h-4 ${!isRtl ? "rotate-180" : ""}`} />
                {ar ? "العودة إلى الصفحة الرئيسية" : "Back to Home"}
              </button>
            </motion.div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
