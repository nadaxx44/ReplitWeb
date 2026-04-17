import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, AdminBookingV2, BookableService } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Calendar, Clock, User, Mail, Phone, Filter,
  RefreshCw, XCircle, ChevronDown, AlertTriangle, ChevronLeft, ChevronRight,
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  confirmed:   "bg-green-50 text-green-700 border-green-200",
  rescheduled: "bg-blue-50 text-blue-700 border-blue-200",
  cancelled:   "bg-red-50 text-red-700 border-red-200",
  completed:   "bg-purple-50 text-purple-700 border-purple-200",
  pending:     "bg-amber-50 text-amber-700 border-amber-200",
};

const ALL_STATUSES = ["", "confirmed", "rescheduled", "cancelled", "completed", "pending"];

function fmtDate(s: string) {
  try { return new Date(s).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
  catch { return s; }
}
function fmtDateTime(s: string) {
  try { return new Date(s).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
  catch { return s; }
}

interface RescheduleModalProps {
  booking: AdminBookingV2;
  onClose: () => void;
  onSave: (date: string, time: string) => void;
  saving: boolean;
  isAr: boolean;
}

function RescheduleModal({ booking, onClose, onSave, saving, isAr }: RescheduleModalProps) {
  const [date, setDate] = useState(booking.date);
  const [time, setTime] = useState(booking.time);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-bold text-slate-900">{isAr ? "إعادة جدولة الحجز" : "Reschedule Booking"}</h3>
          <p className="text-xs text-slate-500 mt-1">{booking.name} — {booking.service ?? "Session"}</p>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">{isAr ? "التاريخ الجديد" : "New Date"}</label>
            <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="h-10" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">{isAr ? "الوقت الجديد" : "New Time"}</label>
            <Input type="time" value={time.replace(/ (AM|PM)$/, "")} onChange={e => {
              const val = e.target.value;
              const [h, m] = val.split(":").map(Number);
              const suffix = h >= 12 ? "PM" : "AM";
              const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
              setTime(`${h12}:${m.toString().padStart(2, "0")} ${suffix}`);
            }} className="h-10" />
          </div>
        </div>
        <div className="p-6 pt-0 flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose} size="sm">{isAr ? "إلغاء" : "Cancel"}</Button>
          <Button
            size="sm"
            onClick={() => onSave(date, time)}
            disabled={!date || !time || saving}
            className="bg-[#0F4C81] text-white gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {isAr ? "إعادة الجدولة" : "Reschedule"}
          </Button>
        </div>
      </div>
    </div>
  );
}

interface CancelModalProps {
  booking: AdminBookingV2;
  onClose: () => void;
  onConfirm: () => void;
  saving: boolean;
  isAr: boolean;
}

function CancelModal({ booking, onClose, onConfirm, saving, isAr }: CancelModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
        <div className="p-6">
          <div className="w-12 h-12 rounded-2xl bg-red-100 border border-red-200 flex items-center justify-center mb-4">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <h3 className="font-bold text-slate-900 mb-2">{isAr ? "إلغاء الحجز" : "Cancel Booking"}</h3>
          <p className="text-sm text-slate-600">
            {isAr
              ? `هل أنت متأكد من إلغاء حجز ${booking.name}؟ سيتم إرسال بريد إلكتروني للعميل والمسؤول.`
              : `Cancel booking for ${booking.name}? An email will be sent to the client and admin.`}
          </p>
        </div>
        <div className="p-6 pt-0 flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose} size="sm">{isAr ? "تراجع" : "Go Back"}</Button>
          <Button
            size="sm"
            onClick={onConfirm}
            disabled={saving}
            className="bg-red-600 hover:bg-red-700 text-white gap-1.5"
          >
            <XCircle className="w-3.5 h-3.5" />
            {isAr ? "إلغاء الحجز" : "Cancel Booking"}
          </Button>
        </div>
      </div>
    </div>
  );
}

const PAGE_SIZE = 20;

export function AdminBookingManagementSection({ isAr }: { isAr: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [filterStatus, setFilterStatus] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [filterServiceId, setFilterServiceId] = useState<number | undefined>();
  const [page, setPage] = useState(1);
  const [rescheduleBooking, setRescheduleBooking] = useState<AdminBookingV2 | null>(null);
  const [cancelBooking, setCancelBooking] = useState<AdminBookingV2 | null>(null);

  const { data: result, isLoading, refetch } = useQuery({
    queryKey: ["admin-bookings-v2", filterStatus, filterDate, filterServiceId, page],
    queryFn: () => api.getAdminBookingsV2({
      status: filterStatus || undefined,
      date: filterDate || undefined,
      serviceId: filterServiceId,
      page,
      limit: PAGE_SIZE,
    }),
    staleTime: 30_000,
  });

  const bookings: AdminBookingV2[] = result?.data ?? [];
  const pagination = result?.pagination;

  const { data: services = [] } = useQuery({
    queryKey: ["admin-bookable-services"],
    queryFn: () => api.getAdminBookingServices(),
    staleTime: 60_000,
  });

  const rescheduleMutation = useMutation({
    mutationFn: ({ id, date, time }: { id: number; date: string; time: string }) =>
      api.rescheduleBooking(id, date, time),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-bookings-v2"] });
      toast({ title: isAr ? "تمت إعادة الجدولة" : "Booking rescheduled", description: isAr ? "تم إرسال بريد إلكتروني للعميل" : "Email sent to client" });
      setRescheduleBooking(null);
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => api.cancelBooking(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-bookings-v2"] });
      toast({ title: isAr ? "تم الإلغاء" : "Booking cancelled", description: isAr ? "تم إرسال إشعار للعميل" : "Notification sent to client" });
      setCancelBooking(null);
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.updateAdminBookingStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-bookings-v2"] });
      toast({ title: isAr ? "تم التحديث" : "Status updated" });
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  function getServiceName(booking: AdminBookingV2): string {
    if (booking.serviceId) {
      const svc = services.find((s: BookableService) => s.id === booking.serviceId);
      if (svc) return svc.name;
    }
    return booking.service ?? "—";
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-end mb-6">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
            <Filter className="w-3 h-3 inline me-1" />{isAr ? "الحالة" : "Status"}
          </label>
          <select
            value={filterStatus}
            onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
            className="h-9 text-sm border border-slate-200 rounded-xl px-3 bg-white focus:ring-1 focus:ring-blue-300 focus:outline-none"
          >
            {ALL_STATUSES.map(s => (
              <option key={s} value={s}>{s || (isAr ? "الكل" : "All")}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
            <Calendar className="w-3 h-3 inline me-1" />{isAr ? "التاريخ" : "Date"}
          </label>
          <Input type="date" value={filterDate} onChange={e => { setFilterDate(e.target.value); setPage(1); }} className="h-9 text-sm w-40" />
        </div>

        {services.length > 0 && (
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
              {isAr ? "الخدمة" : "Service"}
            </label>
            <select
              value={filterServiceId ?? ""}
              onChange={e => { setFilterServiceId(e.target.value ? Number(e.target.value) : undefined); setPage(1); }}
              className="h-9 text-sm border border-slate-200 rounded-xl px-3 bg-white focus:ring-1 focus:ring-blue-300 focus:outline-none"
            >
              <option value="">{isAr ? "الكل" : "All"}</option>
              {services.map((s: BookableService) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        )}

        <Button
          size="sm"
          variant="outline"
          onClick={() => { setFilterStatus(""); setFilterDate(""); setFilterServiceId(undefined); setPage(1); }}
          className="h-9 text-xs"
        >
          {isAr ? "إعادة ضبط" : "Reset"}
        </Button>

        <Button size="sm" variant="outline" onClick={() => refetch()} className="h-9 gap-1.5">
          <RefreshCw className="w-3.5 h-3.5" />{isAr ? "تحديث" : "Refresh"}
        </Button>
      </div>

      <p className="text-xs text-slate-500 mb-3">
        {isAr ? `${bookings.length} حجز` : `${bookings.length} booking${bookings.length !== 1 ? "s" : ""}`}
      </p>

      {isLoading ? (
        <div className="space-y-2">{[0,1,2,3].map(i => <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />)}</div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Calendar className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">{isAr ? "لا توجد حجوزات" : "No bookings found"}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-left">
                <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{isAr ? "العميل" : "Client"}</th>
                <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{isAr ? "الخدمة" : "Service"}</th>
                <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{isAr ? "الموعد" : "Appointment"}</th>
                <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{isAr ? "الحالة" : "Status"}</th>
                <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">{isAr ? "إجراءات" : "Actions"}</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b: AdminBookingV2) => (
                <tr key={b.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 font-medium text-slate-800 whitespace-nowrap">
                      <User className="w-3.5 h-3.5 text-slate-400" />{b.name}
                    </div>
                    <div className="flex items-center gap-1 text-slate-500 text-xs mt-0.5">
                      <Mail className="w-3 h-3 text-slate-400" />
                      <a href={`mailto:${b.email}`} className="hover:text-blue-600 truncate max-w-[160px]">{b.email}</a>
                    </div>
                    {b.phone && (
                      <div className="flex items-center gap-1 text-slate-400 text-xs mt-0.5">
                        <Phone className="w-3 h-3" />{b.phone}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-xs">{getServiceName(b)}</td>
                  <td className="px-4 py-3 text-xs">
                    <div className="flex items-center gap-1 text-slate-700 font-medium whitespace-nowrap">
                      <Calendar className="w-3 h-3 text-slate-400" />{b.date}
                    </div>
                    <div className="flex items-center gap-1 text-slate-500 mt-0.5">
                      <Clock className="w-3 h-3 text-slate-400" />{b.time}
                    </div>
                    {b.rescheduledAt && (
                      <div className="text-[10px] text-blue-500 mt-0.5">
                        {isAr ? "أُعيدت جدولته" : "Rescheduled"} {fmtDate(b.rescheduledAt)}
                      </div>
                    )}
                    <div className="text-[10px] text-slate-400 mt-0.5">{fmtDateTime(b.createdAt)}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${STATUS_COLORS[b.status] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {b.status !== "cancelled" && b.status !== "completed" && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setRescheduleBooking(b)}
                            className="h-7 text-xs gap-1 px-2"
                          >
                            <RefreshCw className="w-3 h-3" />{isAr ? "إعادة جدولة" : "Reschedule"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCancelBooking(b)}
                            className="h-7 text-xs gap-1 px-2 text-red-600 border-red-200 hover:bg-red-50"
                          >
                            <XCircle className="w-3 h-3" />{isAr ? "إلغاء" : "Cancel"}
                          </Button>
                        </>
                      )}
                      <div className="relative">
                        <select
                          value={b.status}
                          onChange={e => statusMutation.mutate({ id: b.id, status: e.target.value })}
                          className="h-7 text-[11px] border border-slate-200 rounded-lg ps-2 pe-6 bg-white focus:ring-1 focus:ring-blue-300 appearance-none cursor-pointer"
                          disabled={statusMutation.isPending}
                        >
                          {["pending", "confirmed", "rescheduled", "completed", "cancelled"].map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 px-1">
          <p className="text-xs text-slate-500">
            {isAr
              ? `${pagination.total} حجز — صفحة ${pagination.page} من ${pagination.totalPages}`
              : `${pagination.total} bookings — page ${pagination.page} of ${pagination.totalPages}`}
          </p>
          <div className="flex gap-1">
            <Button
              size="sm" variant="outline" className="h-8 w-8 p-0"
              disabled={pagination.page <= 1}
              onClick={() => setPage(p => p - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              size="sm" variant="outline" className="h-8 w-8 p-0"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage(p => p + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {rescheduleBooking && (
        <RescheduleModal
          booking={rescheduleBooking}
          onClose={() => setRescheduleBooking(null)}
          onSave={(date, time) => rescheduleMutation.mutate({ id: rescheduleBooking.id, date, time })}
          saving={rescheduleMutation.isPending}
          isAr={isAr}
        />
      )}

      {cancelBooking && (
        <CancelModal
          booking={cancelBooking}
          onClose={() => setCancelBooking(null)}
          onConfirm={() => cancelMutation.mutate(cancelBooking.id)}
          saving={cancelMutation.isPending}
          isAr={isAr}
        />
      )}
    </div>
  );
}
