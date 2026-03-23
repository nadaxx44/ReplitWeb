import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Shield, Menu, X, Globe, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
    { href: "#content", label: t.nav.content },
    { href: "/knowledge-hub", label: t.nav.hub, isRoute: true },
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
          ? "bg-[#061520]/95 backdrop-blur-lg border-b border-slate-700/50 shadow-md py-3"
          : "bg-[#061520]/80 backdrop-blur-sm border-b border-slate-700/30 py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          <Link href="/" className="flex items-center gap-3 group">
            <div className="bg-gradient-to-br from-[#0F4C81] to-[#2E86C1] p-2 rounded-xl text-white shadow-lg shadow-[#0F4C81]/30 group-hover:scale-105 transition-transform">
              <Shield className="w-6 h-6" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-xl font-bold text-white font-display tracking-tight">
                {language === 'ar' ? 'كن نبيه' : 'BeAware'}
              </span>
              <span className="text-[10px] font-medium text-cyan-400/80 tracking-widest uppercase">
                {language === 'ar' ? 'للأمن السيبراني' : 'Cybersecurity'}
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) =>
              link.isRoute ? (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleHashClick(e, link.href)}
                  className="text-sm font-medium text-slate-300 hover:text-cyan-400 transition-colors"
                >
                  {link.label}
                </a>
              )
            )}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLang}
              className="font-bold flex items-center gap-2 text-cyan-400 hover:text-cyan-300 hover:bg-white/5"
            >
              <Globe className="w-4 h-4" />
              {t.nav.toggleLang}
            </Button>
            <Button
              onClick={() => setLocation("/exam")}
              className="bg-gradient-to-r from-[#0F4C81] to-[#2E86C1] hover:from-[#0d3d68] hover:to-[#2570a0] text-white rounded-full px-6 shadow-lg shadow-[#0F4C81]/30"
            >
              {t.nav.quiz}
            </Button>
          </div>

          <button
            className="md:hidden p-2 text-slate-300"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-background border-b border-border shadow-lg py-4 px-4 flex flex-col gap-4">
          {navLinks.map((link) =>
            link.isRoute ? (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => handleNavClick(link)}
                className="block text-base font-medium text-foreground p-2 rounded-lg hover:bg-muted"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => { setMobileMenuOpen(false); handleHashClick(e, link.href); }}
                className="block text-base font-medium text-foreground p-2 rounded-lg hover:bg-muted"
              >
                {link.label}
              </a>
            )
          )}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <Button variant="outline" onClick={toggleLang} className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              {t.nav.toggleLang}
            </Button>
            <Button className="bg-primary text-white" onClick={() => { setMobileMenuOpen(false); setLocation("/exam"); }}>{t.nav.quiz}</Button>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { t, isRtl } = useLanguage();
  const [, setLocation] = useLocation();

  const footerLinks: { key: string; label: string; href: string; isRoute?: boolean }[] = [
    { key: "explore", label: t.nav.explore, href: "#explore" },
    { key: "services", label: t.nav.services, href: "#services" },
    { key: "content", label: t.nav.content, href: "#content" },
    { key: "hub", label: t.nav.hub, href: "/knowledge-hub", isRoute: true },
    { key: "about", label: t.nav.about, href: "#about" },
    { key: "contact", label: t.nav.contact, href: "#contact" },
    { key: "quiz", label: t.nav.quiz, href: "/exam", isRoute: true },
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
    <footer className="bg-foreground text-background py-16 border-t-4 border-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-24">
          
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="bg-primary p-2 rounded-xl text-white">
                <Shield className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold font-display tracking-tight">
                {t.hero.title}
              </span>
            </div>
            <p className="text-background/70 max-w-sm leading-relaxed">
              {t.hero.desc}
            </p>
          </div>

          <div className="space-y-6">
            <h3 className="text-lg font-bold font-display border-b border-background/20 pb-4 inline-block">
              {t.footer.linksTitle}
            </h3>
            <ul className="space-y-3">
              {footerLinks.map((item) => (
                <li key={item.key}>
                  {item.isRoute ? (
                    <Link
                      href={item.href}
                      className="text-background/70 hover:text-primary-foreground hover:underline transition-all flex items-center gap-2"
                    >
                      {isRtl ? <ArrowLeft className="w-4 h-4 text-primary" /> : <ArrowRight className="w-4 h-4 text-primary" />}
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      onClick={(e) => handleFooterHashClick(e, item.href)}
                      className="text-background/70 hover:text-primary-foreground hover:underline transition-all flex items-center gap-2"
                    >
                      {isRtl ? <ArrowLeft className="w-4 h-4 text-primary" /> : <ArrowRight className="w-4 h-4 text-primary" />}
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Col */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold font-display border-b border-background/20 pb-4 inline-block">
              {t.footer.newsletterTitle}
            </h3>
            <div className="flex gap-2">
              <Input 
                placeholder={t.contact.email} 
                className="bg-background/10 border-background/20 text-background placeholder:text-background/50"
              />
              <Button className="bg-primary hover:bg-primary/90 text-white shrink-0">
                {t.footer.newsletterSub}
              </Button>
            </div>
            <div className="pt-4 flex gap-4">
              <div className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary cursor-pointer transition-colors">
                <span className="font-bold">in</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary cursor-pointer transition-colors">
                <span className="font-bold">𝕏</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary cursor-pointer transition-colors">
                <span className="font-bold">Wa</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-16 pt-8 border-t border-background/10 text-center text-background/50 text-sm">
          {t.footer.rights}
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col font-sans overflow-x-hidden">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
