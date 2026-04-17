import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, AdminPayment, AdminPaymentAuditLog } from "@/lib/api";
import {
  CreditCard, FileText, Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const STATUS_COLORS: Record<string, string> = {
  completed: "bg-green-50 text-green-700 border-green-200",
  pending:   "bg-amber-50 text-amber-700 border-amber-200",
  failed:    "bg-red-50 text-red-700 border-red-200",
  refunded:  "bg-violet-50 text-violet-700 border-violet-200",
};

function fmt(d: string) {
  try { return new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
  catch { return d; }
}

function fmtAmount(amount: number, currency: string) {
  return `${(amount / 100).toFixed(2)} ${currency.toUpperCase()}`;
}

function shortId(id: string) {
  return id.length > 20 ? `${id.slice(0, 12)}…${id.slice(-6)}` : id;
}

function metaStr(meta: Record<string, unknown>, key: string): string {
  const v = meta[key];
  return typeof v === "string" && v ? v : "";
}

interface Props { isAr: boolean }

function TransactionsTab({ isAr }: Props) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const { data: payments = [], isLoading } = useQuery<AdminPayment[]>({
    queryKey: ["admin-payments"],
    queryFn: () => api.getAdminPayments(),
    staleTime: 30_000,
  });

  const filtered = payments.filter(p => {
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (dateFrom) {
      const from = new Date(dateFrom);
      if (new Date(p.createdAt) < from) return false;
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      if (new Date(p.createdAt) > to) return false;
    }
    return true;
  });

  const completed = payments.filter(p => p.status === "completed");
  const currencies = [...new Set(completed.map(p => p.currency))];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="border-green-100">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{isAr ? "إجمالي الإيرادات" : "Total Revenue"}</p>
            <p className="text-xl font-bold text-green-700">
              {currencies.length > 0 ? currencies.map(c => {
                const s = completed.filter(p => p.currency === c).reduce((a, p) => a + p.amount, 0);
                return fmtAmount(s, c);
              }).join(" + ") : "—"}
            </p>
          </CardContent>
        </Card>
        <Card className="border-blue-100">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{isAr ? "الكل" : "All"}</p>
            <p className="text-xl font-bold">{payments.length}</p>
          </CardContent>
        </Card>
        <Card className="border-amber-100">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{isAr ? "معلّق" : "Pending"}</p>
            <p className="text-xl font-bold text-amber-700">{payments.filter(p => p.status === "pending").length}</p>
          </CardContent>
        </Card>
        <Card className="border-violet-100">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{isAr ? "مسترجع" : "Refunded"}</p>
            <p className="text-xl font-bold text-violet-700">{payments.filter(p => p.status === "refunded").length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {["all", "completed", "pending", "failed", "refunded"].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${statusFilter === s ? "bg-[#0F4C81] text-white" : "text-slate-500 hover:bg-slate-100"}`}
            >
              {s === "all" ? (isAr ? "الكل" : "All") : s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 ms-auto">
          <div>
            <label className="text-[10px] font-medium text-muted-foreground block mb-0.5">{isAr ? "من" : "From"}</label>
            <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="h-8 text-xs w-36" />
          </div>
          <div>
            <label className="text-[10px] font-medium text-muted-foreground block mb-0.5">{isAr ? "إلى" : "To"}</label>
            <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="h-8 text-xs w-36" />
          </div>
          {(dateFrom || dateTo) && (
            <button
              onClick={() => { setDateFrom(""); setDateTo(""); }}
              className="self-end mb-0.5 text-xs text-slate-400 hover:text-slate-600 underline"
            >
              {isAr ? "مسح" : "Clear"}
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <CreditCard className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">{isAr ? "لا توجد مدفوعات" : "No payments found"}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-left">
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">ID</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "المستخدم" : "User"}</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "المنتج" : "Product"}</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "النوع" : "Type"}</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "المبلغ" : "Amount"}</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "الحالة" : "Status"}</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "الكوبون" : "Coupon"}</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "التاريخ" : "Date"}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">#{p.id}</td>
                  <td className="px-4 py-3 text-xs text-slate-700 max-w-[160px]">
                    {p.userDisplayName && <div className="font-medium truncate">{p.userDisplayName}</div>}
                    {p.userEmail && <div className="text-slate-400 truncate">{p.userEmail}</div>}
                    {!p.userDisplayName && !p.userEmail && <span className="font-mono text-slate-400">{shortId(p.userId)}</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 max-w-[140px] truncate">{p.productName || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">{p.type}</span>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-slate-800 whitespace-nowrap">
                    {fmtAmount(p.amount, p.currency)}
                    {p.discountAmount > 0 && (
                      <span className="ml-1 text-green-600 font-normal">(-{fmtAmount(p.discountAmount, p.currency)})</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${STATUS_COLORS[p.status] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{p.couponCode ?? "—"}</td>
                  <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">{fmt(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function AuditLogTab({ isAr }: Props) {
  const { data: logs = [], isLoading } = useQuery<AdminPaymentAuditLog[]>({
    queryKey: ["admin-payment-audit-log"],
    queryFn: () => api.getAdminPaymentAuditLog(),
    staleTime: 30_000,
  });

  return isLoading ? (
    <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
  ) : logs.length === 0 ? (
    <div className="text-center py-16 text-slate-400">
      <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
      <p className="text-sm">{isAr ? "لا توجد سجلات" : "No audit log entries"}</p>
    </div>
  ) : (
    <div className="overflow-x-auto rounded-2xl border border-slate-100">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100 text-left">
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">ID</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "الدفع" : "Payment"}</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "الحدث" : "Event"}</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "المنفذ" : "Actor"}</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "Stripe ID" : "Stripe Event"}</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "البيانات" : "Metadata"}</th>
            <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">{isAr ? "التاريخ" : "Date"}</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(l => {
            const actor = metaStr(l.metadata, "adminUserId");
            const metaDisplay = Object.fromEntries(
              Object.entries(l.metadata).filter(([k]) => k !== "adminUserId")
            );
            return (
              <tr key={l.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-slate-500">#{l.id}</td>
                <td className="px-4 py-3 text-xs text-slate-600">{l.paymentId ? `#${l.paymentId}` : "—"}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-50 text-slate-700 border border-slate-200 font-mono">{l.event}</span>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-500">
                  {actor ? (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200">{shortId(actor)}</span>
                  ) : (
                    <span className="text-slate-300">stripe</span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-slate-400 max-w-[160px] truncate" title={l.stripeEventId ?? ""}>{l.stripeEventId ?? "—"}</td>
                <td className="px-4 py-3 text-xs text-slate-400 max-w-[200px]">
                  {Object.keys(metaDisplay).length > 0
                    ? <pre className="whitespace-pre-wrap break-all text-[10px] bg-slate-50 rounded p-1">{JSON.stringify(metaDisplay, null, 2)}</pre>
                    : "—"}
                </td>
                <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">{fmt(l.createdAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function AdminPaymentsSection({ isAr }: Props) {
  const [subTab, setSubTab] = useState<"transactions" | "audit_log">("transactions");

  return (
    <div>
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setSubTab("transactions")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${subTab === "transactions" ? "bg-[#0F4C81] text-white" : "text-slate-500 hover:bg-slate-100"}`}
        >
          <CreditCard className="w-4 h-4" />
          {isAr ? "المعاملات" : "Transactions"}
        </button>
        <button
          onClick={() => setSubTab("audit_log")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${subTab === "audit_log" ? "bg-[#0F4C81] text-white" : "text-slate-500 hover:bg-slate-100"}`}
        >
          <FileText className="w-4 h-4" />
          {isAr ? "سجل التدقيق" : "Audit Log"}
        </button>
      </div>

      {subTab === "transactions" && <TransactionsTab isAr={isAr} />}
      {subTab === "audit_log" && <AuditLogTab isAr={isAr} />}
    </div>
  );
}
