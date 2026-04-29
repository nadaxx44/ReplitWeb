import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { api, AdminCourse, AdminSurvey, SurveyQuestion, SurveyVisibility, SurveyStatus, CourseSession, ContentItem, CourseModule, QuizQuestion, CourseEnrollee, EnrollmentStats, SurveyResponsesResult } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Plus, Pencil, Trash2, Copy, X, Check, BookOpen,
  ClipboardList, ChevronDown, ChevronUp, Star, Sparkles,
  Eye, EyeOff, Search, GraduationCap, Settings2, Info,
  Calendar, Wifi, Building2, Globe, Users, MapPin, ToggleLeft, ToggleRight,
  Video, FileText, Link, FileDown, CheckCircle2,
  ArrowUp, ArrowDown, AlertCircle, ExternalLink, Layers,
  Send, CheckCircle, Archive, History, XCircle, Languages, Loader2, UserPlus, UserCheck, Mail,
  Share2, BarChart2, Download, MessageSquare, Lock, Unlock, Timer, Hash,
} from "lucide-react";
import type { MaturityScoreConfig } from "@/lib/api";

const fadeUp = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.3 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.05 } } };

const FRAMEWORKS = ["nca", "sdaia", "iso", "sama"] as const;
const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
const FW_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  nca:   { label: "NCA",   color: "text-blue-700",    bg: "bg-blue-50 border-blue-200" },
  sdaia: { label: "SDAIA", color: "text-violet-700",  bg: "bg-violet-50 border-violet-200" },
  iso:   { label: "ISO",   color: "text-indigo-700",  bg: "bg-indigo-50 border-indigo-200" },
  sama:  { label: "SAMA",  color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200" },
};
const LEVEL_COLORS: Record<string, string> = {
  Beginner:     "bg-green-50 text-green-700 border border-green-200",
  Intermediate: "bg-amber-50 text-amber-700 border border-amber-200",
  Advanced:     "bg-rose-50  text-rose-700  border border-rose-200",
};
const QType = ["multiple_choice", "text", "rating"] as const;
const QTypeLabels: Record<string, string> = {
  multiple_choice: "Multiple Choice",
  text:            "Text",
  rating:          "Rating",
};

// ── Course form defaults ──────────────────────────────────────────────────────
function blankCourse(): Omit<AdminCourse, "id" | "createdAt" | "updatedAt"> {
  return {
    framework: "nca", category: "", nameEn: "", nameAr: "",
    fullNameEn: "", fullNameAr: "", shortDescEn: "", shortDescAr: "",
    descEn: "", descAr: "", learnEn: [], learnAr: [],
    duration: "", level: "Intermediate",
    modules: [], isPopular: false, isRecommended: false, isPublished: false, sortOrder: 0,
    isPaid: false, price: 0, currency: "sar",
    status: "draft", createdBy: null, lastEditedBy: null, rejectionNote: null,
  };
}

// ── Status badge helper ───────────────────────────────────────────────────────
const STATUS_META: Record<string, { label: string; labelAr: string; color: string }> = {
  draft:     { label: "Draft",     labelAr: "مسودة",       color: "bg-slate-100 text-slate-600 border-slate-200" },
  in_review: { label: "In Review", labelAr: "قيد المراجعة", color: "bg-amber-50 text-amber-700 border-amber-200" },
  approved:  { label: "Approved",  labelAr: "معتمد",        color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  published: { label: "Published", labelAr: "منشور",        color: "bg-blue-50 text-blue-700 border-blue-200" },
  archived:  { label: "Archived",  labelAr: "مؤرشف",        color: "bg-rose-50 text-rose-700 border-rose-200" },
};

function StatusBadge({ status, isAr }: { status: string; isAr: boolean }) {
  const meta = STATUS_META[status] ?? STATUS_META.draft;
  return (
    <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.color}`}>
      {isAr ? meta.labelAr : meta.label}
    </span>
  );
}

// ── Survey form defaults ──────────────────────────────────────────────────────
function blankSurvey(): Omit<AdminSurvey, "id" | "createdAt" | "updatedAt"> {
  return {
    title: "", titleAr: "", framework: "", description: "", descriptionAr: "",
    questions: [], isPublished: false, surveyStatus: "draft",
    visibility: "direct-link", scoreConfig: null,
    requireLogin: false, allowAnonymous: true,
    oneResponsePerUser: false, oneResponsePerIp: false,
    expiryDate: null, maxResponses: null,
  };
}

const SURVEY_STATUS_META: Record<SurveyStatus, { label: string; labelAr: string; color: string; bg: string; icon: string; desc: string; descAr: string }> = {
  draft:     { label: "Draft",     labelAr: "مسودة",  color: "text-slate-600",  bg: "bg-slate-100 border-slate-300",     icon: "○", desc: "Not visible to anyone", descAr: "غير مرئي لأحد" },
  published: { label: "Published", labelAr: "منشور",  color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-300",  icon: "●", desc: "Live — accessible via configured visibility", descAr: "مباشر — يمكن الوصول وفق إعدادات الرؤية" },
  archived:  { label: "Archived",  labelAr: "مؤرشف", color: "text-amber-700",   bg: "bg-amber-50 border-amber-300",     icon: "◑", desc: "Deactivated and hidden from public", descAr: "معطّل ومخفي عن العموم" },
};

const VISIBILITY_OPTIONS: { value: SurveyVisibility; labelEn: string; labelAr: string; color: string; desc: string; descAr: string }[] = [
  { value: "public",        labelEn: "Public",        labelAr: "عام",              color: "text-green-600",  desc: "Listed publicly & accessible by anyone",         descAr: "مرئي للعموم ويمكن الوصول إليه من أي شخص" },
  { value: "direct-link",   labelEn: "Direct Link",   labelAr: "رابط مباشر",       color: "text-blue-600",   desc: "Not listed, accessible via direct link only",     descAr: "غير مدرج، يمكن الوصول عبر الرابط المباشر فقط" },
  { value: "hidden",        labelEn: "Hidden",        labelAr: "مخفي",             color: "text-amber-600",  desc: "Not listed, accessible via direct link (stealth)", descAr: "غير مدرج، يمكن الوصول عبر الرابط (مخفي)" },
  { value: "authenticated", labelEn: "Authenticated", labelAr: "مستخدمون مسجلون", color: "text-purple-600", desc: "Requires login to access",                        descAr: "يتطلب تسجيل الدخول للوصول" },
  { value: "private",       labelEn: "Private",       labelAr: "خاص",              color: "text-red-600",    desc: "Admin-only — never accessible publicly",          descAr: "للمشرفين فقط — غير متاح للعموم أبدًا" },
];

function newQuestion(): SurveyQuestion {
  return { id: crypto.randomUUID(), type: "multiple_choice", text: "", textAr: "", options: ["", ""], required: false };
}

// ── Standalone section exports for individual admin tabs ─────────────────────
function makeLbl(isAr: boolean) {
  return {
    courses: isAr ? "الدورات" : "Courses",
    surveys: isAr ? "الاستطلاعات" : "Surveys",
    newCourse: isAr ? "دورة جديدة" : "New Course",
    newSurvey: isAr ? "استطلاع جديد" : "New Survey",
    search: isAr ? "بحث..." : "Search...",
    edit: isAr ? "تعديل" : "Edit",
    del: isAr ? "حذف" : "Delete",
    dup: isAr ? "نسخ" : "Duplicate",
    pub: isAr ? "نشر" : "Publish",
    unpub: isAr ? "إلغاء النشر" : "Unpublish",
    empty: isAr ? "لا يوجد محتوى حتى الآن." : "No content yet.",
    deleteConfirm: isAr ? "هل أنت متأكد من الحذف؟" : "Delete this item?",
  };
}

export function CoursesSection({ isAr }: { isAr: boolean }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCourse | null>(null);
  const [search, setSearch] = useState("");
  const lbl = makeLbl(isAr);
  return (
    <div className="space-y-6">
      <CourseManager
        isAr={isAr} lbl={lbl} search={search} onSearchChange={setSearch}
        onNew={() => { setEditing(null); setFormOpen(true); }}
        onEdit={c => { setEditing(c); setFormOpen(true); }}
      />
      <AnimatePresence>
        {formOpen && <CourseFormPanel isAr={isAr} editing={editing} onClose={() => setFormOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}

export function SurveysSection({ isAr }: { isAr: boolean }) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminSurvey | null>(null);
  const lbl = makeLbl(isAr);
  return (
    <div className="space-y-6">
      <SurveyManager
        isAr={isAr} lbl={lbl}
        onNew={() => { setEditing(null); setFormOpen(true); }}
        onEdit={s => { setEditing(s); setFormOpen(true); }}
      />
      <AnimatePresence>
        {formOpen && <SurveyFormPanel isAr={isAr} editing={editing} onClose={() => setFormOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}

// ── Main combined export (legacy — kept for backward compat) ──────────────────
export function ContentSection({ isAr }: { isAr: boolean }) {
  const [subTab, setSubTab] = useState<"courses" | "surveys">("courses");
  const [courseFormOpen, setCourseFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<AdminCourse | null>(null);
  const [surveyFormOpen, setSurveyFormOpen] = useState(false);
  const [editingSurvey, setEditingSurvey] = useState<AdminSurvey | null>(null);
  const [courseSearch, setCourseSearch] = useState("");

  const lbl = {
    courses: isAr ? "الدورات" : "Courses",
    surveys: isAr ? "الاستطلاعات" : "Surveys",
    newCourse: isAr ? "دورة جديدة" : "New Course",
    newSurvey: isAr ? "استطلاع جديد" : "New Survey",
    search: isAr ? "بحث..." : "Search...",
    edit: isAr ? "تعديل" : "Edit",
    del: isAr ? "حذف" : "Delete",
    dup: isAr ? "نسخ" : "Duplicate",
    pub: isAr ? "نشر" : "Publish",
    unpub: isAr ? "إلغاء النشر" : "Unpublish",
    empty: isAr ? "لا يوجد محتوى حتى الآن." : "No content yet.",
    deleteConfirm: isAr ? "هل أنت متأكد من الحذف؟" : "Delete this item?",
  };

  function openNewCourse() { setEditingCourse(null); setCourseFormOpen(true); }
  function openEditCourse(c: AdminCourse) { setEditingCourse(c); setCourseFormOpen(true); }
  function openNewSurvey() { setEditingSurvey(null); setSurveyFormOpen(true); }
  function openEditSurvey(s: AdminSurvey) { setEditingSurvey(s); setSurveyFormOpen(true); }

  return (
    <div className="space-y-6">
      {/* Sub-tab switcher */}
      <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl w-fit">
        {(["courses", "surveys"] as const).map(t => (
          <button
            key={t}
            onClick={() => setSubTab(t)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${subTab === t ? "bg-white text-[#0F4C81] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
          >
            {t === "courses" ? <GraduationCap className="w-3.5 h-3.5" /> : <ClipboardList className="w-3.5 h-3.5" />}
            {t === "courses" ? lbl.courses : lbl.surveys}
          </button>
        ))}
      </div>

      {subTab === "courses" && (
        <CourseManager
          isAr={isAr}
          lbl={lbl}
          search={courseSearch}
          onSearchChange={setCourseSearch}
          onNew={openNewCourse}
          onEdit={openEditCourse}
        />
      )}

      {subTab === "surveys" && (
        <SurveyManager
          isAr={isAr}
          lbl={lbl}
          onNew={openNewSurvey}
          onEdit={openEditSurvey}
        />
      )}

      {/* Course Form Panel */}
      <AnimatePresence>
        {courseFormOpen && (
          <CourseFormPanel
            isAr={isAr}
            editing={editingCourse}
            onClose={() => setCourseFormOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Survey Form Panel */}
      <AnimatePresence>
        {surveyFormOpen && (
          <SurveyFormPanel
            isAr={isAr}
            editing={editingSurvey}
            onClose={() => setSurveyFormOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Course Manager ────────────────────────────────────────────────────────────
function CourseManager({ isAr, lbl, search, onSearchChange, onNew, onEdit }: {
  isAr: boolean;
  lbl: Record<string, string>;
  search: string;
  onSearchChange: (v: string) => void;
  onNew: () => void;
  onEdit: (c: AdminCourse) => void;
}) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [expandedSessionsId, setExpandedSessionsId] = useState<number | null>(null);
  const [expandedEnrollId, setExpandedEnrollId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [fwFilter, setFwFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);
  const { data: courses = [], isLoading } = useQuery({ queryKey: ["admin-courses"], queryFn: api.getAdminCourses });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin-courses"] });
    qc.invalidateQueries({ queryKey: ["courses"] });
  };

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.deleteCourse(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تم الحذف" : "Deleted" }); },
    onError: (err: Error) => toast({ title: isAr ? "تعذّر الحذف" : "Cannot Delete", description: err.message, variant: "destructive" }),
  });

  const dupMut = useMutation({
    mutationFn: (id: number) => api.duplicateCourse(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تم النسخ" : "Duplicated" }); },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const submitReviewMut = useMutation({
    mutationFn: (id: number) => api.submitCourseForReview(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "أُرسل للمراجعة" : "Submitted for review" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const approveMut = useMutation({
    mutationFn: (id: number) => api.approveCourse(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تمت الموافقة" : "Approved" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const publishMut = useMutation({
    mutationFn: (id: number) => api.publishCourse(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تم النشر" : "Published" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const archiveMut = useMutation({
    mutationFn: (id: number) => api.archiveCourse(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تمت الأرشفة" : "Archived" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const filtered = courses.filter(c => {
    if (search && ![c.nameEn, c.nameAr, c.fullNameEn, c.category, c.framework].some(v => (v ?? "").toLowerCase().includes(search.toLowerCase()))) return false;
    if (statusFilter !== "all" && (c.status ?? (c.isPublished ? "published" : "draft")) !== statusFilter) return false;
    if (fwFilter !== "all" && c.framework !== fwFilter) return false;
    return true;
  });

  const allFrameworks = [...new Set(courses.map(c => c.framework).filter(Boolean))];
  const allSelected = filtered.length > 0 && filtered.every(c => selected.has(c.id));

  function toggleSelect(id: number) {
    setSelected(prev => { const s = new Set(prev); if (s.has(id)) s.delete(id); else s.add(id); return s; });
  }
  function toggleAll() {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map(c => c.id)));
  }

  async function executeBulkAction(action: "publish" | "unpublish" | "archive" | "delete") {
    const ids = [...selected];
    setBulkLoading(true);
    try {
      await api.bulkCourseAction(ids, action);
      invalidate();
      setSelected(new Set());
      toast({ title: isAr ? "تمت العملية" : "Done", description: `${ids.length} ${isAr ? "دورات محدّثة" : "courses updated"}` });
    } catch (e: unknown) {
      const msg = (e as Error).message ?? "";
      const isBlocked = msg.toLowerCase().includes("cannot delete") || msg.toLowerCase().includes("archive");
      toast({
        title: isAr ? (isBlocked ? "لا يمكن الحذف" : "خطأ") : (isBlocked ? "Cannot Delete" : "Error"),
        description: isBlocked
          ? (isAr
              ? "هذه الدورات تحتوي على جلسات أو حجوزات. يُرجى أرشفتها بدلاً من الحذف."
              : msg)
          : msg,
        variant: "destructive",
      });
    } finally {
      setBulkLoading(false);
    }
  }

  function handleBulkAction(action: "publish" | "unpublish" | "archive" | "delete") {
    if (action === "delete") {
      setBulkDeleteConfirmOpen(true);
      return;
    }
    executeBulkAction(action);
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[160px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder={lbl.search}
            className="ps-9 h-9 text-sm rounded-xl border-slate-200"
          />
        </div>
        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="h-9 text-xs border border-slate-200 rounded-xl px-2 bg-white focus:outline-none focus:border-[#0F4C81] text-slate-600"
        >
          <option value="all">{isAr ? "كل الحالات" : "All Status"}</option>
          <option value="draft">{isAr ? "مسودة" : "Draft"}</option>
          <option value="in_review">{isAr ? "قيد المراجعة" : "In Review"}</option>
          <option value="approved">{isAr ? "معتمد" : "Approved"}</option>
          <option value="published">{isAr ? "منشور" : "Published"}</option>
          <option value="archived">{isAr ? "مؤرشف" : "Archived"}</option>
        </select>
        {/* Framework filter */}
        <select
          value={fwFilter}
          onChange={e => setFwFilter(e.target.value)}
          className="h-9 text-xs border border-slate-200 rounded-xl px-2 bg-white focus:outline-none focus:border-[#0F4C81] text-slate-600"
        >
          <option value="all">{isAr ? "كل الأطر" : "All Frameworks"}</option>
          {allFrameworks.map(fw => <option key={fw} value={fw}>{fw.toUpperCase()}</option>)}
        </select>
        <Button size="sm" className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-1.5 ms-auto" onClick={onNew}>
          <Plus className="w-4 h-4" /> {lbl.newCourse}
        </Button>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-xl flex-wrap">
          <span className="text-xs font-semibold text-blue-800">{selected.size} {isAr ? "محددة" : "selected"}</span>
          <div className="flex gap-1.5 ms-auto flex-wrap">
            <button onClick={() => handleBulkAction("publish")} disabled={bulkLoading} className="px-3 py-1 text-xs font-semibold bg-blue-700 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50">
              {isAr ? "نشر" : "Publish"}
            </button>
            <button onClick={() => handleBulkAction("unpublish")} disabled={bulkLoading} className="px-3 py-1 text-xs font-semibold bg-slate-600 text-white rounded-lg hover:bg-slate-700 disabled:opacity-50">
              {isAr ? "إلغاء النشر" : "Unpublish"}
            </button>
            <button onClick={() => handleBulkAction("archive")} disabled={bulkLoading} className="px-3 py-1 text-xs font-semibold bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50">
              {isAr ? "أرشفة" : "Archive"}
            </button>
            <button onClick={() => handleBulkAction("delete")} disabled={bulkLoading} className="px-3 py-1 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
              {isAr ? "حذف" : "Delete"}
            </button>
            <button onClick={() => setSelected(new Set())} className="px-2 py-1 text-xs text-slate-500 hover:text-slate-800">✕</button>
          </div>
        </div>
      )}

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2">{[0,1,2].map(i => <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <p className="text-slate-400 text-sm text-center py-8">{lbl.empty}</p>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-2">
          {/* Select-all row */}
          <div className="flex items-center gap-2 px-2">
            <input type="checkbox" checked={allSelected} onChange={toggleAll} className="w-3.5 h-3.5 rounded accent-[#0F4C81] cursor-pointer" />
            <span className="text-[10px] text-slate-400">{isAr ? "تحديد الكل" : "Select all"}</span>
          </div>
          {filtered.map(c => {
            const fw = FW_LABELS[c.framework] ?? { label: c.framework, color: "text-slate-600", bg: "bg-slate-50 border-slate-200" };
            const sessionsExpanded = expandedSessionsId === c.id;
            const status = c.status ?? (c.isPublished ? "published" : "draft");
            const isSelected = selected.has(c.id);
            return (
              <motion.div key={c.id} variants={fadeUp} className="space-y-1">
                <Card className={`border transition-all shadow-none hover:shadow-sm ${isSelected ? "border-blue-300 bg-blue-50/30" : status === "published" ? "border-slate-100" : status === "archived" ? "border-rose-100 opacity-70" : "border-dashed border-slate-300"}`}>
                  <CardContent className="px-4 py-3 flex items-center gap-3 flex-wrap">
                    {/* Checkbox */}
                    <input type="checkbox" checked={isSelected} onChange={() => toggleSelect(c.id)} className="w-3.5 h-3.5 rounded accent-[#0F4C81] cursor-pointer shrink-0" />
                    {/* Framework badge */}
                    <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${fw.bg} ${fw.color}`}>{fw.label}</span>
                    {/* Status badge */}
                    <StatusBadge status={status} isAr={isAr} />
                    {/* Course name */}
                    <span className="font-bold text-sm text-slate-800 shrink-0">{c.nameEn}</span>
                    {/* Full name */}
                    <span className="text-xs text-slate-500 flex-1 min-w-0 truncate">{c.fullNameEn}</span>
                    {/* Level */}
                    <span className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full ${LEVEL_COLORS[c.level] ?? ""}`}>{c.level}</span>
                    {/* Badges */}
                    {c.isPopular && <Star className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                    {c.isRecommended && <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />}
                    {/* Sessions toggle */}
                    <button
                      onClick={() => setExpandedSessionsId(sessionsExpanded ? null : c.id)}
                      className={`shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-colors ${sessionsExpanded ? "bg-[#0F4C81] text-white" : "bg-blue-50 text-[#0F4C81] hover:bg-blue-100"}`}
                      title={isAr ? "إدارة الجلسات" : "Manage Sessions"}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      {isAr ? "الجلسات" : "Sessions"}
                      {sessionsExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                    {/* Enrollments toggle */}
                    <button
                      onClick={() => setExpandedEnrollId(expandedEnrollId === c.id ? null : c.id)}
                      className={`shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-colors ${expandedEnrollId === c.id ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}
                      title={isAr ? "المسجّلون" : "Enrolled Learners"}
                    >
                      <Users className="w-3.5 h-3.5" />
                      {isAr ? "المسجّلون" : "Learners"}
                      {expandedEnrollId === c.id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                    {/* Workflow quick actions */}
                    {status === "draft" && (
                      <button
                        onClick={() => submitReviewMut.mutate(c.id)}
                        disabled={submitReviewMut.isPending}
                        className="shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors"
                        title={isAr ? "إرسال للمراجعة" : "Submit for Review"}
                      >
                        <Send className="w-3 h-3" />
                        {isAr ? "مراجعة" : "Review"}
                      </button>
                    )}
                    {status === "in_review" && (
                      <button
                        onClick={() => approveMut.mutate(c.id)}
                        disabled={approveMut.isPending}
                        className="shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                        title={isAr ? "موافقة" : "Approve"}
                      >
                        <CheckCircle className="w-3 h-3" />
                        {isAr ? "موافقة" : "Approve"}
                      </button>
                    )}
                    {(status === "approved" || status === "draft") && (
                      <button
                        onClick={() => publishMut.mutate(c.id)}
                        disabled={publishMut.isPending}
                        className="shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors"
                        title={isAr ? "نشر" : "Publish"}
                      >
                        <Globe className="w-3 h-3" />
                        {isAr ? "نشر" : "Publish"}
                      </button>
                    )}
                    {status === "published" && (
                      <button
                        onClick={() => archiveMut.mutate(c.id)}
                        disabled={archiveMut.isPending}
                        className="shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors"
                        title={isAr ? "أرشفة" : "Archive"}
                      >
                        <Archive className="w-3 h-3" />
                        {isAr ? "أرشفة" : "Archive"}
                      </button>
                    )}
                    {/* Edit / Duplicate / Delete */}
                    <button onClick={() => onEdit(c)} className="shrink-0 p-1 rounded-lg text-slate-500 hover:text-[#0F4C81] hover:bg-blue-50 transition-colors" title={lbl.edit}><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => dupMut.mutate(c.id)} className="shrink-0 p-1 rounded-lg text-slate-500 hover:text-violet-600 hover:bg-violet-50 transition-colors" title={lbl.dup}><Copy className="w-3.5 h-3.5" /></button>
                    <button
                      onClick={() => { if (window.confirm(lbl.deleteConfirm)) deleteMut.mutate(c.id); }}
                      className="shrink-0 p-1 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title={lbl.del}
                    ><Trash2 className="w-3.5 h-3.5" /></button>
                  </CardContent>
                </Card>
                {/* Session Panel */}
                <AnimatePresence>
                  {sessionsExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <SessionPanel courseId={c.id} isAr={isAr} />
                    </motion.div>
                  )}
                </AnimatePresence>
                {/* Enrollment Panel */}
                <AnimatePresence>
                  {expandedEnrollId === c.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <CourseEnrollmentPanel courseId={c.id} isAr={isAr} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      )}
      <p className="text-xs text-slate-400 text-end">{filtered.length} {isAr ? "دورة" : "courses"}</p>

      {/* Bulk delete confirmation dialog */}
      <AlertDialog open={bulkDeleteConfirmOpen} onOpenChange={setBulkDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isAr ? "تأكيد الحذف" : "Confirm Deletion"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isAr
                ? `سيتم حذف ${selected.size} دورة نهائياً. هذه العملية لا يمكن التراجع عنها. إذا كانت الدورات تحتوي على جلسات أو حجوزات، سيُعرض عليك الأرشفة بدلاً من الحذف.`
                : `${selected.size} course(s) will be permanently deleted. This action cannot be undone. If any course has sessions or bookings, you will be asked to archive instead.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{isAr ? "إلغاء" : "Cancel"}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => { setBulkDeleteConfirmOpen(false); executeBulkAction("delete"); }}
            >
              {isAr ? "حذف" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ── Course Enrollment Panel ───────────────────────────────────────────────────
function CourseEnrollmentPanel({ courseId, isAr }: { courseId: number; isAr: boolean }) {
  const { toast } = useToast();
  const [assignInput, setAssignInput] = useState("");
  const [assignNotes, setAssignNotes] = useState("");
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [confirmUserId, setConfirmUserId] = useState<string | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["course-enrollments", courseId],
    queryFn: () => api.getCourseEnrollments(courseId),
    staleTime: 30_000,
  });

  const enrollees = data?.enrollees ?? [];
  const stats = data?.stats;

  const assignMut = useMutation({
    mutationFn: (emails: string[]) => api.assignUsersToCourse(courseId, emails, assignNotes),
    onSuccess: (result) => {
      refetch();
      const created = result.created.length;
      const errCount = result.errors.length;
      toast({
        title: created > 0 ? (isAr ? `تمت إضافة ${created} مستخدم` : `${created} user(s) assigned`) : (isAr ? "لم يتم إضافة أي مستخدم" : "No users assigned"),
        description: errCount > 0 ? (isAr ? `${errCount} خطأ/أخطاء` : `${errCount} error(s): ${result.errors.map(e => e.email).join(", ")}`) : undefined,
        variant: errCount > 0 && created === 0 ? "destructive" : "default",
      });
      setAssignInput("");
      setAssignNotes("");
      setShowAssignForm(false);
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const removeMut = useMutation({
    mutationFn: (userId: string) => api.removeCourseEnrollment(courseId, userId),
    onSuccess: () => {
      refetch();
      setConfirmUserId(null);
      toast({ title: isAr ? "تم إلغاء تسجيل المتعلم من الدورة" : "Learner unenrolled from course" });
    },
    onError: () => toast({ title: isAr ? "فشل إلغاء التسجيل" : "Failed to unenroll", variant: "destructive" }),
  });

  const revokeMut = useMutation({
    mutationFn: ({ userId, paymentId }: { userId: string; paymentId?: number }) =>
      api.revokeCourseAccess(courseId, userId, paymentId),
    onSuccess: () => {
      refetch();
      toast({ title: isAr ? "تم إلغاء الوصول — سجل الدفع محفوظ" : "Access revoked — payment record preserved" });
    },
    onError: () => toast({ title: isAr ? "فشل إلغاء الوصول" : "Failed to revoke access", variant: "destructive" }),
  });

  const restoreMut = useMutation({
    mutationFn: (userId: string) => api.restoreCourseAccess(courseId, userId),
    onSuccess: () => {
      refetch();
      toast({ title: isAr ? "تم استعادة الوصول" : "Access restored" });
    },
    onError: () => toast({ title: isAr ? "فشل استعادة الوصول" : "Failed to restore access", variant: "destructive" }),
  });

  function handleAssign() {
    const emails = assignInput.split(/[\n,;]+/).map(e => e.trim().toLowerCase()).filter(e => e.includes("@"));
    if (!emails.length) { toast({ title: isAr ? "أدخل بريد إلكتروني واحداً على الأقل" : "Enter at least one email", variant: "destructive" }); return; }
    assignMut.mutate(emails);
  }

  const sourceColor: Record<string, string> = {
    assigned: "bg-blue-100 text-blue-700",
    paid: "bg-emerald-100 text-emerald-700",
    "booked (paid)": "bg-violet-100 text-violet-700",
    booked: "bg-amber-100 text-amber-700",
    self: "bg-slate-100 text-slate-600",
    refunded: "bg-rose-100 text-rose-700",
  };

  return (
    <div className="border-t border-slate-100 bg-emerald-50/30 p-4 space-y-3">
      {/* Stats row */}
      {stats && (
        <div className="flex flex-wrap gap-3 text-xs">
          <span className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 font-semibold text-slate-700">
            {isAr ? "الكل:" : "Total:"} <span className="text-[#0F4C81]">{stats.total}</span>
          </span>
          <span className="bg-blue-50 border border-blue-100 rounded-lg px-2.5 py-1 font-semibold text-blue-700">
            {isAr ? "مُعيَّن:" : "Assigned:"} {stats.assigned}
          </span>
          <span className="bg-emerald-50 border border-emerald-100 rounded-lg px-2.5 py-1 font-semibold text-emerald-700">
            {isAr ? "مدفوع:" : "Paid:"} {stats.paid}
          </span>
          <span className="bg-amber-50 border border-amber-100 rounded-lg px-2.5 py-1 font-semibold text-amber-700">
            {isAr ? "محجوز:" : "Booked:"} {stats.booked}
          </span>
          <button
            onClick={() => setShowAssignForm(!showAssignForm)}
            className="ms-auto flex items-center gap-1 px-2.5 py-1 bg-[#0F4C81] text-white rounded-lg text-xs font-semibold hover:bg-[#0a3a6b] transition-colors"
          >
            <UserPlus className="w-3 h-3" /> {isAr ? "إضافة مستخدمين" : "Assign Users"}
          </button>
        </div>
      )}

      {/* Assign form */}
      {showAssignForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2">
          <p className="text-xs font-semibold text-slate-700">{isAr ? "أضف مستخدمين بالبريد الإلكتروني:" : "Assign users by email:"}</p>
          <textarea
            value={assignInput}
            onChange={e => setAssignInput(e.target.value)}
            placeholder={isAr ? "user@example.com\nuser2@example.com" : "user@example.com\nuser2@example.com"}
            rows={3}
            className="w-full text-xs rounded-lg border border-slate-200 px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-[#0F4C81]/30 resize-none"
          />
          <Input
            value={assignNotes}
            onChange={e => setAssignNotes(e.target.value)}
            placeholder={isAr ? "ملاحظات (اختياري)" : "Notes (optional)"}
            className="rounded-lg text-xs"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleAssign} disabled={assignMut.isPending} className="rounded-lg bg-[#0F4C81] text-white text-xs">
              {assignMut.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : (isAr ? "إضافة" : "Assign")}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowAssignForm(false)} className="rounded-lg text-xs border-slate-200">
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
          </div>
        </div>
      )}

      {/* Enrollee list */}
      {isLoading ? (
        <div className="flex justify-center py-4"><Loader2 className="w-4 h-4 animate-spin text-slate-400" /></div>
      ) : enrollees.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-3">{isAr ? "لا يوجد مسجّلون بعد" : "No enrollees yet"}</p>
      ) : (
        <div className="space-y-1 max-h-52 overflow-y-auto">
          {enrollees.map(e => (
            <div key={e.userId} className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 border border-slate-100">
              <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 truncate">{e.name}</p>
                <p className="text-[10px] text-slate-400 truncate flex items-center gap-1"><Mail className="w-2.5 h-2.5" />{e.email}</p>
              </div>
              <span className={`shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${sourceColor[e.source] ?? "bg-slate-100 text-slate-600"}`}>{e.source}</span>
              <span className="text-[10px] text-slate-400 shrink-0">{new Date(e.enrolledAt).toLocaleDateString()}</span>
              {/* Action — Refunded (static audit badge); Revoke/Restore for paid/booked; Unenroll for assigned */}
              {e.source === "refunded" ? (
                <span className="shrink-0 flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-700 border border-rose-200 cursor-default select-none">
                  {isAr ? "مُسترد" : "Refunded"}
                </span>
              ) : (e.source === "paid" || e.source === "booked" || e.source === "booked (paid)") ? (
                e.accessRevoked ? (
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-orange-100 text-orange-700">
                      {isAr ? "مُوقَف" : "Revoked"}
                    </span>
                    <button
                      onClick={() => restoreMut.mutate(e.userId)}
                      disabled={restoreMut.isPending}
                      title={isAr ? "استعادة وصول المتعلم للدورة" : "Restore course access"}
                      className="text-[10px] font-medium px-1.5 py-0.5 rounded-md border border-emerald-200 text-emerald-700 hover:bg-emerald-50 transition-colors disabled:opacity-60"
                    >
                      {restoreMut.isPending ? "…" : (isAr ? "استعادة" : "Restore")}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => revokeMut.mutate({ userId: e.userId, paymentId: e.paymentId })}
                    disabled={revokeMut.isPending}
                    title={isAr ? "إلغاء الوصول — يحافظ على سجل الدفع" : "Revoke access — payment record stays intact"}
                    className="shrink-0 flex items-center gap-1 text-[10px] font-medium text-amber-600 border border-amber-200 rounded-md px-1.5 py-0.5 hover:bg-amber-50 transition-colors disabled:opacity-60"
                  >
                    <X className="w-2.5 h-2.5" />
                    {isAr ? "إلغاء الوصول" : "Revoke Access"}
                  </button>
                )
              ) : confirmUserId === e.userId ? (
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[10px] text-rose-600 font-medium hidden sm:inline">{isAr ? "تأكيد؟" : "Sure?"}</span>
                  <button
                    onClick={() => removeMut.mutate(e.userId)}
                    disabled={removeMut.isPending}
                    className="text-[10px] font-bold px-2 py-1 rounded-md bg-rose-500 text-white hover:bg-rose-600 transition-colors disabled:opacity-60"
                  >
                    {removeMut.isPending ? "…" : (isAr ? "نعم، إلغاء" : "Yes, Remove")}
                  </button>
                  <button
                    onClick={() => setConfirmUserId(null)}
                    className="text-[10px] px-2 py-1 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                  >
                    {isAr ? "لا" : "No"}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmUserId(e.userId)}
                  className="shrink-0 flex items-center gap-1 text-[10px] font-medium text-slate-400 border border-slate-200 rounded-md px-1.5 py-0.5 hover:border-rose-300 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <X className="w-2.5 h-2.5" />
                  {isAr ? "إلغاء التسجيل" : "Unenroll"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Session Panel (inline session management per course) ──────────────────────
const MODE_COLORS_ADMIN: Record<string, string> = {
  online:      "bg-blue-50 text-blue-700 border-blue-200",
  "in-person": "bg-emerald-50 text-emerald-700 border-emerald-200",
  hybrid:      "bg-violet-50 text-violet-700 border-violet-200",
};
const MODE_ICONS_ADMIN: Record<string, React.ReactNode> = {
  online:      <Wifi className="w-3 h-3" />,
  "in-person": <Building2 className="w-3 h-3" />,
  hybrid:      <Globe className="w-3 h-3" />,
};

function SessionPanel({ courseId, isAr }: { courseId: number; isAr: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingSession, setEditingSession] = useState<CourseSession | null>(null);
  const blankForm = { date: "", time: "", endTime: "", mode: "online", location: "", capacity: 0, timezone: "Asia/Riyadh", registrationOpen: true, notes: "" };
  const [form, setForm] = useState(blankForm);

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ["admin-sessions", courseId],
    queryFn: () => api.getAdminSessions(courseId),
    staleTime: 30_000,
  });

  const createMut = useMutation({
    mutationFn: () => api.createCourseSession(courseId, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-sessions", courseId] });
      qc.invalidateQueries({ queryKey: ["course-sessions", courseId] });
      setForm(blankForm); setShowForm(false);
      toast({ title: isAr ? "تمت إضافة الجلسة" : "Session added" });
    },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const updateMut = useMutation({
    mutationFn: (s: CourseSession) => api.updateCourseSession(s.id, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-sessions", courseId] });
      qc.invalidateQueries({ queryKey: ["course-sessions", courseId] });
      setEditingSession(null); setShowForm(false); setForm(blankForm);
      toast({ title: isAr ? "تم التحديث" : "Updated" });
    },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const toggleMut = useMutation({
    mutationFn: ({ id, val }: { id: number; val: boolean }) => api.updateCourseSession(id, { isActive: val }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-sessions", courseId] });
      qc.invalidateQueries({ queryKey: ["course-sessions", courseId] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.deleteCourseSession(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-sessions", courseId] });
      qc.invalidateQueries({ queryKey: ["course-sessions", courseId] });
      toast({ title: isAr ? "تم الحذف" : "Deleted" });
    },
  });

  function startEdit(s: CourseSession) {
    setEditingSession(s);
    setForm({ date: s.date, time: s.time, endTime: s.endTime, mode: s.mode, location: s.location, capacity: s.capacity, timezone: s.timezone ?? "Asia/Riyadh", registrationOpen: s.registrationOpen !== false, notes: s.notes });
    setShowForm(true);
  }
  function cancelForm() { setShowForm(false); setEditingSession(null); setForm(blankForm); }

  return (
    <div className="ms-4 me-1 border border-blue-100 rounded-2xl bg-blue-50/30 p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-[#0F4C81] flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          {isAr ? "جلسات الدورة" : "Course Sessions"}
          <span className="bg-[#0F4C81] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{sessions.length}</span>
        </p>
        <Button size="sm" className="h-7 text-xs rounded-lg bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-1"
          onClick={() => { setShowForm(!showForm); setEditingSession(null); setForm(blankForm); }}>
          <Plus className="w-3.5 h-3.5" /> {isAr ? "إضافة جلسة" : "Add Session"}
        </Button>
      </div>

      {/* Add/Edit Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden">
            <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
              <p className="text-xs font-bold text-slate-700">{editingSession ? (isAr ? "تعديل الجلسة" : "Edit Session") : (isAr ? "جلسة جديدة" : "New Session")}</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 mb-1 block">{isAr ? "التاريخ" : "Date"} *</label>
                  <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#0F4C81]/40" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 mb-1 block">{isAr ? "وقت البداية" : "Start Time"} *</label>
                  <input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#0F4C81]/40" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 mb-1 block">{isAr ? "وقت النهاية" : "End Time"}</label>
                  <input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#0F4C81]/40" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 mb-1 block">{isAr ? "نوع التوصيل" : "Mode"}</label>
                  <select value={form.mode} onChange={e => setForm(f => ({ ...f, mode: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#0F4C81]/40 bg-white">
                    <option value="online">{isAr ? "عبر الإنترنت" : "Online"}</option>
                    <option value="in-person">{isAr ? "حضوري" : "In-Person"}</option>
                    <option value="hybrid">{isAr ? "مختلط" : "Hybrid"}</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 mb-1 block">{isAr ? "الموقع" : "Location"}</label>
                  <Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                    placeholder={isAr ? "مثال: الرياض" : "e.g. Riyadh"} className="h-7 text-xs rounded-lg" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 mb-1 block">{isAr ? "السعة (0 = غير محدود)" : "Capacity (0 = unlimited)"}</label>
                  <Input type="number" min={0} value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: parseInt(e.target.value) || 0 }))}
                    className="h-7 text-xs rounded-lg" />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-slate-600 mb-1 block">{isAr ? "المنطقة الزمنية" : "Timezone"}</label>
                  <select value={form.timezone} onChange={e => setForm(f => ({ ...f, timezone: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-[#0F4C81]/40 bg-white">
                    <option value="Asia/Riyadh">Asia/Riyadh (AST)</option>
                    <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                    <option value="Asia/Kuwait">Asia/Kuwait (AST)</option>
                    <option value="Africa/Cairo">Africa/Cairo (EET)</option>
                    <option value="Europe/London">Europe/London (GMT/BST)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={form.registrationOpen}
                    onChange={e => setForm(f => ({ ...f, registrationOpen: e.target.checked }))}
                    className="w-3.5 h-3.5 rounded accent-[#0F4C81]"
                  />
                  <span className="text-xs font-semibold text-slate-700">{isAr ? "التسجيل مفتوح" : "Registration Open"}</span>
                </label>
                {!form.registrationOpen && (
                  <span className="text-[10px] text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                    {isAr ? "مغلق" : "Closed"}
                  </span>
                )}
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-600 mb-1 block">{isAr ? "ملاحظات" : "Notes"}</label>
                <Input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder={isAr ? "ملاحظات اختيارية..." : "Optional notes..."} className="h-7 text-xs rounded-lg" />
              </div>
              <div className="flex gap-2 pt-1">
                <Button size="sm" className="h-7 text-xs rounded-lg bg-[#0F4C81] hover:bg-[#0a3a6b] text-white flex-1"
                  disabled={!form.date || !form.time || createMut.isPending || updateMut.isPending}
                  onClick={() => editingSession ? updateMut.mutate(editingSession) : createMut.mutate()}>
                  <Check className="w-3.5 h-3.5 me-1" /> {isAr ? "حفظ" : "Save"}
                </Button>
                <Button size="sm" variant="outline" className="h-7 text-xs rounded-lg" onClick={cancelForm}>
                  {isAr ? "إلغاء" : "Cancel"}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sessions list */}
      {isLoading ? (
        <div className="space-y-1">{[0,1].map(i => <div key={i} className="h-10 rounded-lg bg-slate-200/60 animate-pulse" />)}</div>
      ) : sessions.length === 0 ? (
        <p className="text-center text-xs text-slate-400 py-3">{isAr ? "لا توجد جلسات بعد" : "No sessions yet"}</p>
      ) : (
        <div className="space-y-1.5">
          {sessions.map(s => {
            const spotsLeft = s.capacity > 0 ? s.capacity - s.registeredCount : null;
            return (
              <div key={s.id} className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs ${s.isActive ? "bg-white border-slate-100" : "bg-slate-50 border-slate-200 opacity-60"}`}>
                {/* Date & Time */}
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-slate-800">{s.date}</span>
                  <span className="text-slate-400 ms-2">{s.time}{s.endTime ? ` – ${s.endTime}` : ""}</span>
                  {s.timezone && s.timezone !== "Asia/Riyadh" && (
                    <span className="text-slate-300 ms-1 text-[10px]">({s.timezone.split("/")[1]})</span>
                  )}
                </div>
                {/* Registration badge */}
                {!s.registrationOpen && (
                  <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-200">
                    {isAr ? "مغلق" : "Closed"}
                  </span>
                )}
                {/* Mode badge */}
                <span className={`shrink-0 flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${MODE_COLORS_ADMIN[s.mode] ?? ""}`}>
                  {MODE_ICONS_ADMIN[s.mode]} {s.mode}
                </span>
                {/* Capacity */}
                {spotsLeft !== null && (
                  <span className="shrink-0 flex items-center gap-1 text-[10px] text-slate-500">
                    <Users className="w-3 h-3" /> {s.registeredCount}/{s.capacity}
                  </span>
                )}
                {/* Location */}
                {s.location && (
                  <span className="shrink-0 flex items-center gap-1 text-[10px] text-slate-400">
                    <MapPin className="w-3 h-3" /> {s.location}
                  </span>
                )}
                {/* Active toggle */}
                <button onClick={() => toggleMut.mutate({ id: s.id, val: !s.isActive })}
                  className={`shrink-0 transition-colors ${s.isActive ? "text-green-600" : "text-slate-400"}`}
                  title={s.isActive ? (isAr ? "تعطيل" : "Disable") : (isAr ? "تفعيل" : "Enable")}>
                  {s.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                </button>
                <button onClick={() => startEdit(s)} className="shrink-0 p-0.5 rounded text-slate-400 hover:text-[#0F4C81] transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                <button onClick={() => { if (window.confirm(isAr ? "حذف الجلسة؟" : "Delete this session?")) deleteMut.mutate(s.id); }}
                  className="shrink-0 p-0.5 rounded text-slate-400 hover:text-red-600 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Survey Responses Panel ────────────────────────────────────────────────────
function SurveyResponsesPanel({ survey, isAr }: { survey: AdminSurvey; isAr: boolean }) {
  const { toast } = useToast();
  const { data, isLoading } = useQuery<SurveyResponsesResult>({
    queryKey: ["admin-survey-responses", survey.id],
    queryFn: () => api.getAdminSurveyResponses(survey.id),
  });

  const exportUrl = `/api/content/admin/surveys/${survey.id}/responses/export`;

  if (isLoading) return <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-slate-400" /></div>;

  if (!data) return null;

  return (
    <div className="p-4 space-y-4">
      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-[#0F4C81]">{data.total}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">{isAr ? "إجمالي الردود" : "Total Responses"}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-emerald-600">{data.aggregated.filter(a => a.type !== "text").length}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">{isAr ? "أسئلة قابلة للتجميع" : "Aggregatable Qs"}</p>
        </div>
        <div className="col-span-2 sm:col-span-1 flex items-center justify-center">
          <a
            href={exportUrl}
            download
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81] border border-[#0F4C81]/30 rounded-xl px-3 py-2 hover:bg-[#0F4C81]/5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            {isAr ? "تصدير CSV" : "Export CSV"}
          </a>
        </div>
      </div>

      {/* Aggregated per question */}
      {data.aggregated.length > 0 && (
        <div className="space-y-4">
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{isAr ? "نتائج الأسئلة" : "Question Results"}</p>
          {data.aggregated.map((agg, i) => (
            <div key={agg.questionId} className="bg-white border border-slate-100 rounded-xl p-3 space-y-2">
              <p className="text-xs font-semibold text-slate-700">Q{i + 1}. {agg.text}</p>
              {agg.type === "text" ? (
                <div className="space-y-1">
                  {agg.textAnswers.length === 0
                    ? <p className="text-[11px] text-slate-400 italic">{isAr ? "لا توجد ردود نصية" : "No text responses"}</p>
                    : agg.textAnswers.slice(0, 5).map((t, j) => (
                      <p key={j} className="text-[11px] text-slate-600 bg-slate-50 rounded-lg px-2 py-1.5 border border-slate-100">"{t}"</p>
                    ))
                  }
                  {agg.textAnswers.length > 5 && (
                    <p className="text-[11px] text-slate-400 italic">+{agg.textAnswers.length - 5} {isAr ? "ردود أخرى" : "more"}</p>
                  )}
                </div>
              ) : (
                <div className="space-y-1.5">
                  {Object.entries(agg.tally).sort((a, b) => b[1] - a[1]).map(([opt, cnt]) => {
                    const pct = data.total > 0 ? Math.round((cnt / data.total) * 100) : 0;
                    return (
                      <div key={opt} className="space-y-0.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-slate-600 truncate max-w-[200px]">{opt}</span>
                          <span className="text-slate-500 shrink-0 ms-2">{cnt} ({pct}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5">
                          <div className="h-1.5 rounded-full bg-[#0F4C81]/70 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                  {Object.keys(agg.tally).length === 0 && (
                    <p className="text-[11px] text-slate-400 italic">{isAr ? "لا توجد ردود بعد" : "No responses yet"}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Recent submissions list */}
      {data.submissions.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide mb-2">{isAr ? "آخر الردود" : "Recent Responses"}</p>
          <div className="space-y-1">
            {data.submissions.slice(0, 8).map(sub => (
              <div key={sub.id} className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-100 rounded-lg">
                <MessageSquare className="w-3 h-3 text-slate-400 shrink-0" />
                <span className="text-[11px] text-slate-500 flex-1">{sub.userId ? sub.userId.slice(0, 14) + "…" : (isAr ? "مجهول" : "Anonymous")}</span>
                <span className="text-[10px] text-slate-400">{new Date(sub.submittedAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.total === 0 && (
        <div className="text-center py-6 text-slate-400">
          <MessageSquare className="w-7 h-7 mx-auto mb-2 opacity-30" />
          <p className="text-xs">{isAr ? "لا توجد ردود بعد. شارك رابط الاستطلاع لبدء جمع البيانات." : "No responses yet. Share the survey link to start collecting responses."}</p>
        </div>
      )}
    </div>
  );
}

// ── Survey Manager ────────────────────────────────────────────────────────────
function SurveyManager({ isAr, lbl, onNew, onEdit }: {
  isAr: boolean;
  lbl: Record<string, string>;
  onNew: () => void;
  onEdit: (s: AdminSurvey) => void;
}) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | SurveyStatus>("all");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const { data: surveys = [], isLoading } = useQuery({ queryKey: ["admin-surveys"], queryFn: api.getAdminSurveys });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin-surveys"] });

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.deleteSurvey(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تم الحذف" : "Deleted" }); },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const dupMut = useMutation({
    mutationFn: (id: number) => api.duplicateSurvey(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تم النسخ" : "Survey duplicated" }); },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const publishMut = useMutation({
    mutationFn: (id: number) => api.publishSurvey(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تم النشر" : "Published" }); },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const unpublishMut = useMutation({
    mutationFn: (id: number) => api.unpublishSurvey(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تحويل إلى مسودة" : "Moved to Draft" }); },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const archiveMut = useMutation({
    mutationFn: (id: number) => api.archiveSurvey(id),
    onSuccess: () => { invalidate(); toast({ title: isAr ? "تمت الأرشفة" : "Archived" }); },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  function getSurveyStatus(s: AdminSurvey): SurveyStatus {
    return (s.surveyStatus as SurveyStatus) ?? (s.isPublished ? "published" : "draft");
  }

  function copyLink(s: AdminSurvey) {
    const url = `${window.location.origin}/be-aware/survey/${s.id}`;
    navigator.clipboard.writeText(url).then(() =>
      toast({ title: isAr ? "تم نسخ الرابط!" : "Link copied!", description: url })
    );
  }

  function openPreview(s: AdminSurvey) {
    window.open(`/be-aware/survey/${s.id}`, "_blank");
  }

  function formatDate(d: string) {
    return new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  }

  const VISIBILITY_BADGE: Record<string, string> = {
    "public":        "bg-green-50 border-green-200 text-green-700",
    "direct-link":   "bg-blue-50 border-blue-200 text-blue-700",
    "hidden":        "bg-amber-50 border-amber-200 text-amber-700",
    "authenticated": "bg-purple-50 border-purple-200 text-purple-700",
    "private":       "bg-red-50 border-red-200 text-red-700",
  };

  const filtered = surveys.filter(s => {
    if (search && ![s.title, s.titleAr ?? ""].some(t => t.toLowerCase().includes(search.toLowerCase()))) return false;
    if (statusFilter !== "all" && getSurveyStatus(s) !== statusFilter) return false;
    return true;
  });

  const counts = {
    all: surveys.length,
    draft: surveys.filter(s => getSurveyStatus(s) === "draft").length,
    published: surveys.filter(s => getSurveyStatus(s) === "published").length,
    archived: surveys.filter(s => getSurveyStatus(s) === "archived").length,
  };

  const STATUS_TABS: { key: "all" | SurveyStatus; label: string; labelAr: string }[] = [
    { key: "all",      label: "All",       labelAr: "الكل" },
    { key: "published",label: "Published", labelAr: "المنشورة" },
    { key: "draft",    label: "Drafts",    labelAr: "المسودات" },
    { key: "archived", label: "Archived",  labelAr: "المؤرشفة" },
  ];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[160px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={isAr ? "بحث..." : "Search surveys..."}
            className="ps-9 h-9 text-sm rounded-xl border-slate-200"
          />
        </div>
        <Button size="sm" className="rounded-xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-1.5 ms-auto" onClick={onNew}>
          <Plus className="w-4 h-4" /> {lbl.newSurvey}
        </Button>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {STATUS_TABS.map(tab => {
          const c = tab.key === "all" ? counts.all : counts[tab.key as SurveyStatus];
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${active ? "bg-white text-[#0F4C81] shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              {isAr ? tab.labelAr : tab.label}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${active ? "bg-[#0F4C81]/10 text-[#0F4C81]" : "bg-slate-200 text-slate-500"}`}>{c}</span>
            </button>
          );
        })}
      </div>

      {/* Survey list */}
      {isLoading ? (
        <div className="space-y-3">{[0,1,2].map(i => <div key={i} className="h-28 rounded-2xl bg-slate-100 animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="text-sm font-medium">{isAr ? "لا توجد استطلاعات" : "No surveys found"}</p>
          <p className="text-xs mt-1">{isAr ? "أنشئ استطلاعًا جديدًا للبدء" : "Create a new survey to get started"}</p>
        </div>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="visible" className="space-y-3">
          {filtered.map(s => {
            const status = getSurveyStatus(s);
            const statusMeta = SURVEY_STATUS_META[status];
            const visOpt = VISIBILITY_OPTIONS.find(o => o.value === s.visibility);
            const hasScoring = s.questions.length > 0 && s.questions.every(q => q.correctAnswer);
            const isExpanded = expandedId === s.id;

            return (
              <motion.div key={s.id} variants={fadeUp}>
                <div className={`border rounded-2xl bg-white overflow-hidden transition-all hover:shadow-md ${status === "archived" ? "opacity-70 border-slate-200" : status === "published" ? "border-slate-200" : "border-dashed border-slate-300"}`}>
                  {/* Main card body */}
                  <div className="p-4 space-y-3">
                    {/* Top metadata row */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Status badge */}
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusMeta.bg} ${statusMeta.color}`}>
                        {statusMeta.icon} {isAr ? statusMeta.labelAr : statusMeta.label}
                      </span>
                      {/* Visibility badge */}
                      {visOpt && (
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${VISIBILITY_BADGE[s.visibility] ?? "bg-slate-50 border-slate-200 text-slate-600"}`}>
                          {isAr ? visOpt.labelAr : visOpt.labelEn}
                        </span>
                      )}
                      {/* Framework badge */}
                      {s.framework && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-indigo-50 border-indigo-200 text-indigo-700">
                          {s.framework.toUpperCase()}
                        </span>
                      )}
                      {/* Scoring indicator */}
                      {hasScoring && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border bg-amber-50 border-amber-200 text-amber-700 flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5" /> {isAr ? "مع تقييم" : "Scored"}
                        </span>
                      )}
                      {/* Updated date */}
                      {s.updatedAt && (
                        <span className="ms-auto text-[10px] text-slate-400">
                          {isAr ? "آخر تعديل" : "Updated"} {formatDate(s.updatedAt)}
                        </span>
                      )}
                    </div>

                    {/* Title row */}
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-slate-800 text-sm leading-snug">{s.title}</h3>
                      </div>
                      {s.titleAr && (
                        <p className="text-xs text-slate-500 mt-0.5" dir="rtl">{s.titleAr}</p>
                      )}
                    </div>

                    {/* Stats row */}
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" />
                        {s.questions.length} {isAr ? "أسئلة" : "questions"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {(s as any).responseCount ?? 0} {isAr ? "ردًا" : "responses"}
                      </span>
                      {s.createdAt && (
                        <span className="flex items-center gap-1 text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {isAr ? "أُنشئ" : "Created"} {formatDate(s.createdAt)}
                        </span>
                      )}
                      {s.expiryDate && (
                        <span className="flex items-center gap-1 text-rose-500">
                          <Timer className="w-3 h-3" />
                          {isAr ? "ينتهي" : "Expires"} {formatDate(s.expiryDate)}
                        </span>
                      )}
                    </div>

                    {/* URL row for published surveys */}
                    {status === "published" && (
                      <div className="flex items-center gap-2 bg-slate-50 rounded-lg px-3 py-1.5">
                        <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="text-[10px] text-slate-400 font-mono truncate flex-1">
                          {window.location.origin}/be-aware/survey/{s.id}
                        </span>
                        <button onClick={() => copyLink(s)} className="text-[10px] text-[#0F4C81] hover:underline flex items-center gap-0.5 shrink-0 font-semibold">
                          <Copy className="w-2.5 h-2.5" /> {isAr ? "نسخ" : "Copy"}
                        </button>
                      </div>
                    )}

                    {/* Action row */}
                    <div className="flex items-center gap-1 flex-wrap pt-1 border-t border-slate-100">
                      {/* Primary actions */}
                      <button
                        onClick={() => onEdit(s)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#0F4C81] bg-blue-50 hover:bg-blue-100 transition-colors"
                      >
                        <Pencil className="w-3 h-3" /> {isAr ? "تعديل" : "Edit"}
                      </button>
                      <button
                        onClick={() => openPreview(s)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                        title={isAr ? "معاينة" : "Preview"}
                      >
                        <Eye className="w-3 h-3" /> {isAr ? "معاينة" : "Preview"}
                      </button>
                      <button
                        onClick={() => dupMut.mutate(s.id)}
                        disabled={dupMut.isPending}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
                        title={isAr ? "تكرار" : "Duplicate"}
                      >
                        <Copy className="w-3 h-3" /> {isAr ? "تكرار" : "Duplicate"}
                      </button>
                      <button
                        onClick={() => copyLink(s)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
                        title={isAr ? "نسخ الرابط" : "Copy Link"}
                      >
                        <Share2 className="w-3 h-3" /> {isAr ? "نسخ الرابط" : "Copy Link"}
                      </button>

                      {/* Responses toggle */}
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : s.id)}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${isExpanded ? "bg-[#0F4C81] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                      >
                        <BarChart2 className="w-3 h-3" /> {isAr ? "الردود" : "Responses"}
                        {(s as any).responseCount > 0 && (
                          <span className={`text-[10px] px-1 rounded-full font-bold ${isExpanded ? "bg-white/20 text-white" : "bg-[#0F4C81]/10 text-[#0F4C81]"}`}>
                            {(s as any).responseCount}
                          </span>
                        )}
                      </button>

                      {/* Divider */}
                      <span className="w-px h-4 bg-slate-200 mx-0.5" />

                      {/* Lifecycle actions */}
                      {status === "draft" && (
                        <button
                          onClick={() => publishMut.mutate(s.id)}
                          disabled={publishMut.isPending}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors disabled:opacity-50"
                        >
                          <Send className="w-3 h-3" /> {isAr ? "نشر" : "Publish"}
                        </button>
                      )}
                      {status === "published" && (
                        <button
                          onClick={() => unpublishMut.mutate(s.id)}
                          disabled={unpublishMut.isPending}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
                        >
                          <EyeOff className="w-3 h-3" /> {isAr ? "إلغاء النشر" : "Unpublish"}
                        </button>
                      )}
                      {status === "archived" && (
                        <button
                          onClick={() => unpublishMut.mutate(s.id)}
                          disabled={unpublishMut.isPending}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
                        >
                          <History className="w-3 h-3" /> {isAr ? "استعادة" : "Restore"}
                        </button>
                      )}
                      {status !== "archived" && (
                        <button
                          onClick={() => archiveMut.mutate(s.id)}
                          disabled={archiveMut.isPending}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 transition-colors disabled:opacity-50"
                        >
                          <Archive className="w-3 h-3" /> {isAr ? "أرشفة" : "Archive"}
                        </button>
                      )}
                      <button
                        onClick={() => { if (window.confirm(lbl.deleteConfirm)) deleteMut.mutate(s.id); }}
                        disabled={deleteMut.isPending}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50 ms-auto"
                      >
                        <Trash2 className="w-3 h-3" /> {isAr ? "حذف" : "Delete"}
                      </button>
                    </div>
                  </div>

                  {/* Expandable responses panel */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-t border-slate-100 bg-slate-50/60"
                      >
                        <SurveyResponsesPanel survey={s} isAr={isAr} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}

// ── Course Form Panel ─────────────────────────────────────────────────────────
function CourseFormPanel({ isAr, editing, onClose }: {
  isAr: boolean;
  editing: AdminCourse | null;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const isEdit = !!editing;

  const [form, setForm] = useState<Omit<AdminCourse, "id" | "createdAt" | "updatedAt">>(() => {
    if (editing) {
      const { id: _id, createdAt: _ca, updatedAt: _ua, ...rest } = editing;
      return rest;
    }
    return blankCourse();
  });

  // learnEn / learnAr stored as textarea strings internally
  const [learnEnText, setLearnEnText] = useState(() => (editing?.learnEn ?? []).join("\n"));
  const [learnArText, setLearnArText] = useState(() => (editing?.learnAr ?? []).join("\n"));

  const set = <K extends keyof typeof form>(key: K, val: typeof form[K]) =>
    setForm(f => ({ ...f, [key]: val }));

  // Module helpers
  const [collapsedModules, setCollapsedModules] = useState<Set<number>>(new Set());
  const [fieldErrors, setFieldErrors] = useState<Record<string, boolean>>({});

  const toggleModuleCollapse = (i: number) =>
    setCollapsedModules(prev => { const s = new Set(prev); s.has(i) ? s.delete(i) : s.add(i); return s; });

  const addModule = () => {
    set("modules", [...form.modules, { titleEn: "", titleAr: "", descEn: "", descAr: "", contentItems: [] }]);
  };
  const removeModule = (i: number) => set("modules", form.modules.filter((_, j) => j !== i));
  const setModule = (i: number, k: keyof CourseModule, v: string) =>
    set("modules", form.modules.map((m, j) => j === i ? { ...m, [k]: v } : m));

  const moveModule = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= form.modules.length) return;
    const mods = [...form.modules];
    [mods[i], mods[j]] = [mods[j], mods[i]];
    set("modules", mods);
  };

  const duplicateModule = (i: number) => {
    const dup = JSON.parse(JSON.stringify(form.modules[i]));
    dup.contentItems = (dup.contentItems ?? []).map((it: ContentItem) => ({ ...it, id: crypto.randomUUID() }));
    const mods = [...form.modules];
    mods.splice(i + 1, 0, dup);
    set("modules", mods);
  };

  // Content item helpers
  const addContentItem = (modIdx: number) => {
    const newItem: ContentItem = { id: crypto.randomUUID(), type: "video", titleEn: "", titleAr: "", url: "" };
    set("modules", form.modules.map((m, j) => j === modIdx ? { ...m, contentItems: [...(m.contentItems ?? []), newItem] } : m));
  };
  const removeContentItem = (modIdx: number, itemId: string) => {
    set("modules", form.modules.map((m, j) => j === modIdx ? { ...m, contentItems: (m.contentItems ?? []).filter(it => it.id !== itemId) } : m));
  };
  const setContentItem = (modIdx: number, itemId: string, update: Partial<ContentItem>) => {
    set("modules", form.modules.map((m, j) => j === modIdx ? { ...m, contentItems: (m.contentItems ?? []).map(it => it.id === itemId ? { ...it, ...update } : it) } : m));
  };
  const moveContentItem = (modIdx: number, itemIdx: number, dir: -1 | 1) => {
    set("modules", form.modules.map((m, mi) => {
      if (mi !== modIdx) return m;
      const items = [...(m.contentItems ?? [])];
      const j = itemIdx + dir;
      if (j < 0 || j >= items.length) return m;
      [items[itemIdx], items[j]] = [items[j], items[itemIdx]];
      return { ...m, contentItems: items };
    }));
  };

  // Quiz question helpers
  const addQuizQuestion = (modIdx: number, itemId: string) => {
    const newQ: QuizQuestion = { id: crypto.randomUUID(), questionEn: "", questionAr: "", options: [{ en: "", ar: "" }, { en: "", ar: "" }], correctIndex: 0 };
    set("modules", form.modules.map((m, j) => j !== modIdx ? m : {
      ...m,
      contentItems: (m.contentItems ?? []).map(it => it.id !== itemId ? it : { ...it, questions: [...(it.questions ?? []), newQ] }),
    }));
  };
  const removeQuizQuestion = (modIdx: number, itemId: string, qId: string) => {
    set("modules", form.modules.map((m, j) => j !== modIdx ? m : {
      ...m,
      contentItems: (m.contentItems ?? []).map(it => it.id !== itemId ? it : { ...it, questions: (it.questions ?? []).filter(q => q.id !== qId) }),
    }));
  };
  const setQuizQuestion = (modIdx: number, itemId: string, qId: string, update: Partial<QuizQuestion>) => {
    set("modules", form.modules.map((m, j) => j !== modIdx ? m : {
      ...m,
      contentItems: (m.contentItems ?? []).map(it => it.id !== itemId ? it : { ...it, questions: (it.questions ?? []).map(q => q.id !== qId ? q : { ...q, ...update }) }),
    }));
  };
  const addQuizOption = (modIdx: number, itemId: string, qId: string) => {
    set("modules", form.modules.map((m, j) => j !== modIdx ? m : {
      ...m,
      contentItems: (m.contentItems ?? []).map(it => it.id !== itemId ? it : {
        ...it,
        questions: (it.questions ?? []).map(q => q.id !== qId ? q : { ...q, options: [...q.options, { en: "", ar: "" }] }),
      }),
    }));
  };
  const removeQuizOption = (modIdx: number, itemId: string, qId: string, oi: number) => {
    set("modules", form.modules.map((m, j) => j !== modIdx ? m : {
      ...m,
      contentItems: (m.contentItems ?? []).map(it => it.id !== itemId ? it : {
        ...it,
        questions: (it.questions ?? []).map(q => q.id !== qId ? q : {
          ...q,
          options: q.options.filter((_, idx) => idx !== oi),
          correctIndex: q.correctIndex >= oi && q.correctIndex > 0 ? q.correctIndex - 1 : q.correctIndex,
        }),
      }),
    }));
  };
  const setQuizOption = (modIdx: number, itemId: string, qId: string, oi: number, field: "en" | "ar", val: string) => {
    set("modules", form.modules.map((m, j) => j !== modIdx ? m : {
      ...m,
      contentItems: (m.contentItems ?? []).map(it => it.id !== itemId ? it : {
        ...it,
        questions: (it.questions ?? []).map(q => q.id !== qId ? q : {
          ...q,
          options: q.options.map((opt, idx) => idx !== oi ? opt : { ...opt, [field]: val }),
        }),
      }),
    }));
  };

  const validate = (): boolean => {
    const errs: Record<string, boolean> = {};
    if (!form.nameEn.trim()) errs["nameEn"] = true;
    if (!form.framework) errs["framework"] = true;
    form.modules.forEach((mod, mi) => {
      if (!mod.titleEn.trim()) errs[`mod-${mi}-titleEn`] = true;
      (mod.contentItems ?? []).forEach((item, ii) => {
        if (!item.titleEn.trim()) errs[`item-${mi}-${ii}-titleEn`] = true;
        if ((item.type === "video" || item.type === "pdf" || item.type === "link") && !item.url?.trim()) errs[`item-${mi}-${ii}-url`] = true;
        if (item.type === "live_session" && !item.scheduledAt) errs[`item-${mi}-${ii}-date`] = true;
        if (item.type === "quiz" && (item.questions ?? []).length === 0) errs[`item-${mi}-${ii}-quiz`] = true;
      });
    });
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) {
      // Expand modules that have errors
      const expanded = new Set(collapsedModules);
      form.modules.forEach((_, mi) => {
        if (Object.keys(errs).some(k => k.startsWith(`mod-${mi}`) || k.startsWith(`item-${mi}`))) expanded.delete(mi);
      });
      setCollapsedModules(expanded);
      toast({ title: isAr ? "يرجى تصحيح الأخطاء أولاً" : "Please fix required fields before saving", variant: "destructive" });
      return false;
    }
    return true;
  };

  const saveMut = useMutation({
    mutationFn: () => {
      const payload = {
        ...form,
        learnEn: learnEnText.split("\n").map(s => s.trim()).filter(Boolean),
        learnAr: learnArText.split("\n").map(s => s.trim()).filter(Boolean),
      };
      return isEdit
        ? api.updateCourse(editing!.id, payload)
        : api.createCourse(payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-courses"] });
      qc.invalidateQueries({ queryKey: ["courses"] });
      toast({ title: isAr ? (isEdit ? "تم التحديث" : "تم الإنشاء") : (isEdit ? "Course updated" : "Course created") });
      onClose();
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  // ── Governance ────────────────────────────────────────────────────────────
  const [showHistory, setShowHistory] = useState(false);
  const [rejectNote, setRejectNote] = useState("");
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  const invalidateCourses = () => {
    qc.invalidateQueries({ queryKey: ["admin-courses"] });
    qc.invalidateQueries({ queryKey: ["courses"] });
  };

  const { data: history } = useQuery({
    queryKey: ["course-history", editing?.id],
    queryFn: () => api.getCourseHistory(editing!.id),
    enabled: !!editing && showHistory,
  });

  const submitReviewMutForm = useMutation({
    mutationFn: () => api.submitCourseForReview(editing!.id),
    onSuccess: (d) => { invalidateCourses(); set("status", d.course.status); toast({ title: isAr ? "أُرسل للمراجعة" : "Submitted for review" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const approveMutForm = useMutation({
    mutationFn: () => api.approveCourse(editing!.id),
    onSuccess: (d) => { invalidateCourses(); set("status", d.status); toast({ title: isAr ? "تمت الموافقة" : "Approved" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const rejectMutForm = useMutation({
    mutationFn: () => api.rejectCourse(editing!.id, rejectNote),
    onSuccess: (d) => { invalidateCourses(); set("status", d.status); set("rejectionNote", d.rejectionNote); setShowRejectDialog(false); toast({ title: isAr ? "تم الرفض" : "Rejected" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const publishMutForm = useMutation({
    mutationFn: () => api.publishCourse(editing!.id),
    onSuccess: (d) => { invalidateCourses(); set("status", d.status); set("isPublished", d.isPublished); toast({ title: isAr ? "تم النشر" : "Published" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const archiveMutForm = useMutation({
    mutationFn: () => api.archiveCourse(editing!.id),
    onSuccess: (d) => { invalidateCourses(); set("status", d.status); set("isPublished", d.isPublished); toast({ title: isAr ? "تمت الأرشفة" : "Archived" }); },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const currentStatus = (form as AdminCourse).status ?? (form.isPublished ? "published" : "draft");

  // ── Auto-Translate ─────────────────────────────────────────────────────────
  const [translateProgress, setTranslateProgress] = useState<string | null>(null);

  async function handleAutoTranslate() {
    const learnEn = learnEnText.split("\n").map(s => s.trim()).filter(Boolean);
    const learnAr = learnArText.split("\n").map(s => s.trim()).filter(Boolean);

    const fields = {
      nameEn: form.nameEn, nameAr: form.nameAr,
      fullNameEn: form.fullNameEn, fullNameAr: form.fullNameAr,
      shortDescEn: form.shortDescEn, shortDescAr: form.shortDescAr,
      descEn: form.descEn, descAr: form.descAr,
      learnEn, learnAr,
    };

    setTranslateProgress(isAr ? "جارٍ الترجمة…" : "Translating…");
    try {
      const result = await api.translateFields(fields);
      const t = result.translated;

      if (Object.keys(t).length === 0) {
        toast({ title: isAr ? "الحقول مكتملة بلغتين بالفعل" : "All fields already bilingual — nothing to translate." });
        return;
      }

      // Apply translated string fields
      const strFields = ["nameEn","nameAr","fullNameEn","fullNameAr","shortDescEn","shortDescAr","descEn","descAr"] as const;
      const newForm = { ...form };
      for (const k of strFields) {
        if (t[k] && typeof t[k] === "string") (newForm as Record<string, unknown>)[k] = t[k];
      }
      setForm(newForm);

      // Apply learnEn / learnAr arrays
      if (Array.isArray(t.learnEn)) setLearnEnText((t.learnEn as string[]).join("\n"));
      if (Array.isArray(t.learnAr)) setLearnArText((t.learnAr as string[]).join("\n"));

      const count = result.tasks.length;
      toast({
        title: isAr ? `✓ تمت الترجمة — ${count} حقل` : `✓ Translated ${count} field${count !== 1 ? "s" : ""}`,
        description: isAr
          ? result.tasks.map(t => t.dir === "en_to_ar" ? `${t.key} ← إنجليزي` : `${t.key} ← عربي`).join(" · ")
          : result.tasks.map(t => `${t.key} (${t.dir === "en_to_ar" ? "EN→AR" : "AR→EN"})`).join(" · "),
      });
    } catch (e: unknown) {
      toast({ title: (e as Error).message, variant: "destructive" });
    } finally {
      setTranslateProgress(null);
    }
  }

  const lbl = {
    title: isAr ? (isEdit ? "تعديل الدورة" : "دورة جديدة") : (isEdit ? "Edit Course" : "New Course"),
    save: isAr ? "حفظ" : "Save",
    cancel: isAr ? "إلغاء" : "Cancel",
    framework: isAr ? "الإطار" : "Framework",
    category: isAr ? "الاختصار (مثل: ECC)" : "Category (e.g. ECC)",
    level: isAr ? "المستوى" : "Level",
    duration: isAr ? "المدة (مثل: 3 hours)" : "Duration (e.g. 3 hours)",
    nameEn: isAr ? "الاسم بالإنجليزية" : "Name (EN)",
    nameAr: isAr ? "الاسم بالعربية" : "Name (AR)",
    fullNameEn: isAr ? "الاسم الكامل بالإنجليزية" : "Full Name (EN)",
    fullNameAr: isAr ? "الاسم الكامل بالعربية" : "Full Name (AR)",
    shortDescEn: isAr ? "وصف قصير بالإنجليزية" : "Short Description (EN)",
    shortDescAr: isAr ? "وصف قصير بالعربية" : "Short Description (AR)",
    descEn: isAr ? "وصف كامل بالإنجليزية" : "Full Description (EN)",
    descAr: isAr ? "وصف كامل بالعربية" : "Full Description (AR)",
    learnEn: isAr ? "مخرجات التعلم بالإنجليزية (سطر لكل عنصر)" : "Learning Outcomes EN (one per line)",
    learnAr: isAr ? "مخرجات التعلم بالعربية (سطر لكل عنصر)" : "Learning Outcomes AR (one per line)",
    modules: isAr ? "المحاور" : "Modules",
    addModule: isAr ? "+ إضافة محور" : "+ Add Module",
    modTitleEn: isAr ? "عنوان المحور (EN)" : "Module Title (EN)",
    modTitleAr: isAr ? "عنوان المحور (AR)" : "Module Title (AR)",
    modDescEn: isAr ? "وصف المحور (EN)" : "Module Desc (EN)",
    modDescAr: isAr ? "وصف المحور (AR)" : "Module Desc (AR)",
    popular: isAr ? "الأكثر طلباً" : "Popular",
    recommended: isAr ? "موصى به" : "Recommended",
    published: isAr ? "منشور" : "Published",
  };

  return (
    <>
      <motion.div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white shadow-2xl overflow-y-auto flex flex-col"
        initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <BookOpen className="w-4 h-4 text-[#0F4C81]" />
            <span className="font-bold text-slate-800">{lbl.title}</span>
            {isEdit && <StatusBadge status={currentStatus} isAr={isAr} />}
            {Object.keys(fieldErrors).length > 0 && (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                <AlertCircle className="w-3 h-3" />
                {Object.keys(fieldErrors).length} {isAr ? "حقل مطلوب" : "field(s) required"}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Governance workflow buttons */}
            {isEdit && currentStatus === "draft" && (
              <Button size="sm" variant="outline" className="rounded-xl text-xs gap-1 border-amber-300 text-amber-700 hover:bg-amber-50"
                onClick={() => submitReviewMutForm.mutate()} disabled={submitReviewMutForm.isPending}>
                <Send className="w-3 h-3" /> {isAr ? "إرسال للمراجعة" : "Submit for Review"}
              </Button>
            )}
            {isEdit && currentStatus === "in_review" && (
              <>
                <Button size="sm" variant="outline" className="rounded-xl text-xs gap-1 border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                  onClick={() => approveMutForm.mutate()} disabled={approveMutForm.isPending}>
                  <CheckCircle className="w-3 h-3" /> {isAr ? "موافقة" : "Approve"}
                </Button>
                <Button size="sm" variant="outline" className="rounded-xl text-xs gap-1 border-red-300 text-red-600 hover:bg-red-50"
                  onClick={() => setShowRejectDialog(true)}>
                  <XCircle className="w-3 h-3" /> {isAr ? "رفض" : "Reject"}
                </Button>
              </>
            )}
            {isEdit && (currentStatus === "approved" || currentStatus === "draft") && (
              <Button size="sm" variant="outline" className="rounded-xl text-xs gap-1 border-blue-300 text-blue-700 hover:bg-blue-50"
                onClick={() => publishMutForm.mutate()} disabled={publishMutForm.isPending}>
                <Globe className="w-3 h-3" /> {isAr ? "نشر" : "Publish"}
              </Button>
            )}
            {isEdit && currentStatus === "published" && (
              <Button size="sm" variant="outline" className="rounded-xl text-xs gap-1 border-rose-300 text-rose-600 hover:bg-rose-50"
                onClick={() => archiveMutForm.mutate()} disabled={archiveMutForm.isPending}>
                <Archive className="w-3 h-3" /> {isAr ? "أرشفة" : "Archive"}
              </Button>
            )}
            {isEdit && (
              <Button size="sm" variant="outline" className="rounded-xl text-xs gap-1 text-slate-500"
                onClick={() => setShowHistory(v => !v)}>
                <History className="w-3 h-3" /> {isAr ? "السجل" : "History"}
              </Button>
            )}
            {isEdit && editing && (
              <Button
                size="sm" variant="outline" className="rounded-xl text-xs gap-1"
                onClick={() => window.open(`/be-aware/learn/${editing.id}?preview=1`, "_blank")}
                title={isAr ? "معاينة الدورة كما يراها المستخدم" : "Preview course as user sees it"}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {isAr ? "معاينة" : "Preview"}
              </Button>
            )}
            {/* Auto-Translate button */}
            <Button
              size="sm" variant="outline"
              className="rounded-xl text-xs gap-1.5 border-violet-300 text-violet-700 hover:bg-violet-50 font-semibold"
              onClick={handleAutoTranslate}
              disabled={!!translateProgress}
              title={isAr ? "ترجمة الحقول الفارغة تلقائياً بالذكاء الاصطناعي" : "Auto-fill missing language fields using AI"}
            >
              {translateProgress
                ? <><Loader2 className="w-3 h-3 animate-spin" /> {translateProgress}</>
                : <><Languages className="w-3 h-3" /> {isAr ? "ترجمة تلقائية ✨" : "Auto-Translate ✨"}</>
              }
            </Button>
            <Button size="sm" variant="outline" className="rounded-xl text-xs" onClick={onClose}>{lbl.cancel}</Button>
            <Button
              size="sm" variant="outline" className="rounded-xl text-xs gap-1 border-slate-300 text-slate-600 hover:bg-slate-50"
              onClick={() => { if (!validate()) return; set("isPublished", false); set("status", "draft"); setTimeout(() => saveMut.mutate(), 0); }}
              disabled={saveMut.isPending}
            >
              {isAr ? "حفظ كمسودة" : "Save Draft"}
            </Button>
            <Button size="sm" className="rounded-xl text-xs bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-1" onClick={() => { if (!validate()) return; set("isPublished", true); set("status", "published"); setTimeout(() => saveMut.mutate(), 0); }} disabled={saveMut.isPending}>
              <Check className="w-3.5 h-3.5" /> {isAr ? "نشر" : "Publish"}
            </Button>
          </div>
        </div>

        {/* Reject dialog */}
        <AnimatePresence>
          {showRejectDialog && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm"
              onClick={() => setShowRejectDialog(false)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4"
                onClick={e => e.stopPropagation()}
              >
                <h3 className="font-bold text-slate-800 mb-3">{isAr ? "سبب الرفض" : "Rejection Reason"}</h3>
                <textarea
                  value={rejectNote}
                  onChange={e => setRejectNote(e.target.value)}
                  rows={4}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-red-300 resize-none"
                  placeholder={isAr ? "اكتب سبب الرفض هنا..." : "Explain the rejection reason..."}
                />
                <div className="flex justify-end gap-2 mt-4">
                  <Button size="sm" variant="outline" className="rounded-xl" onClick={() => setShowRejectDialog(false)}>{isAr ? "إلغاء" : "Cancel"}</Button>
                  <Button size="sm" className="rounded-xl bg-red-600 hover:bg-red-700 text-white"
                    onClick={() => rejectMutForm.mutate()} disabled={!rejectNote.trim() || rejectMutForm.isPending}>
                    {isAr ? "رفض" : "Reject"}
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="p-6 space-y-6 flex-1">
          {/* Rejection note banner */}
          {isEdit && (form as AdminCourse).rejectionNote && currentStatus === "draft" && (
            <div className="flex items-start gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
              <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-red-700">{isAr ? "ملاحظات المراجع" : "Reviewer Notes"}</p>
                <p className="text-xs text-red-600 mt-0.5">{(form as AdminCourse).rejectionNote}</p>
              </div>
            </div>
          )}
          {/* Meta row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">{lbl.framework}</label>
              <select
                value={form.framework}
                onChange={e => set("framework", e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:border-[#0F4C81]"
              >
                {FRAMEWORKS.map(f => <option key={f} value={f}>{f.toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">{lbl.category}</label>
              <Input value={form.category} onChange={e => set("category", e.target.value)} className="h-8 text-sm rounded-lg border-slate-200" placeholder="ECC" />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">{lbl.level}</label>
              <select
                value={form.level}
                onChange={e => set("level", e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:border-[#0F4C81]"
              >
                {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">{lbl.duration}</label>
              <Input value={form.duration} onChange={e => set("duration", e.target.value)} className="h-8 text-sm rounded-lg border-slate-200" placeholder="3 hours" />
            </div>
          </div>

          {/* Toggles + Sort Order */}
          <div className="flex flex-wrap items-center gap-4">
            {([["isPopular", lbl.popular], ["isRecommended", lbl.recommended], ["isPublished", lbl.published]] as const).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form[key] as boolean}
                  onChange={e => set(key, e.target.checked)}
                  className="w-4 h-4 rounded accent-[#0F4C81]"
                />
                <span className="text-sm text-slate-700">{label}</span>
              </label>
            ))}
            <div className="flex items-center gap-2 ms-auto">
              <label className="text-[11px] font-semibold text-slate-500 shrink-0">{isAr ? "ترتيب العرض" : "Sort Order"}</label>
              <Input
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={e => set("sortOrder", parseInt(e.target.value) || 0)}
                className="h-7 w-20 text-sm rounded-lg border-slate-200"
              />
            </div>
          </div>

          {/* Pricing */}
          <div className="border rounded-xl p-4 bg-slate-50 space-y-3">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={(form as any).isPaid ?? false}
                onChange={e => set("isPaid" as any, e.target.checked)}
                className="w-4 h-4 rounded accent-[#0F4C81]"
              />
              <span className="text-sm font-semibold text-slate-700">
                {isAr ? "جلسة مدفوعة (تتطلب الدفع للحجز)" : "Paid Session (requires payment to book)"}
              </span>
            </label>
            {(form as any).isPaid && (
              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">
                    {isAr ? "السعر (بالهللة)" : "Price (smallest unit, e.g. 9900 = 99 SAR)"}
                  </label>
                  <Input
                    type="number" min={0}
                    value={(form as any).price ?? 0}
                    onChange={e => set("price" as any, parseInt(e.target.value) || 0)}
                    className="h-8 text-sm rounded-lg border-slate-200"
                    placeholder="9900"
                  />
                  <p className="text-xs text-slate-400 mt-1">
                    = {(((form as any).price ?? 0) / 100).toFixed(2)} {((form as any).currency ?? "SAR").toUpperCase()}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Currency</label>
                  <select
                    value={(form as any).currency ?? "sar"}
                    onChange={e => set("currency" as any, e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm bg-background h-8"
                  >
                    <option value="sar">SAR — Saudi Riyal (ر.س)</option>
                    <option value="usd">USD — US Dollar ($)</option>
                    <option value="aed">AED — UAE Dirham (د.إ)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* EN / AR two-column fields */}
          {([
            ["nameEn",      "nameAr",      lbl.nameEn,      lbl.nameAr,      "input",    ""],
            ["fullNameEn",  "fullNameAr",  lbl.fullNameEn,  lbl.fullNameAr,  "input",    ""],
            ["shortDescEn", "shortDescAr", lbl.shortDescEn, lbl.shortDescAr, "textarea", "2"],
            ["descEn",      "descAr",      lbl.descEn,      lbl.descAr,      "textarea", "4"],
          ] as const).map(([enKey, arKey, enLabel, arLabel, type, rows]) => {
            const hasEnErr = fieldErrors[enKey];
            const enVal = (form[enKey] as string)?.trim() ?? "";
            const arVal = (form[arKey] as string)?.trim() ?? "";
            const missingAr = enVal && !arVal;
            const missingEn = arVal && !enVal;
            return (
            <div key={enKey} className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className={`text-[11px] font-semibold block mb-1 flex items-center gap-1.5 ${hasEnErr ? "text-red-500" : "text-slate-500"}`}>
                  {enLabel} {hasEnErr && <span className="text-red-400">*</span>}
                  {missingEn && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-600 border border-violet-200">
                      {isAr ? "يحتاج ترجمة" : "needs translation"}
                    </span>
                  )}
                </label>
                {type === "input" ? (
                  <Input value={form[enKey]} onChange={e => { set(enKey, e.target.value); setFieldErrors(fe => { const n = {...fe}; delete n[enKey]; return n; }); }} className={`h-8 text-sm rounded-lg ${hasEnErr ? "border-red-400 bg-red-50" : "border-slate-200"}`} />
                ) : (
                  <textarea value={form[enKey]} onChange={e => set(enKey, e.target.value)} rows={Number(rows)} className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0F4C81] resize-none" />
                )}
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1 flex items-center gap-1.5">
                  {arLabel}
                  {missingAr && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-600 border border-violet-200">
                      {isAr ? "يحتاج ترجمة" : "needs translation"}
                    </span>
                  )}
                </label>
                {type === "input" ? (
                  <Input value={form[arKey]} onChange={e => set(arKey, e.target.value)} className={`h-8 text-sm rounded-lg text-right ${missingAr ? "border-violet-200 bg-violet-50/50" : "border-slate-200"}`} dir="rtl" />
                ) : (
                  <textarea value={form[arKey]} onChange={e => set(arKey, e.target.value)} rows={Number(rows)} dir="rtl" className={`w-full text-sm border rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0F4C81] resize-none text-right ${missingAr ? "border-violet-200 bg-violet-50/50" : "border-slate-200"}`} />
                )}
              </div>
            </div>
            );
          })}

          {/* Learning outcomes */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1 flex items-center gap-1.5">
                {lbl.learnEn}
                {learnArText.trim() && !learnEnText.trim() && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-600 border border-violet-200">
                    {isAr ? "يحتاج ترجمة" : "needs translation"}
                  </span>
                )}
              </label>
              <textarea
                value={learnEnText}
                onChange={e => setLearnEnText(e.target.value)}
                rows={5}
                className={`w-full text-sm border rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0F4C81] resize-none ${learnArText.trim() && !learnEnText.trim() ? "border-violet-200 bg-violet-50/50" : "border-slate-200"}`}
                placeholder="One outcome per line"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1 flex items-center gap-1.5">
                {lbl.learnAr}
                {learnEnText.trim() && !learnArText.trim() && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-600 border border-violet-200">
                    {isAr ? "يحتاج ترجمة" : "needs translation"}
                  </span>
                )}
              </label>
              <textarea
                value={learnArText}
                onChange={e => setLearnArText(e.target.value)}
                rows={5}
                dir="rtl"
                className={`w-full text-sm border rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0F4C81] resize-none text-right ${learnEnText.trim() && !learnArText.trim() ? "border-violet-200 bg-violet-50/50" : "border-slate-200"}`}
                placeholder="نتيجة تعلم واحدة في كل سطر"
              />
            </div>
          </div>

          {/* Modules */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">{lbl.modules} ({form.modules.length})</label>
              <Button size="sm" variant="outline" className="rounded-lg text-xs h-7 border-dashed" onClick={addModule}>{lbl.addModule}</Button>
            </div>
            <div className="space-y-3">
              {form.modules.map((mod, i) => {
                const items = mod.contentItems ?? [];
                const isCollapsed = collapsedModules.has(i);
                const TYPE_LABELS: Record<string, string> = { video: "Video", pdf: "PDF", text: "Text", link: "Link", quiz: "Quiz", live_session: "Live" };
                const TYPE_COLORS: Record<string, string> = {
                  video: "bg-blue-100 text-blue-700", pdf: "bg-orange-100 text-orange-700",
                  text: "bg-slate-100 text-slate-600", link: "bg-teal-100 text-teal-700",
                  quiz: "bg-violet-100 text-violet-700", live_session: "bg-indigo-100 text-indigo-700",
                };
                const typeCounts = items.reduce((acc, it) => { acc[it.type] = (acc[it.type] ?? 0) + 1; return acc; }, {} as Record<string, number>);
                const hasModError = fieldErrors[`mod-${i}-titleEn`];
                return (
                  <div key={i} className={`border rounded-2xl overflow-hidden ${hasModError ? "border-red-300 bg-red-50/30" : "border-slate-200"}`}>
                    {/* Module header row */}
                    <div className="flex items-center gap-2 px-3 py-2 bg-slate-50">
                      {/* Collapse toggle */}
                      <button onClick={() => toggleModuleCollapse(i)} className="text-slate-400 hover:text-[#0F4C81] transition-colors shrink-0">
                        {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                      </button>
                      {/* Label + item summary */}
                      <div className="flex-1 flex items-center gap-2 min-w-0 cursor-pointer" onClick={() => toggleModuleCollapse(i)}>
                        <span className={`text-xs font-bold ${hasModError ? "text-red-500" : "text-[#0F4C81]"}`}>
                          {isAr ? `محور ${i + 1}` : `Module ${i + 1}`}
                          {mod.titleEn && <span className="font-normal text-slate-600 ms-1.5 truncate max-w-[180px] inline-block align-bottom"> — {mod.titleEn}</span>}
                        </span>
                        {isCollapsed && items.length > 0 && (
                          <div className="flex items-center gap-1 flex-wrap">
                            {Object.entries(typeCounts).map(([type, count]) => (
                              <span key={type} className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${TYPE_COLORS[type] ?? "bg-slate-100 text-slate-600"}`}>
                                {count} {TYPE_LABELS[type] ?? type}
                              </span>
                            ))}
                          </div>
                        )}
                        {isCollapsed && items.length === 0 && (
                          <span className="text-[10px] text-slate-400">{isAr ? "لا يوجد محتوى" : "No content"}</span>
                        )}
                      </div>
                      {/* Move up/down */}
                      <button onClick={() => moveModule(i, -1)} disabled={i === 0} className="text-slate-300 hover:text-slate-600 disabled:opacity-20 shrink-0 transition-colors" title="Move up"><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button onClick={() => moveModule(i, 1)} disabled={i === form.modules.length - 1} className="text-slate-300 hover:text-slate-600 disabled:opacity-20 shrink-0 transition-colors" title="Move down"><ArrowDown className="w-3.5 h-3.5" /></button>
                      {/* Duplicate */}
                      <button onClick={() => duplicateModule(i)} className="text-slate-400 hover:text-violet-500 shrink-0 transition-colors" title={isAr ? "تكرار المحور" : "Duplicate module"}><Copy className="w-3.5 h-3.5" /></button>
                      {/* Remove */}
                      <button onClick={() => removeModule(i)} className="text-slate-400 hover:text-red-500 transition-colors shrink-0"><X className="w-3.5 h-3.5" /></button>
                    </div>

                    {/* Module title/desc fields (hidden when collapsed) */}
                    {!isCollapsed && <div className="p-3 space-y-2">
                      <div className="grid sm:grid-cols-2 gap-2">
                        <Input value={mod.titleEn} onChange={e => { setModule(i, "titleEn", e.target.value); setFieldErrors(fe => { const n = {...fe}; delete n[`mod-${i}-titleEn`]; return n; }); }} placeholder={lbl.modTitleEn} className={`h-7 text-xs rounded-lg ${fieldErrors[`mod-${i}-titleEn`] ? "border-red-400 bg-red-50" : "border-slate-200"}`} />
                        <Input value={mod.titleAr} onChange={e => setModule(i, "titleAr", e.target.value)} placeholder={lbl.modTitleAr} className="h-7 text-xs rounded-lg border-slate-200 text-right" dir="rtl" />
                        <Input value={mod.descEn} onChange={e => setModule(i, "descEn", e.target.value)} placeholder={lbl.modDescEn} className="h-7 text-xs rounded-lg border-slate-200" />
                        <Input value={mod.descAr} onChange={e => setModule(i, "descAr", e.target.value)} placeholder={lbl.modDescAr} className="h-7 text-xs rounded-lg border-slate-200 text-right" dir="rtl" />
                      </div>

                      {/* Content Items */}
                      {items.length > 0 && (
                        <div className="space-y-2 mt-2">
                          {items.map((item, ii) => {
                            const itemTitleErr = fieldErrors[`item-${i}-${ii}-titleEn`];
                            const itemUrlErr = fieldErrors[`item-${i}-${ii}-url`];
                            const itemDateErr = fieldErrors[`item-${i}-${ii}-date`];
                            const itemQuizErr = fieldErrors[`item-${i}-${ii}-quiz`];
                            const hasItemErr = itemTitleErr || itemUrlErr || itemDateErr || itemQuizErr;
                            return (
                            <div key={item.id} className={`rounded-xl border p-2.5 space-y-2 ${hasItemErr ? "border-red-300 bg-red-50/30" : item.type === "quiz" ? "bg-violet-50/40 border-violet-200" : item.type === "live_session" ? "bg-indigo-50/40 border-indigo-200" : "bg-slate-50 border-slate-100"}`}>
                              {/* Row 1: move + type selector + titles + remove */}
                              <div className="flex items-center gap-1.5 flex-wrap">
                                {/* Move up/down */}
                                <div className="flex flex-col gap-0.5 shrink-0">
                                  <button onClick={() => moveContentItem(i, ii, -1)} disabled={ii === 0} className="text-slate-300 hover:text-slate-500 disabled:opacity-20 transition-colors" title="Move up"><ArrowUp className="w-3 h-3" /></button>
                                  <button onClick={() => moveContentItem(i, ii, 1)} disabled={ii === items.length - 1} className="text-slate-300 hover:text-slate-500 disabled:opacity-20 transition-colors" title="Move down"><ArrowDown className="w-3 h-3" /></button>
                                </div>
                                <select
                                  value={item.type}
                                  onChange={e => setContentItem(i, item.id, { type: e.target.value as ContentItem["type"] })}
                                  className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:border-[#0F4C81] shrink-0"
                                >
                                  <option value="video">🎬 Video</option>
                                  <option value="pdf">📄 PDF</option>
                                  <option value="text">📝 Text</option>
                                  <option value="link">🔗 Link</option>
                                  <option value="quiz">🧠 Quiz</option>
                                  <option value="live_session">📡 Live Session</option>
                                </select>
                                <Input
                                  value={item.titleEn}
                                  onChange={e => { setContentItem(i, item.id, { titleEn: e.target.value }); setFieldErrors(fe => { const n = {...fe}; delete n[`item-${i}-${ii}-titleEn`]; return n; }); }}
                                  placeholder="Title (EN) *"
                                  className={`h-7 text-xs rounded-lg flex-1 min-w-[90px] ${itemTitleErr ? "border-red-400 bg-red-50" : "border-slate-200"}`}
                                />
                                <Input
                                  value={item.titleAr}
                                  onChange={e => setContentItem(i, item.id, { titleAr: e.target.value })}
                                  placeholder="العنوان"
                                  className="h-7 text-xs rounded-lg border-slate-200 flex-1 min-w-[90px] text-right"
                                  dir="rtl"
                                />
                                <button onClick={() => removeContentItem(i, item.id)} className="text-slate-400 hover:text-red-500 shrink-0"><X className="w-3.5 h-3.5" /></button>
                              </div>

                              {/* URL field (video / pdf / link / live_session) */}
                              {(item.type === "video" || item.type === "pdf" || item.type === "link" || item.type === "live_session") && (
                                <Input
                                  value={item.url ?? ""}
                                  onChange={e => { setContentItem(i, item.id, { url: e.target.value }); setFieldErrors(fe => { const n = {...fe}; delete n[`item-${i}-${ii}-url`]; return n; }); }}
                                  placeholder={
                                    item.type === "video" ? "YouTube / Vimeo / video URL *" :
                                    item.type === "pdf" ? "PDF URL / Google Drive link *" :
                                    item.type === "live_session" ? "Meeting URL (Zoom / Teams / Meet)" :
                                    "External URL *"
                                  }
                                  className={`h-7 text-xs rounded-lg ${itemUrlErr ? "border-red-400 bg-red-50" : "border-slate-200"}`}
                                />
                              )}

                              {/* Duration (video only) */}
                              {item.type === "video" && (
                                <Input
                                  value={item.duration ?? ""}
                                  onChange={e => setContentItem(i, item.id, { duration: e.target.value })}
                                  placeholder="Duration (e.g. 12:30)"
                                  className="h-7 text-xs rounded-lg border-slate-200 w-40"
                                />
                              )}

                              {/* Text content */}
                              {item.type === "text" && (
                                <textarea
                                  value={item.text ?? ""}
                                  onChange={e => setContentItem(i, item.id, { text: e.target.value })}
                                  rows={3}
                                  placeholder="Text / explanation content..."
                                  className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#0F4C81] resize-none"
                                />
                              )}

                              {/* Live Session: date + notes */}
                              {item.type === "live_session" && (
                                <div className="space-y-1.5">
                                  <div className="flex items-center gap-2">
                                  <Input
                                    type="datetime-local"
                                    value={item.scheduledAt ? item.scheduledAt.slice(0, 16) : ""}
                                    onChange={e => { setContentItem(i, item.id, { scheduledAt: e.target.value ? new Date(e.target.value).toISOString() : undefined }); setFieldErrors(fe => { const n = {...fe}; delete n[`item-${i}-${ii}-date`]; return n; }); }}
                                    className={`h-7 text-xs rounded-lg w-52 ${itemDateErr ? "border-red-400 bg-red-50" : "border-slate-200"}`}
                                  />
                                  {itemDateErr && <span className="text-[10px] text-red-500 font-medium">{isAr ? "التاريخ مطلوب" : "Date required"}</span>}
                                  </div>
                                  <textarea
                                    value={item.notes ?? ""}
                                    onChange={e => setContentItem(i, item.id, { notes: e.target.value })}
                                    rows={2}
                                    placeholder="Session notes / agenda..."
                                    className="w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#0F4C81] resize-none"
                                  />
                                </div>
                              )}

                              {/* Quiz: question builder */}
                              {item.type === "quiz" && (
                                <div className="space-y-2.5">
                                  {itemQuizErr && (
                                    <div className="flex items-center gap-1.5 text-[11px] text-red-500 font-medium">
                                      <AlertCircle className="w-3 h-3 shrink-0" />
                                      {isAr ? "أضف سؤالاً واحداً على الأقل" : "Quiz must have at least one question"}
                                    </div>
                                  )}
                                  {(item.questions ?? []).map((q, qi) => (
                                    <div key={q.id} className="bg-white border border-violet-200 rounded-xl p-2.5 space-y-2">
                                      <div className="flex items-center gap-1.5 justify-between">
                                        <span className="text-[10px] font-bold text-violet-600">{isAr ? `س ${qi + 1}` : `Q${qi + 1}`}</span>
                                        <button onClick={() => removeQuizQuestion(i, item.id, q.id)} className="text-slate-400 hover:text-red-500"><X className="w-3 h-3" /></button>
                                      </div>
                                      <div className="grid sm:grid-cols-2 gap-1.5">
                                        <Input
                                          value={q.questionEn}
                                          onChange={e => setQuizQuestion(i, item.id, q.id, { questionEn: e.target.value })}
                                          placeholder="Question (EN)"
                                          className="h-7 text-xs rounded-lg border-slate-200"
                                        />
                                        <Input
                                          value={q.questionAr}
                                          onChange={e => setQuizQuestion(i, item.id, q.id, { questionAr: e.target.value })}
                                          placeholder="السؤال"
                                          className="h-7 text-xs rounded-lg border-slate-200 text-right"
                                          dir="rtl"
                                        />
                                      </div>
                                      {/* Options */}
                                      <div className="space-y-1.5">
                                        {q.options.map((opt, oi) => (
                                          <div key={oi} className="flex items-center gap-1.5">
                                            <input
                                              type="radio"
                                              name={`correct-${q.id}`}
                                              checked={q.correctIndex === oi}
                                              onChange={() => setQuizQuestion(i, item.id, q.id, { correctIndex: oi })}
                                              className="accent-violet-600 shrink-0"
                                              title="Mark as correct"
                                            />
                                            <Input
                                              value={opt.en}
                                              onChange={e => setQuizOption(i, item.id, q.id, oi, "en", e.target.value)}
                                              placeholder={`Option ${oi + 1} (EN)`}
                                              className="h-6 text-[11px] rounded-lg border-slate-200 flex-1"
                                            />
                                            <Input
                                              value={opt.ar}
                                              onChange={e => setQuizOption(i, item.id, q.id, oi, "ar", e.target.value)}
                                              placeholder={`الخيار ${oi + 1}`}
                                              className="h-6 text-[11px] rounded-lg border-slate-200 flex-1 text-right"
                                              dir="rtl"
                                            />
                                            {q.correctIndex === oi && <CheckCircle2 className="w-3 h-3 text-violet-600 shrink-0" />}
                                            {q.options.length > 2 && (
                                              <button onClick={() => removeQuizOption(i, item.id, q.id, oi)} className="text-slate-300 hover:text-red-400 shrink-0"><X className="w-3 h-3" /></button>
                                            )}
                                          </div>
                                        ))}
                                        <button
                                          onClick={() => addQuizOption(i, item.id, q.id)}
                                          className="text-[10px] font-semibold text-violet-600 hover:text-violet-800 flex items-center gap-1 mt-0.5"
                                        >
                                          <Plus className="w-2.5 h-2.5" />
                                          {isAr ? "إضافة خيار" : "Add option"}
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                  <button
                                    onClick={() => addQuizQuestion(i, item.id)}
                                    className="flex items-center gap-1 text-[11px] font-semibold text-violet-600 hover:text-violet-800 px-2 py-1 rounded-lg hover:bg-violet-50 transition-colors"
                                  >
                                    <Plus className="w-3 h-3" />
                                    {isAr ? "إضافة سؤال" : "Add question"}
                                  </button>
                                </div>
                              )}
                            </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Add content item button */}
                      <button
                        onClick={() => addContentItem(i)}
                        className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F4C81] hover:text-indigo-700 transition-colors mt-1 px-2 py-1 rounded-lg hover:bg-blue-50"
                      >
                        <Plus className="w-3 h-3" />
                        {isAr ? "إضافة محتوى" : "Add Content Item"}
                      </button>
                    </div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

// ── Maturity Score Config constants ───────────────────────────────────────────
const MATURITY_DOMAINS_CFG = [
  { key: "Governance & Policy",          label: "Governance & Policy",          defaultWeight: 25 },
  { key: "Access Control & Identity",    label: "Access Control & Identity",    defaultWeight: 20 },
  { key: "Incident Response & Recovery", label: "Incident Response & Recovery", defaultWeight: 25 },
  { key: "Awareness & Training",         label: "Awareness & Training",         defaultWeight: 10 },
  { key: "Risk & Compliance",            label: "Risk & Compliance",            defaultWeight: 20 },
];
const REC_TIERS = [
  { key: "low",    label: "Low (< 2.5)",   color: "text-red-600"    },
  { key: "medium", label: "Medium (2.5–4.0)", color: "text-yellow-700" },
  { key: "high",   label: "High (≥ 4.0)",  color: "text-green-700"  },
];

// ── Collapsible section helper ─────────────────────────────────────────────────
function FormSection({ title, icon: Icon, defaultOpen = false, accent = "slate", badge, children }: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultOpen?: boolean;
  accent?: "slate" | "blue" | "emerald" | "amber" | "indigo";
  badge?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const colors: Record<string, { bg: string; header: string; icon: string; border: string }> = {
    slate:   { bg: "bg-slate-50",   header: "hover:bg-slate-100",   icon: "text-slate-600",  border: "border-slate-200" },
    blue:    { bg: "bg-blue-50",    header: "hover:bg-blue-100",    icon: "text-blue-600",   border: "border-blue-200" },
    emerald: { bg: "bg-emerald-50", header: "hover:bg-emerald-100", icon: "text-emerald-600",border: "border-emerald-200" },
    amber:   { bg: "bg-amber-50",   header: "hover:bg-amber-100",   icon: "text-amber-600",  border: "border-amber-200" },
    indigo:  { bg: "bg-indigo-50",  header: "hover:bg-indigo-100",  icon: "text-indigo-600", border: "border-indigo-200" },
  };
  const c = colors[accent];
  return (
    <div className={`border rounded-2xl overflow-hidden ${c.border}`}>
      <button type="button" onClick={() => setOpen(v => !v)}
        className={`w-full flex items-center gap-2 px-4 py-3 ${c.bg} ${c.header} transition-colors`}
      >
        <Icon className={`w-4 h-4 ${c.icon} shrink-0`} />
        <span className="text-sm font-bold text-slate-700 flex-1 text-left">{title}</span>
        {badge}
        {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="p-4 bg-white border-t border-slate-100">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Survey Form Panel ─────────────────────────────────────────────────────────
function SurveyFormPanel({ isAr, editing, onClose }: {
  isAr: boolean;
  editing: AdminSurvey | null;
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const isEdit = !!editing;
  const [openDomains, setOpenDomains] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  const { data: history } = useQuery({
    queryKey: ["survey-history", editing?.id],
    queryFn: () => api.getSurveyHistory(editing!.id),
    enabled: !!editing && showHistory,
  });

  const [form, setForm] = useState<Omit<AdminSurvey, "id" | "createdAt" | "updatedAt">>(() => {
    if (editing) {
      const { id: _id, createdAt: _ca, updatedAt: _ua, ...rest } = editing;
      return { ...rest, surveyStatus: (rest.surveyStatus ?? (rest.isPublished ? "published" : "draft")) as SurveyStatus };
    }
    return blankSurvey();
  });

  const set = <K extends keyof typeof form>(key: K, val: typeof form[K]) =>
    setForm(f => ({ ...f, [key]: val }));

  function applyStatus(status: SurveyStatus) {
    setForm(f => ({
      ...f,
      surveyStatus: status,
      isPublished: status === "published",
    }));
  }

  function getScoreConfig(): MaturityScoreConfig {
    return form.scoreConfig ?? { weights: {}, recommendations: {} };
  }
  function setScoreWeight(domainKey: string, pct: number) {
    const cfg = getScoreConfig();
    set("scoreConfig", { ...cfg, weights: { ...cfg.weights, [domainKey]: Math.max(0, Math.min(100, pct)) / 100 } });
  }
  function setScoreRec(domainKey: string, tier: string, isArVal: boolean, val: string) {
    const cfg = getScoreConfig();
    const domRec = cfg.recommendations?.[domainKey] ?? { low: "", lowAr: "", medium: "", mediumAr: "", high: "", highAr: "" };
    set("scoreConfig", {
      ...cfg,
      recommendations: {
        ...cfg.recommendations,
        [domainKey]: { ...domRec, [isArVal ? `${tier}Ar` : tier]: val },
      },
    });
  }
  function toggleDomain(key: string) {
    setOpenDomains(prev => prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]);
  }
  const totalWeight = MATURITY_DOMAINS_CFG.reduce((sum, d) => {
    const w = form.scoreConfig?.weights?.[d.key];
    return sum + (w !== undefined ? Math.round(w * 100) : d.defaultWeight);
  }, 0);

  // Question helpers
  const addQuestion = () => set("questions", [...form.questions, newQuestion()]);
  const removeQuestion = (id: string) => set("questions", form.questions.filter(q => q.id !== id));
  const setQuestion = (id: string, update: Partial<SurveyQuestion>) =>
    set("questions", form.questions.map(q => q.id === id ? { ...q, ...update } : q));
  const addOption = (id: string) =>
    setQuestion(id, { options: [...(form.questions.find(q => q.id === id)?.options ?? []), ""] });
  const setOption = (qId: string, i: number, val: string) => {
    const q = form.questions.find(q => q.id === qId);
    if (!q) return;
    const opts = [...(q.options ?? [])];
    opts[i] = val;
    setQuestion(qId, { options: opts });
  };
  const removeOption = (qId: string, i: number) => {
    const q = form.questions.find(q => q.id === qId);
    if (!q) return;
    setQuestion(qId, { options: (q.options ?? []).filter((_, j) => j !== i) });
  };

  const saveMut = useMutation({
    mutationFn: () => isEdit ? api.updateSurvey(editing!.id, form) : api.createSurvey(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-surveys"] });
      toast({ title: isAr ? (isEdit ? "تم التحديث" : "تم الإنشاء") : (isEdit ? "Survey updated" : "Survey created") });
      onClose();
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const panelTitle = isAr ? (isEdit ? "تعديل الاستطلاع" : "استطلاع جديد") : (isEdit ? "Edit Survey" : "New Survey");
  const currentStatus = (form.surveyStatus ?? "draft") as SurveyStatus;
  const statusMeta = SURVEY_STATUS_META[currentStatus];

  return (
    <>
      <motion.div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white shadow-2xl overflow-y-auto flex flex-col"
        initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-6 py-4 flex items-center gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <ClipboardList className="w-4 h-4 text-[#0F4C81] shrink-0" />
            <span className="font-bold text-slate-800 truncate">{panelTitle}</span>
            <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusMeta.bg} ${statusMeta.color}`}>
              {statusMeta.icon} {isAr ? statusMeta.labelAr : statusMeta.label}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button size="sm" variant="outline" className="rounded-xl text-xs" onClick={onClose}>{isAr ? "إلغاء" : "Cancel"}</Button>
            <Button size="sm" className="rounded-xl text-xs bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-1" onClick={() => saveMut.mutate()} disabled={saveMut.isPending}>
              {saveMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              {isAr ? "حفظ" : "Save"}
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-4 flex-1">

          {/* ── SECTION 1: Basic Information ─────────────────────────────────── */}
          <FormSection title={isAr ? "المعلومات الأساسية" : "Basic Information"} icon={Info} defaultOpen accent="blue">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">{isAr ? "العنوان (EN)" : "Title (EN)"}</label>
                  <Input value={form.title} onChange={e => set("title", e.target.value)} placeholder="Survey title in English" className="text-sm rounded-lg border-slate-200" />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">{isAr ? "العنوان (AR)" : "Title (AR)"}</label>
                  <Input value={(form as any).titleAr ?? ""} onChange={e => set("titleAr" as any, e.target.value)} dir="rtl" placeholder="عنوان الاستطلاع بالعربية" className="text-sm rounded-lg border-slate-200 text-right" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">{isAr ? "الوصف (EN)" : "Description (EN)"}</label>
                  <textarea value={form.description ?? ""} onChange={e => set("description", e.target.value)} rows={3} placeholder="Describe the purpose of this survey..." className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0F4C81] resize-none" />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">{isAr ? "الوصف (AR)" : "Description (AR)"}</label>
                  <textarea value={(form as any).descriptionAr ?? ""} onChange={e => set("descriptionAr" as any, e.target.value)} rows={3} dir="rtl" placeholder="اوصف الغرض من هذا الاستطلاع..." className="w-full text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#0F4C81] resize-none text-right" />
                </div>
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">{isAr ? "الإطار (اختياري)" : "Framework (optional)"}</label>
                <select
                  value={form.framework ?? ""}
                  onChange={e => set("framework", e.target.value || null)}
                  className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:border-[#0F4C81] w-full max-w-xs"
                >
                  <option value="">{isAr ? "— لا يوجد —" : "— None —"}</option>
                  {FRAMEWORKS.map(f => <option key={f} value={f}>{f.toUpperCase()}</option>)}
                  <option value="maturity">Maturity</option>
                  <option value="awareness">Awareness</option>
                </select>
              </div>
            </div>
          </FormSection>

          {/* ── SECTION 2: Publishing ────────────────────────────────────────── */}
          <FormSection title={isAr ? "حالة النشر" : "Publishing"} icon={Send} defaultOpen accent="emerald"
            badge={<span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusMeta.bg} ${statusMeta.color}`}>{isAr ? statusMeta.labelAr : statusMeta.label}</span>}
          >
            <div className="grid grid-cols-1 gap-2">
              {(["draft", "published", "archived"] as SurveyStatus[]).map(s => {
                const m = SURVEY_STATUS_META[s];
                const active = currentStatus === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => applyStatus(s)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all ${active ? `${m.bg} border-2 ring-1 ring-offset-1` : "border-slate-200 bg-white hover:bg-slate-50"}`}
                    style={{ borderColor: active ? undefined : undefined }}
                  >
                    <span className={`text-lg leading-none ${m.color}`}>{m.icon}</span>
                    <div className="flex-1">
                      <div className={`text-sm font-bold ${m.color}`}>{isAr ? m.labelAr : m.label}</div>
                      <div className="text-[11px] text-slate-400">{isAr ? m.descAr : m.desc}</div>
                    </div>
                    {active && <Check className={`w-4 h-4 shrink-0 ${m.color}`} />}
                  </button>
                );
              })}
            </div>
          </FormSection>

          {/* ── SECTION 3: Sharing & Access ──────────────────────────────────── */}
          <FormSection title={isAr ? "المشاركة والوصول" : "Sharing & Access"} icon={Share2} accent="slate">
            <div className="space-y-4">
              {/* Visibility picker */}
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-2 flex items-center gap-1">
                  <Eye className="w-3 h-3" /> {isAr ? "مستوى الرؤية" : "Visibility"}
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {VISIBILITY_OPTIONS.map(opt => {
                    const active = (form.visibility ?? "direct-link") === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => set("visibility", opt.value)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all ${active ? "border-[#0F4C81] bg-blue-50 ring-1 ring-[#0F4C81]/20" : "border-slate-200 bg-white hover:bg-slate-50"}`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${active ? "bg-[#0F4C81]" : "bg-slate-300"}`} />
                        <div className="flex-1 min-w-0">
                          <div className={`text-xs font-semibold ${opt.color}`}>{isAr ? opt.labelAr : opt.labelEn}</div>
                          <div className="text-[10px] text-slate-400 truncate">{isAr ? opt.descAr : opt.desc}</div>
                        </div>
                        {active && <Check className="w-3.5 h-3.5 text-[#0F4C81] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
              {/* Login/Anonymous toggles */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: "requireLogin",   label: isAr ? "يتطلب تسجيل دخول" : "Require Login",   icon: Lock },
                  { key: "allowAnonymous", label: isAr ? "السماح بالمجهول"   : "Allow Anonymous", icon: Unlock },
                ].map(({ key, label, icon: Icon }) => (
                  <label key={key} className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors">
                    <input type="checkbox" checked={!!(form as any)[key]} onChange={e => set(key as any, e.target.checked)} className="w-4 h-4 rounded accent-[#0F4C81] shrink-0" />
                    <Icon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="text-xs text-slate-700 leading-tight">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </FormSection>

          {/* ── SECTION 4: Submission Settings ──────────────────────────────── */}
          <FormSection title={isAr ? "إعدادات الإرسال" : "Submission Settings"} icon={Settings2} accent="slate">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: "oneResponsePerUser", label: isAr ? "رد واحد لكل مستخدم" : "1 Response / User", icon: Users },
                  { key: "oneResponsePerIp",   label: isAr ? "رد واحد لكل IP"     : "1 Response / IP",   icon: Hash },
                ].map(({ key, label, icon: Icon }) => (
                  <label key={key} className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 cursor-pointer hover:bg-slate-50 transition-colors">
                    <input type="checkbox" checked={!!(form as any)[key]} onChange={e => set(key as any, e.target.checked)} className="w-4 h-4 rounded accent-[#0F4C81] shrink-0" />
                    <Icon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="text-xs text-slate-700 leading-tight">{label}</span>
                  </label>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1 flex items-center gap-1"><Timer className="w-3 h-3" /> {isAr ? "تاريخ الانتهاء" : "Expiry Date"}</label>
                  <input
                    type="datetime-local"
                    value={(form as any).expiryDate ? new Date((form as any).expiryDate).toISOString().slice(0, 16) : ""}
                    onChange={e => set("expiryDate" as any, e.target.value ? new Date(e.target.value).toISOString() : null)}
                    className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#0F4C81] bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1 flex items-center gap-1"><Hash className="w-3 h-3" /> {isAr ? "حد الردود" : "Max Responses"}</label>
                  <input
                    type="number" min={1}
                    value={(form as any).maxResponses ?? ""}
                    onChange={e => set("maxResponses" as any, e.target.value ? Number(e.target.value) : null)}
                    placeholder={isAr ? "غير محدود" : "Unlimited"}
                    className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#0F4C81] bg-white"
                  />
                </div>
              </div>
            </div>
          </FormSection>

          {/* ── SECTION 5: Questions ─────────────────────────────────────────── */}
          <FormSection
            title={isAr ? `الأسئلة (${form.questions.length})` : `Questions (${form.questions.length})`}
            icon={MessageSquare} defaultOpen accent="slate"
            badge={
              <button type="button" onClick={addQuestion} className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-[#0F4C81] bg-blue-50 hover:bg-blue-100 transition-colors border border-blue-200 me-2">
                <Plus className="w-3 h-3" /> {isAr ? "إضافة سؤال" : "Add Question"}
              </button>
            }
          >
            <div className="space-y-3">
              {form.questions.length === 0 && (
                <div className="text-center py-8 text-slate-400">
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p className="text-xs">{isAr ? "لا توجد أسئلة بعد. أضف سؤالاً." : "No questions yet. Click '+ Add Question'."}</p>
                </div>
              )}
              {form.questions.map((q, qi) => (
                <div key={q.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">
                      {isAr ? `س ${qi + 1}` : `Q${qi + 1}`}
                    </span>
                    <button onClick={() => removeQuestion(q.id)} className="text-slate-400 hover:text-red-500 transition-colors text-xs flex items-center gap-1">
                      <Trash2 className="w-3 h-3" /> {isAr ? "حذف" : "Remove"}
                    </button>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">{isAr ? "النوع" : "Type"}</label>
                      <select
                        value={q.type}
                        onChange={e => setQuestion(q.id, { type: e.target.value as SurveyQuestion["type"] })}
                        className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:border-[#0F4C81]"
                      >
                        {QType.map(t => <option key={t} value={t}>{QTypeLabels[t]}</option>)}
                      </select>
                    </div>
                    <div className="flex items-end pb-1">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" checked={q.required ?? false} onChange={e => setQuestion(q.id, { required: e.target.checked })} className="w-3.5 h-3.5 rounded accent-[#0F4C81]" />
                        <span className="text-xs text-slate-600">{isAr ? "إلزامي" : "Required"}</span>
                      </label>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">{isAr ? "نص (EN)" : "Text (EN)"}</label>
                      <textarea value={q.text} onChange={e => setQuestion(q.id, { text: e.target.value })} rows={2} className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-[#0F4C81] resize-none" />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">{isAr ? "نص (AR)" : "Text (AR)"}</label>
                      <textarea value={q.textAr ?? ""} onChange={e => setQuestion(q.id, { textAr: e.target.value })} rows={2} dir="rtl" className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:border-[#0F4C81] resize-none text-right" />
                    </div>
                  </div>
                  {q.type === "multiple_choice" && (
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1.5">{isAr ? "الخيارات" : "Options"}</label>
                      <div className="space-y-1.5">
                        {(q.options ?? []).map((opt, oi) => (
                          <div key={oi} className="flex gap-1.5 items-center">
                            <span className="text-[10px] font-bold text-slate-400 w-4 shrink-0">{String.fromCharCode(65 + oi)}</span>
                            <Input value={opt} onChange={e => setOption(q.id, oi, e.target.value)} className="h-7 text-xs flex-1 rounded-lg border-slate-200" placeholder={`Option ${oi + 1}`} />
                            <button onClick={() => removeOption(q.id, oi)} className="text-slate-400 hover:text-red-500 transition-colors"><X className="w-3.5 h-3.5" /></button>
                          </div>
                        ))}
                        <button onClick={() => addOption(q.id)} className="text-xs text-[#0F4C81] hover:underline flex items-center gap-1">
                          <Plus className="w-3 h-3" /> {isAr ? "+ خيار" : "+ Option"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </FormSection>

          {/* ── SECTION 6: Score Config (maturity only) ──────────────────────── */}
          {(form.framework === "maturity" || editing?.framework === "maturity") && (
            <FormSection
              title={isAr ? "إعدادات التسجيل والأوزان" : "Score Configuration"}
              icon={Settings2} accent="indigo"
              badge={<span className={`text-xs font-bold px-2 py-0.5 rounded-full me-2 ${totalWeight === 100 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>{isAr ? `مجموع: ${totalWeight}%` : `Total: ${totalWeight}%`}</span>}
            >
              <div className="space-y-4">
                {/* Domain Weights */}
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-3">
                    {isAr ? "أوزان المحاور (يجب أن يساوي المجموع 100%)" : "Domain Weights (must sum to 100%)"}
                  </label>
                  <div className="space-y-2">
                    {MATURITY_DOMAINS_CFG.map(d => {
                      const w = form.scoreConfig?.weights?.[d.key];
                      const pct = w !== undefined ? Math.round(w * 100) : d.defaultWeight;
                      return (
                        <div key={d.key} className="flex items-center gap-3">
                          <span className="text-xs text-slate-600 flex-1 min-w-0 truncate">{d.label}</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <Input type="number" min={0} max={100} value={pct} onChange={e => setScoreWeight(d.key, Number(e.target.value))} className="h-7 w-16 text-xs text-center rounded-lg border-slate-200" />
                            <span className="text-xs text-slate-400 w-4">%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                {/* Domain Recommendations */}
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide block mb-3">
                    {isAr ? "التوصيات حسب المحور" : "Domain Recommendations"}
                  </label>
                  <div className="space-y-2">
                    {MATURITY_DOMAINS_CFG.map(d => {
                      const isOpen = openDomains.includes(d.key);
                      return (
                        <div key={d.key} className="border border-slate-200 rounded-xl overflow-hidden">
                          <button onClick={() => toggleDomain(d.key)} className="w-full flex items-center justify-between px-3 py-2.5 bg-slate-50 hover:bg-slate-100 transition-colors">
                            <span className="text-xs font-semibold text-slate-700">{d.label}</span>
                            {isOpen ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                          </button>
                          <AnimatePresence>
                            {isOpen && (
                              <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                                <div className="p-3 space-y-2 bg-white">
                                  {REC_TIERS.map(tier => (
                                    <div key={tier.key} className="space-y-1">
                                      <span className={`text-[10px] font-bold uppercase ${tier.color}`}>{tier.label}</span>
                                      <div className="grid grid-cols-2 gap-2">
                                        <textarea rows={2} placeholder="EN recommendation..." value={form.scoreConfig?.recommendations?.[d.key]?.[tier.key as "low" | "medium" | "high"] ?? ""} onChange={e => setScoreRec(d.key, tier.key, false, e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2 py-1 resize-none focus:outline-none focus:border-indigo-400" />
                                        <textarea rows={2} placeholder="التوصية بالعربية..." dir="rtl" value={form.scoreConfig?.recommendations?.[d.key]?.[`${tier.key}Ar` as "lowAr" | "mediumAr" | "highAr"] ?? ""} onChange={e => setScoreRec(d.key, tier.key, true, e.target.value)} className="text-xs border border-slate-200 rounded-lg px-2 py-1 resize-none focus:outline-none focus:border-indigo-400 text-right" />
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </FormSection>
          )}

          {/* ── Version History (edit mode only) ─────────────────────────────── */}
          {isEdit && (
            <FormSection title={isAr ? "سجل الإصدارات" : "Version History"} icon={History} accent="slate">
              <div>
                {!showHistory ? (
                  <button onClick={() => setShowHistory(true)} className="text-xs text-[#0F4C81] hover:underline flex items-center gap-1">
                    <History className="w-3.5 h-3.5" /> {isAr ? "تحميل السجل" : "Load history"}
                  </button>
                ) : !history ? (
                  <div className="flex items-center gap-2 py-2"><Loader2 className="w-4 h-4 animate-spin text-slate-400" /><span className="text-xs text-slate-400">{isAr ? "جارٍ التحميل..." : "Loading..."}</span></div>
                ) : (
                  <>
                    {history.submissions.length > 0 && (
                      <div className="mb-3">
                        <p className="text-[10px] font-semibold text-slate-400 uppercase mb-2">{isAr ? `${history.submissions.length} ردًا` : `${history.submissions.length} submissions`}</p>
                        <div className="space-y-1">
                          {history.submissions.slice(0, 5).map((sub: any) => (
                            <div key={sub.id} className="flex items-center gap-2 text-xs py-1 border-b border-slate-100">
                              <Users className="w-3 h-3 text-slate-400" />
                              <span className="text-slate-500 flex-1">{sub.userId ? sub.userId.slice(0, 12) + "…" : (isAr ? "مجهول" : "Anonymous")}</span>
                              <span className="text-[10px] text-slate-400">{new Date(sub.submittedAt).toLocaleDateString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {history.versions.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase mb-2">{isAr ? "إصدارات سابقة" : "Previous versions"}</p>
                        <div className="space-y-1">
                          {history.versions.map((v: any) => (
                            <div key={v.id} className="flex items-center gap-2 text-xs py-1 border-b border-slate-100">
                              <span className="text-[10px] font-bold text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded">v{v.version}</span>
                              <span className="text-xs text-slate-500 flex-1">{isAr ? "حُفظ بواسطة" : "Saved by"} <span className="font-mono text-[10px] text-slate-400">{v.createdBy.slice(0, 12)}…</span></span>
                              <span className="text-[10px] text-slate-400">{new Date(v.createdAt).toLocaleDateString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {history.submissions.length === 0 && history.versions.length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-4">{isAr ? "لا يوجد سجل حتى الآن" : "No history yet"}</p>
                    )}
                  </>
                )}
              </div>
            </FormSection>
          )}

          <div className="h-8" />
        </div>
      </motion.div>
    </>
  );
}
