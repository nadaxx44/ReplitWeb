import { useState } from "react";
import { useLanguage } from "@/lib/i18n";
import { Shield, ArrowLeft, ArrowRight, Eye, EyeOff, UserPlus } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUser } from "@/lib/auth-context";

export default function SignUpPage() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [, setLocation] = useLocation();
  const { setUser } = useUser();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError(ar ? "كلمتا المرور غير متطابقتين" : "Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError(ar ? "كلمة المرور يجب أن تكون 8 أحرف على الأقل" : "Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, firstName, lastName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (ar ? "فشل إنشاء الحساب" : "Registration failed"));
      } else {
        setUser(data);
        setLocation("/");
      }
    } catch {
      setError(ar ? "حدث خطأ، يرجى المحاولة مجدداً" : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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
              {"العودة للرئيسية"}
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

          <div className="bg-white shadow-xl shadow-blue-900/8 rounded-3xl border border-slate-100 p-8">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-700">
                    {ar ? "الاسم الأول" : "First name"}
                  </label>
                  <Input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder={ar ? "أدخل اسمك" : "First name"}
                    autoComplete="given-name"
                    className="h-11 rounded-xl border-slate-200"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-semibold text-slate-700">
                    {ar ? "اسم العائلة" : "Last name"}
                  </label>
                  <Input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder={ar ? "اسم العائلة" : "Last name"}
                    autoComplete="family-name"
                    className="h-11 rounded-xl border-slate-200"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  {ar ? "البريد الإلكتروني" : "Email address"}
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={ar ? "أدخل بريدك الإلكتروني" : "Enter your email"}
                  required
                  autoComplete="email"
                  className="h-11 rounded-xl border-slate-200"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  {ar ? "كلمة المرور" : "Password"}
                </label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={ar ? "8 أحرف على الأقل" : "At least 8 characters"}
                    required
                    autoComplete="new-password"
                    className="h-11 rounded-xl border-slate-200 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-slate-700">
                  {ar ? "تأكيد كلمة المرور" : "Confirm password"}
                </label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={ar ? "أعد إدخال كلمة المرور" : "Re-enter your password"}
                  required
                  autoComplete="new-password"
                  className="h-11 rounded-xl border-slate-200"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="h-11 bg-gradient-to-r from-[#0F4C81] to-indigo-600 hover:from-[#0d3d68] hover:to-indigo-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 mt-1"
              >
                <UserPlus className="w-4 h-4" />
                {loading
                  ? (ar ? "جارٍ الإنشاء..." : "Creating account...")
                  : (ar ? "إنشاء الحساب" : "Create Account")}
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-slate-500">
              {ar ? "لديك حساب بالفعل؟" : "Already have an account?"}{" "}
              <Link href="/sign-in" className="font-semibold text-[#0F4C81] hover:underline">
                {ar ? "تسجيل الدخول" : "Sign in"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
