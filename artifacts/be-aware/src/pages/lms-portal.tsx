import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { api, LmsCourse } from "@/lib/api";
import {
  GraduationCap, Clock, Target, Play, CheckCircle2,
  Loader2, BookOpen, Award, Tag, ArrowRight, ArrowLeft,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const CATEGORY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  awareness:    { bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-200"    },
  phishing:     { bg: "bg-red-50",     text: "text-red-700",     border: "border-red-200"     },
  compliance:   { bg: "bg-indigo-50",  text: "text-indigo-700",  border: "border-indigo-200"  },
  "data security": { bg: "bg-teal-50", text: "text-teal-700",    border: "border-teal-200"    },
  default:      { bg: "bg-violet-50",  text: "text-violet-700",  border: "border-violet-200"  },
};

function CourseCard({ course, isAr, isRtl, onOpen }: {
  course: LmsCourse;
  isAr: boolean;
  isRtl: boolean;
  onOpen: (id: number) => void;
}) {
  const title = isAr && course.titleAr ? course.titleAr : course.titleEn;
  const desc  = isAr && course.descAr  ? course.descAr  : course.descEn;
  const tags  = isAr && course.tagsAr.length > 0 ? course.tagsAr : course.tags;
  const catColors = CATEGORY_COLORS[course.category] ?? CATEGORY_COLORS.default;
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const priceLabel = course.isPaid && course.price > 0
    ? new Intl.NumberFormat(isAr ? "ar-SA" : "en-SA", {
        style: "currency", currency: course.currency.toUpperCase(), minimumFractionDigits: 0,
      }).format(course.price / 100)
    : isAr ? "مجاني" : "Free";

  const modeLabel =
    course.completionMode === "video_only" ? (isAr ? "فيديو فقط" : "Video only") :
    course.completionMode === "multi_module" ? (isAr ? "متعدد الوحدات" : "Multi-module") :
    (isAr ? "فيديو + اختبار" : "Video + quiz");

  return (
    <motion.div variants={fadeUp} className="group">
      <div
        className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-slate-200 transition-all duration-300 flex flex-col h-full overflow-hidden cursor-pointer"
        onClick={() => onOpen(course.id)}
      >
        {/* Thumbnail */}
        {course.thumbnailUrl ? (
          <div className="h-44 overflow-hidden relative flex-shrink-0">
            <img
              src={course.thumbnailUrl}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            {course.isPaid && course.price > 0 ? (
              <div className="absolute top-3 end-3 bg-amber-400 text-amber-900 text-xs font-black px-2.5 py-1 rounded-full">
                {priceLabel}
              </div>
            ) : (
              <div className="absolute top-3 end-3 bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                {isAr ? "مجاني" : "Free"}
              </div>
            )}
          </div>
        ) : (
          <div className="h-32 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center flex-shrink-0 relative">
            <GraduationCap className="w-12 h-12 text-white/30" />
            {course.isPaid && course.price > 0 ? (
              <div className="absolute top-3 end-3 bg-amber-400 text-amber-900 text-xs font-black px-2.5 py-1 rounded-full">
                {priceLabel}
              </div>
            ) : (
              <div className="absolute top-3 end-3 bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                {isAr ? "مجاني" : "Free"}
              </div>
            )}
          </div>
        )}

        {/* Body */}
        <div className="p-5 flex flex-col gap-3 flex-1">
          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${catColors.bg} ${catColors.text} ${catColors.border} capitalize`}>
              {course.category}
            </span>
            {course.framework && (
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full uppercase">
                {course.framework}
              </span>
            )}
            <span className="text-[10px] text-slate-500 bg-slate-50 px-2 py-0.5 rounded-full">
              {modeLabel}
            </span>
          </div>

          {/* Title + desc */}
          <div>
            <h3 className="font-bold text-base text-slate-800 mb-1 line-clamp-2 group-hover:text-[#0F4C81] transition-colors leading-snug">
              {title}
            </h3>
            <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">{desc}</p>
          </div>

          {/* Meta */}
          <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {course.estimatedMinutes} {isAr ? "د" : "min"}
            </span>
            {course.quizEnabled && (
              <span className="flex items-center gap-1">
                <Target className="w-3.5 h-3.5" />
                {isAr ? `نجاح: ${course.passingScore}%` : `Pass: ${course.passingScore}%`}
              </span>
            )}
            {course.certificateEnabled && (
              <span className="flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-500" />
                {isAr ? "شهادة" : "Cert"}
              </span>
            )}
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {tags.slice(0, 3).map((tag, i) => (
                <span key={i} className="inline-flex items-center gap-0.5 text-[10px] bg-slate-50 text-slate-500 border border-slate-100 px-2 py-0.5 rounded-full">
                  <Tag className="w-2.5 h-2.5" />{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex-1" />

          {/* CTA */}
          <Button
            className="w-full rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white text-sm gap-2 group-hover:gap-3 transition-all mt-1"
            onClick={(e) => { e.stopPropagation(); onOpen(course.id); }}
          >
            <Play className="w-3.5 h-3.5" />
            {isAr ? "ابدأ الدورة" : "Start Course"}
            <ArrowIcon className="w-3.5 h-3.5 ms-auto" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

export default function LmsPortalPage() {
  const { language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const isAr = language === "ar";

  const { data: courses = [], isLoading } = useQuery<LmsCourse[]>({
    queryKey: ["lms-courses"],
    queryFn: () => api.getLmsCourses(),
    staleTime: 60_000,
  });

  const freeCourses = courses.filter(c => !c.isPaid || c.price === 0);
  const paidCourses = courses.filter(c => c.isPaid && c.price > 0);

  return (
    <Layout>
      <div dir={isRtl ? "rtl" : "ltr"}>

        {/* Hero */}
        <section className="pt-28 pb-16 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial="hidden" animate="visible" variants={fadeUp}>
              <div className="inline-flex items-center gap-2 bg-primary/20 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
                <GraduationCap className="w-4 h-4" />
                {isAr ? "بوابة التعلم" : "Learning Portal"}
              </div>
              <h1 className="text-3xl md:text-5xl font-bold font-display mb-4">
                {isAr ? "تعلّم الأمن السيبراني" : "Cybersecurity Training"}
              </h1>
              <p className="text-slate-400 max-w-2xl mx-auto text-lg mb-8">
                {isAr
                  ? "طوّر مهاراتك في الأمن السيبراني من خلال دوراتنا التفاعلية المعتمدة"
                  : "Build your cybersecurity skills through our interactive, accredited courses"}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-300">
                {[
                  { icon: CheckCircle2, label: isAr ? "شهادات معتمدة" : "Accredited certificates" },
                  { icon: BookOpen,     label: isAr ? "تعلّم بالسرعة التي تناسبك" : "Learn at your own pace" },
                  { icon: Award,        label: isAr ? "محتوى باللغتين" : "Bilingual content"       },
                ].map(({ icon: Icon, label }, i) => (
                  <span key={i} className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-primary" />
                    {label}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* My Learning shortcut */}
        <div className="bg-slate-50 border-b border-slate-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 flex-wrap">
            <p className="text-sm text-slate-500">
              {isAr ? "سبق لك التسجيل في دورة؟" : "Already enrolled in a course?"}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full text-xs border-slate-200 text-slate-600 hover:text-[#0F4C81]"
              onClick={() => setLocation("/my-learning")}
            >
              <BookOpen className="w-3.5 h-3.5 me-1.5" />
              {isAr ? "مساراتي التعليمية" : "My Learning"}
            </Button>
          </div>
        </div>

        {/* Course catalog */}
        <section className="py-20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

            {isLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="rounded-3xl bg-slate-100 h-72 animate-pulse" />
                ))}
              </div>
            ) : courses.length === 0 ? (
              <div className="text-center py-32 flex flex-col items-center gap-5">
                <div className="w-20 h-20 rounded-3xl bg-slate-100 flex items-center justify-center">
                  <BookOpen className="w-9 h-9 text-slate-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-1">
                    {isAr ? "لا توجد دورات متاحة حالياً" : "No courses available yet"}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {isAr ? "ترقّبوا دوراتنا القادمة قريباً" : "Check back soon for upcoming courses"}
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Free courses */}
                {freeCourses.length > 0 && (
                  <div className="mb-16">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-green-600" />
                      </div>
                      <h2 className="text-xl font-bold text-slate-800">
                        {isAr ? "الدورات المجانية" : "Free Courses"}
                      </h2>
                      <span className="text-xs font-semibold text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
                        {freeCourses.length}
                      </span>
                      <div className="flex-1 h-px bg-slate-100" />
                    </div>
                    <motion.div
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      variants={stagger}
                      className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                      {freeCourses.map(course => (
                        <CourseCard
                          key={course.id}
                          course={course}
                          isAr={isAr}
                          isRtl={isRtl}
                          onOpen={id => setLocation(`/lms/${id}`)}
                        />
                      ))}
                    </motion.div>
                  </div>
                )}

                {/* Paid courses */}
                {paidCourses.length > 0 && (
                  <div>
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                        <Award className="w-5 h-5 text-amber-600" />
                      </div>
                      <h2 className="text-xl font-bold text-slate-800">
                        {isAr ? "الدورات المدفوعة" : "Premium Courses"}
                      </h2>
                      <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                        {paidCourses.length}
                      </span>
                      <div className="flex-1 h-px bg-slate-100" />
                    </div>
                    <motion.div
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      variants={stagger}
                      className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                      {paidCourses.map(course => (
                        <CourseCard
                          key={course.id}
                          course={course}
                          isAr={isAr}
                          isRtl={isRtl}
                          onOpen={id => setLocation(`/lms/${id}`)}
                        />
                      ))}
                    </motion.div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Loader overlay for initial state */}
        {isLoading && (
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
            <Loader2 className="w-8 h-8 animate-spin text-[#0F4C81] opacity-0" />
          </div>
        )}

      </div>
    </Layout>
  );
}
