import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/react";
import { api, ManagedUser, RoleAuditEntry, SodRole } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  Shield, CheckCircle2, XCircle, Clock, Users, RefreshCw,
  History, ChevronDown, AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const ROLES: { value: SodRole; label: string; labelAr: string; color: string; bg: string; border: string; desc: string }[] = [
  { value: "user",     label: "User",     labelAr: "مستخدم",   color: "text-slate-600",  bg: "bg-slate-100",   border: "border-slate-200",  desc: "Read-only access"              },
  { value: "reviewer", label: "Reviewer", labelAr: "مراجع",    color: "text-blue-700",   bg: "bg-blue-50",     border: "border-blue-200",   desc: "Can create & submit for review" },
  { value: "approver", label: "Approver", labelAr: "معتمد",    color: "text-emerald-700",bg: "bg-emerald-50",  border: "border-emerald-200",desc: "Can approve/reject submissions"  },
  { value: "auditor",  label: "Auditor",  labelAr: "مدقق",     color: "text-violet-700", bg: "bg-violet-50",   border: "border-violet-200", desc: "Read-only audit access"         },
  { value: "admin",    label: "Admin",    labelAr: "مسؤول",    color: "text-red-700",    bg: "bg-red-50",      border: "border-red-200",    desc: "Full platform control"          },
];

const PERMISSIONS_MATRIX = [
  { role: "User",     create: true,  edit: false, submit: false, approve: false, audit: false },
  { role: "Reviewer", create: true,  edit: true,  submit: true,  approve: false, audit: false },
  { role: "Approver", create: false, edit: false, submit: false, approve: true,  audit: false },
  { role: "Auditor",  create: false, edit: false, submit: false, approve: false, audit: true  },
  { role: "Admin",    create: true,  edit: true,  submit: true,  approve: true,  audit: true  },
];

function roleMeta(role: SodRole) {
  return ROLES.find(r => r.value === role) ?? ROLES[0];
}

function RoleBadge({ role }: { role: SodRole }) {
  const m = roleMeta(role);
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${m.bg} ${m.color} ${m.border}`}>
      {m.label}
    </span>
  );
}

function ts(d: string) {
  return new Date(d).toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

function shortId(id: string) {
  return id.length > 16 ? `${id.slice(0, 8)}…${id.slice(-4)}` : id;
}

function PermissionsMatrix({ isAr }: { isAr: boolean }) {
  const cols = [
    { key: "create",  label: "Create",  labelAr: "إنشاء"   },
    { key: "edit",    label: "Edit",    labelAr: "تعديل"   },
    { key: "submit",  label: "Submit",  labelAr: "إرسال"   },
    { key: "approve", label: "Approve", labelAr: "اعتماد"  },
    { key: "audit",   label: "Audit",   labelAr: "تدقيق"   },
  ] as const;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-slate-200">
            <th className="text-left py-2.5 px-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">
              {isAr ? "الدور" : "Role"}
            </th>
            {cols.map(c => (
              <th key={c.key} className="py-2.5 px-3 font-semibold text-slate-600 text-xs uppercase tracking-wide text-center">
                {isAr ? c.labelAr : c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PERMISSIONS_MATRIX.map((row, i) => {
            const rm = ROLES.find(r => r.label === row.role);
            return (
              <tr key={row.role} className={i % 2 === 0 ? "bg-slate-50/50" : ""}>
                <td className="py-2.5 px-3">
                  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border ${rm?.bg} ${rm?.color} ${rm?.border}`}>
                    {row.role}
                  </span>
                </td>
                {cols.map(c => (
                  <td key={c.key} className="py-2.5 px-3 text-center">
                    {row[c.key] ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mx-auto" />
                    ) : (
                      <span className="text-slate-300 text-base leading-none mx-auto block text-center">—</span>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function AuditLog({ isAr }: { isAr: boolean }) {
  const { data = [], isLoading } = useQuery<RoleAuditEntry[]>({
    queryKey: ["role-audit"],
    queryFn: () => api.getRoleAuditLog(50),
  });

  const ACTION_LABELS: Record<string, { label: string; color: string; bg: string }> = {
    assigned:    { label: "Assigned",    color: "text-blue-700",   bg: "bg-blue-50"   },
    changed:     { label: "Changed",     color: "text-amber-700",  bg: "bg-amber-50"  },
    activated:   { label: "Activated",   color: "text-emerald-700",bg: "bg-emerald-50"},
    deactivated: { label: "Deactivated", color: "text-red-700",    bg: "bg-red-50"    },
  };

  if (isLoading) {
    return <div className="space-y-2">{[0,1,2].map(i => <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />)}</div>;
  }

  if (data.length === 0) {
    return <p className="text-xs text-slate-400 italic text-center py-8">No role changes recorded yet</p>;
  }

  return (
    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
      {data.map(entry => {
        const actionMeta = ACTION_LABELS[entry.action] ?? { label: entry.action, color: "text-slate-600", bg: "bg-slate-50" };
        return (
          <div key={entry.id} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
              <History className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${actionMeta.bg} ${actionMeta.color}`}>
                  {actionMeta.label}
                </span>
                <span className="text-xs text-slate-500 font-mono truncate">
                  {entry.targetUserEmail ?? shortId(entry.targetUserId)}
                </span>
                {entry.oldRole && entry.newRole && (
                  <span className="text-[10px] text-slate-400">
                    <span className="text-red-500">{entry.oldRole}</span>
                    {" → "}
                    <span className="text-emerald-600">{entry.newRole}</span>
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                <Clock className="w-2.5 h-2.5" />
                {ts(entry.changedAt)} · by {entry.changedByEmail ?? shortId(entry.changedBy)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function UserRow({
  user,
  currentUserId,
  isAr,
}: {
  user: ManagedUser;
  currentUserId: string;
  isAr: boolean;
}) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [roleOpen, setRoleOpen] = useState(false);
  const isSelf = user.userId === currentUserId;

  const setRole = useMutation({
    mutationFn: (role: SodRole) => api.setUserRole(user.userId, role),
    onSuccess: (_, role) => {
      toast({ title: `Role updated to "${role}"` });
      qc.invalidateQueries({ queryKey: ["users-list"] });
      qc.invalidateQueries({ queryKey: ["role-audit"] });
      setRoleOpen(false);
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const setStatus = useMutation({
    mutationFn: (isActive: boolean) => api.setUserStatus(user.userId, isActive),
    onSuccess: (_, isActive) => {
      toast({ title: isActive ? "User activated" : "User disabled" });
      qc.invalidateQueries({ queryKey: ["users-list"] });
      qc.invalidateQueries({ queryKey: ["role-audit"] });
    },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const meta = roleMeta(user.role);

  return (
    <tr className={`border-b border-slate-100 transition-colors hover:bg-slate-50/50 ${!user.isActive ? "opacity-60" : ""}`}>
      <td className="py-3 px-4">
        <div className="flex items-center gap-2.5">
          {user.imageUrl ? (
            <img src={user.imageUrl} alt="" className="w-7 h-7 rounded-full object-cover border border-slate-200" />
          ) : (
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-100 to-indigo-200 flex items-center justify-center">
              <span className="text-[10px] font-bold text-indigo-700">{user.displayName.charAt(0).toUpperCase()}</span>
            </div>
          )}
          <div>
            <p className="text-sm font-medium text-slate-800 leading-tight">
              {user.displayName}
              {isSelf && <span className="ml-1 text-[10px] text-slate-400 font-normal">(you)</span>}
            </p>
            <p className="text-[11px] text-slate-400 leading-tight">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="py-3 px-4">
        <div className="relative inline-block">
          {isSelf ? (
            <RoleBadge role={user.role} />
          ) : (
            <>
              <button
                onClick={() => setRoleOpen(v => !v)}
                disabled={setRole.isPending}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${meta.bg} ${meta.color} ${meta.border} hover:shadow-sm`}>
                {meta.label}
                <ChevronDown className="w-2.5 h-2.5 opacity-60" />
              </button>
              {roleOpen && (
                <div className="absolute z-20 top-full mt-1 left-0 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden w-48">
                  {ROLES.map(r => (
                    <button
                      key={r.value}
                      onClick={() => setRole.mutate(r.value)}
                      disabled={setRole.isPending}
                      className={`w-full text-left px-3 py-2 flex items-start gap-2 hover:bg-slate-50 transition-colors ${user.role === r.value ? "bg-slate-50" : ""}`}>
                      <span className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${r.bg} border ${r.border}`} />
                      <div>
                        <p className={`text-xs font-semibold ${r.color}`}>{r.label}</p>
                        <p className="text-[10px] text-slate-400 leading-tight">{r.desc}</p>
                      </div>
                      {user.role === r.value && <CheckCircle2 className="w-3 h-3 text-emerald-500 ml-auto mt-0.5 shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </td>
      <td className="py-3 px-4">
        {user.isActive ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
            <CheckCircle2 className="w-3 h-3" /> Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
            <XCircle className="w-3 h-3" /> Disabled
          </span>
        )}
      </td>
      <td className="py-3 px-4">
        <span className="text-[11px] text-slate-400">
          {user.lastActiveAt ? ts(user.lastActiveAt) : "—"}
        </span>
      </td>
      <td className="py-3 px-4">
        {!isSelf && (
          <button
            onClick={() => {
              if (!user.isActive || confirm(`Disable ${user.displayName}?`)) {
                setStatus.mutate(!user.isActive);
              }
            }}
            disabled={setStatus.isPending}
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-colors ${
              user.isActive
                ? "text-red-600 border-red-200 hover:bg-red-50"
                : "text-emerald-700 border-emerald-200 hover:bg-emerald-50"
            }`}>
            {setStatus.isPending ? "…" : user.isActive ? "Disable" : "Enable"}
          </button>
        )}
      </td>
    </tr>
  );
}

export function AdminUsersSection({ isAr }: { isAr: boolean }) {
  const { user } = useUser();
  const currentUserId = user?.id ?? "";
  const [activeTab, setActiveTab] = useState<"users" | "matrix" | "audit">("users");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<SodRole | "all">("all");

  const { data: users = [], isLoading, refetch, isError } = useQuery<ManagedUser[]>({
    queryKey: ["users-list"],
    queryFn: () => api.listUsers(),
    staleTime: 30_000,
  });

  const filtered = users.filter(u => {
    const matchSearch = !search || u.displayName.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const stats = {
    total:    users.length,
    active:   users.filter(u => u.isActive).length,
    admins:   users.filter(u => u.role === "admin").length,
    pending:  users.filter(u => u.role === "user").length,
  };

  return (
    <div className="space-y-6" onClick={() => {}}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            {isAr ? "إدارة المستخدمين والصلاحيات" : "User & Permissions Management"}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {isAr ? "تعيين الأدوار وإدارة الوصول وفق مبدأ فصل المهام" : "Assign roles and manage access under Segregation of Duties"}
          </p>
        </div>
        <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-primary border border-slate-200 rounded-lg px-3 py-1.5 transition-colors">
          <RefreshCw className="w-3 h-3" /> Refresh
        </button>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: isAr ? "إجمالي المستخدمين" : "Total Users",   value: stats.total,   color: "text-slate-700",  bg: "bg-slate-50",   icon: Users         },
          { label: isAr ? "نشطون"            : "Active",          value: stats.active,  color: "text-emerald-700",bg: "bg-emerald-50", icon: CheckCircle2  },
          { label: isAr ? "مسؤولون"          : "Admins",          value: stats.admins,  color: "text-red-700",    bg: "bg-red-50",     icon: Shield        },
          { label: isAr ? "دور المستخدم"    : "Basic Users",      value: stats.pending, color: "text-blue-700",   bg: "bg-blue-50",    icon: Users         },
        ].map(s => {
          const Icon = s.icon;
          return (
            <div key={s.label} className={`rounded-2xl border border-slate-100 p-4 ${s.bg}`}>
              <div className="flex items-center gap-2 mb-1">
                <Icon className={`w-4 h-4 ${s.color}`} />
                <span className={`text-2xl font-bold ${s.color}`}>{s.value}</span>
              </div>
              <p className="text-xs text-slate-500 leading-tight">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* SoD notice */}
      <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
        <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
        <p className="text-xs text-amber-800">
          <strong>SoD Policy:</strong> Only Admins can assign roles. Users cannot change their own role. Approvers cannot assign roles. Auditors have read-only access. All changes are logged.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-slate-200">
        {([
          { id: "users"  as const, label: "Users",              labelAr: "المستخدمون" },
          { id: "matrix" as const, label: "Permissions Matrix",  labelAr: "مصفوفة الصلاحيات" },
          { id: "audit"  as const, label: "Audit Log",           labelAr: "سجل التغييرات" },
        ]).map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            {isAr ? tab.labelAr : tab.label}
          </button>
        ))}
      </div>

      {/* Users tab */}
      {activeTab === "users" && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex gap-3 flex-wrap items-center">
            <input
              type="text"
              placeholder={isAr ? "بحث بالاسم أو البريد…" : "Search by name or email…"}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="flex-1 min-w-40 max-w-72 text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-primary"
            />
            <div className="flex gap-1.5 flex-wrap">
              <button
                onClick={() => setRoleFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${roleFilter === "all" ? "bg-primary text-white border-primary" : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"}`}>
                All
              </button>
              {ROLES.map(r => (
                <button key={r.value} onClick={() => setRoleFilter(r.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${roleFilter === r.value ? `${r.bg} ${r.color} ${r.border}` : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"}`}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="space-y-2">{[0,1,2,3].map(i => <div key={i} className="h-14 rounded-xl bg-slate-100 animate-pulse" />)}</div>
          ) : isError ? (
            <div className="text-center py-12 text-slate-400">
              <XCircle className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Failed to load users</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => refetch()}>Retry</Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">{search || roleFilter !== "all" ? "No users match your filter" : "No users found"}</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full text-sm min-w-[640px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    {[
                      { label: isAr ? "المستخدم"   : "User",         },
                      { label: isAr ? "الدور"       : "Role",         },
                      { label: isAr ? "الحالة"      : "Status",       },
                      { label: isAr ? "آخر نشاط"    : "Last Active",  },
                      { label: "",                                     },
                    ].map((h, i) => (
                      <th key={i} className="py-2.5 px-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                        {h.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <UserRow key={u.userId} user={u} currentUserId={currentUserId} isAr={isAr} />
                  ))}
                </tbody>
              </table>
              <div className="px-4 py-2 border-t border-slate-100 bg-slate-50">
                <p className="text-xs text-slate-400">
                  {filtered.length} of {users.length} user{users.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Permissions Matrix tab */}
      {activeTab === "matrix" && (
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            {isAr ? "هذه المصفوفة للعرض فقط — توضح صلاحيات كل دور" : "Read-only reference — shows what each role is permitted to do."}
          </p>
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <PermissionsMatrix isAr={isAr} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ROLES.map(r => (
              <div key={r.value} className={`p-4 rounded-2xl border ${r.bg} ${r.border}`}>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-sm font-bold ${r.color}`}>{r.label}</span>
                  {isAr && <span className="text-xs text-slate-400">{r.labelAr}</span>}
                </div>
                <p className="text-xs text-slate-600">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audit Log tab */}
      {activeTab === "audit" && (
        <div className="space-y-3">
          <p className="text-sm text-slate-500">
            {isAr ? "سجل كامل بتغييرات الأدوار وحالات المستخدمين" : "Complete log of all role changes and user status updates."}
          </p>
          <AuditLog isAr={isAr} />
        </div>
      )}
    </div>
  );
}
