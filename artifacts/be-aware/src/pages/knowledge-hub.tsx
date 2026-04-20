import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  ShieldCheck, Shield, BookOpen, Play,
  Lock, Eye, Server, Key, Users,
  Bug, Flame, Wifi, ArrowRight, ArrowLeft, Home, FileText,
  Film, Search, Filter, Star, X, Download, ExternalLink, CheckSquare,
  GraduationCap, CheckCircle2, Clock, Target,
} from "lucide-react";
import { api, HubContent, LmsCourse, LmsUserProgress } from "@/lib/api";

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const CONTENT_TYPE_META: Record<string, { icon: typeof Film; color: string; bg: string; border: string; label: string; labelAr: string }> = {
  article:          { icon: BookOpen,      color: "text-blue-700",   bg: "bg-blue-50",    border: "border-blue-200",   label: "Article",        labelAr: "مقالة"        },
  video:            { icon: Film,          color: "text-teal-700",   bg: "bg-teal-50",    border: "border-teal-200",   label: "Video",          labelAr: "فيديو"        },
  pdf:              { icon: FileText,      color: "text-red-700",    bg: "bg-red-50",     border: "border-red-200",    label: "PDF",            labelAr: "PDF"          },
  guide:            { icon: Shield,        color: "text-indigo-700", bg: "bg-indigo-50",  border: "border-indigo-200", label: "Guide",          labelAr: "دليل"         },
  checklist:        { icon: CheckSquare,   color: "text-green-700",  bg: "bg-green-50",   border: "border-green-200",  label: "Checklist",      labelAr: "قائمة تدقيق"  },
  "awareness post": { icon: BookOpen,      color: "text-purple-700", bg: "bg-purple-50",  border: "border-purple-200", label: "Awareness Post", labelAr: "منشور توعوي"  },
  link:             { icon: ExternalLink,  color: "text-amber-700",  bg: "bg-amber-50",   border: "border-amber-200",  label: "Link",           labelAr: "رابط"         },
  course:           { icon: GraduationCap, color: "text-violet-700", bg: "bg-violet-50",  border: "border-violet-200", label: "Course",         labelAr: "دورة تدريبية" },
};

const CONTENT_TYPE_FILTERS = [
  { value: "",               labelEn: "All Types",       labelAr: "جميع الأنواع"    },
  { value: "course",         labelEn: "Courses",         labelAr: "الدورات"          },
  { value: "article",        labelEn: "Articles",        labelAr: "المقالات"         },
  { value: "video",          labelEn: "Videos",          labelAr: "فيديوهات"         },
  { value: "pdf",            labelEn: "PDFs",            labelAr: "ملفات PDF"        },
  { value: "guide",          labelEn: "Guides",          labelAr: "الأدلة"           },
  { value: "checklist",      labelEn: "Checklists",      labelAr: "قوائم التدقيق"   },
  { value: "awareness post", labelEn: "Awareness Posts", labelAr: "منشورات توعوية"  },
  { value: "link",           labelEn: "Links",           labelAr: "الروابط"          },
];

const CATEGORY_FILTERS = [
  { value: "",                  labelEn: "All Topics",        labelAr: "جميع المواضيع"     },
  { value: "awareness",         labelEn: "Awareness",         labelAr: "التوعية"           },
  { value: "phishing",          labelEn: "Phishing",          labelAr: "التصيّد"           },
  { value: "social engineering",labelEn: "Social Engineering",labelAr: "الهندسة الاجتماعية"},
  { value: "password security", labelEn: "Password Security", labelAr: "أمان كلمات المرور" },
  { value: "mfa",               labelEn: "MFA",               labelAr: "المصادقة الثنائية" },
  { value: "data protection",   labelEn: "Data Protection",   labelAr: "حماية البيانات"   },
  { value: "incident response", labelEn: "Incident Response", labelAr: "الاستجابة للحوادث"},
  { value: "cloud security",    labelEn: "Cloud Security",    labelAr: "الأمن السحابي"    },
  { value: "compliance",        labelEn: "Compliance",        labelAr: "الامتثال"          },
  { value: "iso 27001",         labelEn: "ISO 27001",         labelAr: "ISO 27001"         },
];

const FRAMEWORK_FILTERS = [
  { value: "",        labelEn: "All Frameworks", labelAr: "جميع الأطر"                   },
  { value: "nca",     labelEn: "NCA ECC",        labelAr: "الضوابط الأساسية NCA"         },
  { value: "sama",    labelEn: "SAMA CSF",       labelAr: "إطار SAMA للأمن السيبراني"    },
  { value: "iso27001",labelEn: "ISO 27001",      labelAr: "ISO 27001"                    },
  { value: "pdpl",    labelEn: "PDPL",           labelAr: "نظام حماية البيانات الشخصية" },
];

const AUDIENCE_FILTERS = [
  { value: "",           labelEn: "All Audiences",labelAr: "جميع الجماهير"   },
  { value: "general",    labelEn: "General",      labelAr: "عام"             },
  { value: "employees",  labelEn: "Employees",    labelAr: "الموظفون"        },
  { value: "management", labelEn: "Management",   labelAr: "الإدارة"         },
  { value: "grc",        labelEn: "GRC Team",     labelAr: "فريق GRC"        },
  { value: "technical",  labelEn: "Technical",    labelAr: "الفريق التقني"   },
];

export default function KnowledgeHubPage() {
  const { t, language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const { isSignedIn } = useUser();
  const kh = t.knowledgeHub;

  // Filter state
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterFramework, setFilterFramework] = useState("");
  const [filterAudience, setFilterAudience] = useState("");
  const [openItem, setOpenItem] = useState<HubContent | null>(null);

  // API-driven hub content (skip when filterType==="course")
  const { data: hubItems = [], isLoading: hubLoading } = useQuery({
    queryKey: ["hub-content", filterType, filterCat, filterFramework, filterAudience, search],
    queryFn: () => api.getHubContent({
      type: filterType || undefined,
      category: filterCat || undefined,
      framework: filterFramework || undefined,
      audience: filterAudience || undefined,
      search: search || undefined,
    }),
    enabled: filterType !== "course",
    staleTime: 30_000,
  });

  // LMS courses (shown when type="" or type="course")
  const { data: lmsCourses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ["lms-courses"],
    queryFn: () => api.getLmsCourses(),
    enabled: !filterType || filterType === "course",
    staleTime: 60_000,
  });

  // My progress (for progress badges on course cards)
  const { data: myProgressList = [] } = useQuery<LmsUserProgress[]>({
    queryKey: ["lms-my-progress"],
    queryFn: () => api.getLmsMyProgress(),
    enabled: !!isSignedIn,
    staleTime: 30_000,
  });

  const myProgressMap = new Map(myProgressList.map(p => [p.courseId, p]));

  // Filtered courses by search + category (client-side)
  const filteredCourses = lmsCourses.filter(c => {
    const title = (c.titleEn + " " + c.titleAr).toLowerCase();
    const matchSearch = !search || title.includes(search.toLowerCase());
    const matchCat = !filterCat || c.category === filterCat;
    const matchAudience = !filterAudience || c.audience === filterAudience;
    return matchSearch && matchCat && matchAudience;
  });

  const isLoading = filterType === "course" ? coursesLoading : hubLoading || ((!filterType) && coursesLoading);

  // Static sections from i18n (preserved as-is)
  const videos = [
    { title: kh.v1Title, desc: kh.v1Desc, embedId: "inWWhr5tnEA" },
    { title: kh.v2Title, desc: kh.v2Desc, embedId: "XBkzBrXlle0" },
    { title: kh.v3Title, desc: kh.v3Desc, embedId: "aEmF3Iylvr4" },
  ];
  const bestPractices = [
    { icon: Lock,  title: kh.bp1Title, desc: kh.bp1Desc },
    { icon: Eye,   title: kh.bp2Title, desc: kh.bp2Desc },
    { icon: Server,title: kh.bp3Title, desc: kh.bp3Desc },
    { icon: Shield,title: kh.bp4Title, desc: kh.bp4Desc },
    { icon: Key,   title: kh.bp5Title, desc: kh.bp5Desc },
    { icon: Users, title: kh.bp6Title, desc: kh.bp6Desc },
  ];
  const concepts = [
    { icon: ShieldCheck, title: kh.c1Title, desc: kh.c1Desc },
    { icon: FileText,    title: kh.c2Title, desc: kh.c2Desc },
    { icon: Wifi,        title: kh.c3Title, desc: kh.c3Desc },
    { icon: Bug,         title: kh.c4Title, desc: kh.c4Desc },
    { icon: Flame,       title: kh.c5Title, desc: kh.c5Desc },
    { icon: Lock,        title: kh.c6Title, desc: kh.c6Desc },
  ];

  const isAr = language === "ar";
  const hasFilters = filterType || filterCat || filterFramework || filterAudience || search;

  function clearFilters() { setFilterType(""); setFilterCat(""); setFilterFramework(""); setFilterAudience(""); setSearch(""); }

  return (
    <Layout>
      <div dir={isRtl ? "rtl" : "ltr"}>

        {/* Hero */}
        <section className="pt-28 pb-16 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial="hidden" animate="visible" variants={fadeUpVariant}>
              <div className="inline-flex items-center gap-2 bg-primary/20 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
                <BookOpen className="w-4 h-4" />
                {t.hub.title}
              </div>
              <h1 className="text-3xl md:text-5xl font-bold font-display mb-4">{t.hub.title}</h1>
              <p className="text-slate-400 max-w-2xl mx-auto text-lg">{kh.pageSubtitle}</p>
            </motion.div>
          </div>
        </section>

        {/* ── Content Library (API-driven, with filters) ────────────────────── */}
        <section className="py-20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-10">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
                <Filter className="w-4 h-4" />
                {isAr ? "مكتبة المحتوى" : "Content Library"}
              </div>
              <h2 className="text-2xl md:text-3xl font-bold font-display mb-2">{isAr ? "استكشف وتصفّح المحتوى" : "Browse & Filter Content"}</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">{isAr ? "ابحث عن المقالات والفيديوهات والملفات والأدلة المتعلقة بالأمن السيبراني" : "Find articles, videos, PDFs, and guides on any cybersecurity topic"}</p>
            </motion.div>

            {/* Filter bar — Search + Topic + Framework + Audience (type handled by chips below) */}
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="flex flex-col sm:flex-row gap-3 mb-6 flex-wrap">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  className="ps-9"
                  placeholder={isAr ? "ابحث في المحتوى..." : "Search content..."}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="border rounded-lg px-3 py-2 text-sm bg-background min-w-[150px]">
                {CATEGORY_FILTERS.map(f => <option key={f.value} value={f.value}>{isAr ? f.labelAr : f.labelEn}</option>)}
              </select>
              <select value={filterFramework} onChange={e => setFilterFramework(e.target.value)} className="border rounded-lg px-3 py-2 text-sm bg-background min-w-[140px]">
                {FRAMEWORK_FILTERS.map(f => <option key={f.value} value={f.value}>{isAr ? f.labelAr : f.labelEn}</option>)}
              </select>
              <select value={filterAudience} onChange={e => setFilterAudience(e.target.value)} className="border rounded-lg px-3 py-2 text-sm bg-background min-w-[140px]">
                {AUDIENCE_FILTERS.map(f => <option key={f.value} value={f.value}>{isAr ? f.labelAr : f.labelEn}</option>)}
              </select>
              {hasFilters && (
                <Button variant="outline" onClick={clearFilters} className="flex items-center gap-2 text-muted-foreground">
                  <X className="w-4 h-4" />
                  {isAr ? "مسح الفلاتر" : "Clear"}
                </Button>
              )}
            </motion.div>

            {/* Type filter chips */}
            <div className="flex flex-wrap gap-2 mb-8">
              {CONTENT_TYPE_FILTERS.map(f => {
                const meta = f.value ? CONTENT_TYPE_META[f.value] : null;
                const Icon = meta?.icon;
                const active = filterType === f.value;
                return (
                  <button key={f.value} onClick={() => setFilterType(f.value)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${active ? (meta ? `${meta.bg} ${meta.color} ${meta.border} shadow-sm` : "bg-primary/10 text-primary border-primary/30") : "bg-muted/50 border-border text-muted-foreground hover:bg-muted"}`}
                  >
                    {Icon && <Icon className="w-3 h-3" />}
                    {isAr ? f.labelAr : f.labelEn}
                  </button>
                );
              })}
            </div>

            {/* Content grid */}
            {isLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1,2,3,4,5,6].map(i => <div key={i} className="rounded-2xl bg-muted/50 h-56 animate-pulse" />)}
              </div>
            ) : (filterType === "course" ? filteredCourses.length === 0 : hubItems.length === 0 && filteredCourses.length === 0) ? (
              <div className="text-center py-20 text-muted-foreground space-y-3">
                <Search className="w-10 h-10 mx-auto text-muted-foreground/40" />
                <p>{isAr ? "لا يوجد محتوى يطابق معايير البحث" : "No content matches your filters"}</p>
                {hasFilters && <Button variant="link" onClick={clearFilters}>{isAr ? "عرض جميع المحتوى" : "Show all content"}</Button>}
              </div>
            ) : (
              <motion.div
                key={`${filterType}-${filterCat}-${search}`}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {/* Course cards — shown when type="course" or no type filter */}
                {(filterType === "" || filterType === "course") && filteredCourses.map(course => {
                  const meta = CONTENT_TYPE_META.course;
                  const Icon = meta.icon;
                  const title = isAr && course.titleAr ? course.titleAr : course.titleEn;
                  const desc = isAr && course.descAr ? course.descAr : course.descEn;
                  const tags = isAr && course.tagsAr.length > 0 ? course.tagsAr : course.tags;
                  const progress = myProgressMap.get(course.id);
                  const statusLabel = progress?.passed
                    ? (isAr ? "مكتمل" : "Completed")
                    : progress?.quizAttempts
                    ? (isAr ? "قيد التقدم" : "In progress")
                    : null;
                  return (
                    <motion.div key={`course-${course.id}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                      <Card
                        className="overflow-hidden border-violet-100 hover:shadow-xl hover:border-violet-200 transition-all duration-300 group h-full cursor-pointer"
                        onClick={() => setLocation(`/lms/${course.id}`)}
                      >
                        {course.thumbnailUrl && (
                          <div className="h-40 overflow-hidden relative">
                            <img src={course.thumbnailUrl} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                            {progress?.passed && (
                              <div className="absolute top-3 end-3 bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />{isAr ? "مكتمل" : "Completed"}
                              </div>
                            )}
                          </div>
                        )}
                        <CardContent className="p-5 flex flex-col gap-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full border ${meta.bg} ${meta.color} ${meta.border}`}>
                              <Icon className="w-3 h-3" />
                              {isAr ? meta.labelAr : meta.label}
                            </span>
                            {course.category && <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full capitalize">{course.category}</span>}
                            <span className="text-xs font-mono bg-black/5 px-2 py-0.5 rounded flex items-center gap-1">
                              <Clock className="w-3 h-3" />{course.estimatedMinutes}m
                            </span>
                            {statusLabel && !progress?.passed && (
                              <span className="text-xs bg-amber-50 text-amber-600 border border-amber-100 px-2 py-0.5 rounded-full">{statusLabel}</span>
                            )}
                          </div>
                          <div>
                            <h3 className="font-bold font-display text-base mb-1 group-hover:text-primary transition-colors line-clamp-2">{title}</h3>
                            <p className="text-muted-foreground text-sm line-clamp-2">{desc}</p>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                            <span className="flex items-center gap-1"><Target className="w-3 h-3" />{isAr ? `النجاح: ${course.passingScore}%` : `Pass: ${course.passingScore}%`}</span>
                            {(course.questionCount ?? 0) > 0 && <span>{course.questionCount} {isAr ? "سؤال" : "Q"}</span>}
                          </div>
                          {tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {tags.slice(0,3).map((tag, ti) => <span key={ti} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{tag}</span>)}
                            </div>
                          )}
                          <span className={`text-xs font-bold ${meta.color} mt-auto flex items-center gap-1`}>
                            {progress?.passed ? (isAr ? "عرض الشهادة ←" : "View certificate →") :
                             progress ? (isAr ? "متابعة الدورة ←" : "Continue course →") :
                             (isAr ? "ابدأ الدورة ←" : "Start course →")}
                          </span>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}

                {/* Hub content cards — hidden when filterType==="course" */}
                {filterType !== "course" && hubItems.map(item => {
                  const meta = CONTENT_TYPE_META[item.contentType] || CONTENT_TYPE_META.article;
                  const Icon = meta.icon;
                  const title = isAr && item.titleAr ? item.titleAr : item.titleEn;
                  const desc = isAr && item.descAr ? item.descAr : item.descEn;
                  const tags = isAr && item.tagsAr.length > 0 ? item.tagsAr : item.tags;
                  const imgSrc = item.img ? (item.img.startsWith("http") || item.img.startsWith("/") ? item.img : `${import.meta.env.BASE_URL}images/${item.img}`) : null;
                  return (
                    <motion.div key={item.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                      <Card
                        className="overflow-hidden border-border hover:shadow-xl transition-all duration-300 group h-full cursor-pointer"
                        onClick={() => setOpenItem(item)}
                      >
                        {imgSrc && (
                          <div className="h-40 overflow-hidden relative">
                            <img src={imgSrc} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                            {item.isFeatured && (
                              <div className="absolute top-3 end-3 bg-amber-400 text-amber-900 text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Star className="w-3 h-3" />{isAr ? "مميز" : "Featured"}
                              </div>
                            )}
                          </div>
                        )}
                        <CardContent className={`p-5 flex flex-col gap-3 ${!imgSrc ? "pt-5" : ""}`}>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full border ${meta.bg} ${meta.color} ${meta.border}`}>
                              <Icon className="w-3 h-3" />
                              {isAr ? meta.labelAr : meta.label}
                            </span>
                            {item.category && (
                              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full capitalize">{item.category}</span>
                            )}
                            {item.duration && <span className="text-xs font-mono bg-black/5 px-2 py-0.5 rounded">{item.duration}</span>}
                            {item.readTime && <span className="text-xs text-muted-foreground">{item.readTime} {isAr ? "دقيقة" : "min read"}</span>}
                          </div>
                          <div>
                            <h3 className="font-bold font-display text-base mb-1 group-hover:text-primary transition-colors line-clamp-2">{title}</h3>
                            <p className="text-muted-foreground text-sm line-clamp-2">{desc}</p>
                          </div>
                          {tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {tags.slice(0,3).map((tag, ti) => (
                                <span key={ti} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{tag}</span>
                              ))}
                            </div>
                          )}
                          <span className={`text-xs font-bold ${meta.color} mt-auto`}>
                            {item.contentType === "pdf" ? (isAr ? "عرض / تنزيل ←" : "View / Download →") :
                             item.contentType === "video" ? (isAr ? "مشاهدة ←" : "Watch →") :
                             (isAr ? "اقرأ المزيد ←" : "Read more →")}
                          </span>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </div>
        </section>

        {/* ── YouTube Video Embeds (static) ──────────────────────────────────── */}
        <section className="py-20 bg-muted/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
                <Play className="w-4 h-4" />
                {kh.videosTitle}
              </div>
              <h2 className="text-2xl md:text-3xl font-bold font-display mb-2">{kh.videosTitle}</h2>
              <p className="text-muted-foreground">{kh.videosSubtitle}</p>
            </motion.div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid md:grid-cols-3 gap-6">
              {videos.map((v, i) => (
                <motion.div key={i} variants={fadeUpVariant}>
                  <Card className="overflow-hidden border-border hover:shadow-xl transition-all duration-300 h-full">
                    <div className="aspect-video">
                      <iframe className="w-full h-full" src={`https://www.youtube.com/embed/${v.embedId}`} title={v.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-bold font-display text-lg mb-1">{v.title}</h3>
                      <p className="text-muted-foreground text-sm">{v.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── Key Concepts (static) ──────────────────────────────────────────── */}
        <section className="py-20 bg-background">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold font-display mb-2">{kh.conceptsTitle}</h2>
              <p className="text-muted-foreground">{kh.conceptsSubtitle}</p>
              <div className="w-24 h-1 bg-primary mx-auto mt-4 rounded-full"></div>
            </motion.div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {concepts.map((c, i) => (
                <motion.div key={i} variants={fadeUpVariant}>
                  <Card className="h-full border-border/40 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group">
                    <CardContent className="p-6 flex items-start gap-4">
                      <div className="shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                        <c.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold font-display text-lg mb-1">{c.title}</h3>
                        <p className="text-muted-foreground text-sm">{c.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── Best Practices (static) ───────────────────────────────────────── */}
        <section className="py-20 bg-muted/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold font-display mb-2">{kh.bestPracticesTitle}</h2>
              <p className="text-muted-foreground">{kh.bestPracticesSubtitle}</p>
              <div className="w-24 h-1 bg-primary mx-auto mt-4 rounded-full"></div>
            </motion.div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bestPractices.map((bp, i) => (
                <motion.div key={i} variants={fadeUpVariant}>
                  <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-2xl p-6 border border-primary/10 hover:border-primary/30 transition-all duration-300 h-full group">
                    <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center text-primary mb-4 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <bp.icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold font-display text-lg mb-2">{bp.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{bp.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────────────────────── */}
        <section className="py-20 bg-gradient-to-br from-primary to-secondary">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
              <ShieldCheck className="w-14 h-14 text-white/80 mx-auto mb-6" />
              <h2 className="text-2xl md:text-3xl font-bold text-white font-display mb-4">{kh.ctaTitle}</h2>
              <p className="text-white/80 mb-8 text-lg">{kh.ctaDesc}</p>
              <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center">
                <Button onClick={() => setLocation("/question-bank")} size="lg" className="rounded-full px-10 bg-white text-primary hover:bg-white/90 font-bold flex items-center gap-2">
                  {kh.ctaBtn}
                  {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </Button>
                <Button onClick={() => { setLocation("/"); setTimeout(() => document.querySelector('#services')?.scrollIntoView({ behavior: 'smooth' }), 150); }} variant="outline" size="lg" className="rounded-full px-10 border-white/30 text-white hover:bg-white/10 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  {isRtl ? "استكشف خدماتنا" : "Explore Services"}
                </Button>
                <Button onClick={() => setLocation("/")} variant="outline" size="lg" className="rounded-full px-10 border-white/30 text-white hover:bg-white/10 flex items-center gap-2">
                  <Home className="w-4 h-4" />
                  {kh.backHome}
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

      </div>

      {/* ── Content Detail Dialog ─────────────────────────────────────────── */}
      <Dialog open={openItem !== null} onOpenChange={open => !open && setOpenItem(null)}>
        <DialogContent className="max-w-2xl w-full p-0 overflow-hidden flex flex-col" style={{ maxHeight: "90vh" }}>
          {openItem && (() => {
            const isArLang = language === "ar";
            const meta = CONTENT_TYPE_META[openItem.contentType] || CONTENT_TYPE_META.article;
            const Icon = meta.icon;
            const title  = isArLang && openItem.titleAr ? openItem.titleAr : openItem.titleEn;
            const desc   = isArLang && openItem.descAr  ? openItem.descAr  : openItem.descEn;
            const body   = isArLang && openItem.bodyAr  ? openItem.bodyAr  : openItem.bodyEn;
            const tags   = isArLang && openItem.tagsAr.length > 0 ? openItem.tagsAr : openItem.tags;
            const imgSrc = openItem.img
              ? (openItem.img.startsWith("http") || openItem.img.startsWith("/") ? openItem.img : `${import.meta.env.BASE_URL}images/${openItem.img}`)
              : null;

            // Determine if url is a downloadable file vs youtube/external link
            const isYouTubeUrl = openItem.url && (
              openItem.url.includes("youtube.com") ||
              openItem.url.includes("youtu.be") ||
              (!openItem.url.startsWith("http") && openItem.contentType === "video")
            );
            const isExternalLink = openItem.contentType === "link";
            const hasDownloadableFile = openItem.url &&
              !isYouTubeUrl &&
              !isExternalLink &&
              openItem.contentType !== "video";

            // Guess file label from url
            function fileLabel(url: string) {
              if (url.match(/\.pdf$/i)) return isArLang ? "تنزيل PDF" : "Download PDF";
              if (url.match(/\.docx?$/i)) return isArLang ? "تنزيل الملف" : "Download Document";
              if (url.match(/\.pptx?$/i)) return isArLang ? "تنزيل العرض" : "Download Presentation";
              if (url.match(/\.xlsx?$/i)) return isArLang ? "تنزيل الجدول" : "Download Spreadsheet";
              return isArLang ? "تنزيل الملف" : "Download File";
            }
            // Resolve download filename: prefer stored original name, fall back to URL segment
            const downloadName = openItem.fileName || (() => {
              const seg = openItem.url.split("/").pop() || "";
              const m = seg.match(/^(?:file|img)-(.+)-\d+(\.[^.]+)$/);
              return m ? m[1].replace(/_/g, " ") + m[2] : seg;
            })();

            return (
              <>
                {/* Fixed cover image — does not scroll */}
                {imgSrc && (
                  <div className="h-52 relative shrink-0">
                    <img src={imgSrc} alt={title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                    <div className="absolute bottom-4 start-6 flex items-center gap-2 flex-wrap">
                      {tags.map((tag, ti) => (
                        <span key={ti} className={`text-xs font-bold px-3 py-1 rounded-full border ${meta.bg} ${meta.color} ${meta.border}`}>{tag}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Scrollable body */}
                <div className="flex-1 overflow-y-auto overscroll-contain" dir={isArLang ? "rtl" : "ltr"}>
                  <div className="p-6 md:p-8 space-y-5">
                    <DialogHeader>
                      <div className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${meta.bg} ${meta.color} ${meta.border} mb-2`}>
                        <Icon className="w-3 h-3" />
                        {isArLang ? meta.labelAr : meta.label}
                      </div>
                      <DialogTitle className="text-xl md:text-2xl font-bold font-display leading-tight text-start">{title}</DialogTitle>
                    </DialogHeader>

                    {/* Meta row */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground border-b border-border pb-4">
                      {openItem.category && (
                        <span className="capitalize bg-slate-100 text-slate-600 px-2 py-1 rounded-full">{openItem.category}</span>
                      )}
                      {openItem.readTime && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {openItem.readTime} {isArLang ? "دقيقة قراءة" : "min read"}
                        </span>
                      )}
                      {openItem.audience && (
                        <span className="flex items-center gap-1">
                          <Target className="w-3 h-3" />
                          {openItem.audience}
                        </span>
                      )}
                    </div>

                    {/* Video embed */}
                    {openItem.contentType === "video" && openItem.url && (
                      <div className="rounded-xl overflow-hidden aspect-video bg-black">
                        <iframe
                          className="w-full h-full"
                          src={`https://www.youtube.com/embed/${openItem.url}`}
                          title={title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    )}

                    {/* Description */}
                    {desc && (
                      <p className="text-muted-foreground leading-relaxed border-s-4 border-primary/40 ps-4 italic">{desc}</p>
                    )}

                    {/* Article body */}
                    {body && (
                      <div className="space-y-4 text-sm md:text-base">
                        {body.split("\n\n").map((block, pi) => {
                          const lines = block.split("\n").filter(Boolean);
                          const hasBullets = lines.some(l => l.trim().startsWith("•"));
                          const hasNumbered = lines.some(l => /^\d+\./.test(l.trim()));

                          if (hasBullets) {
                            return (
                              <ul key={pi} className="space-y-1.5 ps-1">
                                {lines.map((line, li) =>
                                  line.trim().startsWith("•") ? (
                                    <li key={li} className="flex items-start gap-2 text-foreground/80 leading-relaxed">
                                      <span className="text-primary mt-1 shrink-0">•</span>
                                      <span>{line.trim().slice(1).trim()}</span>
                                    </li>
                                  ) : (
                                    <p key={li} className="font-semibold text-foreground mt-2">{line}</p>
                                  )
                                )}
                              </ul>
                            );
                          }
                          if (hasNumbered) {
                            return (
                              <div key={pi} className="space-y-2">
                                {lines.map((line, li) => {
                                  const numbered = /^(\d+)\.\s*(.*)/.exec(line.trim());
                                  return numbered ? (
                                    <div key={li} className="flex items-start gap-3 text-foreground/80 leading-relaxed">
                                      <span className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${meta.color.replace("text-", "bg-").replace("-700", "-600")}`}>{numbered[1]}</span>
                                      <span>{numbered[2]}</span>
                                    </div>
                                  ) : (
                                    <p key={li} className="font-semibold text-foreground">{line}</p>
                                  );
                                })}
                              </div>
                            );
                          }

                          // Headings: short lines (≤60 chars) without terminal punctuation
                          if (lines.length === 1 && lines[0].length <= 60 && !/[.?!,]$/.test(lines[0])) {
                            return (
                              <h3 key={pi} className="font-bold text-base md:text-lg text-foreground mt-4">{lines[0]}</h3>
                            );
                          }

                          return (
                            <p key={pi} className="text-foreground/80 leading-relaxed whitespace-pre-line">{block}</p>
                          );
                        })}
                      </div>
                    )}

                    {/* Action buttons row */}
                    <div className="flex flex-wrap gap-3 pt-2 border-t border-border">
                      {/* PDF-specific download */}
                      {openItem.contentType === "pdf" && openItem.url && (
                        <a
                          href={openItem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={downloadName}
                          className="inline-flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 px-4 py-2 rounded-full text-sm font-bold hover:bg-red-100 transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          {isArLang ? "تنزيل PDF" : "Download PDF"}
                        </a>
                      )}

                      {/* Generic file download for articles/guides/checklists/etc with an attached file */}
                      {hasDownloadableFile && openItem.contentType !== "pdf" && (
                        <a
                          href={openItem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={downloadName}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold border transition-colors ${meta.bg} ${meta.color} ${meta.border} hover:opacity-80`}
                        >
                          <Download className="w-4 h-4" />
                          {fileLabel(openItem.url)}
                        </a>
                      )}

                      {/* External link */}
                      {isExternalLink && openItem.url && (
                        <a
                          href={openItem.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 bg-primary/10 text-primary border border-primary/20 px-4 py-2 rounded-full text-sm font-bold hover:bg-primary/20 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                          {isArLang ? "فتح الرابط" : "Open Link"}
                        </a>
                      )}

                      <Button variant="outline" onClick={() => setOpenItem(null)} className="rounded-full ms-auto">
                        {t.library.close}
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

    </Layout>
  );
}
