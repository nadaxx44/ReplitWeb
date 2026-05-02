import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Shield, Mail, Phone, ExternalLink, Twitter, Linkedin, Youtube, MessageCircle, Send, ChevronRight, ChevronLeft, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { api, SiteSetting, FooterLink } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { track } from "@/lib/analytics";

function useSetting(settings: SiteSetting[], key: string, fallback = "") {
  return settings.find(s => s.key === key)?.value ?? fallback;
}

function FooterLinkItem({ link, isRtl }: { link: FooterLink; isRtl: boolean }) {
  const [, setLocation] = useLocation();

  const handleClick = () => {
    if (link.openNewTab) {
      window.open(link.url, "_blank", "noopener,noreferrer");
    } else if (link.url.startsWith("/#")) {
      const sectionId = link.url.slice(2);
      if (window.location.pathname === "/") {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      } else {
        setLocation("/");
        setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" }), 300);
      }
    } else {
      setLocation(link.url);
    }
  };

  return (
    <li>
      <button
        onClick={handleClick}
        className="group flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-sm leading-relaxed"
      >
        {isRtl
          ? <ChevronLeft className="w-3 h-3 shrink-0 text-slate-600 group-hover:text-emerald-400 transition-colors" />
          : <ChevronRight className="w-3 h-3 shrink-0 text-slate-600 group-hover:text-emerald-400 transition-colors" />
        }
        <span>{link.titleEn}</span>
      </button>
    </li>
  );
}

function FooterLinkItemAr({ link, isRtl }: { link: FooterLink; isRtl: boolean }) {
  const [, setLocation] = useLocation();

  const handleClick = () => {
    if (link.openNewTab) {
      window.open(link.url, "_blank", "noopener,noreferrer");
    } else if (link.url.startsWith("/#")) {
      const sectionId = link.url.slice(2);
      if (window.location.pathname === "/") {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      } else {
        setLocation("/");
        setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" }), 300);
      }
    } else {
      setLocation(link.url);
    }
  };

  return (
    <li>
      <button
        onClick={handleClick}
        className="group flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-sm leading-relaxed"
      >
        <ChevronLeft className="w-3 h-3 shrink-0 text-slate-600 group-hover:text-emerald-400 transition-colors" />
        <span>{link.titleAr || link.titleEn}</span>
      </button>
    </li>
  );
}

export function DynamicFooter() {
  const { language, isRtl } = useLanguage();
  const ar = language === "ar";
  const [email, setEmail] = useState("");
  const [subStatus, setSubStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [subMsg,    setSubMsg   ] = useState("");

  async function handleSubscribe() {
    if (!email.trim() || subStatus === "loading" || subStatus === "success") return;
    setSubStatus("loading");
    setSubMsg("");
    track("cta_click", { label: "newsletter_subscribe_attempt", source: "footer" });
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "footer" }),
      });
      const data = await res.json() as { message?: string; error?: string };
      if (res.ok) {
        setSubStatus("success");
        setSubMsg(ar ? "تم! يرجى التحقق من بريدك لتأكيد الاشتراك." : "Thank you — please check your inbox to confirm.");
        setEmail("");
        track("cta_click", { label: "newsletter_subscribe_success", source: "footer" });
      } else if (res.status === 429) {
        setSubStatus("error");
        setSubMsg(ar ? "محاولات كثيرة، حاول لاحقاً" : "Too many attempts. Please try again later.");
        setTimeout(() => setSubStatus("idle"), 4000);
      } else {
        setSubStatus("error");
        const errMsg = data.error ?? "Something went wrong";
        setSubMsg(ar ? "حدث خطأ، حاول مجدداً" : errMsg);
        setTimeout(() => setSubStatus("idle"), 4000);
      }
    } catch {
      setSubStatus("error");
      setSubMsg(ar ? "تعذّر الاتصال، حاول مجدداً" : "Could not connect. Please try again.");
      setTimeout(() => setSubStatus("idle"), 4000);
    }
  }

  const { data: settings = [] } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => api.getSettings(),
    staleTime: 60_000,
  });

  const { data: allLinks = [] } = useQuery({
    queryKey: ["footer-links"],
    queryFn: () => api.getFooterLinks(),
    staleTime: 60_000,
  });

  const s = (key: string, fallback = "") => useSetting(settings, key, fallback);

  const footerVisible      = s("footer_visible", "published") === "published";
  const newsletterEnabled  = s("footer_newsletter_enabled", "hidden") === "published";
  const brandEn            = s("footer_brand_en", "BeAware Cybersecurity");
  const brandAr            = s("footer_brand_ar", "كن نبيه للأمن السيبراني");
  const descEn             = s("footer_desc_en", "Professional cybersecurity awareness for Saudi organisations.");
  const descAr             = s("footer_desc_ar", "توعية سيبرانية احترافية للمؤسسات السعودية.");
  const contactEmail       = s("contact_email");
  const contactPhone       = s("footer_phone");
  const whatsappUrl        = s("footer_whatsapp");
  const socialX            = s("footer_social_x");
  const socialLinkedin     = s("footer_social_linkedin");
  const socialYoutube      = s("footer_social_youtube");
  const copyrightEn        = s("footer_copyright_en");
  const copyrightAr        = s("footer_copyright_ar");

  const quickLinks    = allLinks.filter(l => l.section === "quick_links"   && l.isVisible);
  const legalLinks    = allLinks.filter(l => l.section === "legal_links"   && l.isVisible);
  const relatedLinks  = allLinks.filter(l => l.section === "related_links" && l.isVisible);

  const hasSocial     = socialX || socialLinkedin || socialYoutube || whatsappUrl;
  const hasContact    = contactEmail || contactPhone;

  const year = new Date().getFullYear();
  const defaultCopyright = ar
    ? `© ${year} ${brandAr}. جميع الحقوق محفوظة.`
    : `© ${year} ${brandEn}. All rights reserved.`;
  const copyright = (ar ? copyrightAr : copyrightEn) || defaultCopyright;

  if (!footerVisible) return null;

  return (
    <footer className="bg-slate-900 text-white" dir={isRtl ? "rtl" : "ltr"}>
      {/* Main grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Column 1: Brand + Newsletter */}
          <div className="sm:col-span-2 lg:col-span-1 space-y-5">
            {/* Logo / brand */}
            <div className={`flex items-center gap-2.5 ${isRtl ? "flex-row-reverse" : ""}`}>
              <div className="w-9 h-9 rounded-xl bg-[#0F4C81] flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg tracking-tight">
                {ar ? brandAr : brandEn}
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              {ar ? descAr : descEn}
            </p>
            {/* Newsletter */}
            {newsletterEnabled && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
                  {ar ? "اشترك في النشرة البريدية" : "Newsletter"}
                </p>
                {subStatus === "success" ? (
                  <div className="flex items-center gap-2 text-emerald-400 text-sm py-1">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{subMsg}</span>
                  </div>
                ) : (
                  <>
                    <div className={`flex gap-2 ${isRtl ? "flex-row-reverse" : ""}`}>
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && handleSubscribe()}
                        placeholder={ar ? "بريدك الإلكتروني" : "Your email"}
                        disabled={subStatus === "loading"}
                        className="flex-1 min-w-0 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#0F4C81] transition-colors disabled:opacity-60"
                      />
                      <button
                        onClick={handleSubscribe}
                        disabled={subStatus === "loading" || !email.trim()}
                        className="shrink-0 flex items-center justify-center w-9 h-9 rounded-lg bg-[#0F4C81] hover:bg-[#0a3a6b] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {subStatus === "loading"
                          ? <Loader2 className="w-4 h-4 animate-spin" />
                          : <Send className="w-4 h-4" />
                        }
                      </button>
                    </div>
                    {subStatus === "error" && subMsg && (
                      <div className="flex items-center gap-1.5 text-red-400 text-xs">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{subMsg}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Column 2: Quick Links */}
          {quickLinks.length > 0 && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">
                {ar ? "روابط سريعة" : "Quick Links"}
              </h4>
              <ul className="space-y-2.5">
                {quickLinks.map(link =>
                  ar
                    ? <FooterLinkItemAr key={link.id} link={link} isRtl={isRtl} />
                    : <FooterLinkItem   key={link.id} link={link} isRtl={isRtl} />
                )}
              </ul>
            </div>
          )}

          {/* Column 3: Legal */}
          {legalLinks.length > 0 && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">
                {ar ? "الدعم والقانون" : "Support / Legal"}
              </h4>
              <ul className="space-y-2.5">
                {legalLinks.map(link =>
                  ar
                    ? <FooterLinkItemAr key={link.id} link={link} isRtl={isRtl} />
                    : <FooterLinkItem   key={link.id} link={link} isRtl={isRtl} />
                )}
              </ul>
            </div>
          )}

          {/* Column 4: Related Links */}
          {relatedLinks.length > 0 && (
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-300">
                {ar ? "روابط ذات صلة" : "Related Links"}
              </h4>
              <ul className="space-y-2.5">
                {relatedLinks.map(link =>
                  ar
                    ? <FooterLinkItemAr key={link.id} link={link} isRtl={isRtl} />
                    : <FooterLinkItem   key={link.id} link={link} isRtl={isRtl} />
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Contact + Social row */}
        {(hasContact || hasSocial) && (
          <div className={`mt-10 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 ${isRtl ? "sm:flex-row-reverse" : ""}`}>
            {/* Contact */}
            {hasContact && (
              <div className={`flex flex-wrap gap-4 ${isRtl ? "flex-row-reverse" : ""}`}>
                {contactEmail && (
                  <a href={`mailto:${contactEmail}`} className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors">
                    <Mail className="w-4 h-4 shrink-0 text-[#0F4C81]" />
                    {contactEmail}
                  </a>
                )}
                {contactPhone && (
                  <a href={`tel:${contactPhone}`} className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors">
                    <Phone className="w-4 h-4 shrink-0 text-[#0F4C81]" />
                    {contactPhone}
                  </a>
                )}
              </div>
            )}
            {/* Social icons */}
            {hasSocial && (
              <div className={`flex items-center gap-3 ${isRtl ? "flex-row-reverse" : ""}`}>
                {socialX && (
                  <a href={socialX} target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                    aria-label="X (Twitter)">
                    <Twitter className="w-4 h-4 text-slate-400 hover:text-white" />
                  </a>
                )}
                {socialLinkedin && (
                  <a href={socialLinkedin} target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                    aria-label="LinkedIn">
                    <Linkedin className="w-4 h-4 text-slate-400 hover:text-white" />
                  </a>
                )}
                {socialYoutube && (
                  <a href={socialYoutube} target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                    aria-label="YouTube">
                    <Youtube className="w-4 h-4 text-slate-400 hover:text-white" />
                  </a>
                )}
                {whatsappUrl && (
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
                    className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors"
                    aria-label="WhatsApp">
                    <MessageCircle className="w-4 h-4 text-slate-400 hover:text-white" />
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className={`text-xs text-slate-500 ${isRtl ? "text-right" : "text-left"}`}>
            {copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
