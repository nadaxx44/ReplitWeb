import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Shield, Menu, X, Globe, ArrowRight, ArrowLeft, LogIn, LogOut, User, CalendarCheck, Bell, AlertTriangle, RotateCcw, Loader2, GraduationCap, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth, useUser } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface NavLink {
  href: string;
  label: string;
  isRoute?: boolean;
}

export function Navbar() {
  const { t, language, setLanguage, isRtl } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { isSignedIn, isLoaded, signOut } = useAuth();
  const { user } = useUser();
  const ar = language === "ar";

  const { data: unreadData } = useQuery({
    queryKey: ["notifications-unread"],
    queryFn: () => api.getUnreadCount(),
    staleTime: 30_000,
    refetchInterval: 60_000,
    enabled: isLoaded && !!isSignedIn,
  });
  const unreadCount = unreadData?.count ?? 0;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleLang = () => {
    setLanguage(language === "en" ? "ar" : "en");
  };

  const navLinks: NavLink[] = [
    { href: "#explore", label: t.nav.explore },
    { href: "#services", label: t.nav.services },
    { href: "#about", label: t.nav.about },
    { href: "#contact", label: t.nav.contact },
  ];

  const scrollToSection = (hash: string) => {
    const currentPath = window.location.pathname.replace(import.meta.env.BASE_URL.replace(/\/$/, ""), "");
    if (currentPath !== "/" && currentPath !== "") {
      setLocation("/");
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 150);
    } else {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleHashClick = (e: React.MouseEvent, hash: string) => {
    e.preventDefault();
    scrollToSection(hash);
  };

  const handleNavClick = (link: NavLink) => {
    setMobileMenuOpen(false);
    if (link.isRoute) {
      setLocation(link.href);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-lg border-b border-slate-100 shadow-sm py-3"
          : "bg-white/80 backdrop-blur-md border-b border-slate-100/80 py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          <Link href="/" className="flex items-center gap-3 group">
            <div className="bg-blue-100 p-2 rounded-xl text-[#0F4C81] group-hover:bg-blue-200 transition-colors">
              <Shield className="w-6 h-6" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-xl font-bold text-[#0F4C81] font-display tracking-tight">
                {language === 'ar' ? 'كن نبيه' : 'BeAware'}
              </span>
              <span className="text-[10px] font-medium text-slate-500 tracking-widest uppercase">
                {language === 'ar' ? 'للأمن السيبراني' : 'Cybersecurity'}
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) =>
              link.isRoute ? (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-sm font-medium text-slate-600 hover:text-[#0F4C81] transition-colors"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => handleHashClick(e, link.href)}
                  className="text-sm font-medium text-slate-600 hover:text-[#0F4C81] transition-colors"
                >
                  {link.label}
                </a>
              )
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLang}
              className="font-semibold flex items-center gap-2 text-slate-600 hover:text-[#0F4C81] hover:bg-blue-50"
            >
              <Globe className="w-4 h-4" />
              {t.nav.toggleLang}
            </Button>
            {isLoaded && isSignedIn ? (
              <>
                <Link
                  href="/profile"
                  className="relative flex items-center justify-center w-9 h-9 rounded-full bg-blue-50 border border-blue-100 hover:bg-blue-100 hover:border-blue-200 transition-colors"
                  title={ar ? "الإشعارات" : "Notifications"}
                >
                  <Bell className="w-4 h-4 text-[#0F4C81]" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center px-1 leading-none">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </Link>
                <Link
                  href="/my-learning"
                  className="relative flex items-center justify-center w-9 h-9 rounded-full bg-blue-50 border border-blue-100 hover:bg-blue-100 hover:border-blue-200 transition-colors"
                  title={ar ? "مساراتي التعليمية" : "My Learning"}
                >
                  <GraduationCap className="w-4 h-4 text-[#0F4C81]" />
                </Link>
                <Link href="/profile" className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 hover:bg-blue-100 hover:border-blue-200 transition-colors cursor-pointer" title={ar ? "الملف الشخصي" : "My Profile"}>
                  <div className="w-6 h-6 rounded-full bg-[#0F4C81] flex items-center justify-center overflow-hidden">
                    {user?.imageUrl ? (
                      <img src={user.imageUrl} alt="" className="w-6 h-6 rounded-full object-cover" />
                    ) : (
                      <User className="w-3.5 h-3.5 text-white" />
                    )}
                  </div>
                  <span className="text-sm font-semibold text-[#0F4C81] max-w-[120px] truncate">
                    {user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || (ar ? "مرحباً" : "Hi")}
                  </span>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => signOut(() => setLocation("/"))}
                  className="text-slate-500 hover:text-red-500 hover:bg-red-50 flex items-center gap-1.5 rounded-full"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-xs font-medium">{ar ? "خروج" : "Sign out"}</span>
                </Button>
              </>
            ) : isLoaded ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => setLocation("/sign-in")}
                  className="rounded-full px-5 border-[#0F4C81] text-[#0F4C81] hover:bg-blue-50 font-semibold transition-all flex items-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  {ar ? "تسجيل الدخول" : "Sign In"}
                </Button>
                <Button
                  onClick={() => setLocation("/question-bank")}
                  className="bg-gradient-to-r from-[#0F4C81] to-indigo-600 hover:from-[#0d3d68] hover:to-indigo-700 text-white rounded-full px-6 shadow-md shadow-[#0F4C81]/20 hover:shadow-lg hover:shadow-[#0F4C81]/30 transition-all"
                >
                  {t.nav.quiz}
                </Button>
              </>
            ) : null}
          </div>

          <button
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-600 hover:bg-blue-50 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-slate-100 shadow-lg py-3 px-4 flex flex-col gap-1">
          {navLinks.map((link) =>
            link.isRoute ? (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => handleNavClick(link)}
                className="flex items-center min-h-[48px] px-3 py-2 text-base font-medium text-slate-700 rounded-xl hover:bg-blue-50 hover:text-[#0F4C81] transition-colors"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => { setMobileMenuOpen(false); handleHashClick(e, link.href); }}
                className="flex items-center min-h-[48px] px-3 py-2 text-base font-medium text-slate-700 rounded-xl hover:bg-blue-50 hover:text-[#0F4C81] transition-colors"
              >
                {link.label}
              </a>
            )
          )}
          <div className="flex flex-col gap-2 pt-3 mt-2 border-t border-slate-100">
            {isLoaded && isSignedIn ? (
              <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl bg-blue-50 border border-blue-100 min-h-[52px]">
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 flex-1 min-w-0"
                >
                  <div className="w-8 h-8 rounded-full bg-[#0F4C81] flex items-center justify-center shrink-0 overflow-hidden">
                    {user?.imageUrl ? (
                      <img src={user.imageUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <User className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <span className="text-sm font-semibold text-[#0F4C81] truncate max-w-[160px]">
                    {user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || (ar ? "مرحباً" : "Hi")}
                  </span>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => { setMobileMenuOpen(false); signOut(() => setLocation("/")); }}
                  className="text-red-500 hover:bg-red-50 flex items-center gap-1 text-sm min-h-[40px]"
                >
                  <LogOut className="w-4 h-4" />
                  {ar ? "خروج" : "Sign out"}
                </Button>
              </div>
            ) : null}
            {isLoaded && isSignedIn && (
              <Link
                href="/my-learning"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 min-h-[48px] px-3 py-2 text-base font-semibold text-[#0F4C81] rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors"
              >
                <GraduationCap className="w-5 h-5" />
                {ar ? "مساراتي التعليمية" : "My Learning"}
              </Link>
            )}
            {isLoaded && !isSignedIn ? (
              <Button
                variant="outline"
                onClick={() => { setMobileMenuOpen(false); setLocation("/sign-in"); }}
                className="w-full h-12 rounded-full border-[#0F4C81] text-[#0F4C81] font-semibold flex items-center justify-center gap-2 text-base"
              >
                <LogIn className="w-4 h-4" />
                {ar ? "تسجيل الدخول" : "Sign In"}
              </Button>
            ) : null}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={toggleLang}
                className="flex items-center gap-2 border-slate-200 text-slate-600 flex-1 h-11 text-sm"
              >
                <Globe className="w-4 h-4" />
                {t.nav.toggleLang}
              </Button>
              <Button
                className="bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white rounded-full flex-1 h-11 text-sm"
                onClick={() => { setMobileMenuOpen(false); setLocation("/question-bank"); }}
              >
                {t.nav.quiz}
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { t, language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();

  const footerLinks: { key: string; label: string; href: string; isRoute?: boolean }[] = [
    { key: "explore", label: t.nav.explore, href: "#explore" },
    { key: "services", label: t.nav.services, href: "#services" },
    { key: "hub", label: t.nav.hub, href: "/knowledge-hub", isRoute: true },
    { key: "about", label: t.nav.about, href: "#about" },
    { key: "contact", label: t.nav.contact, href: "#contact" },
    { key: "quiz", label: t.nav.quiz, href: "/question-bank", isRoute: true },
    { key: "book", label: language === "ar" ? "احجز جلسة" : "Book a Session", href: "/book-a-session", isRoute: true },
  ];

  const handleFooterHashClick = (e: React.MouseEvent, hash: string) => {
    const currentPath = window.location.pathname.replace(import.meta.env.BASE_URL.replace(/\/$/, ""), "");
    if (currentPath !== "/" && currentPath !== "") {
      e.preventDefault();
      setLocation("/");
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };
  
  return (
    <footer className="bg-[#0F4C81] text-white py-16 border-t border-[#0a3d6b]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-24">
          
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-xl text-white">
                <Shield className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold font-display tracking-tight text-white">
                {t.hero.title}
              </span>
            </div>
            <p className="text-white/70 max-w-sm leading-relaxed text-sm">
              {t.hero.desc}
            </p>
          </div>

          <div className="space-y-6">
            <h3 className="text-lg font-bold font-display border-b border-white/20 pb-4 inline-block text-white">
              {t.footer.linksTitle}
            </h3>
            <ul className="space-y-3">
              {footerLinks.map((item) => (
                <li key={item.key}>
                  {item.isRoute ? (
                    <Link
                      href={item.href}
                      className="text-white/70 hover:text-white transition-all flex items-center gap-2 text-sm"
                    >
                      {isRtl ? <ArrowLeft className="w-4 h-4 text-blue-300" /> : <ArrowRight className="w-4 h-4 text-blue-300" />}
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      onClick={(e) => handleFooterHashClick(e, item.href)}
                      className="text-white/70 hover:text-white transition-all flex items-center gap-2 text-sm"
                    >
                      {isRtl ? <ArrowLeft className="w-4 h-4 text-blue-300" /> : <ArrowRight className="w-4 h-4 text-blue-300" />}
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Col */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold font-display border-b border-white/20 pb-4 inline-block text-white">
              {t.footer.newsletterTitle}
            </h3>
            <div className="flex gap-2">
              <Input 
                placeholder={t.contact.email} 
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-blue-300"
              />
              <Button className="bg-white text-[#0F4C81] hover:bg-blue-50 font-semibold shrink-0">
                {t.footer.newsletterSub}
              </Button>
            </div>
            <div className="pt-4 flex gap-4">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/25 cursor-pointer transition-colors text-white">
                <span className="font-bold text-sm">in</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/25 cursor-pointer transition-colors text-white">
                <span className="font-bold text-sm">𝕏</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/25 cursor-pointer transition-colors text-white">
                <span className="font-bold text-sm">Wa</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-16 pt-8 border-t border-white/15 text-center text-white/50 text-sm">
          {t.footer.rights}
        </div>
      </div>
    </footer>
  );
}

function StickyBookCTA() {
  const { language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const [location] = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (location === "/book-a-session") return null;

  return (
    <button
      onClick={() => setLocation("/book-a-session")}
      aria-label={language === "ar" ? "احجز جلسة" : "Book a Session"}
      className={`fixed bottom-6 z-40 flex items-center gap-2 px-5 py-3 rounded-full
        bg-[#0F4C81] text-white text-sm font-semibold shadow-lg shadow-[#0F4C81]/30
        hover:bg-[#0d3d68] hover:shadow-xl hover:shadow-[#0F4C81]/40
        active:scale-95 transition-all duration-200
        ${isRtl ? "left-6" : "right-6"}
        ${visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 pointer-events-none"}
      `}
    >
      <CalendarCheck className="w-4 h-4 shrink-0" />
      <span>{language === "ar" ? "احجز جلسة" : "Book a Session"}</span>
    </button>
  );
}

// ── Ask Nabeh Floating CTA ────────────────────────────────────────────────────
function StickyAskNabehCTA() {
  const { language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const [location] = useLocation();
  const [visible, setVisible] = useState(false);
  const { isSignedIn, isLoaded } = useAuth();

  const { data: settings = [] } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => api.getSettings(),
    staleTime: 60_000,
    enabled: isLoaded && !!isSignedIn,
  });

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!isLoaded || !isSignedIn) return null;

  const settingMap = Object.fromEntries(settings.map((s: { key: string; value: string }) => [s.key, s.value]));
  if (settings.length > 0 && settingMap["showAskNabehButton"] !== "published") return null;
  if (location === "/ask-nabeh") return null;

  const labelEn = settingMap["askNabehLabelEn"] || "Ask Nabeh";
  const labelAr = settingMap["askNabehLabelAr"] || "أسئل نبيه";
  const label = language === "ar" ? labelAr : labelEn;

  return (
    <button
      onClick={() => setLocation("/ask-nabeh")}
      aria-label={label}
      className={`fixed bottom-20 z-40 flex items-center gap-2 px-5 py-3 rounded-full
        bg-purple-600 text-white text-sm font-semibold shadow-lg shadow-purple-500/30
        hover:bg-purple-700 hover:shadow-xl hover:shadow-purple-500/40
        active:scale-95 transition-all duration-200
        ${isRtl ? "left-6" : "right-6"}
        ${visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 pointer-events-none"}
      `}
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </button>
  );
}

// ── Grace Period / Deletion Banner ───────────────────────────────────────────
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
        <StickyAskNabehCTA />
      </div>
    </div>
  );
}
