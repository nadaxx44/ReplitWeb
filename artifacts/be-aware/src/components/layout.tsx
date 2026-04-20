import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useAuth, useUser } from "@clerk/react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Loader2, CalendarCheck, RotateCcw, AlertTriangle } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { api } from "@/lib/api";

function AskNabehMiniChat() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [isOpen, setIsOpen] = useState(false);
  const side = ar ? "right-6" : "left-6";

  return (
    <>
      <button
        onClick={() => setIsOpen((v) => !v)}
        className={`fixed bottom-20 z-40 ${side} rounded-full bg-purple-600 text-white px-5 py-3 text-sm font-semibold shadow-lg shadow-purple-500/30 hover:bg-purple-700 active:scale-95 transition-all duration-200`}
        aria-label={ar ? "أسئل نبيه" : "Ask Nabeeh"}
      >
        {ar ? "أسئل نبيه" : "Ask Nabeeh"}
      </button>
      {isOpen ? (
        <div
          dir={ar ? "rtl" : "ltr"}
          className={`fixed bottom-[84px] z-50 ${side} w-[320px] max-w-[calc(100vw-3rem)] rounded-2xl border border-purple-100 bg-white shadow-2xl overflow-hidden`}
        >
          <div className="bg-purple-600 px-4 py-3 flex items-center justify-between">
            <span className="text-white font-semibold text-sm">{ar ? "أسئل نبيه" : "Ask Nabeeh"}</span>
            <button onClick={() => setIsOpen(false)} className="text-purple-200 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

function DeletionBanner() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const { isSignedIn, isLoaded } = useAuth();
  const qc = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: status } = useQuery({
    queryKey: ["deletion-status"],
    queryFn: () => api.getDeletionStatus(),
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
    enabled: isLoaded && !!isSignedIn,
  });

  const cancelMut = useMutation({
    mutationFn: () => api.cancelAccountDeletion(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["deletion-status"] });
      setLocation("/profile");
    },
  });

  if (!isLoaded || !isSignedIn || status?.status !== "grace_period") return null;

  const endDate = status.gracePeriodEndsAt
    ? new Date(status.gracePeriodEndsAt).toLocaleDateString(ar ? "ar-SA" : "en-GB", { day: "2-digit", month: "long", year: "numeric" })
    : "";

  return (
    <div className="fixed top-0 inset-x-0 z-50 bg-red-600 text-white" dir={ar ? "rtl" : "ltr"}>
      <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center gap-3 flex-wrap justify-between">
        <div className="flex items-center gap-2 text-sm font-medium">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {ar
            ? `حسابك مجدول للحذف النهائي في ${endDate}. سجّل الدخول للاستعادة.`
            : `Your account is scheduled for permanent deletion on ${endDate}.`}
        </div>
        <button
          onClick={() => cancelMut.mutate()}
          disabled={cancelMut.isPending}
          className="flex items-center gap-1.5 bg-white text-red-600 text-xs font-bold px-3 py-1.5 rounded-full hover:bg-red-50 transition-colors shrink-0"
        >
          {cancelMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
          {ar ? "استعادة الحساب" : "Restore Account"}
        </button>
      </div>
    </div>
  );
}

function Footer() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const [location, setLocation] = useLocation();

  const goToSection = (sectionId: string) => {
    const scroll = () =>
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }, 80);

    if (location === "/") {
      scroll();
    } else {
      setLocation("/");
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }, 300);
    }
  };

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-sm text-slate-600 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>{ar ? "كن نبيه — منصة توعوية للأمن السيبراني" : "BeAware — Cybersecurity awareness platform"}</div>
        <div className="flex items-center gap-3">
          <button onClick={() => goToSection("contact")} className="hover:text-slate-900 transition-colors cursor-pointer">
            {ar ? "تواصل" : "Contact"}
          </button>
          <button onClick={() => goToSection("about")} className="hover:text-slate-900 transition-colors cursor-pointer">
            {ar ? "من نحن" : "About"}
          </button>
        </div>
      </div>
    </footer>
  );
}

function StickyBookCTA() {
  const { language, isRtl } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const ar = language === "ar";
  const label = ar ? "احجز جلسة" : "Book a Session";
  const hSide = isRtl ? "right-6" : "left-6";

  return (
    <button
      onClick={() => setLocation("/book-a-session")}
      aria-label={label}
      className={`fixed bottom-6 z-40 flex items-center gap-2 px-5 py-3 rounded-full bg-sky-600 text-white text-sm font-semibold shadow-lg shadow-sky-500/30 hover:bg-sky-700 hover:shadow-xl hover:shadow-sky-500/40 active:scale-95 transition-all duration-200 ${hSide} ${visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 pointer-events-none"}`}
    >
      <CalendarCheck className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </button>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { isSignedIn, isLoaded } = useAuth();

  const { data: status } = useQuery({
    queryKey: ["deletion-status"],
    queryFn: () => api.getDeletionStatus(),
    staleTime: 60_000,
    enabled: isLoaded && !!isSignedIn,
  });

  const hasBanner = isLoaded && isSignedIn && status?.status === "grace_period";

  return (
    <div className="min-h-screen flex flex-col font-sans overflow-x-hidden">
      <DeletionBanner />
      <div className={hasBanner ? "pt-10" : ""}>
        <Navbar />
        <main className="flex-1 pt-[72px]">{children}</main>
        <Footer />
        <StickyBookCTA />
        <AskNabehMiniChat />
      </div>
    </div>
  );
}
