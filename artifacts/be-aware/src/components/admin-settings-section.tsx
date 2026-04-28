import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, SiteSetting } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, Globe, Mail, Sparkles, Info, Eye, EyeOff, LayoutGrid, MessageCircle } from "lucide-react";

const SETTING_GROUPS = [
  {
    groupEn: "Hero Section",
    groupAr: "قسم البطل",
    icon: Sparkles,
    color: "text-violet-700",
    bg: "bg-violet-50",
    border: "border-violet-200",
    keys: [
      "hero_headline_en",
      "hero_headline_ar",
      "hero_subtext_en",
      "hero_subtext_ar",
      "hero_cta_primary_en",
      "hero_cta_primary_ar",
      "hero_cta_secondary_en",
      "hero_cta_secondary_ar",
    ],
  },
  {
    groupEn: "Contact & Business",
    groupAr: "التواصل والأعمال",
    icon: Mail,
    color: "text-teal-700",
    bg: "bg-teal-50",
    border: "border-teal-200",
    keys: ["contact_email"],
  },
  {
    groupEn: "Ask Nabeh Assistant",
    groupAr: "مساعد أسئل نبيه",
    icon: MessageCircle,
    color: "text-purple-700",
    bg: "bg-purple-50",
    border: "border-purple-200",
    keys: ["askNabehLabelEn", "askNabehLabelAr"],
  },
];

function SettingRow({
  setting,
  isAr,
}: {
  setting: SiteSetting;
  isAr: boolean;
}) {
  const [draft, setDraft] = useState(setting.value);
  const [saved, setSaved] = useState(false);
  const qc = useQueryClient();
  const { toast } = useToast();

  useEffect(() => { setDraft(setting.value); }, [setting.value]);

  const mutation = useMutation({
    mutationFn: (value: string) => api.updateSetting(setting.key, value),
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
  const isEmail = setting.key === "contact_email";

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block">
        {label}
      </label>
      <div className="flex gap-2">
        <Input
          type={isEmail ? "email" : "text"}
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder={`${isAr ? "اتركه فارغاً للاستخدام الافتراضي" : "Leave empty to use hardcoded default"}`}
          className="flex-1 text-sm h-9"
        />
        <Button
          size="sm"
          onClick={() => mutation.mutate(draft)}
          disabled={mutation.isPending || !isDirty}
          className={`h-9 px-4 shrink-0 transition-all ${saved ? "bg-green-600 hover:bg-green-600" : ""}`}
        >
          {saved ? <Check className="w-4 h-4" /> : (isAr ? "حفظ" : "Save")}
        </Button>
      </div>
      {setting.key.endsWith("_en") && (
        <p className="text-[11px] text-slate-400 flex items-center gap-1">
          <Globe className="w-3 h-3" />
          {isAr ? "يظهر للزوار باللغة الإنجليزية" : "Shown to English visitors"}
        </p>
      )}
      {setting.key.endsWith("_ar") && (
        <p className="text-[11px] text-slate-400 flex items-center gap-1">
          <Globe className="w-3 h-3" />
          {isAr ? "يظهر للزوار باللغة العربية" : "Shown to Arabic visitors"}
        </p>
      )}
    </div>
  );
}

// ── Visibility Toggle Row ─────────────────────────────────────────────────────
function VisibilityToggleRow({ setting, isAr }: { setting: SiteSetting; isAr: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const isPublished = setting.value === "published";

  const mutation = useMutation({
    mutationFn: (value: string) => api.updateSetting(setting.key, value),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["site-settings"] });
      toast({ title: isAr ? "تم الحفظ" : "Saved" });
    },
    onError: (e: Error) =>
      toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const label = isAr ? setting.labelAr : setting.labelEn;

  return (
    <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-100">
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isPublished ? "bg-green-100" : "bg-slate-100"}`}>
          {isPublished
            ? <Eye className="w-4 h-4 text-green-600" />
            : <EyeOff className="w-4 h-4 text-slate-400" />
          }
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800">{label}</p>
          <p className={`text-xs font-medium mt-0.5 ${isPublished ? "text-green-600" : "text-slate-400"}`}>
            {isPublished
              ? (isAr ? "مرئي للزوار" : "Visible to visitors")
              : (isAr ? "مخفي عن الزوار" : "Hidden from visitors")}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${isPublished ? "bg-green-50 text-green-700 border-green-200" : "bg-slate-50 text-slate-500 border-slate-200"}`}>
          {isPublished ? (isAr ? "منشور" : "Published") : (isAr ? "مخفي" : "Hidden")}
        </span>
        <button
          onClick={() => mutation.mutate(isPublished ? "hidden" : "published")}
          disabled={mutation.isPending}
          className={`relative w-11 h-6 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 ${isPublished ? "bg-green-500 focus:ring-green-400" : "bg-slate-300 focus:ring-slate-400"}`}
        >
          <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${isPublished ? "translate-x-5" : "translate-x-0"}`} />
        </button>
      </div>
    </div>
  );
}

export function SettingsSection({ isAr }: { isAr: boolean }) {
  const { data: settings = [], isLoading } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => api.getSettings(),
    staleTime: 60_000,
  });

  const settingMap = Object.fromEntries(settings.map(s => [s.key, s]));

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="h-16 rounded-2xl bg-slate-100 animate-pulse" />
        ))}
      </div>
    );
  }

  const orgSetting              = settingMap["section_org_visibility"];
  const socialProofSetting      = settingMap["section_social_proof_visibility"];
  const askNabehSetting         = settingMap["showAskNabehButton"];
  const learningPortalSetting   = settingMap["showLearningPortalCard"];
  const awarenessVideosSetting  = settingMap["showAwarenessVideosSection"];
  const visibilitySettings = [orgSetting, socialProofSetting, learningPortalSetting, awarenessVideosSetting, askNabehSetting].filter(Boolean) as SiteSetting[];

  return (
    <div className="space-y-8">
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800">
          {isAr
            ? "القيم الفارغة تعني استخدام النص الافتراضي المُدمج في الموقع. ضع قيمة لتجاوز النص الافتراضي."
            : "Empty values use the site's built-in default text. Set a value to override it for that language."}
        </p>
      </div>

      {/* Content Visibility Controls */}
      {visibilitySettings.length > 0 && (
        <div className="border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50">
            <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
              <LayoutGrid className="w-4 h-4 text-slate-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 text-sm">{isAr ? "إظهار / إخفاء الأقسام" : "Section Visibility"}</h3>
              <p className="text-xs text-slate-500">{isAr ? "تحكم في ظهور الأقسام للزوار" : "Control which sections are visible to visitors"}</p>
            </div>
          </div>
          <div className="p-4 bg-white space-y-2">
            {visibilitySettings.map(s => (
              <VisibilityToggleRow key={s.key} setting={s} isAr={isAr} />
            ))}
          </div>
        </div>
      )}

      {SETTING_GROUPS.map(group => {
        const Icon = group.icon;
        const groupSettings = group.keys
          .map(k => settingMap[k])
          .filter(Boolean) as SiteSetting[];

        return (
          <div key={group.groupEn} className="border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
            <div className={`flex items-center gap-3 px-6 py-4 border-b border-slate-100 ${group.bg}`}>
              <div className={`w-8 h-8 rounded-xl ${group.bg} border ${group.border} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${group.color}`} />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 text-sm">{isAr ? group.groupAr : group.groupEn}</h3>
                <p className="text-xs text-slate-500">{groupSettings.length} {isAr ? "إعداد" : "settings"}</p>
              </div>
            </div>
            <div className="p-6 bg-white grid sm:grid-cols-2 gap-x-6 gap-y-5">
              {groupSettings.map(s => (
                <SettingRow key={s.key} setting={s} isAr={isAr} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
