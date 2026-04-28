import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Mail, Search, Download, UserX, UserCheck, Trash2,
  Users, UserCheck2, UserX2, RefreshCw,
} from "lucide-react";

// ── Types ────────────────────────────────────────────────────────────────────

interface Subscriber {
  id: number;
  email: string;
  source: string;
  status: "active" | "unsubscribed";
  subscribedAt: string;
  unsubscribedAt: string | null;
}

// ── API helpers (inline — no changes to api.ts needed) ────────────────────────

async function fetchSubscribers(q?: string): Promise<Subscriber[]> {
  const url = q ? `/api/newsletter/subscribers?q=${encodeURIComponent(q)}` : "/api/newsletter/subscribers";
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) throw new Error("Failed to fetch subscribers");
  return res.json();
}

async function unsubscribe(id: number) {
  const res = await fetch(`/api/newsletter/subscribers/${id}/unsubscribe`, { method: "PATCH", credentials: "include" });
  if (!res.ok) throw new Error("Failed to unsubscribe");
}

async function resubscribe(id: number) {
  const res = await fetch(`/api/newsletter/subscribers/${id}/resubscribe`, { method: "PATCH", credentials: "include" });
  if (!res.ok) throw new Error("Failed to resubscribe");
}

async function deleteSubscriber(id: number) {
  const res = await fetch(`/api/newsletter/subscribers/${id}`, { method: "DELETE", credentials: "include" });
  if (!res.ok) throw new Error("Failed to delete subscriber");
}

// ── Export to CSV ─────────────────────────────────────────────────────────────

function exportToCSV(rows: Subscriber[]) {
  const header = "id,email,source,status,subscribed_at,unsubscribed_at";
  const lines = rows.map(r =>
    [r.id, r.email, r.source, r.status,
      r.subscribedAt, r.unsubscribedAt ?? ""].join(",")
  );
  const csv = [header, ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url  = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `newsletter_subscribers_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Stat card ─────────────────────────────────────────────────────────────────

function StatCard({ label, value, icon: Icon, color }: {
  label: string; value: number; icon: typeof Users; color: string;
}) {
  return (
    <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-2xl px-5 py-4 shadow-sm">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800 leading-none">{value.toLocaleString()}</p>
        <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
}

// ── Row ───────────────────────────────────────────────────────────────────────

function SubscriberRow({ row, isAr, onAction }: {
  row: Subscriber;
  isAr: boolean;
  onAction: (action: "unsubscribe" | "resubscribe" | "delete", id: number) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const active = row.status === "active";

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
      <td className="px-4 py-3 text-sm text-slate-800 font-medium">{row.email}</td>
      <td className="px-4 py-3 text-xs text-slate-500 capitalize">{row.source}</td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
          active
            ? "bg-emerald-100 text-emerald-700"
            : "bg-rose-100 text-rose-700"
        }`}>
          {active
            ? <UserCheck2 className="w-3 h-3" />
            : <UserX2  className="w-3 h-3" />
          }
          {active
            ? (isAr ? "نشط" : "Active")
            : (isAr ? "ألغى الاشتراك" : "Unsubscribed")
          }
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">
        {new Date(row.subscribedAt).toLocaleDateString(isAr ? "ar-SA" : "en-GB", {
          day: "2-digit", month: "short", year: "numeric",
        })}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          {active ? (
            <button
              onClick={() => onAction("unsubscribe", row.id)}
              className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-800 border border-amber-200 hover:border-amber-400 bg-amber-50 hover:bg-amber-100 rounded-lg px-2.5 py-1 transition-colors"
            >
              <UserX className="w-3 h-3" />
              {isAr ? "إلغاء" : "Unsub"}
            </button>
          ) : (
            <button
              onClick={() => onAction("resubscribe", row.id)}
              className="flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-800 border border-emerald-200 hover:border-emerald-400 bg-emerald-50 hover:bg-emerald-100 rounded-lg px-2.5 py-1 transition-colors"
            >
              <UserCheck className="w-3 h-3" />
              {isAr ? "إعادة" : "Resub"}
            </button>
          )}

          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button
                onClick={() => { onAction("delete", row.id); setConfirmDelete(false); }}
                className="text-xs text-red-600 font-semibold hover:underline"
              >
                {isAr ? "تأكيد" : "Confirm"}
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="text-xs text-slate-400 hover:underline"
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="flex items-center gap-1 text-xs text-rose-500 hover:text-rose-700 border border-rose-200 hover:border-rose-400 bg-rose-50 hover:bg-rose-100 rounded-lg px-2.5 py-1 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              {isAr ? "حذف" : "Delete"}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

// ── Main section ──────────────────────────────────────────────────────────────

export function AdminNewsletterSection({ isAr }: { isAr: boolean }) {
  const [search, setSearch] = useState("");
  const [query,  setQuery ] = useState("");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: rows = [], isLoading, refetch } = useQuery({
    queryKey: ["newsletter-subscribers", query],
    queryFn: () => fetchSubscribers(query || undefined),
    staleTime: 30_000,
  });

  const totalActive       = rows.filter(r => r.status === "active").length;
  const totalUnsubscribed = rows.filter(r => r.status === "unsubscribed").length;

  const mut = useMutation({
    mutationFn: async ({ action, id }: { action: "unsubscribe" | "resubscribe" | "delete"; id: number }) => {
      if (action === "unsubscribe")  await unsubscribe(id);
      if (action === "resubscribe")  await resubscribe(id);
      if (action === "delete")       await deleteSubscriber(id);
    },
    onSuccess: (_, { action }) => {
      qc.invalidateQueries({ queryKey: ["newsletter-subscribers"] });
      const msgs: Record<string, string> = {
        unsubscribe:  isAr ? "تم إلغاء الاشتراك" : "Unsubscribed",
        resubscribe:  isAr ? "تم إعادة الاشتراك"  : "Re-subscribed",
        delete:       isAr ? "تم الحذف"            : "Deleted",
      };
      toast({ title: msgs[action] });
    },
    onError: (e: Error) =>
      toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const handleAction = useCallback(
    (action: "unsubscribe" | "resubscribe" | "delete", id: number) =>
      mut.mutate({ action, id }),
    [mut]
  );

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setQuery(search.trim());
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label={isAr ? "إجمالي المشتركين" : "Total subscribers"}
          value={rows.length}
          icon={Users}
          color="bg-blue-100 text-blue-700"
        />
        <StatCard
          label={isAr ? "نشطون" : "Active"}
          value={totalActive}
          icon={UserCheck2}
          color="bg-emerald-100 text-emerald-700"
        />
        <StatCard
          label={isAr ? "ألغوا الاشتراك" : "Unsubscribed"}
          value={totalUnsubscribed}
          icon={UserX2}
          color="bg-rose-100 text-rose-700"
        />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-[220px]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={isAr ? "ابحث بالبريد الإلكتروني…" : "Search by email…"}
              className="pl-9 h-9 text-sm"
            />
          </div>
          <Button type="submit" size="sm" variant="outline" className="h-9 shrink-0">
            {isAr ? "بحث" : "Search"}
          </Button>
          {query && (
            <Button size="sm" variant="ghost" className="h-9 shrink-0" onClick={() => { setSearch(""); setQuery(""); }}>
              {isAr ? "مسح" : "Clear"}
            </Button>
          )}
        </form>

        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 border border-slate-200 rounded-lg px-3 py-2 hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {isAr ? "تحديث" : "Refresh"}
          </button>
          <button
            onClick={() => exportToCSV(rows)}
            disabled={rows.length === 0}
            className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg px-3 py-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            {isAr ? "تصدير CSV" : "Export CSV"}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm bg-white">
        {isLoading ? (
          <div className="p-8 text-center text-slate-400 text-sm animate-pulse">
            {isAr ? "جارٍ التحميل…" : "Loading…"}
          </div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center">
            <Mail className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-500">
              {query
                ? (isAr ? "لا توجد نتائج" : "No results found")
                : (isAr ? "لا يوجد مشتركون بعد" : "No subscribers yet")}
            </p>
            {!query && (
              <p className="text-xs text-slate-400 mt-1">
                {isAr
                  ? "سيظهر المشتركون هنا عند تفعيل نموذج الاشتراك في التذييل"
                  : "Subscribers appear here once the footer newsletter form is active"
                }
              </p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  {[
                    isAr ? "البريد الإلكتروني" : "Email",
                    isAr ? "المصدر"            : "Source",
                    isAr ? "الحالة"            : "Status",
                    isAr ? "تاريخ الاشتراك"   : "Subscribed",
                    isAr ? "الإجراءات"         : "Actions",
                  ].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(r => (
                  <SubscriberRow key={r.id} row={r} isAr={isAr} onAction={handleAction} />
                ))}
              </tbody>
            </table>
          </div>
        )}

        {rows.length > 0 && (
          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 text-xs text-slate-400 text-right">
            {isAr ? `${rows.length} سجل` : `${rows.length} record${rows.length !== 1 ? "s" : ""}`}
          </div>
        )}
      </div>

      {/* Future-ready notice */}
      <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-2xl px-5 py-4 text-sm text-blue-800">
        <Mail className="w-5 h-5 shrink-0 mt-0.5 text-blue-600" />
        <p>
          {isAr
            ? "📬 سيتم إضافة إمكانية إرسال النشرات البريدية لاحقاً. البنية الأساسية جاهزة (Resend API)."
            : "📬 Email campaign sending will be added in a future update. The infrastructure is already in place (Resend API)."
          }
        </p>
      </div>
    </div>
  );
}
