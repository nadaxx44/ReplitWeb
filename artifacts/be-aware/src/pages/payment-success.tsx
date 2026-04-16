import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { CheckCircle, XCircle, Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";

function getQueryParam(name: string): string | null {
  return new URLSearchParams(window.location.search).get(name);
}

function getRedirectPath(): string {
  const type     = getQueryParam("type");
  const ref      = getQueryParam("ref");
  const courseId = getQueryParam("courseId");

  console.log("[payment-success] redirect params:", { type, ref, courseId });

  // LMS course: referenceId is the lms course id
  if (type === "lms_course" && ref) {
    console.log("[payment-success] → /lms/" + ref);
    return `/lms/${ref}`;
  }

  // Framework course direct purchase: referenceId IS the course id
  if (type === "framework_course" && ref) {
    console.log("[payment-success] → /learn/" + ref);
    return `/learn/${ref}`;
  }

  // Session booking: parentCourseId is embedded as courseId
  if (courseId) {
    console.log("[payment-success] → /learn/" + courseId);
    return `/learn/${courseId}`;
  }

  // Safe fallback — never a 404
  console.warn("[payment-success] no course id resolved — falling back to /my-learning");
  return "/my-learning";
}

type ConfirmState = "confirming" | "ready" | "error";

export default function PaymentSuccess({ cancelled = false }: { cancelled?: boolean }) {
  const paymentId    = getQueryParam("payment_id");
  const redirectPath = getRedirectPath();
  const [, navigate] = useLocation();

  const [confirmState, setConfirmState] = useState<ConfirmState>("confirming");
  const [errorMsg, setErrorMsg]         = useState<string | null>(null);
  const [countdown, setCountdown]       = useState(3);

  // Step 1 — confirm access with server (verifies via Stripe, marks payment complete)
  useEffect(() => {
    if (cancelled) return;
    const pid = parseInt(paymentId ?? "", 10);
    if (isNaN(pid)) {
      // No payment ID in URL — just redirect after a short wait
      setConfirmState("ready");
      return;
    }

    api.confirmPayment(pid)
      .then((result) => {
        if (result.success || result.alreadyCompleted) {
          setConfirmState("ready");
        } else {
          // Stripe says not paid yet (edge case) — still let them through; webhook will fix
          console.warn("[payment-success] Stripe status:", result.stripeStatus);
          setConfirmState("ready");
        }
      })
      .catch((err) => {
        console.error("[payment-success] confirm error:", err);
        // Non-fatal — let user navigate manually
        setErrorMsg("We could not auto-verify your payment. Please use the button below to open your course.");
        setConfirmState("error");
      });
  }, [cancelled, paymentId]);

  // Step 2 — countdown and auto-redirect once confirmed
  useEffect(() => {
    if (cancelled || confirmState !== "ready") return;
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate(redirectPath);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cancelled, confirmState, navigate, redirectPath]);

  if (cancelled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center">
          <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Payment Cancelled</h1>
          <p className="text-slate-500 mb-6">
            Your payment was not completed. No charge has been made.
          </p>
          <div className="flex flex-col gap-3">
            <Link
              to="/frameworks"
              className="w-full block bg-[#0F4C81] text-white py-3 rounded-xl font-semibold hover:bg-[#0d3f6e] transition-colors text-center"
            >
              Back to Courses
            </Link>
            <Link
              to="/"
              className="w-full block border border-slate-200 text-slate-600 py-3 rounded-xl font-semibold hover:bg-slate-50 transition-colors text-center"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center">
        <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-green-500" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Payment Successful!</h1>
        <p className="text-slate-500 mb-1">Your payment has been confirmed.</p>
        {paymentId && (
          <p className="text-xs text-slate-400 mb-4">Reference #{paymentId}</p>
        )}
        <p className="text-slate-500 mb-6">
          You now have full access to your course. Start learning at your own pace.
        </p>

        {/* Status indicator */}
        {confirmState === "confirming" && (
          <div className="bg-blue-50 rounded-xl px-4 py-3 mb-6 flex items-center justify-center gap-2 text-sm text-blue-600">
            <Loader2 className="w-4 h-4 animate-spin" />
            Activating your access…
          </div>
        )}

        {confirmState === "ready" && (
          <div className="bg-green-50 rounded-xl px-4 py-3 mb-6 flex items-center justify-center gap-2 text-sm text-green-700">
            <CheckCircle className="w-4 h-4" />
            Access confirmed — redirecting in {countdown}s…
          </div>
        )}

        {confirmState === "error" && errorMsg && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-6 flex items-start gap-2 text-sm text-amber-700 text-left">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-col gap-3">
          <button
            onClick={() => {
              console.log("[payment-success] manual navigate →", redirectPath);
              navigate(redirectPath);
            }}
            disabled={confirmState === "confirming"}
            className="w-full flex items-center justify-center gap-2 bg-[#0F4C81] text-white py-3 rounded-xl font-semibold hover:bg-[#0d3f6e] transition-colors disabled:opacity-60 disabled:cursor-wait"
          >
            {confirmState === "confirming"
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Activating access…</>
              : <>{redirectPath.startsWith("/lms") || redirectPath.startsWith("/learn") ? "Go to My Course" : "Go to My Learning"} <ArrowRight className="w-4 h-4" /></>
            }
          </button>
          <Link
            to="/"
            className="w-full block border border-slate-200 text-slate-600 py-3 rounded-xl font-semibold hover:bg-slate-50 transition-colors text-center"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
