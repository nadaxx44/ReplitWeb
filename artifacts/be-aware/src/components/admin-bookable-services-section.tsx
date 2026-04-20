import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, BookableService } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, X, Check, Clock, DollarSign, Tag, Link2 } from "lucide-react";

interface ServiceFormData {
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  duration: number;
  price: string;
  category: string;
}

const emptyForm: ServiceFormData = {
  name: "",
  nameAr: "",
  description: "",
  descriptionAr: "",
  duration: 60,
  price: "0",
  category: "general",
};

export function AdminBookableServicesSection({ isAr }: { isAr: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState<ServiceFormData>(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const { data: services = [], isLoading } = useQuery({
    queryKey: ["admin-bookable-services"],
    queryFn: () => api.getAdminBookingServices(),
    staleTime: 30_000,
  });

  function invalidateAll() {
    qc.invalidateQueries({ queryKey: ["admin-bookable-services"] });
    qc.invalidateQueries({ queryKey: ["public-booking-services"] });
  }

  const createMutation = useMutation({
    mutationFn: () => api.createBookingService({
      name: form.name,
      nameAr: form.nameAr || null,
      description: form.description || null,
      descriptionAr: form.descriptionAr || null,
      duration: Number(form.duration),
      price: form.price || "0",
      category: form.category || "general",
      enabled: true,
    }),
    onSuccess: () => {
      invalidateAll();
      toast({ title: isAr ? "تم إنشاء الخدمة" : "Service created" });
      setShowCreate(false);
      setForm(emptyForm);
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id }: { id: number }) => api.updateBookingService(id, {
      name: form.name,
      nameAr: form.nameAr || null,
      description: form.description || null,
      descriptionAr: form.descriptionAr || null,
      duration: Number(form.duration),
      price: form.price || "0",
      category: form.category || "general",
    }),
    onSuccess: () => {
      invalidateAll();
      toast({ title: isAr ? "تم التحديث" : "Service updated" });
      setEditingId(null);
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => api.toggleBookingService(id),
    onSuccess: () => { invalidateAll(); },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteBookingService(id),
    onSuccess: () => {
      invalidateAll();
      toast({ title: isAr ? "تم الحذف" : "Service deleted" });
      setConfirmDelete(null);
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  function startEdit(svc: BookableService) {
    setEditingId(svc.id);
    setForm({
      name: svc.name,
      nameAr: svc.nameAr ?? "",
      description: svc.description ?? "",
      descriptionAr: svc.descriptionAr ?? "",
      duration: svc.duration,
      price: svc.price ?? "0",
      category: svc.category ?? "general",
    });
  }

  const ServiceForm = ({ onSave, onCancel, saving }: { onSave: () => void; onCancel: () => void; saving: boolean }) => (
    <div className="grid sm:grid-cols-2 gap-3">
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">{isAr ? "الاسم (EN) *" : "Name (EN) *"}</label>
        <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Service name" className="h-9 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">{isAr ? "الاسم (AR)" : "Name (AR)"}</label>
        <Input dir="rtl" value={form.nameAr} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} placeholder="اسم الخدمة بالعربية" className="h-9 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">{isAr ? "المدة (دقيقة)" : "Duration (min)"}</label>
        <Input type="number" min={15} max={480} value={form.duration} onChange={e => setForm(f => ({ ...f, duration: Number(e.target.value) }))} className="h-9 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">{isAr ? "السعر (SAR)" : "Price (SAR)"}</label>
        <Input type="number" min={0} value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} className="h-9 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">{isAr ? "الوصف (EN)" : "Description (EN)"}</label>
        <Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description" className="h-9 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">{isAr ? "الوصف (AR)" : "Description (AR)"}</label>
        <Input dir="rtl" value={form.descriptionAr} onChange={e => setForm(f => ({ ...f, descriptionAr: e.target.value }))} placeholder="وصف مختصر بالعربية" className="h-9 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1">{isAr ? "الفئة" : "Category"}</label>
        <Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="general" className="h-9 text-sm" />
      </div>
      <div className="sm:col-span-2 flex gap-2 justify-end">
        <Button size="sm" variant="outline" onClick={onCancel} className="gap-1.5"><X className="w-3.5 h-3.5" />{isAr ? "إلغاء" : "Cancel"}</Button>
        <Button size="sm" onClick={onSave} disabled={!form.name.trim() || saving} className="gap-1.5 bg-[#0F4C81] text-white">
          <Check className="w-3.5 h-3.5" />{isAr ? "حفظ" : "Save"}
        </Button>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-slate-800">{isAr ? "خدمات الحجز" : "Bookable Services"}</h3>
          <p className="text-xs text-slate-500 mt-0.5">{isAr ? "الخدمات المتاحة في نموذج الحجز" : "Services shown in the booking wizard"}</p>
        </div>
        <Button size="sm" onClick={() => { setShowCreate(true); setForm(emptyForm); }} className="gap-1.5 bg-[#0F4C81] text-white">
          <Plus className="w-3.5 h-3.5" />{isAr ? "إضافة خدمة" : "Add Service"}
        </Button>
      </div>

      <div className="rounded-xl bg-blue-50 border border-blue-100 px-3 py-2.5 mb-4 flex items-start gap-2">
        <Link2 className="w-3.5 h-3.5 text-[#0F4C81] mt-0.5 shrink-0" />
        <p className="text-xs text-slate-600">
          {isAr
            ? "الخدمات المرتبطة بخدمة تسويقية تظهر ببطاقة زرقاء. يمكن إدارة ربط الخدمات من قسم الخدمات التسويقية ← تبويب \"الحجز\"."
            : "Services linked to a marketing service show a blue badge. Manage the link from the Services section → \"Booking\" tab on any service."}
        </p>
      </div>

      {showCreate && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-4">
          <p className="text-xs font-bold text-[#0F4C81] mb-3">{isAr ? "خدمة جديدة" : "New Service"}</p>
          <ServiceForm
            onSave={() => createMutation.mutate()}
            onCancel={() => { setShowCreate(false); setForm(emptyForm); }}
            saving={createMutation.isPending}
          />
        </div>
      )}

      {isLoading ? (
        <div className="space-y-2">{[0,1,2].map(i => <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />)}</div>
      ) : services.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <Tag className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">{isAr ? "لا توجد خدمات بعد" : "No bookable services yet"}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {services.map(svc => (
            <div key={svc.id} className={`border rounded-2xl transition-all ${svc.enabled ? "bg-white border-slate-100" : "bg-slate-50 border-slate-100 opacity-60"}`}>
              {editingId === svc.id ? (
                <div className="p-4">
                  <ServiceForm
                    onSave={() => updateMutation.mutate({ id: svc.id })}
                    onCancel={() => setEditingId(null)}
                    saving={updateMutation.isPending}
                  />
                </div>
              ) : (
                <div className="flex items-center gap-3 p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-slate-800 text-sm">{svc.name}</span>
                      {svc.category && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">{svc.category}</span>
                      )}
                      {!svc.enabled && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-600 border border-red-200">{isAr ? "معطل" : "Disabled"}</span>
                      )}
                      {svc.serviceId && svc.serviceNameEn && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200 flex items-center gap-1">
                          <Link2 className="w-2.5 h-2.5" />
                          {isAr ? (svc.serviceNameAr || svc.serviceNameEn) : svc.serviceNameEn}
                        </span>
                      )}
                    </div>
                    {svc.description && <p className="text-xs text-slate-500 mt-0.5 truncate">{svc.description}</p>}
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{svc.duration} {isAr ? "دقيقة" : "min"}</span>
                      {svc.price && Number(svc.price) > 0 && (
                        <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{svc.price} SAR</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button onClick={() => toggleMutation.mutate(svc.id)} disabled={toggleMutation.isPending} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-500" title={svc.enabled ? (isAr ? "تعطيل" : "Disable") : (isAr ? "تفعيل" : "Enable")}>
                      {svc.enabled ? <ToggleRight className="w-4 h-4 text-green-600" /> : <ToggleLeft className="w-4 h-4 text-slate-400" />}
                    </button>
                    <button onClick={() => startEdit(svc)} className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-slate-500">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {confirmDelete === svc.id ? (
                      <div className="flex items-center gap-1">
                        <button onClick={() => deleteMutation.mutate(svc.id)} className="text-[10px] font-bold px-2 py-1 bg-red-600 text-white rounded-lg">{isAr ? "تأكيد" : "Confirm"}</button>
                        <button onClick={() => setConfirmDelete(null)} className="text-[10px] font-bold px-2 py-1 bg-slate-100 rounded-lg">{isAr ? "إلغاء" : "Cancel"}</button>
                      </div>
                    ) : (
                      <button onClick={() => setConfirmDelete(svc.id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors text-slate-400 hover:text-red-600">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
