import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Shield, Menu, X, Globe, ArrowRight, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Navbar() {
  const { t, language, setLanguage, isRtl } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const navLinks = [
    { href: "#services", label: t.nav.services },
    { href: "#content", label: t.nav.content },
    { href: "#hub", label: t.nav.hub },
    { href: "#about", label: t.nav.about },
    { href: "#contact", label: t.nav.contact },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/90 backdrop-blur-lg border-b border-border/50 shadow-sm py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="bg-primary p-2 rounded-xl text-white shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
              <Shield className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-foreground font-display tracking-tight">
              {language === 'ar' ? 'كن نبيه' : 'Be Aware'}
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLang}
              className="font-bold flex items-center gap-2 text-primary"
            >
              <Globe className="w-4 h-4" />
              {t.nav.toggleLang}
            </Button>
            <Button className="bg-primary hover:bg-primary/90 text-white rounded-full px-6">
              {t.nav.contact}
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-background border-b border-border shadow-lg py-4 px-4 flex flex-col gap-4">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-base font-medium text-foreground p-2 rounded-lg hover:bg-muted"
            >
              {link.label}
            </a>
          ))}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <Button variant="outline" onClick={toggleLang} className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              {t.nav.toggleLang}
            </Button>
            <Button className="bg-primary text-white">{t.nav.contact}</Button>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { t, isRtl } = useLanguage();
  
  return (
    <footer className="bg-foreground text-background py-16 border-t-4 border-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-24">
          
          {/* Brand Col */}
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

          {/* Links Col */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold font-display border-b border-background/20 pb-4 inline-block">
              {t.footer.linksTitle}
            </h3>
            <ul className="space-y-3">
              {['services', 'content', 'hub', 'about', 'contact'].map((item) => (
                <li key={item}>
                  <a 
                    href={`#${item}`} 
                    className="text-background/70 hover:text-primary-foreground hover:underline transition-all flex items-center gap-2"
                  >
                    {isRtl ? <ArrowLeft className="w-4 h-4 text-primary" /> : <ArrowRight className="w-4 h-4 text-primary" />}
                    {t.nav[item as keyof typeof t.nav]}
                  </a>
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
