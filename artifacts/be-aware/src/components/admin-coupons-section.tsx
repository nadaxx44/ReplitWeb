import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, AdminCoupon, AdminCourse, LmsCourse } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Pencil, Trash2, Tag, CheckCircle2, XCircle, Loader2,
  ChevronDown, ChevronUp, ToggleLeft, ToggleRight,
} from "lucide-react";

interface Props { isAr: boolean }

function blank(): Partial<AdminCoupon> {
  return {
    code: "",
    discountType: "percentage",
    value: 10,
    isActive: true,
    validFrom: null,
    validTo: null,
    maxUses: null,
    maxUsesPerUser: 1,
    applicableCourseIds: [],
    applicableLmsCourseIds: [],
    applicableFrameworks: [],
    minAmount: 0,
    descriptionEn: "",
    descriptionAr: "",
  };
}

function fmtDate(d: string | null | undefined) {
  if (!d) return "";
  return d.slice(0, 10);
}

export function AdminCouponsSection({ isAr }: Props) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCoupon | null>(null);
  const [form, setForm] = useState<Partial<AdminCoupon>>(blank());
  const [filterActive, setFilterActive] = useState<"all" | "active" | "inactive">("all");

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ["admin-coupons"],
    queryFn: api.getAdminCoupons,
  });

  const { data: fwCourses = [] } = useQuery<AdminCourse[]>({
    queryKey: ["admin-courses"],
    queryFn: api.getAdminCourses,
  });

  const { data: lmsCourses = [] } = useQuery<LmsCourse[]>({
    queryKey: ["lms-admin-courses"],
    queryFn: () => api.getLmsAdminCourses(),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin-coupons"] });

  const createMut = useMutation({
    mutationFn: (data: Partial<AdminCoupon>) => api.createAdminCoupon(data),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تم إنشاء الكوبون" : "Coupon created" }); closeForm(); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<AdminCoupon> }) => api.updateAdminCoupon(id, data),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تم التحديث" : "Updated" }); closeForm(); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.deleteAdminCoupon(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تم الحذف" : "Deleted" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const toggleMut = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => api.updateAdminCoupon(id, { isActive }),
    onSuccess: () => { invalidate(); },
  });

  function openNew() {
    setEditing(null);
    setForm(blank());
    setFormOpen(true);
  }

  function openEdit(c: AdminCoupon) {
    setEditing(c);
    setForm({ ...c });
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setForm(blank());
  }

  function set(key: keyof AdminCoupon, val: any) {
    setForm(f => ({ ...f, [key]: val }));
  }

  function handleSave() {
    if (!form.code?.trim()) {
      toast({ title: isAr ? "الكود مطلوب" : "Code is required", variant: "destructive" }); return;
    }
    if (form.value === undefined || form.value < 0) {
      toast({ title: isAr ? "القيمة مطلوبة" : "Value is required", variant: "destructive" }); return;
    }
    if (form.discountType === "percentage" && (form.value ?? 0) > 100) {
      toast({ title: isAr ? "النسبة يجب أن تكون 0-100" : "Percentage must be 0–100", variant: "destructive" }); return;
    }
    const payload = {
      ...form,
      code: form.code!.toUpperCase().trim(),
      validFrom: form.validFrom ? new Date(form.validFrom).toISOString() : null,
      validTo: form.validTo ? new Date(form.validTo).toISOString() : null,
      maxUses: form.maxUses ? Number(form.maxUses) : null,
      maxUsesPerUser: Number(form.maxUsesPerUser ?? 1),
      minAmount: Number(form.minAmount ?? 0),
      value: Number(form.value ?? 0),
    };
    if (editing) {
      updateMut.mutate({ id: editing.id, data: payload });
    } else {
      createMut.mutate(payload);
    }
  }

  const filtered = coupons.filter(c => {
    if (filterActive === "active") return c.isActive;
    if (filterActive === "inactive") return !c.isActive;
    return true;
  });

  const isSaving = createMut.isPending || updateMut.isPending;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{isAr ? "أكواد الخصم" : "Discount Codes"}</h2>
          <p className="text-sm text-slate-500 mt-0.5">{isAr ? "إدارة كوبونات الخصم للمتعلمين" : "Manage discount coupons for learners"}</p>
        </div>
        <Button onClick={openNew} className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-1.5">
          <Plus className="w-4 h-4" /> {isAr ? "إضافة كوبون" : "New Coupon"}
        </Button>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2">
        {(["all", "active", "inactive"] as const).map(f => (
          <button key={f} onClick={() => setFilterActive(f)}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${filterActive === f ? "bg-[#0F4C81] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
            {f === "all" ? (isAr ? "الكل" : "All") : f === "active" ? (isAr ? "نشط" : "Active") : (isAr ? "غير نشط" : "Inactive")}
          </button>
        ))}
      </div>

      {/* Form */}
      {formOpen && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="font-semibold text-slate-900">{editing ? (isAr ? "تعديل الكوبون" : "Edit Coupon") : (isAr ? "كوبون جديد" : "New Coupon")}</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">{isAr ? "الكود*" : "Code*"}</label>
              <Input value={form.code ?? ""} onChange={e => set("code", e.target.value.toUpperCase())} placeholder="SAVE20" className="rounded-xl uppercase" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">{isAr ? "نوع الخصم*" : "Discount Type*"}</label>
              <select value={form.discountType ?? "percentage"} onChange={e => set("discountType", e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30">
                <option value="percentage">{isAr ? "نسبة مئوية %" : "Percentage %"}</option>
                <option value="fixed">{isAr ? "مبلغ ثابت (هللة)" : "Fixed Amount (halalas)"}</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">
                {form.discountType === "percentage" ? (isAr ? "القيمة % (0-100)*" : "Value % (0-100)*") : (isAr ? "المبلغ (هللة)*" : "Amount (halalas)*")}
              </label>
              <Input type="number" min={0} max={form.discountType === "percentage" ? 100 : undefined}
                value={form.value ?? ""} onChange={e => set("value", Number(e.target.value))} className="rounded-xl" />
              {form.discountType === "fixed" && <p className="text-[10px] text-slate-400 mt-1">= {((form.value ?? 0) / 100).toFixed(2)} SAR</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">{isAr ? "الحد الأدنى للمبلغ (هللة)" : "Min Amount (halalas)"}</label>
              <Input type="number" min={0} value={form.minAmount ?? 0} onChange={e => set("minAmount", Number(e.target.value))} className="rounded-xl" />
              <p className="text-[10px] text-slate-400 mt-1">= {((form.minAmount ?? 0) / 100).toFixed(2)} SAR</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">{isAr ? "صالح من" : "Valid From"}</label>
              <Input type="date" value={fmtDate(form.validFrom as string)} onChange={e => set("validFrom", e.target.value || null)} className="rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">{isAr ? "صالح حتى" : "Valid To"}</label>
              <Input type="date" value={fmtDate(form.validTo as string)} onChange={e => set("validTo", e.target.value || null)} className="rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">{isAr ? "الحد الأقصى للاستخدام الكلي" : "Max Total Uses"}</label>
              <Input type="number" min={0} placeholder={isAr ? "بلا حد" : "Unlimited"}
                value={form.maxUses ?? ""} onChange={e => set("maxUses", e.target.value ? Number(e.target.value) : null)} className="rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">{isAr ? "الحد الأقصى لكل مستخدم" : "Max Uses Per User"}</label>
              <Input type="number" min={1} value={form.maxUsesPerUser ?? 1} onChange={e => set("maxUsesPerUser", Number(e.target.value))} className="rounded-xl" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">{isAr ? "الوصف (إنجليزي)" : "Description (EN)"}</label>
              <Input value={form.descriptionEn ?? ""} onChange={e => set("descriptionEn", e.target.value)} className="rounded-xl" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 mb-1 block">{isAr ? "الوصف (عربي)" : "Description (AR)"}</label>
              <Input value={form.descriptionAr ?? ""} onChange={e => set("descriptionAr", e.target.value)} className="rounded-xl" dir="rtl" />
            </div>
          </div>

          {/* Applicable courses */}
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-2 block">
              {isAr ? "الدورات المطبّق عليها (الإطار الأمني) — اتركها فارغة للتطبيق على الكل" : "Applicable Framework Courses — Leave empty to apply to all"}
            </label>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
              {fwCourses.map(c => {
                const selected = (form.applicableCourseIds ?? []).includes(c.id);
                return (
                  <button key={c.id} type="button"
                    onClick={() => {
                      const cur = form.applicableCourseIds ?? [];
                      set("applicableCourseIds", selected ? cur.filter(x => x !== c.id) : [...cur, c.id]);
                    }}
                    className={`px-2 py-1 text-xs rounded-lg border transition-all ${selected ? "bg-[#0F4C81] text-white border-[#0F4C81]" : "bg-white border-slate-200 text-slate-600 hover:border-[#0F4C81]"}`}>
                    {c.nameEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 mb-2 block">
              {isAr ? "دورات LMS المطبّق عليها — اتركها فارغة للتطبيق على الكل" : "Applicable LMS Courses — Leave empty to apply to all"}
            </label>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
              {lmsCourses.map(c => {
                const selected = (form.applicableLmsCourseIds ?? []).includes(c.id);
                return (
                  <button key={c.id} type="button"
                    onClick={() => {
                      const cur = form.applicableLmsCourseIds ?? [];
                      set("applicableLmsCourseIds", selected ? cur.filter(x => x !== c.id) : [...cur, c.id]);
                    }}
                    className={`px-2 py-1 text-xs rounded-lg border transition-all ${selected ? "bg-[#0F4C81] text-white border-[#0F4C81]" : "bg-white border-slate-200 text-slate-600 hover:border-[#0F4C81]"}`}>
                    {c.titleEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-slate-600">{isAr ? "نشط؟" : "Active?"}</label>
            <button type="button" onClick={() => set("isActive", !form.isActive)}>
              {form.isActive
                ? <ToggleRight className="w-8 h-8 text-emerald-500" />
                : <ToggleLeft className="w-8 h-8 text-slate-400" />}
            </button>
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={handleSave} disabled={isSaving} className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white min-w-[80px]">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : (isAr ? "حفظ" : "Save")}
            </Button>
            <Button variant="outline" onClick={closeForm} className="rounded-xl border-slate-200">{isAr ? "إلغاء" : "Cancel"}</Button>
          </div>
        </div>
      )}

      {/* Coupon list */}
      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <Tag className="w-8 h-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">{isAr ? "لا توجد أكواد خصم" : "No discount codes yet"}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(c => {
            const isExpired = c.validTo && new Date(c.validTo) < new Date();
            const isNotStarted = c.validFrom && new Date(c.validFrom) > new Date();
            return (
              <div key={c.id} className={`bg-white border rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between ${!c.isActive ? "opacity-60" : ""}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${c.isActive ? "bg-emerald-100" : "bg-slate-100"}`}>
                    <Tag className={`w-4 h-4 ${c.isActive ? "text-emerald-600" : "text-slate-400"}`} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900 font-mono tracking-wide">{c.code}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${c.isActive && !isExpired ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                        {isExpired ? (isAr ? "منتهي" : "Expired") : isNotStarted ? (isAr ? "لم يبدأ بعد" : "Not Started") : c.isActive ? (isAr ? "نشط" : "Active") : (isAr ? "غير نشط" : "Inactive")}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5">
                      <span>
                        {c.discountType === "percentage"
                          ? `${c.value}% off`
                          : `${(c.value / 100).toFixed(2)} SAR off`}
                      </span>
                      <span>{isAr ? "استُخدم" : "Used"}: {c.usedCount}{c.maxUses ? `/${c.maxUses}` : ""}</span>
                      {c.validTo && <span>{isAr ? "ينتهي" : "Expires"}: {c.validTo.slice(0, 10)}</span>}
                      {(c.applicableCourseIds?.length || 0) > 0 && (
                        <span>{isAr ? "دورات محددة" : `${c.applicableCourseIds!.length} course(s)`}</span>
                      )}
                      {(c.applicableLmsCourseIds?.length || 0) > 0 && (
                        <span>{isAr ? "دورات LMS محددة" : `${c.applicableLmsCourseIds!.length} LMS course(s)`}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => toggleMut.mutate({ id: c.id, isActive: !c.isActive })} title={isAr ? "تفعيل/إيقاف" : "Toggle active"}>
                    {c.isActive
                      ? <ToggleRight className="w-6 h-6 text-emerald-500 hover:text-emerald-600 transition-colors" />
                      : <ToggleLeft className="w-6 h-6 text-slate-400 hover:text-slate-600 transition-colors" />}
                  </button>
                  <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => { if (window.confirm(isAr ? "حذف الكوبون؟" : "Delete this coupon?")) deleteMut.mutate(c.id); }}
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
