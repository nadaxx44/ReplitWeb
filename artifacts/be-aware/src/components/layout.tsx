import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Shield, Menu, X, Globe, ArrowRight, ArrowLeft, LogIn, LogOut, User, CalendarCheck, Bell, AlertTriangle, RotateCcw, Loader2, GraduationCap, MessageCircle, Send, Bot } from "lucide-react";
import { DynamicFooter } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth, useUser } from "@clerk/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function ChatMarkdown({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
        h1: ({ children }) => <p className="font-bold text-base mb-1 mt-2 first:mt-0">{children}</p>,
        h2: ({ children }) => <p className="font-bold text-sm mb-1 mt-2 first:mt-0">{children}</p>,
        h3: ({ children }) => <p className="font-semibold text-sm mb-1 mt-2 first:mt-0">{children}</p>,
        ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-0.5">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-0.5">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
        em: ({ children }) => <em className="italic">{children}</em>,
        code: ({ children }) => (
          <code className="bg-black/10 rounded px-1 py-0.5 text-xs font-mono">{children}</code>
        ),
        pre: ({ children }) => (
          <pre className="bg-black/10 rounded p-2 text-xs font-mono overflow-x-auto mb-2 whitespace-pre-wrap">{children}</pre>
        ),
        blockquote: ({ children }) => (
          <blockquote className="border-l-2 border-current opacity-70 pl-2 mb-2">{children}</blockquote>
        ),
        hr: () => <hr className="border-current opacity-20 my-2" />,
        a: ({ href, children }) => (
          <a href={href} target="_blank" rel="noopener noreferrer" className="underline opacity-80 hover:opacity-100">
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

interface NavLink {
  href: string;
  label: string;
  isRoute?: boolean;
}

function Navbar() {
  const { t, language, setLanguage, isRtl } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentLocation, setLocation] = useLocation();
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

  // Quick-access "My Learning" — count of active (not-yet-completed) courses
  // Used to show a small indicator dot/count on the navbar icon.
  const { data: myLearningData } = useQuery({
    queryKey: ["my-learning-summary"],
    queryFn: () => api.getMyLearning(),
    staleTime: 60_000,
    enabled: isLoaded && !!isSignedIn,
  });
  const activeCoursesCount = (myLearningData ?? []).filter(c => !c.completedAt).length;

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
    { href: "/#explore", label: t.nav.explore },
    { href: "/#services", label: t.nav.services },
    { href: "/#about", label: t.nav.about },
    { href: "/#contact", label: t.nav.contact },
  ];

  // Tolerant home check (handles "/" and "/?..." variants)
  const isHomePage = currentLocation === "/" || currentLocation.startsWith("/?");

  function handleNavClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    e.preventDefault();
    const hash = href.replace("/#", "");
    if (isHomePage) {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth" });
      // Update URL hash without triggering history navigation
      if (window.location.hash !== `#${hash}`) {
        window.history.replaceState(null, "", `#${hash}`);
      }
    } else {
      // Navigate to home with the target hash; the home page reads it on mount
      setLocation(`/#${hash}`);
    }
  }

  // Mobile drawer nav items (a superset of the desktop hash links + key hub routes)
  const mobileNavItems: { href: string; label: string; isRoute: boolean }[] = [
    { href: "/#explore",       label: t.nav.explore,                                isRoute: false },
    { href: "/#services",      label: t.nav.services,                               isRoute: false },
    { href: "/knowledge-hub",  label: ar ? "مركز المعرفة" : "Knowledge Hub",        isRoute: true  },
    { href: "/library-hub",    label: ar ? "مكتبة الموارد" : "Library",             isRoute: true  },
    { href: "/#about",         label: t.nav.about,                                  isRoute: false },
    { href: "/#contact",       label: t.nav.contact,                                isRoute: false },
  ];

  function handleMobileNavClick(item: { href: string; isRoute: boolean }) {
    setMobileMenuOpen(false);
    if (item.isRoute) {
      setLocation(item.href);
    } else {
      const hash = item.href.replace("/#", "");
      if (isHomePage) {
        // Defer slightly so the close animation can start before scroll
        window.setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) el.scrollIntoView({ behavior: "smooth" });
          if (window.location.hash !== `#${hash}`) {
            window.history.replaceState(null, "", `#${hash}`);
          }
        }, 200);
      } else {
        setLocation(`/#${hash}`);
      }
    }
  }

  // Lock body scroll while the drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = original; };
  }, [mobileMenuOpen]);

  // Close drawer on Escape
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMobileMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileMenuOpen]);

  // Auto-close drawer when navigating to a new route (also covers in-app links inside drawer)
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentLocation]);

  // Track current section (only meaningful on home page) for active state highlighting
  const [activeSection, setActiveSection] = useState<string>("");
  useEffect(() => {
    if (!isHomePage) {
      setActiveSection("");
      return;
    }
    const sectionIds = ["explore", "services", "about", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the entry closest to the top that's intersecting
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0 }
    );
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [currentLocation]);

  return (
    <>
    <nav className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${isScrolled ? "bg-white/95 backdrop-blur border-b border-slate-200/80 shadow-sm" : "bg-white/80 backdrop-blur border-b border-transparent"}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-600 to-indigo-500 flex items-center justify-center text-white">
              <Shield className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-slate-900">BeAware</div>
              <div className="text-[10px] tracking-[0.2em] text-slate-500 uppercase">Cybersecurity</div>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const sectionId = link.href.replace("/#", "");
              const isActive = activeSection === sectionId;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  data-active={isActive ? "true" : undefined}
                  className={`relative text-sm transition-colors py-1 ${
                    isActive
                      ? "text-[#0F4C81] font-semibold after:content-[''] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[2px] after:rounded-full after:bg-[#0F4C81]"
                      : "text-slate-700 hover:text-slate-900"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <button onClick={toggleLang} className="text-sm text-slate-700 hover:text-slate-900 transition-colors flex items-center gap-1">
              <Globe className="w-4 h-4" />
              {ar ? "EN" : "عربي"}
            </button>
            {isLoaded && isSignedIn ? (
              <>
                {/* Quick-access: My Learning — icon + tooltip + active-courses badge */}
                <button
                  onClick={() => setLocation("/my-learning")}
                  title={ar ? "تعلمي" : "My Learning"}
                  aria-label={ar ? "تعلمي" : "My Learning"}
                  className="relative text-sm text-slate-700 hover:text-slate-900 transition-colors flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-slate-100"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{ar ? "تعلمي" : "My Learning"}</span>
                  {activeCoursesCount > 0 && (
                    <span
                      aria-label={ar
                        ? `${activeCoursesCount} دورة نشطة`
                        : `${activeCoursesCount} active course${activeCoursesCount === 1 ? "" : "s"}`}
                      className={`${isRtl ? "right-auto -left-1" : "left-auto -right-1"} absolute -top-1 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold leading-[18px] text-center shadow-sm`}
                    >
                      {activeCoursesCount > 9 ? "9+" : activeCoursesCount}
                    </span>
                  )}
                </button>
                <button onClick={() => setLocation("/profile")} className="text-sm text-slate-700 hover:text-slate-900 flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {user?.firstName || t.nav.profile}
                </button>
                <button onClick={() => signOut()} className="text-sm text-slate-700 hover:text-slate-900 flex items-center gap-1">
                  <LogOut className="w-4 h-4" />
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <button onClick={() => setLocation("/sign-in")} className="text-sm text-slate-700 hover:text-slate-900 flex items-center gap-1">
                <LogIn className="w-4 h-4" />
                {t.nav.signIn}
              </button>
            )}
          </div>

          <button
            className="md:hidden text-slate-700 hover:text-slate-900 transition-colors"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? (ar ? "إغلاق القائمة" : "Close menu") : (ar ? "فتح القائمة" : "Open menu")}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

    </nav>

    {/* Mobile drawer: backdrop + side panel.
        Rendered OUTSIDE the <nav> so it lives at the document's root
        stacking context — otherwise the nav's z-40 would trap the
        backdrop's z-index below other floating page elements. */}
    <div className="md:hidden">
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ${
          mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />
      {/* Side panel — slides in from the end (right in LTR, left in RTL) */}
      <aside
        id="mobile-nav-drawer"
        dir={isRtl ? "rtl" : "ltr"}
        className={`fixed top-0 ${isRtl ? "left-0" : "right-0"} bottom-0 z-[110] w-[85%] max-w-sm bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          mobileMenuOpen
            ? "translate-x-0"
            : `${isRtl ? "-translate-x-full" : "translate-x-full"} pointer-events-none`
        }`}
        role="dialog"
        aria-modal={mobileMenuOpen}
        aria-hidden={!mobileMenuOpen}
        // @ts-expect-error — `inert` is a valid HTML attribute supported by all modern browsers
        inert={!mobileMenuOpen ? true : undefined}
        aria-label={ar ? "قائمة التنقل" : "Navigation menu"}
      >
          {/* Drawer header */}
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-600 to-indigo-500 flex items-center justify-center text-white">
                <Shield className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="font-bold text-slate-900">BeAware</div>
                <div className="text-[10px] tracking-[0.2em] text-slate-500 uppercase">Cybersecurity</div>
              </div>
            </Link>
            <button
              onClick={() => setMobileMenuOpen(false)}
              aria-label={ar ? "إغلاق" : "Close"}
              className="p-2 -m-2 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer body — scrollable in case of small screens */}
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <ul className="space-y-1">
              {mobileNavItems.map((item) => {
                let isActive = false;
                if (item.isRoute) {
                  isActive = currentLocation === item.href;
                } else {
                  const sectionId = item.href.replace("/#", "");
                  isActive = isHomePage && activeSection === sectionId;
                }
                return (
                  <li key={item.href}>
                    <button
                      type="button"
                      onClick={() => handleMobileNavClick(item)}
                      data-active={isActive ? "true" : undefined}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                        isActive
                          ? "bg-blue-50 text-[#0F4C81]"
                          : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <span>{item.label}</span>
                      {isRtl ? (
                        <ArrowLeft className={`w-4 h-4 transition-transform ${isActive ? "text-[#0F4C81]" : "text-slate-400"}`} />
                      ) : (
                        <ArrowRight className={`w-4 h-4 transition-transform ${isActive ? "text-[#0F4C81]" : "text-slate-400"}`} />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Drawer footer — language toggle + auth actions */}
          <div className="px-3 py-4 border-t border-slate-200 space-y-1 shrink-0">
            <button
              onClick={toggleLang}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <Globe className="w-5 h-5 shrink-0" />
              <span>{ar ? "English" : "العربية"}</span>
            </button>
            {isSignedIn ? (
              <>
                <button
                  onClick={() => { setMobileMenuOpen(false); setLocation("/my-learning"); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                >
                  <GraduationCap className="w-5 h-5 shrink-0" />
                  <span className="flex-1 text-start">{ar ? "تعلمي" : "My Learning"}</span>
                  {activeCoursesCount > 0 && (
                    <span
                      aria-label={ar
                        ? `${activeCoursesCount} دورة نشطة`
                        : `${activeCoursesCount} active course${activeCoursesCount === 1 ? "" : "s"}`}
                      className="min-w-[20px] h-5 px-1.5 rounded-full bg-emerald-500 text-white text-[11px] font-bold leading-5 text-center"
                    >
                      {activeCoursesCount > 9 ? "9+" : activeCoursesCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => { setMobileMenuOpen(false); setLocation("/profile"); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                >
                  <User className="w-5 h-5 shrink-0" />
                  <span>{user?.firstName || t.nav.profile}</span>
                </button>
                <button
                  onClick={() => { setMobileMenuOpen(false); signOut(); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                >
                  <LogOut className="w-5 h-5 shrink-0" />
                  <span>{t.nav.logout}</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => { setMobileMenuOpen(false); setLocation("/sign-in"); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base text-white bg-gradient-to-r from-[#0F4C81] to-indigo-600 hover:opacity-95 transition-opacity"
              >
                <LogIn className="w-5 h-5 shrink-0" />
                <span>{t.nav.signIn}</span>
              </button>
            )}
          </div>
      </aside>
    </div>
    </>
  );
}

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_EN = [
  "What evidence fits this control?",
  "What is the difference between Gap Assessment and Maturity Assessment?",
  "Suggest an action plan for a compliance gap",
];
const SUGGESTED_AR = [
  "ما الأدلة المناسبة لهذا الكنترول؟",
  "ما الفرق بين Gap Assessment و Maturity Assessment؟",
  "اقترح خطة عمل لمعالجة فجوة امتثال",
];
const CHAT_FALLBACK_EN = "I’m having trouble generating a live response right now. Please try again in a moment.";
const CHAT_FALLBACK_AR = "أواجه حالياً مشكلة في إنشاء الرد المباشر. يرجى المحاولة مرة أخرى بعد قليل.";

async function readStreamReply(response: Response, assistantId: string, setMessages: React.Dispatch<React.SetStateAction<ChatMsg[]>>) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Missing response body");
  const decoder = new TextDecoder();
  let buffer = "";
  let collected = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      if (!part.startsWith("data: ")) continue;
      const payload = JSON.parse(part.slice(6));
      if (payload.content) {
        collected += payload.content;
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: collected } : m)));
      }
      if (payload.done) return collected;
    }
  }
  return collected;
}

function StickyAskNabehCTA() {
  const { language, isRtl } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const { isSignedIn, isLoaded } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const historyRef = useRef<ChatMsg[]>([]);
  const [location] = useLocation();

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

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 100);
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    historyRef.current = messages;
  }, [messages]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: ChatMsg = { id: Date.now().toString(), role: "user", content: trimmed };
    const assistantId = `${Date.now()}-assistant`;
    const assistantMsg: ChatMsg = { id: assistantId, role: "assistant", content: "" };
    const nextHistory = [...historyRef.current, userMsg];

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
    setIsStreaming(true);

    const fallbackMessage = language === "ar" ? CHAT_FALLBACK_AR : CHAT_FALLBACK_EN;

    const setFallback = () => {
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, content: fallbackMessage } : m))
      );
    };

    const runRequest = async (bodyMessages: ChatMsg[]) => {
      const controller = new AbortController();
      abortRef.current = controller;
      const response = await fetch("/api/ask-nabeh/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: bodyMessages.map((m) => ({ role: m.role, content: m.content })) }),
        signal: controller.signal,
      });
      return response;
    };

    try {
      let response = await runRequest(nextHistory);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      try {
        const streamed = await readStreamReply(response, assistantId, setMessages);
        if (!streamed.trim()) throw new Error("Empty streamed reply");
      } catch (streamErr) {
        console.error("Ask Nabeeh stream parse failed, retrying non-stream:", streamErr);
        response = await runRequest(nextHistory);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const text = await response.text();
        let reply = "";
        try {
          const parsed = JSON.parse(text);
          reply = parsed.reply || parsed.content || "";
        } catch {
          reply = text;
        }
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: reply || fallbackMessage } : m))
        );
      }
    } catch (err) {
      console.error("Ask Nabeeh chat request failed:", err);
      setFallback();
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
      historyRef.current = [...historyRef.current, userMsg, { id: assistantId, role: "assistant", content: messages.find((m) => m.id === assistantId)?.content || "" }];
    }
  }, [isStreaming, language, messages]);

  if (!isLoaded || !isSignedIn) return null;

  const settingMap = Object.fromEntries(settings.map((s: { key: string; value: string }) => [s.key, s.value]));
  if (settings.length > 0 && settingMap["showAskNabehButton"] !== "published") return null;

  const ar = language === "ar";
  const labelEn = settingMap["askNabehLabelEn"] || "Ask Nabeeh";
  const labelAr = settingMap["askNabehLabelAr"] || "أسئل نبيه";
  const label = ar ? labelAr : labelEn;
  const suggested = ar ? SUGGESTED_AR : SUGGESTED_EN;
  const hSide = isRtl ? "left-6" : "right-6";

  return (
    <>
      <div
        dir={ar ? "rtl" : "ltr"}
        className={`fixed z-50 w-[calc(100vw-48px)] max-w-sm bottom-[88px] ${hSide}
          bg-white rounded-2xl shadow-2xl border border-purple-100
          flex flex-col overflow-hidden
          transition-all duration-300 origin-bottom-right
          ${isOpen ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"}
        `}
        style={{ maxHeight: "min(520px, calc(100vh - 120px))" }}
      >
        <div className="bg-purple-600 px-4 py-3 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-white font-bold text-sm leading-tight">{ar ? "أسئل نبيه" : "Ask Nabeeh"}</p>
              <p className="text-purple-200 text-[11px] leading-snug line-clamp-2">
                {ar ? "مساعد ذكي للإجابة على أسئلتك في الأمن السيبراني والامتثال وإدارة المخاطر" : "AI assistant for cybersecurity, compliance & risk management"}
              </p>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-purple-200 hover:text-white transition-colors shrink-0 mt-0.5" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 min-h-0">
          {messages.length === 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-gray-400 text-center py-1">
                {ar ? "ابدأ بسؤال أو اختر اقتراحاً" : "Start with a question or pick a suggestion"}
              </p>
              {suggested.map((s, i) => (
                <button key={i} onClick={() => sendMessage(s)} disabled={isStreaming} className="w-full text-start text-xs px-3 py-2 rounded-xl border border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-400 transition-colors leading-snug">
                  {s}
                </button>
              ))}
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === "user" ? (ar ? "justify-start" : "justify-end") : (ar ? "justify-end" : "justify-start")}`}>
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words ${msg.role === "user" ? "bg-purple-600 text-white rounded-br-sm" : "bg-gray-100 text-gray-800 rounded-bl-sm"}`}>
                  {msg.content || (
                    <span className="flex gap-1 items-center py-0.5">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-gray-100 px-3 py-2 shrink-0">
          <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="flex items-center gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isStreaming}
              placeholder={ar ? "اكتب سؤالك هنا..." : "Type your question..."}
              className="flex-1 text-sm bg-gray-50 border border-gray-200 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-transparent disabled:opacity-50 placeholder:text-gray-400"
            />
            <button type="submit" disabled={isStreaming || !input.trim()} className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center hover:bg-purple-700 active:scale-95 transition-all disabled:opacity-40 disabled:pointer-events-none shrink-0" aria-label={ar ? "إرسال" : "Send"}>
              {isStreaming ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className={`w-3.5 h-3.5 ${ar ? "rotate-180" : ""}`} />}
            </button>
          </form>
          <p className="text-[10px] text-gray-400 text-center mt-1.5 leading-tight">{ar ? "المخرجات إرشادية وتتطلب التحقق النهائي عند الحاجة" : "Guidance is AI-generated and may require final validation"}</p>
        </div>
      </div>

      <button
        onClick={() => setIsOpen((o) => !o)}
        aria-label={label}
        className={`fixed bottom-20 z-40 flex items-center gap-2 px-5 py-3 rounded-full bg-purple-600 text-white text-sm font-semibold shadow-lg shadow-purple-500/30 hover:bg-purple-700 hover:shadow-xl hover:shadow-purple-500/40 active:scale-95 transition-all duration-200 ${hSide} ${visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 pointer-events-none"}`}
      >
        {isOpen ? <X className="w-4 h-4 shrink-0" /> : <MessageCircle className="w-4 h-4 shrink-0" />}
        <span>{label}</span>
      </button>
    </>
  );
}

function AskNabehMiniChat() {
  const { language, isRtl } = useLanguage();
  const { isSignedIn, isLoaded, getToken } = useAuth();
  const [, setLocation] = useLocation();
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const ar = language === "ar";
  const side = isRtl ? "left-6" : "right-6";

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const sendMessage = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: ChatMsg = { id: `${Date.now()}-user`, role: "user", content: trimmed };
    const assistantId = `${Date.now()}-assistant`;
    const assistantMsg: ChatMsg = { id: assistantId, role: "assistant", content: "" };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput("");
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    try {
      const token = await getToken();
      const response = await fetch("/api/ask-nabeh/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ messages: [...messages, userMsg].map((m) => ({ role: m.role, content: m.content })) }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader = response.body?.getReader();
      if (!reader) throw new Error("Missing response body");
      const decoder = new TextDecoder();
      let buffer = "";
      let reply = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n");
        buffer = parts.pop() ?? "";
        for (const part of parts) {
          if (!part.startsWith("data: ")) continue;
          const payload = JSON.parse(part.slice(6));
          if (payload.content) {
            reply += payload.content;
            setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, content: reply } : m)));
          }
        }
      }
    } catch (err) {
      console.error("Mini chat request failed:", err);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: ar ? "أواجه مشكلة مؤقتة. حاول مرة أخرى." : "I’m having trouble right now. Please try again." }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  }, [ar, getToken, input, isStreaming, messages]);

  if (!isLoaded) return null;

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
          {!isSignedIn ? (
            <div className="p-4 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {ar ? "يرجى تسجيل الدخول لاستخدام المساعد" : "Please sign in to use the assistant"}
              </p>
              <button
                onClick={() => { setIsOpen(false); setLocation("/sign-in"); }}
                className="w-full py-2 px-4 rounded-full bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 transition-colors"
              >
                {ar ? "تسجيل الدخول" : "Sign In"}
              </button>
            </div>
          ) : (
            <>
              <div className="max-h-80 overflow-y-auto p-3 space-y-3">
                {messages.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-2">{ar ? "ابدأ بسؤالك هنا" : "Start with a question"}</p>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      dir="auto"
                      className={`text-sm rounded-2xl px-3 py-2 ${msg.role === "user" ? "bg-purple-600 text-white" : "bg-slate-100 text-slate-800"}`}
                    >
                      {msg.role === "user" ? (
                        <p className="leading-relaxed">{msg.content}</p>
                      ) : msg.content ? (
                        <ChatMarkdown content={msg.content} />
                      ) : isStreaming ? (
                        <span className="flex gap-1 items-center py-0.5">
                          <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0ms]" />
                          <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:150ms]" />
                          <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:300ms]" />
                        </span>
                      ) : null}
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
              <form
                className="flex gap-2 border-t border-slate-100 p-3"
                onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
              >
                <Input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 text-sm" placeholder={ar ? "اكتب سؤالك..." : "Type your question..."} disabled={isStreaming} />
                <Button type="submit" size="sm" disabled={isStreaming || !input.trim()} className="shrink-0">
                  {isStreaming ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (ar ? "إرسال" : "Send")}
                </Button>
              </form>
            </>
          )}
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
        <DynamicFooter />
        <StickyBookCTA />
        <AskNabehMiniChat />
      </div>
    </div>
  );
}
