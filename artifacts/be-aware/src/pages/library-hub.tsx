import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { Input } from "@/components/ui/input";
import {
  FileText, FileSpreadsheet, ListChecks, ExternalLink,
  BookMarked, ArrowLeft, Library, Search, Download,
  ExternalLink as LinkIcon,
} from "lucide-react";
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
  excel:     { icon: FileSpreadsheet,iconBg: "bg-emerald-50", iconColor: "text-emerald-600", label: "Excel / CSV",    labelAr: "Excel / CSV"   },
  checklist: { icon: ListChecks,     iconBg: "bg-violet-50",  iconColor: "text-violet-600",  label: "Checklist",      labelAr: "قائمة تدقيق"  },
  link:      { icon: ExternalLink,   iconBg: "bg-amber-50",   iconColor: "text-amber-600",   label: "Link",           labelAr: "رابط"          },
  document:  { icon: BookMarked,     iconBg: "bg-cyan-50",    iconColor: "text-cyan-700",    label: "Document",       labelAr: "وثيقة"         },
  guide:     { icon: BookMarked,     iconBg: "bg-indigo-50",  iconColor: "text-indigo-600",  label: "Guide",          labelAr: "دليل"          },
};

const TYPE_FILTERS = [
  { value: "",          labelEn: "All Types",   labelAr: "جميع الأنواع"  },
  { value: "pdf",       labelEn: "PDFs",        labelAr: "PDF"            },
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

function ResourceCard({ item, isAr }: { item: HubContent; isAr: boolean }) {
  const meta = getTypeMeta(item.contentType);
  const Icon = meta.icon;
  const title = isAr && item.titleAr ? item.titleAr : item.titleEn;
  const desc = isAr && item.descAr ? item.descAr : item.descEn;

  function handleOpen() {
    if (!item.url) return;
    window.open(item.url, "_blank", "noopener,noreferrer");
  }

  const isPdf = item.contentType === "pdf" || item.contentType === "excel" || item.contentType === "document";

  return (
    <motion.div
      variants={fadeUp}
      className="bg-white rounded-2xl border border-border shadow-sm hover:shadow-md transition-all duration-200 p-6 flex flex-col gap-4 cursor-pointer group"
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

            {/* Back */}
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
                <ArrowLeft className={`w-4 h-4 ${isRtl ? "rotate-180" : ""}`} />
                {ar ? "العودة إلى الصفحة الرئيسية" : "Back to Home"}
              </button>
            </motion.div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
