import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { Input } from "@/components/ui/input";
import {
  FileText, FileSpreadsheet, ListChecks, ExternalLink,
  BookMarked, ArrowLeft, ArrowRight, Library, Search, Download,
  ExternalLink as LinkIcon, BookOpen, GraduationCap, ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, HubContent } from "@/lib/api";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const CONTENT_TYPE_META: Record<string, { icon: typeof FileText; iconBg: string; iconColor: string; label: string; labelAr: string }> = {
  pdf:       { icon: FileText,       iconBg: "bg-blue-50",    iconColor: "text-blue-600",    label: "PDF",            labelAr: "PDF"           },
  word:      { icon: FileText,       iconBg: "bg-sky-50",     iconColor: "text-sky-700",     label: "Word",           labelAr: "Word"          },
  excel:     { icon: FileSpreadsheet,iconBg: "bg-emerald-50", iconColor: "text-emerald-600", label: "Excel / CSV",    labelAr: "Excel / CSV"   },
  checklist: { icon: ListChecks,     iconBg: "bg-violet-50",  iconColor: "text-violet-600",  label: "Checklist",      labelAr: "قائمة تدقيق"  },
  link:      { icon: ExternalLink,   iconBg: "bg-amber-50",   iconColor: "text-amber-600",   label: "Link",           labelAr: "رابط"          },
  document:  { icon: BookMarked,     iconBg: "bg-cyan-50",    iconColor: "text-cyan-700",    label: "Document",       labelAr: "وثيقة"         },
  guide:     { icon: BookMarked,     iconBg: "bg-indigo-50",  iconColor: "text-indigo-600",  label: "Guide",          labelAr: "دليل"          },
};

const TYPE_FILTERS = [
  { value: "",          labelEn: "All Types",   labelAr: "جميع الأنواع"  },
  { value: "pdf",       labelEn: "PDFs",        labelAr: "PDF"            },
  { value: "word",      labelEn: "Word Docs",   labelAr: "مستندات Word"  },
  { value: "excel",     labelEn: "Excel / CSV", labelAr: "Excel / CSV"   },
  { value: "checklist", labelEn: "Checklists",  labelAr: "قوائم التدقيق" },
  { value: "link",      labelEn: "Links",       labelAr: "الروابط"        },
  { value: "document",  labelEn: "Documents",   labelAr: "وثائق"          },
  { value: "guide",     labelEn: "Guides",      labelAr: "الأدلة"         },
];

function getTypeMeta(type: string) {
  return CONTENT_TYPE_META[type] ?? {
    icon: FileText,
    iconBg: "bg-slate-50",
    iconColor: "text-slate-500",
    label: type,
    labelAr: type,
  };
}

const DOWNLOAD_EXT: Record<string, string> = {
  pdf: ".pdf",
  word: ".docx",
  excel: ".xlsx",
  document: ".docx",
  checklist: ".pdf",
  guide: ".pdf",
};

function cleanDownloadName(item: HubContent): string {
  if (item.fileName && item.fileName.trim()) {
    return item.fileName.trim();
  }
  const urlExt = item.url ? item.url.match(/(\.[a-z0-9]+)$/i)?.[1] || "" : "";
  const ext = urlExt || DOWNLOAD_EXT[item.contentType] || "";
  const base = (item.titleEn || "download").replace(/[^\w\s-]/g, "").replace(/\s+/g, " ").trim();
  return `${base}${ext}`;
}

function ResourceCard({ item, isAr }: { item: HubContent; isAr: boolean }) {
  const meta = getTypeMeta(item.contentType);
  const Icon = meta.icon;
  const title = isAr && item.titleAr ? item.titleAr : item.titleEn;
  const desc = isAr && item.descAr ? item.descAr : item.descEn;

  const isDownloadable = ["pdf", "word", "excel", "document", "checklist", "guide"].includes(item.contentType);

  function handleOpen() {
    if (!item.url) return;
    if (isDownloadable) {
      const a = document.createElement("a");
      a.href = item.url;
      a.download = cleanDownloadName(item);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else {
      window.open(item.url, "_blank", "noopener,noreferrer");
    }
  }

  const isPdf = isDownloadable;

  return (
    <motion.div
      variants={fadeUp}
      className="bg-white rounded-2xl border border-border shadow-sm hover:shadow-lg hover:-translate-y-0.5 hover:border-emerald-200 transition-all duration-200 p-6 flex flex-col gap-4 cursor-pointer group"
      onClick={handleOpen}
    >
      <div className="flex items-start gap-3">
        <div className={`shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${meta.iconBg}`}>
          <Icon className={`w-5 h-5 ${meta.iconColor}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-xs font-semibold uppercase tracking-wide ${meta.iconColor} mb-1`}>
            {isAr ? meta.labelAr : meta.label}
          </p>
          <h3 className="font-bold text-sm text-foreground leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
            {title}
          </h3>
        </div>
      </div>

      {desc && (
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 flex-1">
          {desc}
        </p>
      )}

      {item.category && (
        <div className="flex flex-wrap gap-1 mt-auto">
          <span className="px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700 border border-emerald-100 font-medium">
            {item.category}
          </span>
          {item.audience && (
            <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600 border border-slate-200 font-medium">
              {item.audience}
            </span>
          )}
        </div>
      )}

      {item.url && (
        <div className={`flex items-center gap-1.5 text-xs font-semibold ${meta.iconColor} mt-auto`}>
          {isPdf ? <Download className="w-3.5 h-3.5" /> : <LinkIcon className="w-3.5 h-3.5" />}
          {isAr ? (isPdf ? "تنزيل" : "فتح الرابط") : (isPdf ? "Download" : "Open Link")}
        </div>
      )}
    </motion.div>
  );
}

export default function LibraryHubPage() {
  const { language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const ar = language === "ar";

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["library-hub-content", filterType, search],
    queryFn: () => api.getHubContent({
      type: filterType || undefined,
      search: search || undefined,
      hubType: "library",
    }),
    staleTime: 30_000,
  });

  return (
    <Layout>
      <div className="min-h-screen bg-slate-50" dir={isRtl ? "rtl" : "ltr"}>

        {/* Hero */}
        <section className="pt-28 pb-16 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" animate="visible" variants={fadeUp}>
              <div className={`flex ${isRtl ? "justify-end" : "justify-start"} mb-8`}>
                <button
                  onClick={() => setLocation("/")}
                  className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors group"
                >
                  {isRtl ? <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" /> : <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />}
                  {ar ? "العودة إلى الرئيسية" : "Back to Home"}
                </button>
              </div>
              <div className="text-center">
                <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-400 px-4 py-2 rounded-full text-sm font-medium mb-6">
                  <Library className="w-4 h-4" />
                  {ar ? "مكتبة الأمن السيبراني" : "Cyber Library Hub"}
                </div>
                <h1 className="text-3xl md:text-5xl font-bold font-display mb-4">
                  {ar ? "مكتبة الأمن السيبراني" : "Cyber Library Hub"}
                </h1>
                <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
                  {ar
                    ? "مكتبة مركزية لموارد الأمن السيبراني تشمل الأطر ومراجعات التحقق والقوالب والمواد المرجعية."
                    : "A centralized library of cybersecurity resources including frameworks, checklists, templates, and reference materials."}
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Filters + Grid */}
        <section className="py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Search + Type filter */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="flex flex-col sm:flex-row gap-3 mb-8"
            >
              <div className="relative flex-1">
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="ps-9"
                  placeholder={ar ? "ابحث في المكتبة..." : "Search the library..."}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {TYPE_FILTERS.map(f => (
                  <button
                    key={f.value}
                    onClick={() => setFilterType(f.value)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
                      filterType === f.value
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                        : "bg-white text-muted-foreground border-border hover:bg-muted/60"
                    }`}
                  >
                    {ar ? f.labelAr : f.labelEn}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Content grid */}
            {isLoading ? (
              <motion.div initial="hidden" animate="visible" variants={stagger} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-border shadow-sm p-6 h-48 animate-pulse">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 mb-4" />
                    <div className="h-4 bg-slate-100 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-slate-100 rounded w-full mb-1" />
                    <div className="h-3 bg-slate-100 rounded w-2/3" />
                  </div>
                ))}
              </motion.div>
            ) : items.length === 0 ? (
              <motion.div initial="hidden" animate="visible" variants={fadeUp} className="text-center py-24">
                <Library className="w-12 h-12 text-emerald-300 mx-auto mb-4" />
                <p className="text-muted-foreground text-lg font-medium">
                  {ar ? "لا توجد موارد متاحة حالياً" : "No resources available yet"}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {ar ? "سيتم إضافة الموارد قريباً من لوحة الإدارة" : "Resources will be added soon via the admin panel"}
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={stagger}
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {items.map(item => (
                  <ResourceCard key={item.id} item={item} isAr={ar} />
                ))}
              </motion.div>
            )}

          </div>
        </section>

        {/* End-of-page CTA — guide users to next step in the journey */}
        <section className="py-20 bg-gradient-to-br from-emerald-50 via-white to-blue-50 border-t border-slate-100">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeUp}
            >
              <h2 className="text-2xl md:text-3xl font-bold font-display text-slate-900 mb-3">
                {ar ? "جاهز لتعميق معرفتك؟" : "Ready to go deeper?"}
              </h2>
              <p className="text-slate-600 max-w-xl mx-auto mb-8">
                {ar
                  ? "تصفح مركز المعرفة لقراءة المقالات والأدلة، أو ابدأ مسارًا تدريبيًا متكاملاً."
                  : "Browse our Knowledge Hub for guides and articles, or start a structured course."}
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Button
                  size="lg"
                  onClick={() => setLocation("/knowledge-hub")}
                  className="rounded-full px-7 h-12 text-sm font-bold border-2 border-emerald-600 text-emerald-700 bg-white hover:bg-emerald-50 hover:-translate-y-0.5 shadow-sm transition-all flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4" />
                  {ar ? "استكشف المحتوى" : "Explore Content"}
                </Button>
                <Button
                  size="lg"
                  onClick={() => setLocation("/lms")}
                  className="rounded-full px-7 h-12 text-sm font-bold bg-gradient-to-r from-emerald-600 to-emerald-700 text-white hover:opacity-95 hover:-translate-y-0.5 shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-2"
                >
                  <GraduationCap className="w-4 h-4" />
                  {ar ? "ابدأ التعلم" : "Start Learning"}
                  {isRtl
                    ? <ChevronRight className="w-4 h-4 rotate-180" />
                    : <ChevronRight className="w-4 h-4" />}
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
