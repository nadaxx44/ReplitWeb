import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Layers, Plus, Pencil, Trash2, Eye, EyeOff,
  RefreshCw, Globe, ExternalLink,
} from "lucide-react";

interface FaAnalysis {
  id: number; slug: string;
  titleEn: string; titleAr: string;
  badgeEn: string; badgeAr: string;
  versionDate: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

const API = "/api/framework-analyses";

async function apiFetch(url: string, opts?: RequestInit) {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...opts });
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error ?? res.statusText); }
  return res.json();
}

export function AdminFrameworkAnalysisSection({ isAr }: { isAr: boolean }) {
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: list = [], isLoading } = useQuery<FaAnalysis[]>({
    queryKey: ["fa-list"],
    queryFn: () => apiFetch(API),
  });

  const [editItem, setEditItem] = useState<Partial<FaAnalysis> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const saveMut = useMutation({
    mutationFn: (item: Partial<FaAnalysis>) =>
      item.id ? apiFetch(`${API}/${item.id}`, { method: "PUT", body: JSON.stringify(item) })
               : apiFetch(API, { method: "POST", body: JSON.stringify(item) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["fa-list"] });
      setEditItem(null);
      toast({ title: isAr ? "تم الحفظ" : "Saved" });
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => apiFetch(`${API}/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["fa-list"] }); toast({ title: isAr ? "تم الحذف" : "Deleted" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const togglePublishMut = useMutation({
    mutationFn: (item: FaAnalysis) =>
      apiFetch(`${API}/${item.id}`, { method: "PUT", body: JSON.stringify({ isPublished: !item.isPublished }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fa-list"] }),
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  async function handleSeed() {
    if (!confirm(isAr ? "هل تريد إعادة بذر بيانات NCA vs ISO 27001؟ (سيُحذف المحتوى القديم)" : "Re-seed NCA vs ISO 27001 data? (Old content will be replaced)")) return;
    setSeeding(true);
    try {
      await apiFetch(`${API}/seed/nca-iso27001`, { method: "POST" });
      qc.invalidateQueries({ queryKey: ["fa-list"] });
      toast({ title: isAr ? "تمت البذرة بنجاح" : "Seeded successfully" });
    } catch (e: any) {
      toast({ title: e.message, variant: "destructive" });
    } finally {
      setSeeding(false);
    }
  }

  function openNew() {
    setIsNew(true);
    setEditItem({
      slug: "", titleEn: "", titleAr: "", badgeEn: "Analytical Article",
      badgeAr: "مقالة تحليلية", versionDate: "", isPublished: false,
    });
  }

  function openEdit(item: FaAnalysis) {
    setIsNew(false);
    setEditItem({ ...item });
  }

  return (
    <div className="space-y-6">
      {/* Header actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-800">
            {isAr ? "تحليلات الأطر والمعايير" : "Framework Analyses"}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isAr ? `${list.length} تحليل` : `${list.length} analysis`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm" variant="outline"
            onClick={handleSeed}
            disabled={seeding}
            className="gap-1.5 text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${seeding ? "animate-spin" : ""}`} />
            {isAr ? "بذر NCA/ISO" : "Seed NCA/ISO"}
          </Button>
          <Button size="sm" onClick={openNew} className="gap-1.5 text-xs bg-[#0F4C81] hover:bg-[#2E86C1]">
            <Plus className="w-3.5 h-3.5" />
            {isAr ? "تحليل جديد" : "New Analysis"}
          </Button>
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="text-center py-10 text-slate-500">{isAr ? "جاري التحميل…" : "Loading…"}</div>
      ) : list.length === 0 ? (
        <div className="text-center py-10 text-slate-400 border-2 border-dashed rounded-xl">
          <Layers className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="text-sm">{isAr ? "لا يوجد محتوى بعد" : "No analyses yet"}</p>
          <p className="text-xs mt-1">{isAr ? 'انقر "بذر NCA/ISO" للبدء' : 'Click "Seed NCA/ISO" to get started'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map(item => (
            <div
              key={item.id}
              className="flex items-start gap-4 p-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-slate-800 text-sm truncate">{item.titleEn}</span>
                  <Badge variant={item.isPublished ? "default" : "secondary"} className="text-xs shrink-0">
                    {item.isPublished ? (isAr ? "منشور" : "Published") : (isAr ? "مسودة" : "Draft")}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{item.titleAr}</p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-xs font-mono text-slate-400">{item.slug}</span>
                  <span className="text-xs text-slate-400">{item.versionDate}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Button
                  size="icon" variant="ghost"
                  className="w-8 h-8"
                  title={isAr ? "عرض" : "View"}
                  onClick={() => window.open(`/knowledge-hub/framework-analysis/${item.slug}`, "_blank")}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </Button>
                <Button
                  size="icon" variant="ghost"
                  className="w-8 h-8"
                  title={item.isPublished ? (isAr ? "إلغاء النشر" : "Unpublish") : (isAr ? "نشر" : "Publish")}
                  onClick={() => togglePublishMut.mutate(item)}
                >
                  {item.isPublished
                    ? <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                    : <Eye className="w-3.5 h-3.5 text-emerald-600" />}
                </Button>
                <Button
                  size="icon" variant="ghost"
                  className="w-8 h-8"
                  title={isAr ? "تعديل" : "Edit"}
                  onClick={() => openEdit(item)}
                >
                  <Pencil className="w-3.5 h-3.5 text-[#0F4C81]" />
                </Button>
                <Button
                  size="icon" variant="ghost"
                  className="w-8 h-8"
                  title={isAr ? "حذف" : "Delete"}
                  onClick={() => {
                    if (confirm(isAr ? "هل أنت متأكد من الحذف؟" : "Are you sure you want to delete?"))
                      deleteMut.mutate(item.id);
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit/New Dialog */}
      <Dialog open={!!editItem} onOpenChange={open => { if (!open) setEditItem(null); }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isNew ? (isAr ? "تحليل جديد" : "New Analysis") : (isAr ? "تعديل التحليل" : "Edit Analysis")}
            </DialogTitle>
          </DialogHeader>
          {editItem && (
            <div className="space-y-4 pt-2">
              <Field label="Slug">
                <Input
                  value={editItem.slug ?? ""} dir="ltr"
                  placeholder="e.g. nca-vs-iso27001"
                  onChange={e => setEditItem(p => ({ ...p!, slug: e.target.value }))}
                />
              </Field>
              <Field label="Title (English)">
                <Input
                  value={editItem.titleEn ?? ""}
                  onChange={e => setEditItem(p => ({ ...p!, titleEn: e.target.value }))}
                />
              </Field>
              <Field label="العنوان (عربي)">
                <Input
                  value={editItem.titleAr ?? ""} dir="rtl"
                  onChange={e => setEditItem(p => ({ ...p!, titleAr: e.target.value }))}
                />
              </Field>
              <Field label="Badge (EN)">
                <Input value={editItem.badgeEn ?? ""} onChange={e => setEditItem(p => ({ ...p!, badgeEn: e.target.value }))} />
              </Field>
              <Field label="الشارة (AR)">
                <Input value={editItem.badgeAr ?? ""} dir="rtl" onChange={e => setEditItem(p => ({ ...p!, badgeAr: e.target.value }))} />
              </Field>
              <Field label="Version / Date">
                <Input
                  value={editItem.versionDate ?? ""}
                  placeholder="e.g. March 2026 · Version 1.0"
                  onChange={e => setEditItem(p => ({ ...p!, versionDate: e.target.value }))}
                />
              </Field>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox" id="fa-published" className="w-4 h-4"
                  checked={!!editItem.isPublished}
                  onChange={e => setEditItem(p => ({ ...p!, isPublished: e.target.checked }))}
                />
                <label htmlFor="fa-published" className="text-sm font-medium">
                  {isAr ? "منشور" : "Published"}
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setEditItem(null)}>
                  {isAr ? "إلغاء" : "Cancel"}
                </Button>
                <Button
                  onClick={() => saveMut.mutate(editItem)}
                  disabled={saveMut.isPending}
                  className="bg-[#0F4C81] hover:bg-[#2E86C1]"
                >
                  {saveMut.isPending ? "…" : (isAr ? "حفظ" : "Save")}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}
