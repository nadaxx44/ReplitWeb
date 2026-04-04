import { useAuth } from "@/lib/auth-context";
import { Redirect } from "wouter";
import { Shield } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isSignedIn, isLoaded } = useAuth();
  const { language } = useLanguage();
  const ar = language === "ar";

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="flex flex-col items-center gap-4 text-[#0F4C81]">
          <div className="bg-blue-100 p-4 rounded-2xl animate-pulse">
            <Shield className="w-8 h-8" />
          </div>
          <p className="text-sm font-medium text-slate-500">
            {ar ? "جارٍ التحقق..." : "Verifying..."}
          </p>
        </div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Redirect to="/sign-in" />;
  }

  return <>{children}</>;
}
