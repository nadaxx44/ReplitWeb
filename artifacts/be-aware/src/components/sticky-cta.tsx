import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { CalendarCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { track } from "@/lib/analytics";

const HIDDEN_PATHS = ["/book-a-session", "/sign-in", "/sign-up", "/admin", "/payment"];

export function StickyBookCTA() {
  const [location, setLocation] = useLocation();
  const { language } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 600);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (HIDDEN_PATHS.some((p) => location.startsWith(p))) return null;

  const label = language === "ar" ? "احجز جلسة" : "Book a Session";

  return (
    <div
      aria-hidden={!visible}
      className={`fixed bottom-4 inset-x-0 z-[90] flex justify-center pointer-events-none transition-all duration-300 px-4 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none"
      }`}
    >
      <button
        onClick={() => {
          track("cta_click", { label: "sticky_book_session" });
          setLocation("/book-a-session");
        }}
        className="pointer-events-auto inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0F4C81] text-white font-semibold text-sm shadow-lg shadow-[#0F4C81]/30 hover:bg-[#0d3f6c] hover:shadow-xl hover:shadow-[#0F4C81]/40 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0F4C81]"
        aria-label={label}
      >
        <CalendarCheck className="w-4 h-4" />
        <span>{label}</span>
      </button>
    </div>
  );
}

export default StickyBookCTA;
