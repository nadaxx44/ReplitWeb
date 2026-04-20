import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import {
  api, LmsOrgEnriched, OrgMember, OrgLearner, OrgStats, LmsCourse,
} from "@/lib/api";
import {
  Plus, Pencil, Trash2, ChevronDown, ChevronUp, X, Loader2,
  Building2, Users, Check, AlertCircle, Mail, UserCog,
  ToggleLeft, ToggleRight, BookOpen, BarChart2, Clock, Send, RefreshCw,
} from "lucide-react";

interface Props { isAr: boolean }

const BLANK_ORG = { name: "", slug: "", description: "", contactEmail: "" };

function slugify(s: string) {
  return s.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

function StatBadge({ label, value, color }: { label: string; value: number | string; color: string }) {
  return (
    <div className={`flex flex-col items-center px-4 py-2 rounded-xl ${color} min-w-[72px]`}>
      <span className="text-lg font-bold leading-none">{value}</span>
      <span className="text-[10px] mt-0.5 opacity-70 text-center leading-tight">{label}</span>
    </div>
  );
}

function OrgDetail({ org, isAr, onClose }: { org: LmsOrgEnriched; isAr: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [assignEmail, setAssignEmail] = useState("");
  const [assignCourseId, setAssignCourseId] = useState("");
  const [assignDeadline, setAssignDeadline] = useState("");
  const [managerEmail, setManagerEmail] = useState(org.contactEmail ?? "");
  const [editingManager, setEditingManager] = useState(false);

  const { data: stats } = useQuery<OrgStats>({
    queryKey: ["org-stats", org.id],
    queryFn: () => api.getOrgStats(org.id),
  });

  const { data: learners = [], isLoading: loadingLearners } = useQuery<OrgLearner[]>({
    queryKey: ["org-learners", org.id],
    queryFn: () => api.getOrgLearners(org.id),
  });

  const { data: courses = [] } = useQuery<LmsCourse[]>({
    queryKey: ["lms-courses-list"],
    queryFn: () => fetch("/api/lms/courses", { credentials: "include" }).then(r => r.json()),
  });

  const assignMut = useMutation({
    mutationFn: () => {
      if (!assignEmail.trim() || !assignCourseId) throw new Error("email and course required");
      return api.assignOrgCourse(org.id, {
        email: assignEmail.split(",").map(e => e.trim()).filter(Boolean),
        courseId: Number(assignCourseId),
        deadline: assignDeadline || undefined,
      });
    },
    onSuccess: (res) => {
      const created = res.created?.length ?? 0;
      const errors = res.errors?.length ?? 0;
      toast({ title: isAr ? "تم الإسناد" : `Assigned ${created} learner(s)${errors ? `, ${errors} error(s)` : ""}` });
      setAssignEmail(""); setAssignCourseId(""); setAssignDeadline("");
      qc.invalidateQueries({ queryKey: ["org-learners", org.id] });
      qc.invalidateQueries({ queryKey: ["org-stats", org.id] });
      qc.invalidateQueries({ queryKey: ["orgs"] });
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const setManagerMut = useMutation({
    mutationFn: () => api.setOrgManager(org.id, managerEmail),
    onSuccess: () => {
      toast({ title: isAr ? "تم تعيين المدير" : "Manager assigned" });
      setEditingManager(false);
      qc.invalidateQueries({ queryKey: ["orgs"] });
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const removeMut = useMutation({
    mutationFn: (memberId: number) => api.removeOrgMember(org.id, memberId),
    onSuccess: () => {
      toast({ title: isAr ? "تمت الإزالة" : "Member removed" });
      qc.invalidateQueries({ queryKey: ["org-learners", org.id] });
      qc.invalidateQueries({ queryKey: ["org-stats", org.id] });
      qc.invalidateQueries({ queryKey: ["orgs"] });
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl my-8"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold">{org.name}</h2>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${org.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                {org.isActive ? (isAr ? "نشطة" : "Active") : (isAr ? "غير نشطة" : "Inactive")}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">/{org.slug}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Stats Row */}
          {stats && (
            <div className="flex flex-wrap gap-3">
              <StatBadge label={isAr ? "متعلمون" : "Learners"} value={stats.learnerCount} color="bg-indigo-50 text-indigo-700" />
              <StatBadge label={isAr ? "مُسند" : "Assigned"} value={stats.totalAssigned} color="bg-sky-50 text-sky-700" />
              <StatBadge label={isAr ? "مكتمل" : "Completed"} value={stats.completedCount} color="bg-emerald-50 text-emerald-700" />
              <StatBadge label={isAr ? "معدل الإكمال" : "Completion"} value={`${stats.completionRate}%`} color="bg-violet-50 text-violet-700" />
              <StatBadge label={isAr ? "متأخر" : "Overdue"} value={stats.overdueCount} color={stats.overdueCount > 0 ? "bg-red-50 text-red-600" : "bg-slate-50 text-slate-600"} />
            </div>
          )}

          {/* Manager */}
          <div className="bg-slate-50 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold flex items-center gap-1.5">
                <UserCog className="w-4 h-4 text-indigo-500" />
                {isAr ? "المدير" : "Manager"}
              </span>
              <button onClick={() => setEditingManager(e => !e)} className="text-xs text-indigo-600 hover:underline">
                {editingManager ? (isAr ? "إلغاء" : "Cancel") : (isAr ? "تغيير" : "Change")}
              </button>
            </div>
            {org.managerName ? (
              <p className="text-sm text-slate-700">{org.managerName} — <span className="text-muted-foreground">{org.contactEmail}</span></p>
            ) : (
              <p className="text-sm text-muted-foreground italic">{isAr ? "لم يُعيَّن مدير بعد" : "No manager assigned yet"}</p>
            )}
            {editingManager && (
              <div className="flex gap-2 mt-2">
                <Input
                  value={managerEmail}
                  onChange={e => setManagerEmail(e.target.value)}
                  placeholder={isAr ? "البريد الإلكتروني للمدير" : "Manager email address"}
                  className="flex-1 h-9 text-sm"
                />
                <Button size="sm" onClick={() => setManagerMut.mutate()} disabled={setManagerMut.isPending || !managerEmail}>
                  {setManagerMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                </Button>
              </div>
            )}
          </div>

          {/* Assign Course */}
          <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
            <span className="text-sm font-semibold flex items-center gap-1.5">
              <Send className="w-4 h-4 text-sky-500" />
              {isAr ? "إسناد دورة للمتعلمين" : "Assign Course to Learners"}
            </span>
            <div className="grid grid-cols-1 gap-2">
              <Input
                value={assignEmail}
                onChange={e => setAssignEmail(e.target.value)}
                placeholder={isAr ? "البريد الإلكتروني (أو أكثر بفواصل)" : "Email(s), comma-separated"}
                className="h-9 text-sm"
              />
              <select
                value={assignCourseId}
                onChange={e => setAssignCourseId(e.target.value)}
                className="h-9 rounded-lg border border-input bg-white text-sm px-3"
              >
                <option value="">{isAr ? "اختر الدورة..." : "Select course..."}</option>
                {courses.filter((c: LmsCourse) => c.isPublished).map((c: LmsCourse) => (
                  <option key={c.id} value={c.id}>{c.titleEn}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={assignDeadline}
                  onChange={e => setAssignDeadline(e.target.value)}
                  className="flex-1 h-9 text-sm"
                  placeholder={isAr ? "الموعد النهائي (اختياري)" : "Deadline (optional)"}
                />
                <Button
                  size="sm" className="px-4"
                  onClick={() => assignMut.mutate()}
                  disabled={assignMut.isPending || !assignEmail.trim() || !assignCourseId}
                >
                  {assignMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (isAr ? "إسناد" : "Assign")}
                </Button>
              </div>
            </div>
          </div>

          {/* Learners Table */}
          <div>
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-indigo-500" />
              {isAr ? "المتعلمون" : "Learners"}
              {loadingLearners && <Loader2 className="w-3 h-3 animate-spin ml-1 text-muted-foreground" />}
            </h3>
            {learners.length === 0 && !loadingLearners ? (
              <p className="text-sm text-muted-foreground italic text-center py-6">
                {isAr ? "لا يوجد متعلمون في هذه المنظمة بعد." : "No learners in this organization yet."}
              </p>
            ) : (
              <div className="divide-y border rounded-2xl overflow-hidden">
                {learners.map(learner => (
                  <div key={learner.id} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{learner.name ?? learner.email}</p>
                      <p className="text-xs text-muted-foreground truncate">{learner.email}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${learner.status === "active" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-600"}`}>
                        {learner.status === "active" ? (isAr ? "نشط" : "Active") : (isAr ? "مدعو" : "Invited")}
                      </span>
                      <span className="text-xs text-slate-500">{learner.completedCount}/{learner.assignedCount}</span>
                      {learner.overdueCount > 0 && (
                        <span className="text-xs bg-red-50 text-red-600 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                          <Clock className="w-3 h-3" />
                          {learner.overdueCount}
                        </span>
                      )}
                      <button
                        onClick={() => removeMut.mutate(learner.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors"
                        title={isAr ? "إزالة" : "Remove"}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export function AdminOrganizationsSection({ isAr }: Props) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(BLANK_ORG);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<typeof BLANK_ORG>>({});
  const [detailOrg, setDetailOrg] = useState<LmsOrgEnriched | null>(null);

  const { data: orgs = [], isLoading } = useQuery<LmsOrgEnriched[]>({
    queryKey: ["orgs"],
    queryFn: () => api.listOrgs(),
  });

  const createMut = useMutation({
    mutationFn: () => {
      if (!form.name || !form.slug) throw new Error("Name and slug are required");
      return api.createOrg(form);
    },
    onSuccess: () => {
      toast({ title: isAr ? "تم إنشاء المنظمة" : "Organization created" });
      qc.invalidateQueries({ queryKey: ["orgs"] });
      setCreating(false);
      setForm(BLANK_ORG);
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: typeof editForm }) => api.updateOrg(id, data),
    onSuccess: () => {
      toast({ title: isAr ? "تم التحديث" : "Updated" });
      qc.invalidateQueries({ queryKey: ["orgs"] });
      setEditingId(null);
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const toggleMut = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) => api.toggleOrgActive(id, isActive),
    onSuccess: () => {
      toast({ title: isAr ? "تم تغيير الحالة" : "Status updated" });
      qc.invalidateQueries({ queryKey: ["orgs"] });
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.deleteOrg(id),
    onSuccess: () => {
      toast({ title: isAr ? "تم الحذف" : "Deleted" });
      qc.invalidateQueries({ queryKey: ["orgs"] });
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-indigo-600" />
            {isAr ? "المنظمات" : "Organizations"}
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isAr
              ? "إدارة حسابات المنظمات وإسناد الدورات للمتعلمين"
              : "Manage organization accounts and assign training to learners"}
          </p>
        </div>
        <Button onClick={() => setCreating(c => !c)} variant={creating ? "outline" : "default"} size="sm" className="gap-1.5">
          {creating ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {creating ? (isAr ? "إلغاء" : "Cancel") : (isAr ? "منظمة جديدة" : "New Org")}
        </Button>
      </div>

      {/* Create Form */}
      <AnimatePresence>
        {creating && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <Card className="border-2 border-indigo-100 rounded-2xl">
              <CardContent className="p-5 space-y-4">
                <h3 className="font-semibold text-sm">{isAr ? "إنشاء منظمة جديدة" : "Create New Organization"}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">
                      {isAr ? "اسم المنظمة" : "Organization Name"} *
                    </label>
                    <Input
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: slugify(e.target.value) }))}
                      placeholder={isAr ? "مثال: شركة الأمن المتكامل" : "e.g. ACME Security Corp"}
                      className="h-9"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">
                      {isAr ? "المعرف (Slug)" : "Slug"} *
                    </label>
                    <Input
                      value={form.slug}
                      onChange={e => setForm(f => ({ ...f, slug: slugify(e.target.value) }))}
                      placeholder="acme-security-corp"
                      className="h-9 font-mono text-xs"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">
                      {isAr ? "البريد الإلكتروني للتواصل" : "Contact Email"}
                    </label>
                    <Input
                      type="email"
                      value={form.contactEmail}
                      onChange={e => setForm(f => ({ ...f, contactEmail: e.target.value }))}
                      placeholder="contact@company.com"
                      className="h-9"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">
                      {isAr ? "الوصف" : "Description"}
                    </label>
                    <Input
                      value={form.description}
                      onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                      placeholder={isAr ? "وصف مختصر..." : "Brief description..."}
                      className="h-9"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => { setCreating(false); setForm(BLANK_ORG); }}>
                    {isAr ? "إلغاء" : "Cancel"}
                  </Button>
                  <Button size="sm" onClick={() => createMut.mutate()} disabled={createMut.isPending || !form.name || !form.slug}>
                    {createMut.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : (isAr ? "إنشاء" : "Create")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Org List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>{isAr ? "جاري التحميل..." : "Loading..."}</span>
        </div>
      ) : orgs.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">{isAr ? "لا توجد منظمات بعد" : "No organizations yet"}</p>
          <p className="text-sm mt-1">{isAr ? "أنشئ منظمتك الأولى أعلاه" : "Create your first organization above"}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orgs.map(org => (
            <motion.div
              key={org.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border rounded-2xl shadow-sm overflow-hidden"
            >
              {editingId === org.id ? (
                /* Inline Edit */
                <div className="p-5 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1 block">{isAr ? "الاسم" : "Name"}</label>
                      <Input value={editForm.name ?? org.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} className="h-9" />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1 block">{isAr ? "البريد" : "Contact Email"}</label>
                      <Input value={editForm.contactEmail ?? org.contactEmail ?? ""} onChange={e => setEditForm(f => ({ ...f, contactEmail: e.target.value }))} className="h-9" dir="ltr" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-medium text-muted-foreground mb-1 block">{isAr ? "الوصف" : "Description"}</label>
                      <Input value={editForm.description ?? org.description ?? ""} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} className="h-9" />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => setEditingId(null)}>{isAr ? "إلغاء" : "Cancel"}</Button>
                    <Button size="sm" onClick={() => updateMut.mutate({ id: org.id, data: editForm })} disabled={updateMut.isPending}>
                      {updateMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : (isAr ? "حفظ" : "Save")}
                    </Button>
                  </div>
                </div>
              ) : (
                /* Normal Row */
                <div className="flex items-center gap-4 p-4">
                  {/* Status dot */}
                  <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${org.isActive ? "bg-green-500" : "bg-red-400"}`} />

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">{org.name}</span>
                      <span className="text-xs text-muted-foreground font-mono">/{org.slug}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      {org.contactEmail && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Mail className="w-3 h-3" />{org.contactEmail}
                        </span>
                      )}
                      {org.managerName && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <UserCog className="w-3 h-3" />{org.managerName}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-3 shrink-0">
                    {org.memberCount !== undefined && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Users className="w-3 h-3" />{org.memberCount}
                      </span>
                    )}
                    {org.completionRate !== undefined && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <BarChart2 className="w-3 h-3" />{org.completionRate}%
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setDetailOrg(org)}
                      className="p-1.5 rounded-lg hover:bg-indigo-50 text-indigo-400 hover:text-indigo-600 transition-colors"
                      title={isAr ? "تفاصيل" : "Details"}
                    >
                      <BookOpen className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => { setEditingId(org.id); setEditForm({}); }}
                      className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                      title={isAr ? "تعديل" : "Edit"}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => toggleMut.mutate({ id: org.id, isActive: !org.isActive })}
                      className={`p-1.5 rounded-lg transition-colors ${org.isActive ? "hover:bg-amber-50 text-amber-400 hover:text-amber-600" : "hover:bg-green-50 text-green-400 hover:text-green-600"}`}
                      title={org.isActive ? (isAr ? "تعطيل" : "Deactivate") : (isAr ? "تفعيل" : "Activate")}
                    >
                      {org.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => { if (confirm(isAr ? "هل تريد حذف هذه المنظمة؟" : "Delete this organization?")) deleteMut.mutate(org.id); }}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors"
                      title={isAr ? "حذف" : "Delete"}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {detailOrg && (
          <OrgDetail
            org={detailOrg}
            isAr={isAr}
            onClose={() => setDetailOrg(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
