import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { useLocation, useSearch } from "wouter";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import {
  ShieldCheck, Loader2, AlertCircle, CheckCircle2, LogIn, UserPlus,
} from "lucide-react";

export default function LmsAcceptInvitePage() {
  const { isSignedIn, isLoaded, user } = useUser();
  const [, navigate] = useLocation();
  const search = useSearch();
  const { language } = useLanguage();
  const isAr = language === "ar";
  const [accepted, setAccepted] = useState(false);
  const [acceptError, setAcceptError] = useState<string | null>(null);

  const token = new URLSearchParams(search).get("token") ?? "";

  const { data: invite, isLoading: validating, error: validateError } = useQuery({
    queryKey: ["invite-validate", token],
    queryFn: () => api.validateInviteToken(token),
    enabled: !!token,
    retry: false,
  });

  const acceptMutation = useMutation({
    mutationFn: () => api.acceptInvite(token),
    onSuccess: () => {
      setAccepted(true);
      setTimeout(() => navigate("/my-learning", { replace: true }), 2000);
    },
    onError: (e: Error) => {
      setAcceptError(e.message);
    },
  });

  useEffect(() => {
    if (isLoaded && isSignedIn && invite?.valid && !accepted && !acceptError) {
      acceptMutation.mutate();
    }
  }, [isLoaded, isSignedIn, invite?.valid]);

  const lbl = {
    loading:       isAr ? "جارٍ التحقق من الدعوة..." : "Verifying your invitation...",
    invalid:       isAr ? "دعوة غير صالحة" : "Invalid invitation",
    invalidDesc:   isAr ? "هذه الدعوة غير صالحة أو منتهية الصلاحية أو تم استخدامها مسبقًا." : "This invitation is invalid, expired, or has already been used.",
    title:         isAr ? "دعوة إلى منصة التعلّم" : "Learning Platform Invitation",
    invitedTo:     isAr ? "لقد دُعيت للانضمام إلى" : "You've been invited to join",
    as:            isAr ? "بدور" : "as",
    manager:       isAr ? "مدير" : "Manager",
    learner:       isAr ? "متعلم" : "Learner",
    signInTitle:   isAr ? "سجّل الدخول لقبول الدعوة" : "Sign in to accept",
    signInDesc:    isAr ? "ستحتاج إلى تسجيل الدخول أو إنشاء حساب لقبول هذه الدعوة. بعد ذلك ستُعيّنك في برامج التدريب مباشرةً." : "Sign in or create an account to accept this invitation. You'll be enrolled in your training courses immediately.",
    signIn:        isAr ? "تسجيل الدخول" : "Sign In",
    createAccount: isAr ? "إنشاء حساب" : "Create Account",
    accepting:     isAr ? "جارٍ قبول الدعوة..." : "Accepting invitation...",
    accepted:      isAr ? "تم قبول الدعوة بنجاح!" : "Invitation accepted!",
    redirect:      isAr ? "سيتم توجيهك إلى صفحة التعلّم..." : "Redirecting to your learning portal...",
    errorTitle:    isAr ? "تعذّر قبول الدعوة" : "Could not accept invitation",
    goLearning:    isAr ? "الذهاب إلى التعلّم" : "Go to My Learning",
    noToken:       isAr ? "رابط الدعوة غير مكتمل" : "Invitation link is incomplete",
    noTokenDesc:   isAr ? "تحقق من رابط الدعوة في بريدك الإلكتروني وحاول مرة أخرى." : "Please check the invite link in your email and try again.",
  };

  if (!token) {
    return (
      <Layout>
        <InviteCard icon={<AlertCircle className="w-8 h-8 text-amber-400" />} title={lbl.noToken} desc={lbl.noTokenDesc} isAr={isAr} />
      </Layout>
    );
  }

  if (validating || !isLoaded) {
    return (
      <Layout>
        <InviteCard icon={<Loader2 className="w-8 h-8 text-blue-400 animate-spin" />} title={lbl.loading} isAr={isAr} />
      </Layout>
    );
  }

  if (validateError || !invite?.valid) {
    const errMsg = (validateError as Error)?.message ?? "";
    return (
      <Layout>
        <InviteCard icon={<AlertCircle className="w-8 h-8 text-red-400" />} title={lbl.invalid} desc={errMsg || lbl.invalidDesc} isAr={isAr} />
      </Layout>
    );
  }

  if (accepted) {
    return (
      <Layout>
        <InviteCard
          icon={<CheckCircle2 className="w-8 h-8 text-green-500" />}
          title={lbl.accepted}
          desc={lbl.redirect}
          isAr={isAr}
        />
      </Layout>
    );
  }

  if (acceptError) {
    return (
      <Layout>
        <InviteCard
          icon={<AlertCircle className="w-8 h-8 text-red-400" />}
          title={lbl.errorTitle}
          desc={acceptError}
          isAr={isAr}
          action={
            <Button className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-2"
              onClick={() => navigate("/my-learning")}>{lbl.goLearning}</Button>
          }
        />
      </Layout>
    );
  }

  const roleLabel = invite.role === "manager" ? lbl.manager : lbl.learner;
  const redirectBack = `/lms/accept-invite?token=${encodeURIComponent(token)}`;

  return (
    <Layout>
      <div className={`min-h-screen bg-gradient-to-b from-slate-50 to-white flex items-center justify-center px-4 py-16${isAr ? " font-arabic" : ""}`} dir={isAr ? "rtl" : "ltr"}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="bg-white rounded-3xl border border-slate-100 shadow-lg max-w-md w-full p-8 text-center">
          {/* Brand mark */}
          <div className="w-16 h-16 rounded-2xl bg-[#0F4C81] text-white flex items-center justify-center mx-auto mb-5">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <h1 className="text-xl font-bold text-slate-800 mb-2">{lbl.title}</h1>

          <div className="bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 mb-6">
            <p className="text-sm text-slate-600">
              {lbl.invitedTo}{" "}
              <span className="font-bold text-[#0F4C81]">{invite.orgName}</span>
              {" "}{lbl.as}{" "}
              <span className="font-bold text-slate-800">{roleLabel}</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">{invite.email}</p>
          </div>

          {!isSignedIn ? (
            <>
              <p className="text-sm text-slate-600 mb-5">{lbl.signInDesc}</p>
              <div className="space-y-3">
                <Button
                  className="w-full rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-2"
                  onClick={() => navigate(`/sign-in?redirect_url=${encodeURIComponent(redirectBack)}`)}
                >
                  <LogIn className="w-4 h-4" />
                  {lbl.signIn}
                </Button>
                <Button
                  variant="outline"
                  className="w-full rounded-xl border-slate-200 gap-2"
                  onClick={() => navigate(`/sign-up?redirect_url=${encodeURIComponent(redirectBack)}`)}
                >
                  <UserPlus className="w-4 h-4" />
                  {lbl.createAccount}
                </Button>
              </div>
            </>
          ) : acceptMutation.isPending ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <Loader2 className="w-7 h-7 text-blue-500 animate-spin" />
              <p className="text-sm text-slate-500">{lbl.accepting}</p>
            </div>
          ) : null}
        </motion.div>
      </div>
    </Layout>
  );
}

function InviteCard({ icon, title, desc, isAr, action }: {
  icon: React.ReactNode;
  title: string;
  desc?: string;
  isAr: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div className={`min-h-[60vh] flex items-center justify-center px-4${isAr ? " font-arabic" : ""}`} dir={isAr ? "rtl" : "ltr"}>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl border border-slate-100 shadow-md max-w-sm w-full p-8 text-center">
        <div className="flex justify-center mb-4">{icon}</div>
        <h2 className="text-lg font-bold text-slate-800 mb-2">{title}</h2>
        {desc && <p className="text-sm text-slate-500">{desc}</p>}
        {action && <div className="mt-5">{action}</div>}
      </motion.div>
    </div>
  );
}
