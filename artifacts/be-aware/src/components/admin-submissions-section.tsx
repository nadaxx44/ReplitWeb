import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, AdminBooking, ContactSubmission } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Calendar, Mail, Phone, User, MessageSquare,
  Inbox, CheckCircle, Clock, XCircle, BookOpen, Eye, EyeOff,
} from "lucide-react";
import { AdminBookingsSection } from "@/components/admin-bookings-section";

const STATUS_COLORS: Record<string, string> = {
  pending:   "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  completed: "bg-blue-50 text-blue-700 border-blue-200",
};
const STATUS_OPTIONS = ["pending", "confirmed", "completed", "cancelled"];

const SERVICE_LABELS: Record<string, string> = {
  consult:   "Consulting",
  vciso:     "vCISO",
  vapt:      "Pen Testing",
  awareness: "Awareness",
  survey:    "Assessments",
  other:     "Other",
};

function fmtDate(s: string) {
  try { return new Date(s).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
  catch { return s; }
}
function fmtDateTime(s: string) {
  try { return new Date(s).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
  catch { return s; }
}

export function SubmissionsSection({ isAr }: { isAr: boolean }) {
  const [subTab, setSubTab] = useState<"bookings" | "contacts" | "course_bookings">("bookings");
  const [expandedMsg, setExpandedMsg] = useState<number | null>(null);
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: bookings = [], isLoading: bookingsLoading } = useQuery({
    queryKey: ["admin-bookings"],
    queryFn: () => api.getAdminBookings(),
    staleTime: 30_000,
  });

  const { data: contacts = [], isLoading: contactsLoading } = useQuery({
    queryKey: ["admin-contacts"],
    queryFn: () => api.getAdminContacts(),
    staleTime: 30_000,
  });

  const bookingStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.updateBookingStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-bookings"] });
      toast({ title: isAr ? "تم التحديث" : "Status updated" });
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const markReadMutation = useMutation({
    mutationFn: ({ id, isRead }: { id: number; isRead: boolean }) =>
      api.markContactRead(id, isRead),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-contacts"] }),
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const unreadCount = contacts.filter(c => !c.isRead).length;
  const pendingCount = bookings.filter(b => b.status === "pending").length;

  return (
    <div>
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setSubTab("bookings")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${subTab === "bookings" ? "bg-[#0F4C81] text-white" : "text-slate-500 hover:bg-slate-100"}`}
        >
          <Calendar className="w-4 h-4" />
          {isAr ? "الحجوزات" : "Bookings"}
          {pendingCount > 0 && (
            <span className="ml-1 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{pendingCount}</span>
          )}
        </button>
        <button
          onClick={() => setSubTab("contacts")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${subTab === "contacts" ? "bg-[#0F4C81] text-white" : "text-slate-500 hover:bg-slate-100"}`}
        >
          <MessageSquare className="w-4 h-4" />
          {isAr ? "رسائل التواصل" : "Contact Messages"}
          {unreadCount > 0 && (
            <span className="ml-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{unreadCount}</span>
          )}
        </button>
        <button
          onClick={() => setSubTab("course_bookings")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${subTab === "course_bookings" ? "bg-[#0F4C81] text-white" : "text-slate-500 hover:bg-slate-100"}`}
        >
          <BookOpen className="w-4 h-4" />
          {isAr ? "حجوزات الدورات" : "Course Bookings"}
        </button>
      </div>

      {subTab === "bookings" && (
        <div>
          <p className="text-sm text-slate-500 mb-4">
            {isAr ? `${bookings.length} حجز` : `${bookings.length} booking${bookings.length !== 1 ? "s" : ""} total`}
          </p>
          {bookingsLoading ? (
            <div className="space-y-2">{[0,1,2].map(i => <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />)}</div>
          ) : bookings.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <Calendar className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">{isAr ? "لا توجد حجوزات بعد" : "No bookings yet"}</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-left">
                    <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">Date</th>
                    <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">Name</th>
                    <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">Email / Phone</th>
                    <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">Service</th>
                    <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">Slot</th>
                    <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 font-semibold text-slate-500 text-xs uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b: AdminBooking) => (
                    <tr key={b.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">{fmtDateTime(b.createdAt)}</td>
                      <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          {b.name}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-slate-600 text-xs">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <a href={`mailto:${b.email}`} className="hover:text-blue-600">{b.email}</a>
                        </div>
                        {b.phone && (
                          <div className="flex items-center gap-1 text-slate-500 text-xs mt-0.5">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {b.phone}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600 text-xs">
                        {SERVICE_LABELS[b.service ?? ""] ?? b.service ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-slate-600 text-xs whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {b.date} · {b.time}
                        </div>
                        {b.notes && (
                          <p className="mt-0.5 text-slate-400 italic truncate max-w-[140px]">{b.notes}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${STATUS_COLORS[b.status] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={b.status}
                          onChange={e => bookingStatusMutation.mutate({ id: b.id, status: e.target.value })}
                          className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white focus:ring-1 focus:ring-blue-300"
                          disabled={bookingStatusMutation.isPending}
                        >
                          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {subTab === "contacts" && (
        <div>
          <p className="text-sm text-slate-500 mb-4">
            {isAr
              ? `${contacts.length} رسالة — ${unreadCount} غير مقروءة`
              : `${contacts.length} message${contacts.length !== 1 ? "s" : ""} — ${unreadCount} unread`}
          </p>
          {contactsLoading ? (
            <div className="space-y-2">{[0,1,2].map(i => <div key={i} className="h-20 rounded-xl bg-slate-100 animate-pulse" />)}</div>
          ) : contacts.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <Inbox className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">{isAr ? "لا توجد رسائل بعد" : "No messages yet"}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {contacts.map((c: ContactSubmission) => (
                <div
                  key={c.id}
                  className={`border rounded-2xl p-4 transition-all ${c.isRead ? "bg-white border-slate-100" : "bg-blue-50/40 border-blue-200"}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {!c.isRead && (
                          <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                        )}
                        <span className="font-semibold text-slate-800 text-sm">{c.firstName} {c.lastName}</span>
                        <a href={`mailto:${c.email}`} className="text-xs text-blue-600 hover:underline">{c.email}</a>
                        {c.phone && <span className="text-xs text-slate-500">{c.phone}</span>}
                        {c.type && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {SERVICE_LABELS[c.type] ?? c.type}
                          </span>
                        )}
                        <span className="text-xs text-slate-400 ms-auto">{fmtDateTime(c.createdAt)}</span>
                      </div>
                      <p
                        className={`mt-2 text-sm text-slate-700 leading-relaxed ${expandedMsg === c.id ? "" : "line-clamp-2"}`}
                      >
                        {c.message}
                      </p>
                      {c.message.length > 120 && (
                        <button
                          onClick={() => setExpandedMsg(expandedMsg === c.id ? null : c.id)}
                          className="mt-1 text-xs text-blue-600 hover:underline"
                        >
                          {expandedMsg === c.id
                            ? (isAr ? "إخفاء" : "Show less")
                            : (isAr ? "قراءة المزيد" : "Read more")}
                        </button>
                      )}
                    </div>
                    <button
                      onClick={() => markReadMutation.mutate({ id: c.id, isRead: !c.isRead })}
                      className="shrink-0 text-slate-400 hover:text-slate-700 transition-colors p-1"
                      title={c.isRead ? "Mark unread" : "Mark read"}
                    >
                      {c.isRead ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {subTab === "course_bookings" && (
        <AdminBookingsSection isAr={isAr} />
      )}
    </div>
  );
}
