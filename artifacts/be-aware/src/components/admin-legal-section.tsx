import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, SiteSetting } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, FileText, Globe, Eye, EyeOff, Save, ExternalLink } from "lucide-react";

// ── Markdown textarea editor ──────────────────────────────────────────────────
function MarkdownEditor({
  setting,
  isAr,
  rows = 28,
}: {
  setting: SiteSetting;
  isAr: boolean;
  rows?: number;
}) {
  const [draft, setDraft] = useState(setting.value);
  const [saved, setSaved] = useState(false);
  const qc = useQueryClient();
  const { toast } = useToast();

  useEffect(() => { setDraft(setting.value); }, [setting.value]);

  const mutation = useMutation({
    mutationFn: (v: string) => api.updateSetting(setting.key, v),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["site-settings"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      toast({ title: isAr ? "تم الحفظ" : "Saved" });
    },
    onError: (e: Error) =>
      toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const isDirty = draft !== setting.value;
  const isRtl   = setting.key.endsWith("_ar");
  const label   = isAr ? setting.labelAr : setting.labelEn;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-1.5">
          <Globe className="w-3 h-3" />
          {label}
        </label>
        <Button
          size="sm"
          onClick={() => mutation.mutate(draft)}
          disabled={mutation.isPending || !isDirty}
          className={`h-8 px-4 text-xs ${saved ? "bg-green-600 hover:bg-green-600" : ""}`}
        >
          {saved ? <Check className="w-3.5 h-3.5 mr-1" /> : <Save className="w-3.5 h-3.5 mr-1" />}
          {saved ? (isAr ? "تم" : "Saved") : (isAr ? "حفظ" : "Save")}
        </Button>
      </div>
      <textarea
        value={draft}
        onChange={e => setDraft(e.target.value)}
        rows={rows}
        dir={isRtl ? "rtl" : "ltr"}
        className={`w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 font-mono leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 focus:border-[#0F4C81] transition-colors ${isRtl ? "text-right" : "text-left"}`}
        placeholder={isRtl ? "أدخل المحتوى بصيغة Markdown…" : "Enter content in Markdown format…"}
        spellCheck={false}
      />
      <p className="text-[11px] text-slate-400 flex items-center gap-1">
        Supports <strong>Markdown</strong>: # Heading, **bold**, - list, [link](url)
      </p>
    </div>
  );
}

// ── Short text setting row ───────────────────────────────────────────────────
function ShortTextRow({ setting, isAr, placeholder }: { setting: SiteSetting; isAr: boolean; placeholder?: string }) {
  const [draft, setDraft] = useState(setting.value);
  const [saved, setSaved] = useState(false);
  const qc = useQueryClient();
  const { toast } = useToast();

  useEffect(() => { setDraft(setting.value); }, [setting.value]);

  const mutation = useMutation({
    mutationFn: (v: string) => api.updateSetting(setting.key, v),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["site-settings"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
    onError: (e: Error) =>
      toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const isDirty = draft !== setting.value;
  const label = isAr ? setting.labelAr : setting.labelEn;

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block">{label}</label>
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder={placeholder ?? "—"}
          className="flex-1 text-sm h-9"
        />
        <Button size="sm" onClick={() => mutation.mutate(draft)} disabled={mutation.isPending || !isDirty}
          className={`h-9 px-4 shrink-0 ${saved ? "bg-green-600 hover:bg-green-600" : ""}`}>
          {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
}

// ── Legal page block ─────────────────────────────────────────────────────────
function LegalPageBlock({
  titleEn,
  titleAr,
  keysEn,
  keysAr,
  keyLastUpdated,
  previewPath,
  settingMap,
  isAr,
  accentBg,
  accentBorder,
  accentIcon,
}: {
  titleEn: string;
  titleAr: string;
  keysEn: string;
  keysAr: string;
  keyLastUpdated: string;
  previewPath: string;
  settingMap: Record<string, SiteSetting>;
  isAr: boolean;
  accentBg: string;
  accentBorder: string;
  accentIcon: string;
}) {
  const [tab, setTab] = useState<"en" | "ar">("en");
  const settingEn = settingMap[keysEn];
  const settingAr = settingMap[keysAr];
  const settingDate = settingMap[keyLastUpdated];

  if (!settingEn && !settingAr) return null;

  return (
    <div className={`border ${accentBorder} rounded-3xl overflow-hidden shadow-sm`}>
      {/* Header */}
      <div className={`flex items-center gap-3 px-6 py-4 border-b ${accentBorder} ${accentBg}`}>
        <div className={`w-8 h-8 rounded-xl ${accentBg} border ${accentBorder} flex items-center justify-center`}>
          <FileText className={`w-4 h-4 ${accentIcon}`} />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-slate-800 text-sm">{isAr ? titleAr : titleEn}</h3>
          <p className="text-xs text-slate-500">{isAr ? "محرر المحتوى" : "Content editor"}</p>
        </div>
        <a
          href={previewPath}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          {isAr ? "معاينة" : "Preview"}
        </a>
      </div>

      <div className="p-6 bg-white space-y-5">
        {/* Last updated */}
        {settingDate && (
          <ShortTextRow setting={settingDate} isAr={isAr} placeholder={isAr ? "مثال: ٢٨ أبريل ٢٠٢٥" : "e.g. April 28, 2025"} />
        )}

        {/* Language tabs */}
        <div className="flex rounded-xl border border-slate-200 overflow-hidden w-fit">
          <button
            onClick={() => setTab("en")}
            className={`px-4 py-2 text-xs font-semibold transition-colors ${tab === "en" ? "bg-[#0F4C81] text-white" : "bg-white text-slate-500 hover:bg-slate-50"}`}
          >
            English
          </button>
          <button
            onClick={() => setTab("ar")}
            className={`px-4 py-2 text-xs font-semibold transition-colors ${tab === "ar" ? "bg-[#0F4C81] text-white" : "bg-white text-slate-500 hover:bg-slate-50"}`}
          >
            العربية
          </button>
        </div>

        {tab === "en" && settingEn && <MarkdownEditor setting={settingEn} isAr={isAr} />}
        {tab === "ar" && settingAr && <MarkdownEditor setting={settingAr} isAr={isAr} />}
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export function LegalPagesSection({ isAr }: { isAr: boolean }) {
  const { data: settings = [], isLoading } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => api.getSettings(),
    staleTime: 60_000,
  });

  const settingMap = Object.fromEntries(settings.map(s => [s.key, s]));

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1].map(i => <div key={i} className="h-40 rounded-3xl bg-slate-100 animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <LegalPageBlock
        titleEn="Privacy Policy"
        titleAr="سياسة الخصوصية"
        keysEn="privacy_en"
        keysAr="privacy_ar"
        keyLastUpdated="privacy_last_updated"
        previewPath="/privacy"
        settingMap={settingMap}
        isAr={isAr}
        accentBg="bg-blue-50"
        accentBorder="border-blue-200"
        accentIcon="text-blue-600"
      />
      <LegalPageBlock
        titleEn="Terms & Conditions"
        titleAr="الشروط والأحكام"
        keysEn="terms_en"
        keysAr="terms_ar"
        keyLastUpdated="terms_last_updated"
        previewPath="/terms"
        settingMap={settingMap}
        isAr={isAr}
        accentBg="bg-emerald-50"
        accentBorder="border-emerald-200"
        accentIcon="text-emerald-600"
      />
    </div>
  );
}
