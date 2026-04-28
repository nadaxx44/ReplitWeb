import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, SiteSetting, FooterLink } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Eye, EyeOff, Pencil, Trash2, Plus, Check, Link as LinkIcon,
  Globe, LayoutList, Scale, ExternalLink, Save, X,
} from "lucide-react";

// ── helpers ───────────────────────────────────────────────────────────────────
function useSetting(settings: SiteSetting[], key: string, fallback = "") {
  return settings.find(s => s.key === key)?.value ?? fallback;
}

// ── Visibility toggle (reused pattern) ───────────────────────────────────────
function VisibilityToggleRow({ setting, isAr }: { setting: SiteSetting; isAr: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const isPublished = setting.value === "published";

  const mutation = useMutation({
    mutationFn: (v: string) => api.updateSetting(setting.key, v),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["site-settings"] }); toast({ title: isAr ? "تم الحفظ" : "Saved" }); },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const label = isAr ? setting.labelAr : setting.labelEn;

  return (
    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-100">
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isPublished ? "bg-green-100" : "bg-slate-100"}`}>
          {isPublished ? <Eye className="w-4 h-4 text-green-600" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">{label}</p>
          <p className={`text-xs font-medium mt-0.5 ${isPublished ? "text-green-600" : "text-slate-400"}`}>
            {isPublished ? (isAr ? "مرئي" : "Visible") : (isAr ? "مخفي" : "Hidden")}
          </p>
        </div>
      </div>
      <button
        onClick={() => mutation.mutate(isPublished ? "hidden" : "published")}
        disabled={mutation.isPending}
        className={`relative w-11 h-6 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 ${isPublished ? "bg-green-500 focus:ring-green-400" : "bg-slate-300 focus:ring-slate-400"}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${isPublished ? "translate-x-5" : "translate-x-0"}`} />
      </button>
    </div>
  );
}

// ── Text setting row ─────────────────────────────────────────────────────────
function TextSettingRow({ setting, isAr }: { setting: SiteSetting; isAr: boolean }) {
  const [draft, setDraft] = useState(setting.value);
  const [saved, setSaved] = useState(false);
  const qc = useQueryClient();
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: (v: string) => api.updateSetting(setting.key, v),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["site-settings"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const isDirty = draft !== setting.value;
  const label = isAr ? setting.labelAr : setting.labelEn;

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block">{label}</label>
      <div className="flex gap-2">
        <Input value={draft} onChange={e => setDraft(e.target.value)} className="flex-1 text-sm h-9" placeholder="—" />
        <Button size="sm" onClick={() => mutation.mutate(draft)} disabled={mutation.isPending || !isDirty}
          className={`h-9 px-4 shrink-0 ${saved ? "bg-green-600 hover:bg-green-600" : ""}`}>
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
}

// ── Link row ─────────────────────────────────────────────────────────────────
function LinkRow({ link, isAr, onSaved }: { link: FooterLink; isAr: boolean; onSaved: () => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...link });

  const toggleMutation = useMutation({
    mutationFn: () => api.updateFooterLink(link.id, { isVisible: !link.isVisible }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["footer-links"] }); onSaved(); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const saveMutation = useMutation({
    mutationFn: () => api.updateFooterLink(link.id, form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["footer-links"] }); onSaved(); setEditing(false); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.deleteFooterLink(link.id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["footer-links"] }); onSaved(); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  if (editing) {
    return (
      <div className="p-3 rounded-xl border border-blue-200 bg-blue-50 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[10px] font-semibold text-slate-500 uppercase mb-1 block">Title EN</label>
            <Input value={form.titleEn} onChange={e => setForm(f => ({ ...f, titleEn: e.target.value }))} className="h-8 text-sm" />
          </div>
          <div>
            <label className="text-[10px] font-semibold text-slate-500 uppercase mb-1 block">Title AR</label>
            <Input value={form.titleAr} onChange={e => setForm(f => ({ ...f, titleAr: e.target.value }))} className="h-8 text-sm" dir="rtl" />
          </div>
        </div>
        <div>
          <label className="text-[10px] font-semibold text-slate-500 uppercase mb-1 block">URL</label>
          <Input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} className="h-8 text-sm" />
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
            <input type="checkbox" checked={form.openNewTab} onChange={e => setForm(f => ({ ...f, openNewTab: e.target.checked }))} className="rounded" />
            Open in new tab
          </label>
          <Input type="number" value={form.orderIndex} onChange={e => setForm(f => ({ ...f, orderIndex: Number(e.target.value) }))} className="h-8 text-sm w-24" placeholder="Order" />
        </div>
        <div className="flex gap-2 justify-end">
          <Button size="sm" variant="ghost" onClick={() => setEditing(false)}><X className="w-3.5 h-3.5" /></Button>
          <Button size="sm" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}><Check className="w-3.5 h-3.5 mr-1" />Save</Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 p-2.5 rounded-xl border ${link.isVisible ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50"}`}>
      <div className={`w-1.5 h-6 rounded-full ${link.isVisible ? "bg-green-400" : "bg-slate-200"}`} />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${link.isVisible ? "text-slate-800" : "text-slate-400"}`}>
          {isAr ? (link.titleAr || link.titleEn) : link.titleEn}
        </p>
        <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
          <LinkIcon className="w-2.5 h-2.5" />
          {link.url}
          {link.openNewTab && <ExternalLink className="w-2.5 h-2.5 text-slate-400" />}
        </p>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button onClick={() => toggleMutation.mutate()} disabled={toggleMutation.isPending}
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${link.isVisible ? "hover:bg-slate-100 text-green-600" : "hover:bg-slate-100 text-slate-400"}`}>
          {link.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>
        <button onClick={() => setEditing(true)}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors">
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => { if (confirm("Delete this link?")) deleteMutation.mutate(); }}
          disabled={deleteMutation.isPending}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ── Add link form ─────────────────────────────────────────────────────────────
function AddLinkForm({ section, isAr, onAdded }: { section: string; isAr: boolean; onAdded: () => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ titleEn: "", titleAr: "", url: "", openNewTab: false, orderIndex: 0, isVisible: true, section });

  const mutation = useMutation({
    mutationFn: () => api.createFooterLink({ ...form, section }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["footer-links"] }); onAdded(); setOpen(false); setForm(f => ({ ...f, titleEn: "", titleAr: "", url: "" })); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  if (!open) {
    return (
      <button onClick={() => setOpen(true)}
        className="w-full flex items-center gap-2 p-2.5 rounded-xl border border-dashed border-slate-300 text-slate-400 hover:border-blue-400 hover:text-blue-600 transition-colors text-sm">
        <Plus className="w-4 h-4" />
        {isAr ? "إضافة رابط" : "Add Link"}
      </button>
    );
  }

  return (
    <div className="p-3 rounded-xl border border-blue-200 bg-blue-50 space-y-2">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] font-semibold text-slate-500 uppercase mb-1 block">Title EN *</label>
          <Input value={form.titleEn} onChange={e => setForm(f => ({ ...f, titleEn: e.target.value }))} className="h-8 text-sm" placeholder="Title" />
        </div>
        <div>
          <label className="text-[10px] font-semibold text-slate-500 uppercase mb-1 block">Title AR</label>
          <Input value={form.titleAr} onChange={e => setForm(f => ({ ...f, titleAr: e.target.value }))} className="h-8 text-sm" dir="rtl" placeholder="العنوان" />
        </div>
      </div>
      <div>
        <label className="text-[10px] font-semibold text-slate-500 uppercase mb-1 block">URL *</label>
        <Input value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} className="h-8 text-sm" placeholder="https:// or /#section" />
      </div>
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
          <input type="checkbox" checked={form.openNewTab} onChange={e => setForm(f => ({ ...f, openNewTab: e.target.checked }))} className="rounded" />
          Open in new tab
        </label>
        <Input type="number" value={form.orderIndex} onChange={e => setForm(f => ({ ...f, orderIndex: Number(e.target.value) }))} className="h-8 text-sm w-24" placeholder="Order" />
      </div>
      <div className="flex gap-2 justify-end">
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}><X className="w-3.5 h-3.5" /></Button>
        <Button size="sm" onClick={() => mutation.mutate()} disabled={mutation.isPending || !form.titleEn || !form.url}>
          <Plus className="w-3.5 h-3.5 mr-1" />{isAr ? "إضافة" : "Add"}
        </Button>
      </div>
    </div>
  );
}

// ── Link section block ────────────────────────────────────────────────────────
function LinkSectionBlock({
  title, icon: Icon, section, links, isAr,
}: {
  title: string; icon: React.ElementType; section: string; links: FooterLink[]; isAr: boolean;
}) {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: ["footer-links"] });

  return (
    <div className="border border-slate-100 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border-b border-slate-100">
        <Icon className="w-4 h-4 text-slate-500" />
        <span className="text-sm font-semibold text-slate-700">{title}</span>
        <span className="text-xs text-slate-400 ml-auto">{links.length} {isAr ? "رابط" : "links"}</span>
      </div>
      <div className="p-3 bg-white space-y-2">
        {links.map(link => (
          <LinkRow key={link.id} link={link} isAr={isAr} onSaved={refresh} />
        ))}
        <AddLinkForm section={section} isAr={isAr} onAdded={refresh} />
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export function FooterSettingsSection({ isAr }: { isAr: boolean }) {
  const { data: settings = [], isLoading: loadingSettings } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => api.getSettings(),
    staleTime: 60_000,
  });

  const { data: allLinks = [], isLoading: loadingLinks } = useQuery({
    queryKey: ["footer-links"],
    queryFn: () => api.getFooterLinks(),
    staleTime: 60_000,
  });

  const settingMap = Object.fromEntries(settings.map(s => [s.key, s]));

  const quickLinks   = allLinks.filter(l => l.section === "quick_links");
  const legalLinks   = allLinks.filter(l => l.section === "legal_links");
  const relatedLinks = allLinks.filter(l => l.section === "related_links");

  if (loadingSettings || loadingLinks) {
    return (
      <div className="space-y-3">
        {[0, 1, 2, 3].map(i => <div key={i} className="h-16 rounded-2xl bg-slate-100 animate-pulse" />)}
      </div>
    );
  }

  const BRAND_KEYS   = ["footer_brand_en", "footer_brand_ar", "footer_desc_en", "footer_desc_ar"];
  const CONTACT_KEYS = ["contact_email", "footer_phone", "footer_whatsapp"];
  const SOCIAL_KEYS  = ["footer_social_x", "footer_social_linkedin", "footer_social_youtube"];
  const COPYRIGHT_KEYS = ["footer_copyright_en", "footer_copyright_ar"];

  return (
    <div className="space-y-8">
      {/* Visibility toggles */}
      <div className="border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
            <Eye className="w-4 h-4 text-slate-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">{isAr ? "إظهار / إخفاء" : "Visibility"}</h3>
            <p className="text-xs text-slate-500">{isAr ? "تحكم في ظهور التذييل ومكوناته" : "Control footer visibility"}</p>
          </div>
        </div>
        <div className="p-4 bg-white space-y-2">
          {["footer_visible", "footer_newsletter_enabled"].map(k => settingMap[k] && (
            <VisibilityToggleRow key={k} setting={settingMap[k]} isAr={isAr} />
          ))}
        </div>
      </div>

      {/* Brand & Description */}
      <div className="border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-violet-50">
          <div className="w-8 h-8 rounded-xl bg-violet-100 border border-violet-200 flex items-center justify-center">
            <Globe className="w-4 h-4 text-violet-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">{isAr ? "العلامة التجارية والوصف" : "Brand & Description"}</h3>
          </div>
        </div>
        <div className="p-6 bg-white grid sm:grid-cols-2 gap-x-6 gap-y-4">
          {BRAND_KEYS.map(k => settingMap[k] && <TextSettingRow key={k} setting={settingMap[k]} isAr={isAr} />)}
        </div>
      </div>

      {/* Contact */}
      <div className="border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-teal-50">
          <div className="w-8 h-8 rounded-xl bg-teal-100 border border-teal-200 flex items-center justify-center">
            <ExternalLink className="w-4 h-4 text-teal-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">{isAr ? "معلومات التواصل والشبكات الاجتماعية" : "Contact & Social Links"}</h3>
          </div>
        </div>
        <div className="p-6 bg-white grid sm:grid-cols-2 gap-x-6 gap-y-4">
          {[...CONTACT_KEYS, ...SOCIAL_KEYS, ...COPYRIGHT_KEYS].map(k => settingMap[k] && <TextSettingRow key={k} setting={settingMap[k]} isAr={isAr} />)}
        </div>
      </div>

      {/* Footer Links CRUD */}
      <div className="border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-blue-50">
          <div className="w-8 h-8 rounded-xl bg-blue-100 border border-blue-200 flex items-center justify-center">
            <LayoutList className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm">{isAr ? "روابط التذييل" : "Footer Links"}</h3>
            <p className="text-xs text-slate-500">{isAr ? "أضف أو عدّل أو أخفِ الروابط" : "Add, edit, or hide links per section"}</p>
          </div>
        </div>
        <div className="p-4 bg-white grid sm:grid-cols-3 gap-4">
          <LinkSectionBlock title={isAr ? "روابط سريعة" : "Quick Links"} icon={LinkIcon} section="quick_links" links={quickLinks} isAr={isAr} />
          <LinkSectionBlock title={isAr ? "الدعم والقانون" : "Support / Legal"} icon={Scale} section="legal_links" links={legalLinks} isAr={isAr} />
          <LinkSectionBlock title={isAr ? "روابط ذات صلة" : "Related Links"} icon={Globe} section="related_links" links={relatedLinks} isAr={isAr} />
        </div>
      </div>
    </div>
  );
}
