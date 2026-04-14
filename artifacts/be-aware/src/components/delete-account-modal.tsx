import { useState, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useClerk } from "@clerk/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle, Trash2, Mail, RefreshCw, CheckCircle2,
  X, Loader2, ShieldAlert, Clock, ArrowLeft, Eye, EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

type Step = "warning" | "otp" | "success";

interface Props {
  isAr: boolean;
  onClose: () => void;
}

const RESEND_COOLDOWN = 60; // seconds between resends

export function DeleteAccountModal({ isAr, onClose }: Props) {
  const ar = isAr;
  const { signOut } = useClerk();
  const qc = useQueryClient();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("warning");
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [gracePeriodEndsAt, setGracePeriodEndsAt] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    timerRef.current = setInterval(() => {
      setResendCooldown(s => {
        if (s <= 1) { if (timerRef.current) clearInterval(timerRef.current); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [resendCooldown]);

  // ── Step 1: Request deletion → send OTP ────────────────────────────────────
  async function handleRequest() {
    setLoading(true);
    setError("");
    try {
      const result = await api.requestAccountDeletion();
      setMaskedEmail(result.email);
      setStep("otp");
      setResendCooldown(RESEND_COOLDOWN);
      inputRefs.current[0]?.focus();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Request failed";
      if (msg.includes("already scheduled")) {
        toast({ title: ar ? "الحساب مجدول للحذف" : "Account Already Scheduled", description: ar ? "حسابك مجدول بالفعل للحذف." : "Your account is already scheduled for deletion.", variant: "destructive" });
        onClose();
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  // ── OTP input handling ──────────────────────────────────────────────────────
  function handleOtpChange(index: number, value: string) {
    const clean = value.replace(/\D/g, "").slice(-1);
    const newOtp = [...otp];
    newOtp[index] = clean;
    setOtp(newOtp);
    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handleOtpPaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6).split("");
    const newOtp = [...otp];
    digits.forEach((d, i) => { if (i < 6) newOtp[i] = d; });
    setOtp(newOtp);
    const nextEmpty = newOtp.findIndex(d => !d);
    inputRefs.current[nextEmpty === -1 ? 5 : nextEmpty]?.focus();
  }

  // ── Step 2: Verify OTP ──────────────────────────────────────────────────────
  async function handleVerify() {
    const code = otp.join("");
    if (code.length < 6) {
      setError(ar ? "أدخل الرمز المكون من 6 أرقام" : "Enter the full 6-digit code");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await api.verifyDeletionOtp(code);
      setGracePeriodEndsAt(result.gracePeriodEndsAt);
      qc.invalidateQueries({ queryKey: ["deletion-status"] });
      setStep("success");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Verification failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  // ── Resend OTP ──────────────────────────────────────────────────────────────
  async function handleResend() {
    if (resendCooldown > 0 || resendLoading) return;
    setResendLoading(true);
    setError("");
    try {
      await api.resendDeletionOtp();
      setOtp(["", "", "", "", "", ""]);
      setResendCooldown(RESEND_COOLDOWN);
      inputRefs.current[0]?.focus();
      toast({ title: ar ? "تم إرسال رمز جديد" : "New code sent", description: ar ? "تم إرسال رمز تحقق جديد إلى بريدك الإلكتروني." : "A new verification code was sent to your email." });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Resend failed";
      setError(msg);
    } finally {
      setResendLoading(false);
    }
  }

  // ── Close and sign out after deletion confirmed ─────────────────────────────
  async function handleDone() {
    await signOut().catch(() => {});
  }

  const graceEndDate = gracePeriodEndsAt
    ? new Date(gracePeriodEndsAt).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })
    : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget && step !== "success") onClose(); }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
        dir={ar ? "rtl" : "ltr"}
      >
        <AnimatePresence mode="wait">

          {/* ── Step 1: Warning ──────────────────────────────────────────────── */}
          {step === "warning" && (
            <motion.div key="warning" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center">
                    <Trash2 className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <h2 className="font-bold text-base text-slate-800">{ar ? "حذف الحساب" : "Delete Account"}</h2>
                    <p className="text-xs text-slate-400">{ar ? "إجراء لا يمكن التراجع عنه بعد 30 يومًا" : "Irreversible after 30-day grace period"}</p>
                  </div>
                </div>
                <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-amber-700 font-semibold text-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {ar ? "قبل المتابعة، يرجى الملاحظة:" : "Before continuing, please note:"}
                </div>
                <ul className="space-y-2 text-sm text-amber-800 list-none">
                  {[
                    ar ? "سيتم إرسال رمز تحقق إلى بريدك الإلكتروني" : "A verification code will be sent to your email",
                    ar ? "سيبدأ حسابك في فترة سماح مدتها 30 يوماً" : "Your account enters a 30-day grace period",
                    ar ? "يمكنك استعادة حسابك في أي وقت خلال 30 يوماً" : "You can restore your account any time within 30 days",
                    ar ? "بعد 30 يوماً، تُحذف جميع بياناتك نهائياً" : "After 30 days, all your data is permanently deleted",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 flex items-center gap-3">
                <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                <p className="text-xs text-slate-600">
                  {ar
                    ? "لديك 30 يوماً لاستعادة حسابك بعد التأكيد. إذا لم تفعل، سيتم الحذف تلقائياً."
                    : "You have 30 days to restore your account after confirming. If you don't, it will be permanently deleted."}
                </p>
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">{error}</p>}

              <div className="flex gap-3 pt-1">
                <Button variant="outline" onClick={onClose} className="flex-1 rounded-2xl" disabled={loading}>
                  {ar ? "إلغاء" : "Cancel"}
                </Button>
                <Button
                  onClick={handleRequest}
                  disabled={loading}
                  className="flex-1 rounded-2xl bg-red-500 hover:bg-red-600 text-white border-0"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                    <>
                      <Mail className="w-4 h-4 me-2" />
                      {ar ? "إرسال رمز التحقق" : "Send Verification Code"}
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          )}

          {/* ── Step 2: OTP Entry ────────────────────────────────────────────── */}
          {step === "otp" && (
            <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-6 space-y-5">
              <div className="flex items-start justify-between">
                <button onClick={() => { setStep("warning"); setError(""); }} className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 transition-colors">
                  <ArrowLeft className={`w-4 h-4 ${ar ? "rotate-180" : ""}`} />
                </button>
                <div className="text-center flex-1 px-3">
                  <div className="w-10 h-10 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-2">
                    <ShieldAlert className="w-5 h-5 text-red-500" />
                  </div>
                  <h2 className="font-bold text-base text-slate-800">{ar ? "أدخل رمز التحقق" : "Enter Verification Code"}</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {ar ? `تم الإرسال إلى ${maskedEmail}` : `Sent to ${maskedEmail}`}
                  </p>
                </div>
                <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* OTP digit boxes */}
              <div className="flex justify-center gap-2" onPaste={handleOtpPaste}>
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => { inputRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => handleOtpKeyDown(i, e)}
                    className={`w-11 h-14 text-center text-xl font-bold border-2 rounded-2xl outline-none transition-all
                      ${digit ? "border-primary bg-primary/5 text-primary" : "border-slate-200 bg-slate-50 text-slate-800"}
                      focus:border-primary focus:bg-primary/5`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  {ar ? "ينتهي الرمز خلال 10 دقائق" : "Code expires in 10 minutes"}
                </div>
                <button
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || resendLoading}
                  className="flex items-center gap-1 font-semibold text-primary disabled:text-slate-300 disabled:cursor-not-allowed hover:underline transition-colors"
                >
                  {resendLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                  {resendCooldown > 0
                    ? `${ar ? "إعادة إرسال" : "Resend"} (${resendCooldown}s)`
                    : (ar ? "إعادة إرسال الرمز" : "Resend code")}
                </button>
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 rounded-xl px-3 py-2">{error}</p>}

              <Button
                onClick={handleVerify}
                disabled={loading || otp.join("").length < 6}
                className="w-full rounded-2xl bg-red-500 hover:bg-red-600 text-white border-0 h-11"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                  ar ? "تأكيد حذف الحساب" : "Confirm Account Deletion"
                )}
              </Button>

              <p className="text-xs text-center text-slate-400">
                {ar
                  ? "لم تطلب حذف الحساب؟ تجاهل هذا الرمز وحسابك بأمان."
                  : "Didn't request deletion? Ignore this code — your account is safe."}
              </p>
            </motion.div>
          )}

          {/* ── Step 3: Success ──────────────────────────────────────────────── */}
          {step === "success" && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="p-6 space-y-5 text-center">
              <div className="w-16 h-16 rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto">
                <Clock className="w-8 h-8 text-amber-500" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-slate-800">
                  {ar ? "تم جدولة حذف الحساب" : "Account Deletion Scheduled"}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {ar
                    ? `حسابك في فترة السماح. سيتم الحذف النهائي في ${graceEndDate}.`
                    : `Your account is in the grace period. Permanent deletion on ${graceEndDate}.`}
                </p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-start">
                <div className="flex items-center gap-2 text-green-700 font-semibold text-sm mb-2">
                  <CheckCircle2 className="w-4 h-4" />
                  {ar ? "يمكنك استعادة حسابك" : "You can still restore your account"}
                </div>
                <p className="text-xs text-green-700">
                  {ar
                    ? `قبل ${graceEndDate}، سجّل دخولك وانقر على "استعادة الحساب" لإلغاء الحذف.`
                    : `Before ${graceEndDate}, sign in and click "Restore Account" to cancel deletion.`}
                </p>
              </div>

              <Button
                onClick={handleDone}
                className="w-full rounded-2xl h-11"
              >
                {ar ? "تسجيل الخروج" : "Sign Out"}
              </Button>
            </motion.div>
          )}

        </AnimatePresence>
      </motion.div>
    </div>
  );
}
