import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { RoadmapTrack } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Shield, Bug, BarChart3, Crosshair, Cloud, Code2, Globe, Cpu,
  Network, Database, ShieldAlert, Zap, Target, Lock, Terminal,
  ChevronDown, ChevronUp, Plus, Trash2, Save, Eye, EyeOff, Layers,
} from "lucide-react";

const ICON_MAP: Record<string, React.ElementType> = {
  Shield, Bug, BarChart3, Crosshair, Cloud, Code2, Globe, Cpu,
  Network, Database, ShieldAlert, Zap, Target, Lock, Terminal,
};
const ICON_NAMES = Object.keys(ICON_MAP);

function parseLines(val: string): string[] {
  return val.split("\n").map(s => s.trim()).filter(Boolean);
}
function toLines(arr: string[]): string {
  return arr.join("\n");
}

type CertGroup = { level: string; items: string[] };

interface FormState {
  slug: string;
  sectionKey: string;
  iconName: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  labelEn: string;
  labelAr: string;
  descriptionEn: string;
  descriptionAr: string;
  learnEnText: string;
  learnArText: string;
  toolsText: string;
  certs: CertGroup[];
  rolesEnText: string;
  rolesArText: string;
  projectsEnText: string;
  projectsArText: string;
  noteEn: string;
  noteAr: string;
  sortOrder: number;
}

function trackToForm(t: RoadmapTrack): FormState {
  return {
    slug: t.slug,
    sectionKey: t.sectionKey,
    iconName: t.iconName,
    colorClass: t.colorClass,
    bgClass: t.bgClass,
    borderClass: t.borderClass,
    labelEn: t.labelEn,
    labelAr: t.labelAr,
    descriptionEn: t.descriptionEn,
    descriptionAr: t.descriptionAr,
    learnEnText: toLines(t.learnEn ?? []),
    learnArText: toLines(t.learnAr ?? []),
    toolsText: toLines(t.tools ?? []),
    certs: ((t.certs ?? []) as CertGroup[]).length > 0 ? (t.certs as CertGroup[]) : [{ level: "Beginner", items: [] }],
    rolesEnText: toLines(t.rolesEn ?? []),
    rolesArText: toLines(t.rolesAr ?? []),
    projectsEnText: toLines(t.projectsEn ?? []),
    projectsArText: toLines(t.projectsAr ?? []),
    noteEn: t.noteEn ?? "",
    noteAr: t.noteAr ?? "",
    sortOrder: t.sortOrder ?? 0,
  };
}

const EMPTY_FORM: FormState = {
  slug: "", sectionKey: "core", iconName: "Shield",
  colorClass: "text-blue-700", bgClass: "bg-blue-50/60", borderClass: "border-blue-200",
  labelEn: "", labelAr: "", descriptionEn: "", descriptionAr: "",
  learnEnText: "", learnArText: "", toolsText: "",
  certs: [{ level: "Beginner", items: [] }],
  rolesEnText: "", rolesArText: "", projectsEnText: "", projectsArText: "",
  noteEn: "", noteAr: "", sortOrder: 0,
};

function formToPayload(form: FormState) {
  return {
    slug: form.slug,
    sectionKey: form.sectionKey,
    iconName: form.iconName,
    colorClass: form.colorClass,
    bgClass: form.bgClass,
    borderClass: form.borderClass,
    labelEn: form.labelEn,
    labelAr: form.labelAr,
    descriptionEn: form.descriptionEn,
    descriptionAr: form.descriptionAr,
    learnEn: parseLines(form.learnEnText),
    learnAr: parseLines(form.learnArText),
    tools: parseLines(form.toolsText),
    certs: form.certs.map(g => ({ level: g.level, items: g.items.filter(Boolean) })).filter(g => g.level),
    rolesEn: parseLines(form.rolesEnText),
    rolesAr: parseLines(form.rolesArText),
    projectsEn: parseLines(form.projectsEnText),
    projectsAr: parseLines(form.projectsArText),
    noteEn: form.noteEn || null,
    noteAr: form.noteAr || null,
    sortOrder: Number(form.sortOrder) || 0,
  };
}

function CertGroupEditor({ groups, onChange }: { groups: CertGroup[]; onChange: (g: CertGroup[]) => void }) {
  return (
    <div className="space-y-3">
      {groups.map((g, gi) => (
        <div key={gi} className="border border-slate-200 rounded-xl p-3 space-y-2">
          <div className="flex items-center gap-2">
            <input
              className="flex-1 text-xs border border-slate-200 rounded-lg px-2 py-1 font-medium"
              value={g.level}
              placeholder="Level (e.g. Beginner)"
              onChange={e => {
                const next = [...groups];
                next[gi] = { ...g, level: e.target.value };
                onChange(next);
              }}
            />
            <button onClick={() => onChange(groups.filter((_, i) => i !== gi))}
              className="text-red-400 hover:text-red-600 p-1">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <textarea
            rows={3}
            className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 resize-none font-mono"
            value={g.items.join("\n")}
            placeholder="One certification per line"
            onChange={e => {
              const next = [...groups];
              next[gi] = { ...g, items: e.target.value.split("\n").map(s => s.trim()).filter(Boolean) };
              onChange(next);
            }}
          />
        </div>
      ))}
      <button
        onClick={() => onChange([...groups, { level: "", items: [] }])}
        className="flex items-center gap-1 text-xs text-primary hover:underline">
        <Plus className="w-3.5 h-3.5" /> Add Level
      </button>
    </div>
  );
}

function TrackEditForm({
  track, form, setForm, onSave, onCancel, isSaving,
}: {
  track?: RoadmapTrack;
  form: FormState;
  setForm: (f: FormState) => void;
  onSave: () => void;
  onCancel: () => void;
  isSaving: boolean;
}) {
  const field = (key: keyof FormState, label: string, type: "input" | "textarea" = "input", rows = 3) => (
    <div>
      <label className="block text-xs font-semibold text-slate-600 mb-1">{label}</label>
      {type === "textarea" ? (
        <textarea
          rows={rows}
          className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 resize-none"
          value={form[key] as string}
          onChange={e => setForm({ ...form, [key]: e.target.value })}
        />
      ) : (
        <input
          className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2"
          value={form[key] as string}
          onChange={e => setForm({ ...form, [key]: e.target.value })}
        />
      )}
    </div>
  );

  return (
    <div className="border-t border-slate-100 p-5 bg-slate-50/50 rounded-b-2xl space-y-6">
      {/* Section & Sort */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Section</label>
          <select
            className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2"
            value={form.sectionKey}
            onChange={e => setForm({ ...form, sectionKey: e.target.value })}>
            <option value="core">Core Track</option>
            <option value="complementary">Complementary</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Icon</label>
          <select
            className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2"
            value={form.iconName}
            onChange={e => setForm({ ...form, iconName: e.target.value })}>
            {ICON_NAMES.map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Sort Order</label>
          <input
            type="number"
            className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2"
            value={form.sortOrder}
            onChange={e => setForm({ ...form, sortOrder: Number(e.target.value) })}
          />
        </div>
      </div>

      {/* Colors */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Color Class</label>
          <input className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 font-mono"
            value={form.colorClass}
            onChange={e => setForm({ ...form, colorClass: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">BG Class</label>
          <input className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 font-mono"
            value={form.bgClass}
            onChange={e => setForm({ ...form, bgClass: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Border Class</label>
          <input className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 font-mono"
            value={form.borderClass}
            onChange={e => setForm({ ...form, borderClass: e.target.value })} />
        </div>
      </div>

      {/* Labels */}
      <div className="grid grid-cols-2 gap-3">
        {field("slug", "Slug (unique ID)", "input")}
        {field("sortOrder", "", "input")}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {field("labelEn", "Title (English)", "input")}
        {field("labelAr", "Title (Arabic)", "input")}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {field("descriptionEn", "Description (English)", "textarea", 3)}
        {field("descriptionAr", "Description (Arabic)", "textarea", 3)}
      </div>

      {/* Learning Items */}
      <div>
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5" /> What You'll Learn
        </h4>
        <div className="grid grid-cols-2 gap-3">
          {field("learnEnText", "English (one per line)", "textarea", 5)}
          {field("learnArText", "Arabic (one per line)", "textarea", 5)}
        </div>
      </div>

      {/* Tools */}
      <div>
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3">Tools / Platforms</h4>
        {field("toolsText", "One per line (used as Platforms in complementary cards)", "textarea", 3)}
      </div>

      {/* Certifications */}
      <div>
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3">Certifications</h4>
        <CertGroupEditor groups={form.certs} onChange={certs => setForm({ ...form, certs })} />
      </div>

      {/* Roles */}
      <div>
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3">Roles</h4>
        <div className="grid grid-cols-2 gap-3">
          {field("rolesEnText", "English (one per line)", "textarea", 4)}
          {field("rolesArText", "Arabic (one per line)", "textarea", 4)}
        </div>
      </div>

      {/* Projects */}
      <div>
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3">Suggested Projects</h4>
        <div className="grid grid-cols-2 gap-3">
          {field("projectsEnText", "English (one per line)", "textarea", 4)}
          {field("projectsArText", "Arabic (one per line)", "textarea", 4)}
        </div>
      </div>

      {/* Note */}
      <div>
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3">Note (optional)</h4>
        <div className="grid grid-cols-2 gap-3">
          {field("noteEn", "English", "textarea", 2)}
          {field("noteAr", "Arabic", "textarea", 2)}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
        <Button onClick={onSave} disabled={isSaving} className="flex items-center gap-1.5 text-sm">
          <Save className="w-4 h-4" />
          {isSaving ? "Saving…" : (track ? "Save Changes" : "Create Track")}
        </Button>
        <Button variant="outline" onClick={onCancel} className="text-sm">Cancel</Button>
      </div>
    </div>
  );
}

function TrackCard({
  track, onEdit, onToggle, isToggling, isEditing,
}: {
  track: RoadmapTrack;
  onEdit: () => void;
  onToggle: () => void;
  isToggling: boolean;
  isEditing: boolean;
}) {
  const Icon = ICON_MAP[track.iconName] ?? Shield;
  return (
    <div className={`flex items-center justify-between px-4 py-3 ${isEditing ? "rounded-t-2xl bg-white border border-b-0 border-slate-200" : "rounded-2xl bg-white border border-slate-200 hover:border-slate-300"} transition-all`}>
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-xl border ${track.borderClass} ${track.bgClass} flex items-center justify-center`}>
          <Icon className={`w-4.5 h-4.5 ${track.colorClass}`} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-800">{track.labelEn}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${track.sectionKey === "core" ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700"}`}>
              {track.sectionKey === "core" ? "Core" : "Complementary"}
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono">{track.slug}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onToggle}
          disabled={isToggling}
          title={track.isEnabled ? "Disable track" : "Enable track"}
          className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${track.isEnabled ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200" : "bg-slate-100 text-slate-500 hover:bg-slate-200 border border-slate-200"}`}>
          {track.isEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          {track.isEnabled ? "Visible" : "Hidden"}
        </button>
        <button
          onClick={onEdit}
          className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition-colors ${isEditing ? "bg-primary text-white border-primary" : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"}`}>
          {isEditing ? "Close" : "Edit"}
        </button>
      </div>
    </div>
  );
}

function NewTrackForm({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM });
  const create = useMutation({
    mutationFn: (data: ReturnType<typeof formToPayload>) => api.createRoadmapTrack(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["roadmap-tracks-admin"] }); onClose(); },
  });
  return (
    <Card className="border-2 border-dashed border-primary/30 rounded-2xl overflow-hidden">
      <CardContent className="p-0">
        <div className="px-4 py-3 bg-primary/5 border-b border-primary/10">
          <span className="text-sm font-semibold text-primary">New Track</span>
        </div>
        <TrackEditForm
          form={form} setForm={setForm}
          onSave={() => create.mutate(formToPayload(form))}
          onCancel={onClose}
          isSaving={create.isPending}
        />
      </CardContent>
    </Card>
  );
}

export default function AdminRoadmapSection({ isAr }: { isAr: boolean }) {
  const qc = useQueryClient();
  const { data: tracks = [], isLoading, isError, error, refetch } = useQuery<RoadmapTrack[]>({
    queryKey: ["roadmap-tracks-admin"],
    queryFn: () => api.getRoadmapTracksAdmin(),
    retry: 1,
  });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForms, setEditForms] = useState<Record<number, FormState>>({});
  const [showNewForm, setShowNewForm] = useState(false);
  const [subTab, setSubTab] = useState<"all" | "core" | "complementary">("all");

  const update = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ReturnType<typeof formToPayload> }) =>
      api.updateRoadmapTrack(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roadmap-tracks-admin"] });
      qc.invalidateQueries({ queryKey: ["roadmap-tracks"] });
      setEditingId(null);
    },
  });

  const toggle = useMutation({
    mutationFn: ({ id, isEnabled }: { id: number; isEnabled: boolean }) =>
      api.toggleRoadmapTrack(id, isEnabled),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roadmap-tracks-admin"] });
      qc.invalidateQueries({ queryKey: ["roadmap-tracks"] });
    },
  });

  const del = useMutation({
    mutationFn: (id: number) => api.deleteRoadmapTrack(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roadmap-tracks-admin"] });
      qc.invalidateQueries({ queryKey: ["roadmap-tracks"] });
    },
  });

  function startEdit(t: RoadmapTrack) {
    setEditForms(prev => ({ ...prev, [t.id]: prev[t.id] ?? trackToForm(t) }));
    setEditingId(id => id === t.id ? null : t.id);
  }

  const filtered = tracks.filter(t => subTab === "all" || t.sectionKey === subTab)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Roadmap Manager</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage all tracks displayed on the Cybersecurity Roadmap page
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => refetch()}
            className="text-xs text-slate-500 hover:text-primary border border-slate-200 rounded-lg px-3 py-1.5 flex items-center gap-1.5 transition-colors">
            ↻ Refresh
          </button>
          <Button onClick={() => { setShowNewForm(v => !v); }} className="flex items-center gap-1.5 text-sm">
            <Plus className="w-4 h-4" />
            New Track
          </Button>
        </div>
      </div>

      {/* Error banner */}
      {isError && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
            <span className="text-red-600 text-sm font-bold">!</span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-700">Failed to load tracks</p>
            <p className="text-xs text-red-600 mt-0.5">{(error as Error)?.message ?? "Unknown error"}</p>
            <button onClick={() => refetch()}
              className="mt-2 text-xs font-semibold text-red-700 underline hover:no-underline">
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Tracks", value: tracks.length, color: "text-slate-700" },
          { label: "Enabled", value: tracks.filter(t => t.isEnabled).length, color: "text-emerald-700" },
          { label: "Disabled", value: tracks.filter(t => !t.isEnabled).length, color: "text-red-500" },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-4 text-center">
            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* New Track Form */}
      {showNewForm && <NewTrackForm onClose={() => setShowNewForm(false)} />}

      {/* Sub-tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-0">
        {(["all", "core", "complementary"] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setSubTab(tab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${subTab === tab ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            {tab === "all" ? "All Tracks" : tab === "core" ? "Core Tracks" : "Complementary"}
          </button>
        ))}
      </div>

      {/* Track list */}
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map(i => <div key={i} className="h-16 rounded-2xl bg-slate-100 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-400">No tracks found</div>
      ) : (
        <div className="space-y-2">
          {filtered.map(t => (
            <div key={t.id} className="rounded-2xl overflow-hidden">
              <TrackCard
                track={t}
                isEditing={editingId === t.id}
                onEdit={() => startEdit(t)}
                onToggle={() => toggle.mutate({ id: t.id, isEnabled: !t.isEnabled })}
                isToggling={toggle.isPending}
              />
              {editingId === t.id && editForms[t.id] && (
                <TrackEditForm
                  track={t}
                  form={editForms[t.id]}
                  setForm={f => setEditForms(prev => ({ ...prev, [t.id]: f }))}
                  onSave={() => update.mutate({ id: t.id, data: formToPayload(editForms[t.id]) })}
                  onCancel={() => setEditingId(null)}
                  isSaving={update.isPending}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Danger zone */}
      {editingId !== null && (
        <div className="mt-4 p-4 border border-red-200 rounded-2xl bg-red-50/50">
          <p className="text-xs text-red-600 font-semibold mb-2">Danger Zone</p>
          <button
            onClick={() => { if (confirm("Delete this track permanently?")) del.mutate(editingId); }}
            className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-800 font-medium">
            <Trash2 className="w-3.5 h-3.5" />
            Delete Track
          </button>
        </div>
      )}
    </div>
  );
}
