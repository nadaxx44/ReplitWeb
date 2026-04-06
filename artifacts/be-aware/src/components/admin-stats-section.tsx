import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";
import type { CyberStat } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Pencil, Trash2, Check, X, ExternalLink,
  ChevronDown, ChevronUp, Link, AlertCircle, BarChart3,
} from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.25 } } };

const STATUS_META: Record<string, { label: string; labelAr: string; color: string; bg: string; border: string }> = {
  draft:     { label: "Draft",     labelAr: "مسودة",    color: "text-slate-600",  bg: "bg-slate-100",  border: "border-slate-200" },
  approved:  { label: "Approved",  labelAr: "معتمد",    color: "text-green-700",  bg: "bg-green-50",   border: "border-green-200" },
  published: { label: "Published", labelAr: "منشور",    color: "text-blue-700",   bg: "bg-blue-50",    border: "border-blue-200"  },
};

const BLANK: Omit<CyberStat, "id" | "status" | "createdAt" | "updatedAt"> = {
  textEn: "", textAr: "", value: "", sourceName: "", sourceUrl: "", year: new Date().getFullYear(),
};

function StatForm({ initial, onSave, onCancel, isAr }: {
  initial?: Partial<CyberStat>;
  onSave: (data: typeof BLANK) => void;
  onCancel: () => void;
  isAr: boolean;
}) {
  const [form, setForm] = useState({ ...BLANK, ...initial });
  const set = <K extends keyof typeof form>(k: K, v: typeof form[K]) => setForm(f => ({ ...f, [k]: v }));

  const valid = form.textEn.trim() && form.value.trim() && form.sourceName.trim() && form.sourceUrl.trim() && form.year > 1990;

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="visible"
      className="bg-white border border-indigo-200 rounded-2xl p-5 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">
            {isAr ? "النص (إنجليزي) *" : "Stat Text (EN) *"}
          </label>
          <Input value={form.textEn} onChange={e => set("textEn", e.target.value)}
            placeholder="of data breaches involve the human element"
            className="text-sm rounded-xl border-slate-200" />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">
            {isAr ? "النص (عربي)" : "Stat Text (AR)"}
          </label>
          <Input value={form.textAr} onChange={e => set("textAr", e.target.value)} dir="rtl"
            placeholder="من اختراقات البيانات..."
            className="text-sm rounded-xl border-slate-200 text-right" />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">
            {isAr ? "القيمة *" : "Value *"}
          </label>
          <Input value={form.value} onChange={e => set("value", e.target.value)}
            placeholder="74%, $4.45M, 277..."
            className="text-sm rounded-xl border-slate-200" />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">
            {isAr ? "السنة *" : "Year *"}
          </label>
          <Input type="number" value={form.year} onChange={e => set("year", Number(e.target.value))}
            min={2010} max={2030}
            className="text-sm rounded-xl border-slate-200" />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">
            {isAr ? "اسم المصدر *" : "Source Name *"}
          </label>
          <Input value={form.sourceName} onChange={e => set("sourceName", e.target.value)}
            placeholder="Verizon DBIR, IBM Security, ENISA..."
            className="text-sm rounded-xl border-slate-200" />
        </div>
        <div>
          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-1">
            {isAr ? "رابط المصدر *" : "Source URL *"}
          </label>
          <div className="relative">
            <Link className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <Input value={form.sourceUrl} onChange={e => set("sourceUrl", e.target.value)}
              placeholder="https://..." className="text-sm rounded-xl border-slate-200 pl-7" />
          </div>
        </div>
      </div>
      {form.sourceUrl && !form.sourceUrl.startsWith("http") && (
        <div className="flex items-center gap-1.5 text-xs text-red-600">
          <AlertCircle className="w-3.5 h-3.5" />
          {isAr ? "الرابط يجب أن يبدأ بـ https://" : "URL must start with https://"}
        </div>
      )}
      <div className="flex items-center justify-end gap-2 pt-1">
        <Button variant="ghost" size="sm" onClick={onCancel} className="gap-1.5 rounded-xl">
          <X className="w-3.5 h-3.5" />{isAr ? "إلغاء" : "Cancel"}
        </Button>
        <Button size="sm" onClick={() => onSave(form)} disabled={!valid}
          className="gap-1.5 rounded-xl bg-[#0F4C81] hover:bg-[#0D3F6E] text-white">
          <Check className="w-3.5 h-3.5" />{isAr ? "حفظ" : "Save"}
        </Button>
      </div>
    </motion.div>
  );
}

export function StatsSection({ isAr }: { isAr: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<"all" | "draft" | "approved" | "published">("all");
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const { data: stats = [], isLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: api.getAdminStats,
  });

  const createMut = useMutation({
    mutationFn: api.createStat,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-stats"] }); qc.invalidateQueries({ queryKey: ["public-stats"] }); setAdding(false); toast({ title: isAr ? "تم إضافة الإحصائية" : "Stat added" }); },
    onError: () => toast({ title: isAr ? "حدث خطأ" : "Error", variant: "destructive" }),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: typeof BLANK }) => api.updateStat(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-stats"] }); qc.invalidateQueries({ queryKey: ["public-stats"] }); setEditId(null); toast({ title: isAr ? "تم التحديث" : "Updated" }); },
    onError: () => toast({ title: isAr ? "حدث خطأ" : "Error", variant: "destructive" }),
  });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => api.updateStatStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-stats"] }); qc.invalidateQueries({ queryKey: ["public-stats"] }); },
    onError: () => toast({ title: isAr ? "حدث خطأ" : "Error", variant: "destructive" }),
  });

  const deleteMut = useMutation({
    mutationFn: api.deleteStat,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-stats"] }); qc.invalidateQueries({ queryKey: ["public-stats"] }); setConfirmDelete(null); toast({ title: isAr ? "تم الحذف" : "Deleted" }); },
    onError: () => toast({ title: isAr ? "حدث خطأ" : "Error", variant: "destructive" }),
  });

  const filtered = filterStatus === "all" ? stats : stats.filter(s => s.status === filterStatus);
  const counts = { all: stats.length, draft: stats.filter(s => s.status === "draft").length, approved: stats.filter(s => s.status === "approved").length, published: stats.filter(s => s.status === "published").length };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0F4C81]">{isAr ? "إدارة الإحصائيات" : "Stats Management"}</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {isAr ? "أضف وراجع وانشر إحصائيات الأمن السيبراني من مصادر موثوقة" : "Add, review, and publish cybersecurity statistics from trusted sources"}
          </p>
        </div>
        <Button onClick={() => { setAdding(true); setEditId(null); }}
          disabled={adding}
          className="gap-2 rounded-2xl bg-[#0F4C81] hover:bg-[#0D3F6E] text-white px-5">
          <Plus className="w-4 h-4" />{isAr ? "إضافة إحصائية" : "Add Stat"}
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(["all", "draft", "approved", "published"] as const).map(s => {
          const meta = s === "all"
            ? { label: "All Stats", labelAr: "الكل", color: "text-[#0F4C81]", bg: "bg-blue-50", border: "border-blue-100" }
            : STATUS_META[s];
          return (
            <button key={s} onClick={() => setFilterStatus(s)}
              className={`rounded-2xl border p-3 text-left transition-all ${meta.bg} ${meta.border} ${filterStatus === s ? "ring-2 ring-[#0F4C81]" : "hover:opacity-80"}`}>
              <div className={`text-2xl font-black ${meta.color}`}>{counts[s]}</div>
              <div className={`text-xs font-semibold mt-0.5 ${meta.color}`}>{isAr ? meta.labelAr : meta.label}</div>
            </button>
          );
        })}
      </div>

      {/* Add form */}
      <AnimatePresence>
        {adding && (
          <StatForm isAr={isAr}
            onSave={data => createMut.mutate(data)}
            onCancel={() => setAdding(false)} />
        )}
      </AnimatePresence>

      {/* Workflow note */}
      <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700">
          {isAr
            ? "الإحصائيات الجديدة تُحفظ كمسودة. راجعها وغيّر حالتها إلى 'معتمد' ثم 'منشور' لإظهارها في الموقع."
            : "New stats are saved as Draft. Review each, set to Approved, then Published to show it on the site. Only Published stats appear in the ticker."}
        </p>
      </div>

      {/* Stats list */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <BarChart3 className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">{isAr ? "لا توجد إحصائيات في هذه الفئة" : "No stats in this category"}</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map(stat => {
              const meta = STATUS_META[stat.status] ?? STATUS_META.draft;
              const isEditing = editId === stat.id;
              const isDeleting = confirmDelete === stat.id;

              if (isEditing) {
                return (
                  <StatForm key={stat.id} isAr={isAr} initial={stat}
                    onSave={data => updateMut.mutate({ id: stat.id, data })}
                    onCancel={() => setEditId(null)} />
                );
              }

              return (
                <motion.div key={stat.id} variants={fadeUp} initial="hidden" animate="visible" exit={{ opacity: 0, y: -8 }}
                  className="bg-white border border-slate-200 rounded-2xl p-4 hover:border-slate-300 transition-colors">
                  <div className="flex items-start gap-3">
                    {/* Value badge */}
                    <div className="shrink-0 bg-[#0F4C81] text-white font-black text-base rounded-xl px-3 py-1.5 min-w-[56px] text-center">
                      {stat.value}
                    </div>

                    {/* Text + meta */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800 leading-snug">
                        {stat.value} {stat.textEn}
                      </p>
                      {stat.textAr && (
                        <p className="text-xs text-slate-500 mt-0.5" dir="rtl">{stat.textAr}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <a href={stat.sourceUrl} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 hover:underline">
                          <ExternalLink className="w-3 h-3" />
                          {stat.sourceName}, {stat.year}
                        </a>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.bg} ${meta.color} ${meta.border}`}>
                          {isAr ? meta.labelAr : meta.label}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="shrink-0 flex items-center gap-1">
                      {/* Status cycle buttons */}
                      {stat.status === "draft" && (
                        <Button variant="ghost" size="sm"
                          onClick={() => statusMut.mutate({ id: stat.id, status: "approved" })}
                          className="h-7 px-2 text-xs text-green-700 hover:bg-green-50 rounded-lg gap-1">
                          <Check className="w-3.5 h-3.5" />
                          {isAr ? "اعتماد" : "Approve"}
                        </Button>
                      )}
                      {stat.status === "approved" && (
                        <>
                          <Button variant="ghost" size="sm"
                            onClick={() => statusMut.mutate({ id: stat.id, status: "draft" })}
                            className="h-7 px-2 text-xs text-slate-600 hover:bg-slate-50 rounded-lg gap-1">
                            <X className="w-3.5 h-3.5" />{isAr ? "رفض" : "Reject"}
                          </Button>
                          <Button variant="ghost" size="sm"
                            onClick={() => statusMut.mutate({ id: stat.id, status: "published" })}
                            className="h-7 px-2 text-xs text-blue-700 hover:bg-blue-50 rounded-lg gap-1">
                            <Check className="w-3.5 h-3.5" />{isAr ? "نشر" : "Publish"}
                          </Button>
                        </>
                      )}
                      {stat.status === "published" && (
                        <Button variant="ghost" size="sm"
                          onClick={() => statusMut.mutate({ id: stat.id, status: "draft" })}
                          className="h-7 px-2 text-xs text-slate-600 hover:bg-slate-50 rounded-lg gap-1">
                          <X className="w-3.5 h-3.5" />{isAr ? "إلغاء النشر" : "Unpublish"}
                        </Button>
                      )}

                      <Button variant="ghost" size="sm" onClick={() => setEditId(stat.id)}
                        className="h-7 w-7 p-0 rounded-lg hover:bg-blue-50 text-blue-600">
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>

                      {isDeleting ? (
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm"
                            onClick={() => deleteMut.mutate(stat.id)}
                            className="h-7 px-2 text-xs text-red-700 hover:bg-red-50 rounded-lg">
                            {isAr ? "تأكيد" : "Yes"}
                          </Button>
                          <Button variant="ghost" size="sm"
                            onClick={() => setConfirmDelete(null)}
                            className="h-7 px-2 text-xs rounded-lg">
                            {isAr ? "لا" : "No"}
                          </Button>
                        </div>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(stat.id)}
                          className="h-7 w-7 p-0 rounded-lg hover:bg-red-50 text-red-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
