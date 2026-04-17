import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { api, AdminCourseBooking } from "@/lib/api";
import {
  Search, CheckCircle2, XCircle, Clock, Trash2, ChevronDown,
  ChevronUp, Mail, Phone, Building2, Calendar, MapPin,
  Monitor, Users, Loader2, BookOpen, AlertCircle,
} from "lucide-react";

interface Props { isAr: boolean }

const STATUS_STYLES: Record<string, string> = {
  confirmed: "bg-green-100 text-green-700 border-green-200",
  pending:   "bg-amber-100 text-amber-700 border-amber-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
};

const STATUS_ICON: Record<string, React.ElementType> = {
  confirmed: CheckCircle2,
  pending: Clock,
  cancelled: XCircle,
};

function StatusBadge({ status }: { status: string }) {
  const Icon = STATUS_ICON[status] ?? Clock;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600 border-slate-200"}`}>
      <Icon className="w-2.5 h-2.5" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function BookingRow({ b, isAr, onStatus, onDelete }: {
  b: AdminCourseBooking; isAr: boolean;
  onStatus: (id: number, status: string) => void;
  onDelete: (id: number) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const courseName = (isAr ? b.courseNameAr : b.courseNameEn) ?? b.courseNameEn ?? `Course #${b.courseId}`;

  return (
    <div className="border-b last:border-0">
      <div
        className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 cursor-pointer"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-slate-800">{b.name}</span>
            <StatusBadge status={b.status} />
          </div>
          <div className="flex items-center gap-3 mt-0.5 flex-wrap">
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <BookOpen className="w-3 h-3" />{courseName}
            </span>
            {b.sessionDate && (
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {b.sessionDate} {b.sessionTime}
                {b.sessionEndTime ? ` – ${b.sessionEndTime}` : ""}
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] text-slate-400">
            {new Date(b.createdAt).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { day: "numeric", month: "short", year: "numeric" })}
          </span>
          {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 bg-slate-50/60 space-y-4">
              {/* Contact info */}
              <div className="grid sm:grid-cols-2 gap-2 pt-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <a href={`mailto:${b.email}`} className="hover:underline truncate">{b.email}</a>
                </div>
                {b.phone && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{b.phone}</span>
                  </div>
                )}
                {b.organization && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{b.organization}</span>
                  </div>
                )}
                {b.sessionMode && (
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Monitor className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="capitalize">{b.sessionMode}</span>
                    {b.sessionLocation && <span className="text-slate-400">— {b.sessionLocation}</span>}
                  </div>
                )}
              </div>

              {b.notes && (
                <div className="text-xs text-slate-500 bg-white border border-slate-100 rounded-lg p-3 italic">
                  {b.notes}
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 flex-wrap">
                {b.status !== "confirmed" && (
                  <Button
                    size="sm"
                    className="rounded-full text-xs bg-green-600 hover:bg-green-700 text-white gap-1.5"
                    onClick={e => { e.stopPropagation(); onStatus(b.id, "confirmed"); }}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isAr ? "تأكيد" : "Confirm"}
                  </Button>
                )}
                {b.status !== "cancelled" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full text-xs text-amber-700 border-amber-200 hover:bg-amber-50 gap-1.5"
                    onClick={e => { e.stopPropagation(); onStatus(b.id, "cancelled"); }}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    {isAr ? "إلغاء" : "Cancel"}
                  </Button>
                )}
                {b.status !== "pending" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-full text-xs gap-1.5"
                    onClick={e => { e.stopPropagation(); onStatus(b.id, "pending"); }}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {isAr ? "معلّق" : "Set Pending"}
                  </Button>
                )}
                <div className="flex-1" />
                {confirming ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-red-600">{isAr ? "تأكيد الحذف؟" : "Delete?"}</span>
                    <Button size="sm" variant="destructive" className="rounded-full text-xs"
                      onClick={e => { e.stopPropagation(); onDelete(b.id); }}>
                      {isAr ? "نعم" : "Yes"}
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-full text-xs"
                      onClick={e => { e.stopPropagation(); setConfirming(false); }}>
                      {isAr ? "لا" : "No"}
                    </Button>
                  </div>
                ) : (
                  <button
                    onClick={e => { e.stopPropagation(); setConfirming(true); }}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-slate-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AdminBookingsSection({ isAr }: Props) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "confirmed" | "cancelled">("all");

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ["admin-course-bookings"],
    queryFn: () => api.getAdminCourseBookings(),
    staleTime: 30 * 1000,
    refetchOnMount: "always",
  });

  const mutStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.updateCourseBookingStatus(id, status),
    onSuccess: () => {
      toast({ title: isAr ? "تم التحديث" : "Status updated" });
      qc.invalidateQueries({ queryKey: ["admin-course-bookings"] });
    },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const mutDelete = useMutation({
    mutationFn: (id: number) => api.deleteCourseBooking(id),
    onSuccess: () => {
      toast({ title: isAr ? "تم الحذف" : "Booking deleted" });
      qc.invalidateQueries({ queryKey: ["admin-course-bookings"] });
    },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const filtered = bookings.filter(b => {
    const matchStatus = statusFilter === "all" || b.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch = !q || b.name.toLowerCase().includes(q)
      || b.email.toLowerCase().includes(q)
      || (b.organization ?? "").toLowerCase().includes(q)
      || (b.courseNameEn ?? "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const counts = {
    all: bookings.length,
    pending: bookings.filter(b => b.status === "pending").length,
    confirmed: bookings.filter(b => b.status === "confirmed").length,
    cancelled: bookings.filter(b => b.status === "cancelled").length,
  };

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={isAr ? "بحث بالاسم أو البريد أو المنظمة..." : "Search by name, email, or org..."}
            className="pl-9 rounded-xl text-sm"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {(["all", "pending", "confirmed", "cancelled"] as const).map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                statusFilter === s
                  ? "bg-[#0F4C81] text-white"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200"
              }`}
            >
              {s === "all" ? (isAr ? "الكل" : "All") :
               s === "pending" ? (isAr ? "معلّق" : "Pending") :
               s === "confirmed" ? (isAr ? "مؤكّد" : "Confirmed") :
               (isAr ? "ملغي" : "Cancelled")}
              <span className="ms-1 opacity-70">({counts[s]})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Users className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-sm text-slate-500">
              {search || statusFilter !== "all"
                ? (isAr ? "لا توجد نتائج" : "No matching bookings")
                : (isAr ? "لا توجد حجوزات بعد" : "No bookings yet")}
            </p>
          </div>
        ) : (
          filtered.map(b => (
            <BookingRow
              key={b.id}
              b={b}
              isAr={isAr}
              onStatus={(id, status) => mutStatus.mutate({ id, status })}
              onDelete={id => mutDelete.mutate(id)}
            />
          ))
        )}
      </div>

      {filtered.length > 0 && (
        <p className="text-xs text-slate-400 text-end">
          {isAr ? `${filtered.length} حجز` : `${filtered.length} booking${filtered.length !== 1 ? "s" : ""}`}
        </p>
      )}
    </div>
  );
}
