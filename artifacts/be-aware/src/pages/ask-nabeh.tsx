import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { MessageCircle } from "lucide-react";

export default function AskNabehPage() {
  const { language, isRtl } = useLanguage();
  const ar = language === "ar";

  return (
    <Layout>
      <div className="min-h-[calc(100vh-72px)] flex items-start justify-center px-4 py-16" dir={isRtl ? "rtl" : "ltr"}>
        <div className="w-full max-w-2xl space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-100 border border-purple-200 mb-2">
              <MessageCircle className="w-8 h-8 text-purple-600" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">
              {ar ? "أسئل نبيه" : "Ask Nabeh"}
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed">
              {ar
                ? "مساعد ذكي للإجابة على أسئلتك في الأمن السيبراني والامتثال وإدارة المخاطر"
                : "An intelligent assistant for cybersecurity, compliance, and risk management questions"}
            </p>
          </div>

          {/* Placeholder card */}
          <div className="rounded-2xl border border-purple-100 bg-purple-50/50 p-8 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-100 border border-purple-200">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
              <span className="text-xs font-semibold text-purple-700">
                {ar ? "قريباً" : "Coming Soon"}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {ar
                ? "نعمل على تطوير مساعد ذكاء اصطناعي متخصص في الأمن السيبراني. ترقّب الإطلاق قريباً."
                : "We're developing a specialized AI assistant for cybersecurity guidance. Stay tuned for the launch."}
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
