import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { api, CourseSession, AdminCourse } from "@/lib/api";
import {
  Plus, Pencil, Trash2, ChevronDown, ChevronUp, Calendar,
  Clock, MapPin, Monitor, Users, Loader2, X, CheckCircle2,
  AlertCircle, ToggleLeft, ToggleRight, BookOpen,
} from "lucide-react";

interface Props { isAr: boolean }

const BLANK: Partial<CourseSession> = {
  date: "", time: "", endTime: "", mode: "online",
  location: "", capacity: 20, timezone: "Asia/Riyadh",
  registrationOpen: true, isActive: true, notes: "",
};

function isPast(date: string) {
  return date < new Date().toISOString().slice(0, 10);
}

function SessionModal({
  isAr, initial, courses, onClose, onSaved,
}: {
  isAr: boolean;
  initial: Partial<CourseSession> & { isNew?: boolean };
  courses: AdminCourse[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState<Partial<CourseSession>>(initial);
  const [courseId, setCourseId] = useState<number | "">(initial.courseId ?? "");
  const isEdit = !!initial.id;

  const mut = useMutation({
    mutationFn: () => isEdit
      ? api.updateCourseSession(initial.id!, { ...form, courseId: courseId as number })
      : api.createCourseSession(courseId as number, form as any),
    onSuccess: () => {
      toast({ title: isAr ? (isEdit ? "تم التحديث" : "تم الإنشاء") : (isEdit ? "Updated" : "Created") });
      qc.invalidateQueries({ queryKey: ["admin-all-sessions"] });
      onSaved();
      onClose();
    },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const set = (k: keyof CourseSession, v: unknown) => setForm(f => ({ ...f, [k]: v }));
  const canSave = !!courseId && !!form.date && !!form.time;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b">
          <h3 className="font-bold text-lg">{isAr ? (isEdit ? "تعديل الجلسة" : "جلسة جديدة") : (isEdit ? "Edit Session" : "New Session")}</h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-muted transition-colors"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-6 space-y-3 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">
              {isAr ? "الدورة *" : "Course *"}
            </label>
            <select
              value={courseId}
              onChange={e => setCourseId(e.target.value ? parseInt(e.target.value) : "")}
              className="w-full border rounded-lg px-3 py-2 text-sm bg-background"
              disabled={isEdit}
            >
              <option value="">{isAr ? "— اختر دورة —" : "— Select course —"}</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>
                  {(isAr ? c.nameAr || c.nameEn : c.nameEn || c.nameAr) ?? `Course #${c.id}`}
                  {c.framework ? ` (${c.framework.toUpperCase()})` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{isAr ? "التاريخ *" : "Date *"}</label>
              <Input type="date" value={form.date ?? ""} onChange={e => set("date", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{isAr ? "وقت البدء *" : "Start Time *"}</label>
              <Input type="time" value={form.time ?? ""} onChange={e => set("time", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{isAr ? "وقت الانتهاء" : "End Time"}</label>
              <Input type="time" value={form.endTime ?? ""} onChange={e => set("endTime", e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{isAr ? "السعة (0 = غير محدود)" : "Capacity (0 = unlimited)"}</label>
              <Input type="number" min={0} value={form.capacity ?? 0} onChange={e => set("capacity", parseInt(e.target.value) || 0)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{isAr ? "الطريقة" : "Mode"}</label>
              <select value={form.mode ?? "online"} onChange={e => set("mode", e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-background">
                <option value="online">{isAr ? "عبر الإنترنت" : "Online"}</option>
                <option value="in-person">{isAr ? "حضوري" : "In-Person"}</option>
                <option value="hybrid">{isAr ? "هجين" : "Hybrid"}</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{isAr ? "المنطقة الزمنية" : "Timezone"}</label>
              <select value={form.timezone ?? "Asia/Riyadh"} onChange={e => set("timezone", e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-background">
                <option value="Asia/Riyadh">Asia/Riyadh (AST)</option>
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
                <option value="Europe/London">Europe/London</option>
              </select>
            </div>
          </div>
          {(form.mode === "in-person" || form.mode === "hybrid") && (
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{isAr ? "الموقع" : "Location"}</label>
              <Input value={form.location ?? ""} onChange={e => set("location", e.target.value)} placeholder={isAr ? "اسم المكان أو العنوان" : "Venue or address"} />
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">{isAr ? "ملاحظات" : "Notes (internal)"}</label>
            <Input value={form.notes ?? ""} onChange={e => set("notes", e.target.value)} placeholder={isAr ? "ملاحظات داخلية..." : "Internal notes..."} />
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.registrationOpen ?? true} onChange={e => set("registrationOpen", e.target.checked)} className="w-4 h-4 rounded accent-primary" />
              <span className="text-sm">{isAr ? "التسجيل مفتوح" : "Registration open"}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isActive ?? true} onChange={e => set("isActive", e.target.checked)} className="w-4 h-4 rounded accent-primary" />
              <span className="text-sm">{isAr ? "نشطة" : "Active"}</span>
            </label>
          </div>
        </div>
        <div className="px-6 pb-6 pt-4 border-t flex gap-3">
          <Button onClick={() => mut.mutate()} disabled={mut.isPending || !canSave} className="rounded-full flex items-center gap-2">
            {mut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {isAr ? (isEdit ? "حفظ" : "إنشاء") : (isEdit ? "Save" : "Create")}
          </Button>
          <Button variant="outline" onClick={onClose} className="rounded-full">{isAr ? "إلغاء" : "Cancel"}</Button>
        </div>
      </div>
    </div>
  );
}

function SessionRow({ s, isAr, onEdit, onToggleReg, onToggleActive, onDelete }: {
  s: CourseSession; isAr: boolean;
  onEdit: () => void;
  onToggleReg: () => void;
  onToggleActive: () => void;
  onDelete: () => void;
}) {
  const [confirmDel, setConfirmDel] = useState(false);
  const past = isPast(s.date);
  const courseName = (isAr ? s.courseNameAr : s.courseNameEn) ?? s.courseNameEn ?? `Course #${s.courseId}`;
  const fillPct = s.capacity > 0 ? Math.min(100, Math.round((s.registeredCount / s.capacity) * 100)) : null;

  return (
    <div className={`flex items-center gap-3 px-4 py-3 border-b last:border-0 ${past ? "opacity-60" : ""}`}>
      {/* Date block */}
      <div className="w-14 shrink-0 text-center">
        <div className="text-xs font-bold text-slate-400 uppercase">
          {new Date(s.date + "T00:00:00").toLocaleDateString(isAr ? "ar-SA" : "en", { month: "short" })}
        </div>
        <div className="text-xl font-black text-slate-800 leading-none">
          {new Date(s.date + "T00:00:00").getDate()}
        </div>
        <div className="text-[10px] text-slate-400">
          {new Date(s.date + "T00:00:00").getFullYear()}
        </div>
      </div>

      {/* Main info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-0.5">
          <span className="font-semibold text-sm text-slate-800 truncate">{courseName}</span>
          {s.framework && (
            <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-full">
              {s.framework.toUpperCase()}
            </span>
          )}
          {past && <span className="text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded-full">{isAr ? "منتهية" : "Past"}</span>}
          {!s.isActive && <span className="text-[10px] bg-red-50 text-red-400 px-1.5 py-0.5 rounded-full">{isAr ? "غير نشطة" : "Inactive"}</span>}
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{s.time}{s.endTime ? ` – ${s.endTime}` : ""}</span>
          <span className="flex items-center gap-1 capitalize">
            {s.mode === "online" ? <Monitor className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
            {s.mode}{s.location ? ` — ${s.location}` : ""}
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {s.registeredCount}{s.capacity > 0 ? `/${s.capacity}` : ""}
            {fillPct !== null && ` (${fillPct}%)`}
          </span>
        </div>
      </div>

      {/* Toggle registration */}
      <button
        onClick={onToggleReg}
        title={s.registrationOpen ? (isAr ? "إغلاق التسجيل" : "Close registration") : (isAr ? "فتح التسجيل" : "Open registration")}
        className={`shrink-0 ${s.registrationOpen ? "text-green-500" : "text-slate-300"} hover:opacity-70 transition-opacity`}
      >
        {s.registrationOpen ? <ToggleRight className="w-6 h-6" /> : <ToggleLeft className="w-6 h-6" />}
      </button>

      {/* Edit */}
      <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-colors shrink-0">
        <Pencil className="w-3.5 h-3.5" />
      </button>

      {/* Delete */}
      {confirmDel ? (
        <div className="flex items-center gap-1 shrink-0">
          <button onClick={onDelete} className="px-2 py-1 text-[10px] font-bold bg-red-600 text-white rounded-lg">{isAr ? "حذف" : "Del"}</button>
          <button onClick={() => setConfirmDel(false)} className="px-2 py-1 text-[10px] font-bold bg-slate-200 rounded-lg">{isAr ? "لا" : "No"}</button>
        </div>
      ) : (
        <button onClick={() => setConfirmDel(true)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-500 transition-colors shrink-0">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export function AdminSessionsSection({ isAr }: Props) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [showModal, setShowModal] = useState<Partial<CourseSession> & { isNew?: boolean } | null>(null);
  const [filter, setFilter] = useState<"upcoming" | "past" | "all">("upcoming");

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ["admin-all-sessions"],
    queryFn: () => api.getAdminSessions(),
    staleTime: 30 * 1000,
    refetchOnMount: "always",
  });

  const { data: courses = [] } = useQuery({
    queryKey: ["admin-courses"],
    queryFn: () => api.getAdminCourses(),
    staleTime: 60 * 1000,
  });

  const today = new Date().toISOString().slice(0, 10);

  const mutUpdate = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CourseSession> }) =>
      api.updateCourseSession(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-all-sessions"] }),
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const mutDelete = useMutation({
    mutationFn: (id: number) => api.deleteCourseSession(id),
    onSuccess: () => {
      toast({ title: isAr ? "تم الحذف" : "Session deleted" });
      qc.invalidateQueries({ queryKey: ["admin-all-sessions"] });
    },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const filtered = sessions.filter(s => {
    if (filter === "upcoming") return s.date >= today;
    if (filter === "past") return s.date < today;
    return true;
  });

  const upcoming = sessions.filter(s => s.date >= today).length;
  const past = sessions.filter(s => s.date < today).length;

  return (
    <div className="space-y-5">
      {/* Header controls */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-1.5">
          {(["upcoming", "past", "all"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filter === f ? "bg-[#0F4C81] text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
              }`}
            >
              {f === "upcoming" ? (isAr ? "القادمة" : "Upcoming") :
               f === "past" ? (isAr ? "المنتهية" : "Past") :
               (isAr ? "الكل" : "All")}
              <span className="ms-1 opacity-70">({f === "upcoming" ? upcoming : f === "past" ? past : sessions.length})</span>
            </button>
          ))}
        </div>
        <Button
          size="sm"
          onClick={() => setShowModal({ ...BLANK, isNew: true })}
          className="rounded-full flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          {isAr ? "جلسة جديدة" : "New Session"}
        </Button>
      </div>

      {/* Sessions list */}
      <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-sm text-slate-500">
              {filter === "upcoming"
                ? (isAr ? "لا توجد جلسات قادمة" : "No upcoming sessions")
                : (isAr ? "لا توجد جلسات" : "No sessions found")}
            </p>
            <Button size="sm" variant="outline" className="rounded-full"
              onClick={() => setShowModal({ ...BLANK, isNew: true })}>
              <Plus className="w-3.5 h-3.5 me-1" />
              {isAr ? "أضف أول جلسة" : "Add first session"}
            </Button>
          </div>
        ) : (
          filtered.map(s => (
            <SessionRow
              key={s.id}
              s={s}
              isAr={isAr}
              onEdit={() => setShowModal(s)}
              onToggleReg={() => mutUpdate.mutate({ id: s.id, data: { registrationOpen: !s.registrationOpen } })}
              onToggleActive={() => mutUpdate.mutate({ id: s.id, data: { isActive: !s.isActive } })}
              onDelete={() => mutDelete.mutate(s.id)}
            />
          ))
        )}
      </div>

      {showModal && (
        <SessionModal
          isAr={isAr}
          initial={showModal}
          courses={courses}
          onClose={() => setShowModal(null)}
          onSaved={() => setShowModal(null)}
        />
      )}
    </div>
  );
}
