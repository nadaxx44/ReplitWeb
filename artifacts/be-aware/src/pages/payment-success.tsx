import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

function getQueryParam(name: string): string | null {
  return new URLSearchParams(window.location.search).get(name);
}

function getRedirectPath(): string {
  const type     = getQueryParam("type");
  const ref      = getQueryParam("ref");
  const courseId = getQueryParam("courseId");
  if (type === "lms_course" && ref) {
    return `/lms/${ref}`;
  }
  if (courseId) {
    return `/learn/${courseId}`;
  }
  return "/frameworks";
}

export default function PaymentSuccess({ cancelled = false }: { cancelled?: boolean }) {
  const paymentId    = getQueryParam("payment_id");
  const redirectPath = getRedirectPath();
  const [, navigate] = useLocation();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (cancelled) return;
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
  }, [cancelled, navigate, redirectPath]);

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
        <p className="text-slate-500 mb-1">
          Your payment has been confirmed.
        </p>
        {paymentId && (
          <p className="text-xs text-slate-400 mb-4">Reference #{paymentId}</p>
        )}
        <p className="text-slate-500 mb-6">
          You now have full access to your course. Start learning at your own pace.
        </p>

        <div className="bg-blue-50 rounded-xl px-4 py-3 mb-6 flex items-center justify-center gap-2 text-sm text-blue-600">
          <Loader2 className="w-4 h-4 animate-spin" />
          Redirecting in {countdown}s…
        </div>

        <div className="flex flex-col gap-3">
          <Link
            to={redirectPath}
            className="w-full block bg-[#0F4C81] text-white py-3 rounded-xl font-semibold hover:bg-[#0d3f6e] transition-colors text-center"
          >
            {redirectPath.startsWith("/lms") || redirectPath.startsWith("/learn") ? "Go to My Course" : "Go to Framework Courses"}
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
