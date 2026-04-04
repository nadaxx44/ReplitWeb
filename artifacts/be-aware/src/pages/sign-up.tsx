import { SignUp } from "@clerk/react";
import { useLanguage } from "@/lib/i18n";
import { Shield, ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "wouter";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function SignUpPage() {
  const { language } = useLanguage();
  const ar = language === "ar";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex flex-col">
      <div className="flex items-center justify-between px-8 py-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="bg-blue-100 p-2 rounded-xl text-[#0F4C81] group-hover:bg-blue-200 transition-colors">
            <Shield className="w-6 h-6" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-xl font-bold text-[#0F4C81] font-display tracking-tight">
              {ar ? "كن نبيه" : "BeAware"}
            </span>
            <span className="text-[10px] font-medium text-slate-500 tracking-widest uppercase">
              {ar ? "للأمن السيبراني" : "Cybersecurity"}
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-[#0F4C81] transition-colors group"
        >
          {ar ? (
            <>
              {ar ? "العودة للرئيسية" : "Back to Home"}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </>
          ) : (
            <>
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              Back to Home
            </>
          )}
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 pb-16">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-[#0F4C81] font-display mb-2">
              {ar ? "إنشاء حساب" : "Create Account"}
            </h1>
            <p className="text-slate-500 text-sm">
              {ar ? "أنشئ حسابك للوصول إلى جميع الخدمات" : "Create your account to access all services"}
            </p>
          </div>
          <SignUp
            routing="path"
            path={`${basePath}/sign-up`}
            signInUrl={`${basePath}/sign-in`}
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "shadow-xl shadow-blue-900/8 rounded-3xl border border-slate-100",
                headerTitle: "hidden",
                headerSubtitle: "hidden",
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
