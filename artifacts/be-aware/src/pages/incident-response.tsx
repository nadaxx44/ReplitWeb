import { Layout } from "@/components/layout";
import { useLanguage } from "@/lib/i18n";
import { ShieldCheck, Search, ShieldAlert, RefreshCw, ClipboardList, Users, MessageSquareWarning, CheckCircle2 } from "lucide-react";
import incidentResponseImage from "@assets/Thumbnail_Incident_Response_Framework_1776708434916.png";

const phases = [
  { en: "Preparation", ar: "الاستعداد", descEn: "Policies, procedures, training, and monitoring tools are prepared in advance.", descAr: "إعداد السياسات والإجراءات، وتدريب الفرق، وتوفير أدوات المراقبة." },
  { en: "Identification & Analysis", ar: "الاكتشاف والتحليل", descEn: "Incidents are detected, verified, and analyzed to determine source, scope, and impact.", descAr: "يتم اكتشاف الحوادث وتحليلها لتحديد المصدر والأثر." },
  { en: "Containment & Eradication", ar: "الاحتواء والمعالجة", descEn: "Spread is limited and threats are removed while vulnerabilities are addressed.", descAr: "تقليل انتشار الهجوم وإزالة التهديدات ومعالجة الثغرات." },
  { en: "Recovery", ar: "التعافي", descEn: "Systems are restored safely and validated before returning to normal operations.", descAr: "استعادة الأنظمة للعمل الطبيعي مع التحقق من سلامتها." },
  { en: "Post-Incident Activities", ar: "ما بعد الحادث", descEn: "Lessons learned are captured to improve future response capability.", descAr: "تحليل الحادث واستخلاص الدروس لتحسين الاستجابة مستقبلًا." },
];

const impacts = [
  { en: "Low", ar: "منخفض" },
  { en: "Medium", ar: "متوسط" },
  { en: "High", ar: "عالي" },
];

const criteria = [
  { en: "Confidentiality", ar: "السرية" },
  { en: "Integrity", ar: "السلامة" },
  { en: "Availability", ar: "التوفر" },
];

const objectives = [
  { en: "Minimize incident impact", ar: "تقليل تأثير الحوادث" },
  { en: "Protect sensitive data", ar: "حماية البيانات الحساسة" },
  { en: "Support compliance", ar: "تحقيق الامتثال" },
  { en: "Support digital forensics", ar: "دعم التحقيقات الرقمية" },
];

const cirtTasks = [
  { en: "Monitor threats", ar: "مراقبة التهديدات" },
  { en: "Investigate incidents", ar: "تحليل الحوادث" },
  { en: "Coordinate response", ar: "تنسيق الاستجابة" },
  { en: "Protect assets", ar: "حماية الأصول التقنية" },
];

export default function IncidentResponsePage() {
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";

  return (
    <Layout>
      <div dir={isRtl ? "rtl" : "ltr"} className="bg-slate-50">
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.35),_transparent_45%)]" />
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-2 text-sm mb-6">
                <ShieldCheck className="w-4 h-4" />
                {isAr ? "إطار الاستجابة للحوادث السيبرانية" : "Cybersecurity Incident Response Framework"}
              </div>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-5">
                {isAr ? "إطار واضح ومنظم للاستجابة للحوادث" : "A clear, structured incident response framework"}
              </h1>
              <p className="text-white/80 text-lg leading-relaxed max-w-2xl">
                {isAr
                  ? "في ظل التهديدات السيبرانية المتزايدة، يساعد هذا الإطار الجهات على تقليل الأضرار، حماية البيانات، وضمان استمرارية الأعمال."
                  : "As cyber threats grow, this framework helps organizations reduce damage, protect data, and keep operations running."}
              </p>
            </div>
            <div className="relative">
              <img src={incidentResponseImage} alt={isAr ? "إطار الاستجابة للحوادث" : "Incident response framework"} className="w-full rounded-3xl shadow-2xl border border-white/10" />
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            <Card title={isAr ? "دورة الحياة" : "Lifecycle"} icon={<ClipboardList className="w-5 h-5" />}>
              <ul className="space-y-3 text-sm text-slate-600">
                {phases.map((p) => (
                  <li key={p.en} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                    <div className="font-semibold text-slate-900">{isAr ? p.ar : p.en}</div>
                    <div>{isAr ? p.descAr : p.descEn}</div>
                  </li>
                ))}
              </ul>
            </Card>
            <Card title={isAr ? "تصنيف الحوادث" : "Incident Classification"} icon={<Search className="w-5 h-5" />}>
              <div className="flex flex-wrap gap-2 mb-4">
                {impacts.map((i) => (
                  <span key={i.en} className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 text-sm font-semibold">
                    {isAr ? i.ar : i.en}
                  </span>
                ))}
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                {criteria.map((c) => (
                  <div key={c.en} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{isAr ? c.ar : c.en}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card title={isAr ? "فريق CIRT" : "CIRT"} icon={<Users className="w-5 h-5" />}>
              <div className="space-y-2 text-sm text-slate-600">
                {cirtTasks.map((t) => (
                  <div key={t.en} className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-600" />
                    <span>{isAr ? t.ar : t.en}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card title={isAr ? "الأهداف الرئيسية" : "Key Objectives"} icon={<ShieldAlert className="w-5 h-5" />}>
              <div className="grid sm:grid-cols-2 gap-3">
                {objectives.map((o) => (
                  <div key={o.en} className="rounded-2xl bg-white border border-slate-200 p-4 text-sm text-slate-700">
                    {isAr ? o.ar : o.en}
                  </div>
                ))}
              </div>
            </Card>
            <Card title={isAr ? "الاتصال والإبلاغ" : "Communication & Reporting"} icon={<MessageSquareWarning className="w-5 h-5" />}>
              <p className="text-sm text-slate-600 leading-7">
                {isAr
                  ? "يجب الإبلاغ عن الحوادث عبر قنوات آمنة ووفق إجراءات محددة، مع مشاركة المعلومات فقط مع الأطراف المخولة."
                  : "Incidents must be reported through secure channels and handled using predefined procedures, sharing information only with authorized parties."}
              </p>
              <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
                {isAr ? "تحسين العمليات يتم من خلال تحليل الدروس المستفادة من الحوادث السابقة." : "Lessons learned should drive continuous improvement after each incident."}
              </div>
            </Card>
          </div>

          <div className="rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-sm p-6 md:p-8">
            <div className="grid md:grid-cols-5 gap-4">
              {phases.map((phase, index) => (
                <div key={phase.en} className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold mb-3">{index + 1}</div>
                  <div className="font-semibold text-slate-900 mb-1">{isAr ? phase.ar : phase.en}</div>
                  <div className="text-sm text-slate-600">{isAr ? phase.descAr : phase.descEn}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

function Card({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6">
      <div className="flex items-center gap-3 mb-5 text-slate-900">
        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">{icon}</div>
        <h2 className="text-xl font-bold">{title}</h2>
      </div>
      {children}
    </div>
  );
}
