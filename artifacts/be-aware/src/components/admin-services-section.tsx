import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { api, AdminService, AdminTestimonial, ServiceScopeItem, ServiceApproachStep, ServiceBilingualItem } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Plus, Pencil, Trash2, X, Eye, EyeOff, Search,
  Briefcase, UserCog, ShieldAlert, GraduationCap, ListChecks,
  Map, MonitorPlay, FileText, Shield, Lock, Globe, Users,
  BarChart2, Zap, Star, Server, Network, AlertTriangle,
  ArrowUp, ArrowDown, Languages, Loader2, Sparkles, ChevronDown, ChevronUp,
  Quote, MessageSquare, Settings2,
} from "lucide-react";

// ── Icon registry ─────────────────────────────────────────────────────────────
const ICON_MAP: Record<string, React.ElementType> = {
  Briefcase, UserCog, ShieldAlert, GraduationCap, ListChecks,
  Map, MonitorPlay, FileText, Shield, Lock, Globe, Users,
  BarChart2, Zap, Star, Server, Network, AlertTriangle,
};
const ICON_OPTIONS = Object.keys(ICON_MAP);

function ServiceIcon({ name, className }: { name?: string | null; className?: string }) {
  const C = (name && ICON_MAP[name]) ? ICON_MAP[name] : Shield;
  return <C className={className ?? "w-5 h-5"} />;
}

// ── Status badge ──────────────────────────────────────────────────────────────
const STATUS_META: Record<string, { label: string; color: string }> = {
  draft:     { label: "Draft",     color: "bg-slate-100 text-slate-600 border-slate-200" },
  published: { label: "Published", color: "bg-blue-50 text-blue-700 border-blue-200" },
  archived:  { label: "Archived",  color: "bg-rose-50 text-rose-700 border-rose-200" },
};
function StatusBadge({ status }: { status: string }) {
  const m = STATUS_META[status] ?? STATUS_META.draft;
  return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${m.color}`}>{m.label}</span>;
}

// ── Bilingual field pair ──────────────────────────────────────────────────────
function BiField({
  labelEn, labelAr,
  valEn, valAr, onEn, onAr,
  multiline = false, rows = 3,
}: {
  labelEn: string; labelAr: string;
  valEn: string; valAr: string;
  onEn: (v: string) => void; onAr: (v: string) => void;
  multiline?: boolean; rows?: number;
}) {
  const missingAr = valEn.trim() !== "" && valAr.trim() === "";
  const missingEn = valAr.trim() !== "" && valEn.trim() === "";
  const cls = (missing: boolean, extra = "") =>
    `w-full text-sm border rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0F4C81] resize-none ${missing ? "border-violet-200 bg-violet-50/50" : "border-slate-200"} ${extra}`;
  return (
    <div className="space-y-1">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{labelEn}</span>
            {missingEn && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-600 border border-violet-200">needs translation</span>}
          </div>
          {multiline
            ? <textarea value={valEn} onChange={e => onEn(e.target.value)} rows={rows} className={cls(missingEn)} />
            : <input value={valEn} onChange={e => onEn(e.target.value)} className={cls(missingEn, "h-8")} />}
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 flex-row-reverse">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{labelAr}</span>
            {missingAr && <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-600 border border-violet-200">needs translation</span>}
          </div>
          {multiline
            ? <textarea value={valAr} onChange={e => onAr(e.target.value)} rows={rows} dir="rtl" className={cls(missingAr, "text-right")} />
            : <input value={valAr} onChange={e => onAr(e.target.value)} dir="rtl" className={cls(missingAr, "h-8 text-right")} />}
        </div>
      </div>
    </div>
  );
}

// ── Blank defaults ────────────────────────────────────────────────────────────
function blankService(): Omit<AdminService, "id" | "createdAt" | "updatedAt" | "createdBy" | "lastEditedBy"> {
  return {
    slug: "", category: "individual", iconName: "Shield",
    nameEn: "", nameAr: "", shortDescEn: "", shortDescAr: "",
    descEn: "", descAr: "", pointsEn: [], pointsAr: [],
    heroTitleEn: "", heroTitleAr: "", heroSubtitleEn: "", heroSubtitleAr: "",
    overviewEn: "", overviewAr: "",
    scopeItems: [], approachSteps: [], deliverables: [], businessValues: [],
    ctaTextEn: "Book a Consultation", ctaTextAr: "احجز استشارة",
    ctaLink: "/book-a-session", status: "draft", isVisible: true, sortOrder: 0,
  };
}

function blankTestimonial(): Omit<AdminTestimonial, "id" | "createdAt" | "updatedAt" | "createdBy"> {
  return { nameEn: "", nameAr: "", roleEn: "", roleAr: "", orgEn: "", orgAr: "", quoteEn: "", quoteAr: "", rating: 5, isVisible: true, sortOrder: 0 };
}

// ══════════════════════════════════════════════════════════════════════════════
// SERVICE FORM PANEL
// ══════════════════════════════════════════════════════════════════════════════
function ServiceFormPanel({ isAr, editing, onClose }: { isAr: boolean; editing: AdminService | null; onClose: () => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState<Omit<AdminService, "id" | "createdAt" | "updatedAt" | "createdBy" | "lastEditedBy">>(
    editing ? { ...editing } : blankService()
  );
  const [formTab, setFormTab] = useState<"basic" | "detail" | "sections" | "cta">("basic");
  const [translating, setTranslating] = useState(false);
  const [pointsEnText, setPointsEnText] = useState((editing?.pointsEn ?? []).join("\n"));
  const [pointsArText, setPointsArText] = useState((editing?.pointsAr ?? []).join("\n"));

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm(f => ({ ...f, [k]: v }));
  }

  // ── Scope items ─────────────────────────────────────────────────────────────
  function addScope() { set("scopeItems", [...(form.scopeItems ?? []), { titleEn: "", titleAr: "", descEn: "", descAr: "", pointsEn: [], pointsAr: [] }]); }
  function updateScope(idx: number, patch: Partial<ServiceScopeItem>) {
    set("scopeItems", (form.scopeItems ?? []).map((s, i) => i === idx ? { ...s, ...patch } : s));
  }
  function removeScope(idx: number) { set("scopeItems", (form.scopeItems ?? []).filter((_, i) => i !== idx)); }

  // ── Approach steps ──────────────────────────────────────────────────────────
  function addStep() { set("approachSteps", [...(form.approachSteps ?? []), { labelEn: "", labelAr: "", descEn: "", descAr: "" }]); }
  function updateStep(idx: number, patch: Partial<ServiceApproachStep>) {
    set("approachSteps", (form.approachSteps ?? []).map((s, i) => i === idx ? { ...s, ...patch } : s));
  }
  function removeStep(idx: number) { set("approachSteps", (form.approachSteps ?? []).filter((_, i) => i !== idx)); }

  // ── Bilingual list items (deliverables / business values) ────────────────────
  function addBiItem(key: "deliverables" | "businessValues") {
    set(key, [...(form[key] ?? []), { en: "", ar: "" }] as ServiceBilingualItem[]);
  }
  function updateBiItem(key: "deliverables" | "businessValues", idx: number, patch: Partial<ServiceBilingualItem>) {
    set(key, ((form[key] ?? []) as ServiceBilingualItem[]).map((s, i) => i === idx ? { ...s, ...patch } : s));
  }
  function removeBiItem(key: "deliverables" | "businessValues", idx: number) {
    set(key, ((form[key] ?? []) as ServiceBilingualItem[]).filter((_, i) => i !== idx));
  }

  // ── Auto-translate ──────────────────────────────────────────────────────────
  async function autoTranslate() {
    setTranslating(true);
    try {
      const res = await api.translateFields({
        nameEn: form.nameEn, nameAr: form.nameAr || undefined,
        shortDescEn: form.shortDescEn || undefined, shortDescAr: form.shortDescAr || undefined,
        descEn: form.descEn || undefined, descAr: form.descAr || undefined,
      });
      const t = res.translated as Record<string, string>;
      setForm(f => ({
        ...f,
        nameEn: t.nameEn ?? f.nameEn, nameAr: t.nameAr ?? f.nameAr,
        shortDescEn: t.shortDescEn ?? f.shortDescEn, shortDescAr: t.shortDescAr ?? f.shortDescAr,
        descEn: t.descEn ?? f.descEn, descAr: t.descAr ?? f.descAr,
      }));
      toast({ title: isAr ? "تمت الترجمة ✨" : "Translated ✨", description: isAr ? "تحقق من الحقول." : "Review the translated fields." });
    } catch {
      toast({ title: isAr ? "فشلت الترجمة" : "Translation failed", variant: "destructive" });
    } finally {
      setTranslating(false);
    }
  }

  // ── Save ────────────────────────────────────────────────────────────────────
  const saveMut = useMutation({
    mutationFn: () => {
      const payload = {
        ...form,
        pointsEn: pointsEnText.split("\n").map(s => s.trim()).filter(Boolean),
        pointsAr: pointsArText.split("\n").map(s => s.trim()).filter(Boolean),
      };
      return editing ? api.updateService(editing.id, payload) : api.createService(payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-services"] });
      toast({ title: isAr ? "تم الحفظ" : "Saved" });
      onClose();
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const FORM_TABS = [
    { key: "basic", label: isAr ? "أساسي" : "Basic" },
    { key: "detail", label: isAr ? "تفاصيل" : "Detail" },
    { key: "sections", label: isAr ? "الأقسام" : "Sections" },
    { key: "cta", label: isAr ? "إعدادات" : "Settings" },
  ] as const;

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#0F4C81]/10 flex items-center justify-center">
              <Briefcase className="w-4 h-4 text-[#0F4C81]" />
            </div>
            <h2 className="text-base font-bold text-slate-800">
              {editing ? (isAr ? "تعديل الخدمة" : "Edit Service") : (isAr ? "خدمة جديدة" : "New Service")}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm" variant="outline"
              className="rounded-xl text-xs gap-1.5 border-violet-300 text-violet-700 hover:bg-violet-50 font-semibold"
              onClick={autoTranslate} disabled={translating}
            >
              {translating ? <Loader2 className="w-3 h-3 animate-spin" /> : <><Languages className="w-3 h-3" /><Sparkles className="w-3 h-3" /></>}
              {isAr ? "ترجمة تلقائية ✨" : "Auto-Translate ✨"}
            </Button>
            <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-100 transition-colors"><X className="w-4 h-4 text-slate-500" /></button>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex gap-1 px-6 pt-3 pb-0">
          {FORM_TABS.map(t => (
            <button
              key={t.key}
              onClick={() => setFormTab(t.key)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${formTab === t.key ? "bg-[#0F4C81] text-white" : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">

          {/* ── BASIC TAB ──────────────────────────────────────────────────── */}
          {formTab === "basic" && (
            <div className="space-y-4">
              {/* Slug + Icon */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Slug *</span>
                  <Input value={form.slug} onChange={e => set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"))} className="h-8 text-sm rounded-lg" placeholder="e.g. consulting" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "الأيقونة" : "Icon"}</span>
                  <select value={form.iconName ?? "Shield"} onChange={e => set("iconName", e.target.value)} className="w-full h-8 text-sm border border-slate-200 rounded-lg px-2">
                    {ICON_OPTIONS.map(ic => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                </div>
              </div>
              {/* Category */}
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "الفئة" : "Category"}</span>
                <select value={form.category} onChange={e => set("category", e.target.value)} className="w-full h-8 text-sm border border-slate-200 rounded-lg px-2">
                  <option value="individual">{isAr ? "أفراد" : "Individual"}</option>
                  <option value="enterprise">{isAr ? "مؤسسات" : "Enterprise"}</option>
                  <option value="government">{isAr ? "حكومي" : "Government"}</option>
                </select>
              </div>
              {/* Name */}
              <BiField labelEn="Service Name (EN)" labelAr="اسم الخدمة (AR)" valEn={form.nameEn} valAr={form.nameAr ?? ""} onEn={v => set("nameEn", v)} onAr={v => set("nameAr", v)} />
              {/* Short description */}
              <BiField labelEn="Short Description (EN)" labelAr="وصف قصير (AR)" valEn={form.shortDescEn ?? ""} valAr={form.shortDescAr ?? ""} onEn={v => set("shortDescEn", v)} onAr={v => set("shortDescAr", v)} multiline rows={2} />
              {/* Full description */}
              <BiField labelEn="Full Description (EN)" labelAr="وصف كامل (AR)" valEn={form.descEn ?? ""} valAr={form.descAr ?? ""} onEn={v => set("descEn", v)} onAr={v => set("descAr", v)} multiline rows={3} />
              {/* Bullet points */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Bullet Points (EN) — one per line</span>
                  <textarea value={pointsEnText} onChange={e => setPointsEnText(e.target.value)} rows={4} className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5 resize-none focus:outline-none focus:border-[#0F4C81]" />
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide text-right block">نقاط (AR) — سطر لكل نقطة</span>
                  <textarea value={pointsArText} onChange={e => setPointsArText(e.target.value)} rows={4} dir="rtl" className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5 resize-none focus:outline-none focus:border-[#0F4C81] text-right" />
                </div>
              </div>
            </div>
          )}

          {/* ── DETAIL TAB ─────────────────────────────────────────────────── */}
          {formTab === "detail" && (
            <div className="space-y-4">
              <BiField labelEn="Hero Title (EN)" labelAr="عنوان الصفحة (AR)" valEn={form.heroTitleEn ?? ""} valAr={form.heroTitleAr ?? ""} onEn={v => set("heroTitleEn", v)} onAr={v => set("heroTitleAr", v)} />
              <BiField labelEn="Hero Subtitle (EN)" labelAr="العنوان الفرعي (AR)" valEn={form.heroSubtitleEn ?? ""} valAr={form.heroSubtitleAr ?? ""} onEn={v => set("heroSubtitleEn", v)} onAr={v => set("heroSubtitleAr", v)} multiline rows={2} />
              <BiField labelEn="Overview (EN)" labelAr="نظرة عامة (AR)" valEn={form.overviewEn ?? ""} valAr={form.overviewAr ?? ""} onEn={v => set("overviewEn", v)} onAr={v => set("overviewAr", v)} multiline rows={4} />
            </div>
          )}

          {/* ── SECTIONS TAB ───────────────────────────────────────────────── */}
          {formTab === "sections" && (
            <div className="space-y-6">
              {/* Scope Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-700">{isAr ? "نطاق الخدمة" : "Scope Items"}</h4>
                  <button onClick={addScope} className="flex items-center gap-1 text-xs font-semibold text-[#0F4C81] hover:bg-blue-50 px-2 py-1 rounded-lg transition-colors"><Plus className="w-3.5 h-3.5" />{isAr ? "أضف" : "Add"}</button>
                </div>
                {(form.scopeItems ?? []).map((sc, idx) => (
                  <div key={idx} className="border border-slate-200 rounded-2xl p-3 space-y-2 bg-slate-50/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">#{idx + 1}</span>
                      <button onClick={() => removeScope(idx)} className="text-rose-400 hover:text-rose-600 transition-colors"><X className="w-3.5 h-3.5" /></button>
                    </div>
                    <BiField labelEn="Title (EN)" labelAr="العنوان (AR)" valEn={sc.titleEn} valAr={sc.titleAr} onEn={v => updateScope(idx, { titleEn: v })} onAr={v => updateScope(idx, { titleAr: v })} />
                    <BiField labelEn="Description (EN)" labelAr="الوصف (AR)" valEn={sc.descEn ?? ""} valAr={sc.descAr ?? ""} onEn={v => updateScope(idx, { descEn: v })} onAr={v => updateScope(idx, { descAr: v })} multiline rows={2} />
                  </div>
                ))}
                {(form.scopeItems ?? []).length === 0 && <p className="text-xs text-slate-400 text-center py-2">{isAr ? "لا توجد عناصر بعد" : "No scope items yet"}</p>}
              </div>

              {/* Approach Steps */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-700">{isAr ? "خطوات المنهجية" : "Approach Steps"}</h4>
                  <button onClick={addStep} className="flex items-center gap-1 text-xs font-semibold text-[#0F4C81] hover:bg-blue-50 px-2 py-1 rounded-lg transition-colors"><Plus className="w-3.5 h-3.5" />{isAr ? "أضف" : "Add"}</button>
                </div>
                {(form.approachSteps ?? []).map((st, idx) => (
                  <div key={idx} className="border border-slate-200 rounded-2xl p-3 space-y-2 bg-slate-50/50">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">Step {idx + 1}</span>
                      <button onClick={() => removeStep(idx)} className="text-rose-400 hover:text-rose-600 transition-colors"><X className="w-3.5 h-3.5" /></button>
                    </div>
                    <BiField labelEn="Label (EN)" labelAr="التسمية (AR)" valEn={st.labelEn} valAr={st.labelAr} onEn={v => updateStep(idx, { labelEn: v })} onAr={v => updateStep(idx, { labelAr: v })} />
                    <BiField labelEn="Description (EN)" labelAr="الوصف (AR)" valEn={st.descEn} valAr={st.descAr} onEn={v => updateStep(idx, { descEn: v })} onAr={v => updateStep(idx, { descAr: v })} multiline rows={2} />
                  </div>
                ))}
              </div>

              {/* Deliverables */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-700">{isAr ? "المخرجات" : "Deliverables"}</h4>
                  <button onClick={() => addBiItem("deliverables")} className="flex items-center gap-1 text-xs font-semibold text-[#0F4C81] hover:bg-blue-50 px-2 py-1 rounded-lg transition-colors"><Plus className="w-3.5 h-3.5" />{isAr ? "أضف" : "Add"}</button>
                </div>
                {((form.deliverables ?? []) as ServiceBilingualItem[]).map((d, idx) => (
                  <div key={idx} className="flex gap-2 items-start">
                    <div className="flex-1">
                      <BiField labelEn="EN" labelAr="AR" valEn={d.en} valAr={d.ar} onEn={v => updateBiItem("deliverables", idx, { en: v })} onAr={v => updateBiItem("deliverables", idx, { ar: v })} />
                    </div>
                    <button onClick={() => removeBiItem("deliverables", idx)} className="mt-5 text-rose-400 hover:text-rose-600"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>

              {/* Business Values */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-700">{isAr ? "القيمة التجارية" : "Business Values"}</h4>
                  <button onClick={() => addBiItem("businessValues")} className="flex items-center gap-1 text-xs font-semibold text-[#0F4C81] hover:bg-blue-50 px-2 py-1 rounded-lg transition-colors"><Plus className="w-3.5 h-3.5" />{isAr ? "أضف" : "Add"}</button>
                </div>
                {((form.businessValues ?? []) as ServiceBilingualItem[]).map((d, idx) => (
                  <div key={idx} className="flex gap-2 items-start">
                    <div className="flex-1">
                      <BiField labelEn="EN" labelAr="AR" valEn={d.en} valAr={d.ar} onEn={v => updateBiItem("businessValues", idx, { en: v })} onAr={v => updateBiItem("businessValues", idx, { ar: v })} />
                    </div>
                    <button onClick={() => removeBiItem("businessValues", idx)} className="mt-5 text-rose-400 hover:text-rose-600"><X className="w-3.5 h-3.5" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── SETTINGS TAB ──────────────────────────────────────────────── */}
          {formTab === "cta" && (
            <div className="space-y-4">
              <BiField labelEn="CTA Text (EN)" labelAr="نص CTA (AR)" valEn={form.ctaTextEn ?? ""} valAr={form.ctaTextAr ?? ""} onEn={v => set("ctaTextEn", v)} onAr={v => set("ctaTextAr", v)} />
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">CTA Link</span>
                <Input value={form.ctaLink ?? ""} onChange={e => set("ctaLink", e.target.value)} className="h-8 text-sm rounded-lg" placeholder="/book-a-session" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "الحالة" : "Status"}</span>
                  <select value={form.status} onChange={e => set("status", e.target.value)} className="w-full h-8 text-sm border border-slate-200 rounded-lg px-2">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "الترتيب" : "Sort Order"}</span>
                  <Input type="number" value={form.sortOrder} onChange={e => set("sortOrder", parseInt(e.target.value) || 0)} className="h-8 text-sm rounded-lg" />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isVisible} onChange={e => set("isVisible", e.target.checked)} className="accent-[#0F4C81] w-4 h-4" />
                <span className="text-sm font-medium text-slate-700">{isAr ? "مرئي على الموقع" : "Visible on website"}</span>
              </label>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
          <Button variant="ghost" size="sm" className="rounded-xl" onClick={onClose}>{isAr ? "إلغاء" : "Cancel"}</Button>
          <Button size="sm" className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3d6b] text-white gap-1.5" onClick={() => saveMut.mutate()} disabled={saveMut.isPending || !form.slug || !form.nameEn}>
            {saveMut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {isAr ? "حفظ" : "Save"}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TESTIMONIAL FORM PANEL
// ══════════════════════════════════════════════════════════════════════════════
function TestimonialFormPanel({ isAr, editing, onClose }: { isAr: boolean; editing: AdminTestimonial | null; onClose: () => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState(editing ? { ...editing } : blankTestimonial());

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm(f => ({ ...f, [k]: v }));
  }

  const saveMut = useMutation({
    mutationFn: () => editing ? api.updateTestimonial(editing.id, form) : api.createTestimonial(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-testimonials"] });
      toast({ title: isAr ? "تم الحفظ" : "Saved" });
      onClose();
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center"><Quote className="w-4 h-4 text-indigo-600" /></div>
            <h2 className="text-base font-bold text-slate-800">{editing ? (isAr ? "تعديل الشهادة" : "Edit Testimonial") : (isAr ? "شهادة جديدة" : "New Testimonial")}</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-slate-100"><X className="w-4 h-4 text-slate-500" /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <BiField labelEn="Name (EN)" labelAr="الاسم (AR)" valEn={form.nameEn ?? ""} valAr={form.nameAr ?? ""} onEn={v => set("nameEn", v)} onAr={v => set("nameAr", v)} />
          <BiField labelEn="Role (EN)" labelAr="المنصب (AR)" valEn={form.roleEn ?? ""} valAr={form.roleAr ?? ""} onEn={v => set("roleEn", v)} onAr={v => set("roleAr", v)} />
          <BiField labelEn="Organisation (EN)" labelAr="المؤسسة (AR)" valEn={form.orgEn ?? ""} valAr={form.orgAr ?? ""} onEn={v => set("orgEn", v)} onAr={v => set("orgAr", v)} />
          <BiField labelEn="Quote (EN)" labelAr="الاقتباس (AR)" valEn={form.quoteEn ?? ""} valAr={form.quoteAr ?? ""} onEn={v => set("quoteEn", v)} onAr={v => set("quoteAr", v)} multiline rows={3} />
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "التقييم" : "Rating"}</span>
              <select value={form.rating ?? 5} onChange={e => set("rating", parseInt(e.target.value))} className="w-full h-8 text-sm border border-slate-200 rounded-lg px-2">
                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{"★".repeat(n)}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "الترتيب" : "Sort Order"}</span>
              <Input type="number" value={form.sortOrder} onChange={e => set("sortOrder", parseInt(e.target.value) || 0)} className="h-8 text-sm rounded-lg" />
            </div>
            <div className="space-y-1 flex flex-col justify-end">
              <label className="flex items-center gap-2 cursor-pointer pb-1.5">
                <input type="checkbox" checked={form.isVisible} onChange={e => set("isVisible", e.target.checked)} className="accent-[#0F4C81] w-4 h-4" />
                <span className="text-sm font-medium text-slate-700">{isAr ? "مرئي" : "Visible"}</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
          <Button variant="ghost" size="sm" className="rounded-xl" onClick={onClose}>{isAr ? "إلغاء" : "Cancel"}</Button>
          <Button size="sm" className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3d6b] text-white gap-1.5" onClick={() => saveMut.mutate()} disabled={saveMut.isPending}>
            {saveMut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {isAr ? "حفظ" : "Save"}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SERVICES LIST
// ══════════════════════════════════════════════════════════════════════════════
function ServicesList({ isAr, onEdit }: { isAr: boolean; onEdit: (s: AdminService) => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  const { data: services = [], isLoading } = useQuery({
    queryKey: ["admin-services"],
    queryFn: () => api.getServices(true),
  });

  const delMut = useMutation({
    mutationFn: (id: number) => api.deleteService(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-services"] }); toast({ title: isAr ? "تم الحذف" : "Deleted" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const toggleVis = useMutation({
    mutationFn: ({ id, v }: { id: number; v: boolean }) => api.toggleServiceVisibility(id, v),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-services"] }),
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const filtered = services.filter(s =>
    s.nameEn.toLowerCase().includes(search.toLowerCase()) ||
    s.nameAr.includes(search) ||
    s.slug.includes(search)
  );

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
        <Input value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-8 text-sm rounded-xl" placeholder={isAr ? "بحث..." : "Search services..."} />
      </div>
      {isLoading && <div className="flex items-center justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-slate-400" /></div>}
      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-12 text-slate-400 text-sm">{isAr ? "لا توجد خدمات حتى الآن." : "No services yet."}</div>
      )}
      <div className="space-y-2">
        {filtered.map(svc => (
          <Card key={svc.id} className="border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#0F4C81]/10 flex items-center justify-center shrink-0">
                  <ServiceIcon name={svc.iconName} className="w-4 h-4 text-[#0F4C81]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-slate-800 truncate">{svc.nameEn}</span>
                    {svc.nameAr && <span className="text-sm text-slate-500 truncate" dir="rtl">{svc.nameAr}</span>}
                    <StatusBadge status={svc.status} />
                    {!svc.isVisible && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">Hidden</span>}
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">/{svc.slug} · sort {svc.sortOrder}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => toggleVis.mutate({ id: svc.id, v: !svc.isVisible })}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F4C81] hover:bg-blue-50 transition-colors"
                    title={svc.isVisible ? "Hide" : "Show"}
                  >
                    {svc.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => onEdit(svc)} className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F4C81] hover:bg-blue-50 transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                  <button
                    onClick={() => { if (confirm(isAr ? "هل أنت متأكد من الحذف؟" : "Delete this service?")) delMut.mutate(svc.id); }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                  ><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// TESTIMONIALS LIST
// ══════════════════════════════════════════════════════════════════════════════
function TestimonialsList({ isAr, onEdit }: { isAr: boolean; onEdit: (t: AdminTestimonial) => void }) {
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: testimonials = [], isLoading } = useQuery({
    queryKey: ["admin-testimonials"],
    queryFn: () => api.getTestimonials(true),
  });

  const delMut = useMutation({
    mutationFn: (id: number) => api.deleteTestimonial(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-testimonials"] }); toast({ title: isAr ? "تم الحذف" : "Deleted" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const togVisMut = useMutation({
    mutationFn: ({ id, v }: { id: number; v: boolean }) => api.updateTestimonial(id, { isVisible: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-testimonials"] }),
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  if (isLoading) return <div className="flex items-center justify-center py-10"><Loader2 className="w-5 h-5 animate-spin text-slate-400" /></div>;
  if (testimonials.length === 0) return <div className="text-center py-12 text-slate-400 text-sm">{isAr ? "لا توجد شهادات." : "No testimonials yet."}</div>;

  return (
    <div className="space-y-2">
      {testimonials.map(t => (
        <Card key={t.id} className="border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 mt-0.5"><Quote className="w-4 h-4 text-indigo-500" /></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-slate-800">{t.nameEn || t.nameAr}</span>
                  {t.roleEn && <span className="text-xs text-slate-500">{t.roleEn}{t.orgEn ? ` · ${t.orgEn}` : ""}</span>}
                  {!t.isVisible && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">Hidden</span>}
                </div>
                {t.quoteEn && <p className="text-xs text-slate-400 mt-0.5 truncate">"{t.quoteEn}"</p>}
                <div className="text-amber-400 text-xs mt-0.5">{"★".repeat(t.rating ?? 5)}</div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => togVisMut.mutate({ id: t.id, v: !t.isVisible })} className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F4C81] hover:bg-blue-50 transition-colors">
                  {t.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button onClick={() => onEdit(t)} className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F4C81] hover:bg-blue-50 transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                <button
                  onClick={() => { if (confirm(isAr ? "هل أنت متأكد من الحذف؟" : "Delete this testimonial?")) delMut.mutate(t.id); }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                ><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN EXPORT
// ══════════════════════════════════════════════════════════════════════════════
export function ServicesSection({ isAr }: { isAr: boolean }) {
  const [subTab, setSubTab] = useState<"services" | "testimonials">("services");
  const [svcFormOpen, setSvcFormOpen] = useState(false);
  const [editingSvc, setEditingSvc] = useState<AdminService | null>(null);
  const [testFormOpen, setTestFormOpen] = useState(false);
  const [editingTest, setEditingTest] = useState<AdminTestimonial | null>(null);

  const SUB_TABS = [
    { key: "services", label: isAr ? "الخدمات" : "Services", Icon: Briefcase },
    { key: "testimonials", label: isAr ? "الشهادات" : "Testimonials", Icon: Quote },
  ] as const;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
          {SUB_TABS.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setSubTab(key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${subTab === key ? "bg-white text-[#0F4C81] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
        {subTab === "services" && (
          <Button size="sm" className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3d6b] text-white gap-1.5 text-xs"
            onClick={() => { setEditingSvc(null); setSvcFormOpen(true); }}>
            <Plus className="w-3.5 h-3.5" />
            {isAr ? "خدمة جديدة" : "New Service"}
          </Button>
        )}
        {subTab === "testimonials" && (
          <Button size="sm" className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3d6b] text-white gap-1.5 text-xs"
            onClick={() => { setEditingTest(null); setTestFormOpen(true); }}>
            <Plus className="w-3.5 h-3.5" />
            {isAr ? "شهادة جديدة" : "New Testimonial"}
          </Button>
        )}
      </div>

      {/* Content */}
      {subTab === "services" && (
        <ServicesList isAr={isAr} onEdit={s => { setEditingSvc(s); setSvcFormOpen(true); }} />
      )}
      {subTab === "testimonials" && (
        <TestimonialsList isAr={isAr} onEdit={t => { setEditingTest(t); setTestFormOpen(true); }} />
      )}

      {/* Modals */}
      <AnimatePresence>
        {svcFormOpen && <ServiceFormPanel isAr={isAr} editing={editingSvc} onClose={() => setSvcFormOpen(false)} />}
        {testFormOpen && <TestimonialFormPanel isAr={isAr} editing={editingTest} onClose={() => setTestFormOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}
