import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, FileText, Calendar } from "lucide-react";
import { useLocation } from "wouter";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Layout } from "@/components/layout";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

export default function TermsPage() {
  const { language, isRtl } = useLanguage();
  const ar = language === "ar";
  const [, setLocation] = useLocation();
  const ArrowBack = isRtl ? ArrowRight : ArrowLeft;

  const { data: settings = [], isLoading } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => api.getSettings(),
    staleTime: 5 * 60_000,
  });

  const s = (key: string) => (settings as { key: string; value: string }[]).find(r => r.key === key)?.value ?? "";

  const content     = ar ? s("terms_ar") : s("terms_en");
  const lastUpdated = s("terms_last_updated");

  return (
    <Layout>
      <div className="min-h-screen bg-slate-50" dir={isRtl ? "rtl" : "ltr"}>
        {/* Hero strip */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white pt-20 pb-12 px-4">
          <div className="max-w-3xl mx-auto">
            <button
              onClick={() => setLocation("/")}
              className={`flex items-center gap-2 text-white/70 hover:text-white text-sm mb-6 transition-colors ${isRtl ? "flex-row-reverse" : ""}`}
            >
              <ArrowBack className="w-4 h-4" />
              {ar ? "العودة للرئيسية" : "Back to Home"}
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-white/80 uppercase tracking-wide">
                {ar ? "قانوني" : "Legal"}
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-display leading-tight">
              {ar ? "الشروط والأحكام" : "Terms & Conditions"}
            </h1>
            {lastUpdated && (
              <p className="mt-3 text-white/70 flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4" />
                {ar ? `آخر تحديث: ${lastUpdated}` : `Last updated: ${lastUpdated}`}
              </p>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="max-w-3xl mx-auto px-4 py-12">
          {isLoading ? (
            <div className="space-y-4">
              {[0, 1, 2, 3].map(i => <div key={i} className="h-6 rounded bg-slate-200 animate-pulse" />)}
            </div>
          ) : !content ? (
            <div className="text-center py-20 text-slate-400">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p className="text-lg font-medium">
                {ar ? "لم يتم إضافة المحتوى بعد" : "Content not yet available"}
              </p>
              <p className="text-sm mt-1">
                {ar ? "يمكن للمشرف إضافة المحتوى من لوحة التحكم" : "An admin can add content from the admin panel"}
              </p>
            </div>
          ) : (
            <div className={`prose prose-slate max-w-none ${isRtl ? "text-right" : "text-left"} prose-headings:font-bold prose-h1:text-2xl prose-h2:text-xl prose-h2:mt-10 prose-h2:mb-4 prose-h3:text-lg prose-p:leading-relaxed prose-p:text-slate-700 prose-li:text-slate-700 prose-strong:text-slate-800 prose-a:text-[#0F4C81] prose-a:no-underline hover:prose-a:underline`}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
