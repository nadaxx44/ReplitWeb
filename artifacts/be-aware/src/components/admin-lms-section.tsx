import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { api, LmsCourse, LmsQuizQuestion, LmsUserProgress, LmsAssignment, LmsAdminUser, LmsCourseEnrollee, LmsEnrollmentStats, LmsLearnerRecord, LmsAccessRevocation } from "@/lib/api";
import {
  Plus, Pencil, Trash2, ChevronDown, ChevronUp,
  Eye, EyeOff, GraduationCap, Target, Users, CheckCircle2,
  X, Loader2, BookOpen, Clock, RefreshCw, Mail, Award, Send, UserCheck, UserPlus, Search, Check, ShieldOff,
  Lock, ExternalLink, Filter,
} from "lucide-react";

interface Props { isAr: boolean; onNavigate?: (tab: string) => void }

const BLANK_COURSE: Partial<LmsCourse> = {
  titleEn: "", titleAr: "", descEn: "", descAr: "",
  thumbnailUrl: "", videoUrl: "", videoProvider: "youtube",
  completionMode: "video_quiz", quizEnabled: true, certificateEnabled: true,
  passingScore: 75, maxAttempts: 3, estimatedMinutes: 30,
  category: "awareness", audience: "general", framework: "",
  tags: [], tagsAr: [], isPublished: false, sortOrder: 0,
  isPaid: false, price: 0, currency: "sar", postCourseSurveyId: null,
};

const BLANK_QUESTION: Omit<LmsQuizQuestion, "id" | "courseId"> = {
  questionEn: "", questionAr: "",
  options: [
    { en: "", ar: "" }, { en: "", ar: "" }, { en: "", ar: "" }, { en: "", ar: "" },
  ],
  correctIndex: 0, sortOrder: 0,
};

function QuestionRow({ q, isAr, onDelete }: { q: LmsQuizQuestion; isAr: boolean; onDelete: () => void }) {
  const text = isAr && q.questionAr ? q.questionAr : q.questionEn;
  return (
    <div className="flex items-start justify-between gap-3 py-3 border-b last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium line-clamp-2">{text}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {q.options.length} {isAr ? "خيارات" : "options"} — {isAr ? "الصحيح:" : "Correct:"} {String.fromCharCode(65 + q.correctIndex!)}
        </p>
      </div>
      <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors shrink-0">
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function AddQuestionForm({
  courseId, isAr, onDone,
}: { courseId: number; isAr: boolean; onDone: () => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState<Omit<LmsQuizQuestion, "id" | "courseId">>(BLANK_QUESTION);

  const mut = useMutation({
    mutationFn: () => api.createLmsQuestion(courseId, form),
    onSuccess: () => {
      toast({ title: isAr ? "تمت إضافة السؤال" : "Question added" });
      qc.invalidateQueries({ queryKey: ["lms-admin-questions", courseId] });
      onDone();
    },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const setOpt = (i: number, lang: "en" | "ar", val: string) => {
    setForm(f => ({ ...f, options: f.options.map((o, idx) => idx === i ? { ...o, [lang]: val } : o) }));
  };

  return (
    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4 mt-4">
      <h4 className="font-semibold text-sm">{isAr ? "إضافة سؤال جديد" : "Add New Question"}</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Question (EN)</label>
          <Input value={form.questionEn} onChange={e => setForm(f => ({ ...f, questionEn: e.target.value }))} placeholder="Question in English" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">السؤال (AR)</label>
          <Input value={form.questionAr} onChange={e => setForm(f => ({ ...f, questionAr: e.target.value }))} placeholder="السؤال بالعربية" dir="rtl" />
        </div>
      </div>
      {form.options.map((opt, i) => (
        <div key={i} className="grid grid-cols-2 gap-2 items-center">
          <Input value={opt.en} onChange={e => setOpt(i, "en", e.target.value)} placeholder={`Option ${String.fromCharCode(65 + i)} (EN)`} className="text-sm" />
          <Input value={opt.ar} onChange={e => setOpt(i, "ar", e.target.value)} placeholder={`الخيار ${String.fromCharCode(65 + i)} (AR)`} className="text-sm" dir="rtl" />
        </div>
      ))}
      <div className="flex items-center gap-3">
        <label className="text-xs font-medium text-muted-foreground whitespace-nowrap">{isAr ? "الإجابة الصحيحة:" : "Correct answer:"}</label>
        <select
          value={form.correctIndex}
          onChange={e => setForm(f => ({ ...f, correctIndex: parseInt(e.target.value) }))}
          className="border rounded-lg px-3 py-1.5 text-sm bg-background"
        >
          {form.options.map((_, i) => (
            <option key={i} value={i}>{String.fromCharCode(65 + i)}</option>
          ))}
        </select>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => mut.mutate()} disabled={mut.isPending || !form.questionEn} className="rounded-full flex items-center gap-1.5">
          {mut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {isAr ? "إضافة" : "Add"}
        </Button>
        <Button size="sm" variant="outline" onClick={onDone} className="rounded-full">{isAr ? "إلغاء" : "Cancel"}</Button>
      </div>
    </div>
  );
}

function CourseModal({
  isAr, initial, onClose, onSaved, onNavigate,
}: { isAr: boolean; initial: Partial<LmsCourse>; onClose: () => void; onSaved: () => void; onNavigate?: (tab: string) => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState<Partial<LmsCourse>>(initial);
  const isEdit = !!initial.id;
  const isHubSynced = !!initial.hubContentId;

  const mut = useMutation({
    mutationFn: () => isEdit ? api.updateLmsCourse(initial.id!, form) : api.createLmsCourse(form),
    onSuccess: () => {
      toast({ title: isAr ? (isEdit ? "تم التحديث" : "تمت الإضافة") : (isEdit ? "Updated" : "Created") });
      qc.invalidateQueries({ queryKey: ["lms-admin-courses"] });
      qc.invalidateQueries({ queryKey: ["lms-courses"] });
      onSaved();
      onClose();
    },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const set = (k: keyof LmsCourse, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  const { data: adminSurveys = [] } = useQuery({
    queryKey: ["admin-surveys-list"],
    queryFn: () => api.getAdminSurveys(),
    staleTime: 60 * 1000,
  });
  const publishedSurveys = (adminSurveys as any[]).filter(s => s.isPublished);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl my-4">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b">
          <h3 className="font-bold text-lg">{isAr ? (isEdit ? "تعديل الدورة" : "إضافة دورة جديدة") : (isEdit ? "Edit Course" : "New Course")}</h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-muted transition-colors"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {isHubSynced && (
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4">
              <Lock className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-amber-800">
                  {isAr ? "هذا المحتوى مُدار عبر LMS Content" : "This content is managed via LMS Content"}
                </p>
                <p className="text-xs text-amber-700 mt-0.5">
                  {isAr ? "العنوان والوصف للقراءة فقط هنا. قم بتعديلهما من قسم LMS Content." : "Title and description are read-only here. Edit them in LMS Content."}
                </p>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => { onClose(); onNavigate("lms-hub"); }}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-900 underline underline-offset-2 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    {isAr ? "الذهاب إلى LMS Content" : "Go to LMS Content"}
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Title (EN) * {isHubSynced && <span className="inline-flex items-center gap-0.5 text-amber-600"><Lock className="w-2.5 h-2.5" /> read-only</span>}
              </label>
              {isHubSynced ? (
                <div className="px-3 py-2 rounded-lg bg-amber-50/60 border border-amber-200 text-sm text-slate-700 min-h-[38px]">{form.titleEn || "—"}</div>
              ) : (
                <Input value={form.titleEn ?? ""} onChange={e => set("titleEn", e.target.value)} placeholder="Course title" />
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                العنوان (AR) {isHubSynced && <span className="inline-flex items-center gap-0.5 text-amber-600"><Lock className="w-2.5 h-2.5" /> للقراءة فقط</span>}
              </label>
              {isHubSynced ? (
                <div className="px-3 py-2 rounded-lg bg-amber-50/60 border border-amber-200 text-sm text-slate-700 min-h-[38px]" dir="rtl">{form.titleAr || "—"}</div>
              ) : (
                <Input value={form.titleAr ?? ""} onChange={e => set("titleAr", e.target.value)} placeholder="عنوان الدورة" dir="rtl" />
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                Description (EN) {isHubSynced && <span className="inline-flex items-center gap-0.5 text-amber-600"><Lock className="w-2.5 h-2.5" /> read-only</span>}
              </label>
              {isHubSynced ? (
                <div className="px-3 py-2 rounded-lg bg-amber-50/60 border border-amber-200 text-sm text-slate-700 min-h-[38px]">{form.descEn || "—"}</div>
              ) : (
                <Input value={form.descEn ?? ""} onChange={e => set("descEn", e.target.value)} placeholder="Short description" />
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">
                الوصف (AR) {isHubSynced && <span className="inline-flex items-center gap-0.5 text-amber-600"><Lock className="w-2.5 h-2.5" /> للقراءة فقط</span>}
              </label>
              {isHubSynced ? (
                <div className="px-3 py-2 rounded-lg bg-amber-50/60 border border-amber-200 text-sm text-slate-700 min-h-[38px]" dir="rtl">{form.descAr || "—"}</div>
              ) : (
                <Input value={form.descAr ?? ""} onChange={e => set("descAr", e.target.value)} placeholder="وصف مختصر" dir="rtl" />
              )}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Video URL (YouTube link or direct URL)</label>
            <Input value={form.videoUrl ?? ""} onChange={e => set("videoUrl", e.target.value)} placeholder="https://youtube.com/watch?v=..." />
          </div>
          {/* Completion Mode */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-3">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Completion Settings</p>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Completion Mode</label>
              <select
                value={form.completionMode ?? "video_quiz"}
                onChange={e => set("completionMode", e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-background"
              >
                <option value="video_only">Video Only — Watch video → Complete → Certificate</option>
                <option value="video_quiz">Video + Quiz — Watch video → Pass quiz → Certificate</option>
                <option value="multi_module">Multi-Module — Modules + optional final quiz → Certificate</option>
              </select>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.quizEnabled ?? true}
                  onChange={e => set("quizEnabled", e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span className="text-sm font-medium">Quiz Required</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={form.certificateEnabled ?? true}
                  onChange={e => set("certificateEnabled", e.target.checked)}
                  className="w-4 h-4 rounded accent-primary"
                />
                <span className="text-sm font-medium">Issue Certificate</span>
              </label>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Passing Score (%) <span className="text-slate-400">default 75</span></label>
              <Input type="number" min={0} max={100} value={form.passingScore ?? 75} onChange={e => set("passingScore", parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Max Attempts</label>
              <Input type="number" min={1} value={form.maxAttempts ?? 3} onChange={e => set("maxAttempts", parseInt(e.target.value))} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Est. Minutes</label>
              <Input type="number" min={1} value={form.estimatedMinutes ?? 30} onChange={e => set("estimatedMinutes", parseInt(e.target.value))} />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Category / Type</label>
              <select value={form.category ?? "awareness"} onChange={e => set("category", e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm bg-background">
                {["awareness", "phishing", "password security", "mfa", "data protection", "incident response", "cloud security", "compliance", "training"].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Audience</label>
              <select value={form.audience ?? "general"} onChange={e => set("audience", e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm bg-background">
                {["general", "employees", "management", "grc", "technical"].map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Sort Order</label>
              <Input type="number" min={0} value={form.sortOrder ?? 0} onChange={e => set("sortOrder", parseInt(e.target.value))} />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Framework <span className="text-slate-400">(e.g. NCA, ISO 27001, NIST)</span></label>
              <Input value={form.framework ?? ""} onChange={e => set("framework", e.target.value)} placeholder="NCA ECC, ISO 27001..." />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Tags <span className="text-slate-400">(comma-separated)</span></label>
              <Input
                value={(form.tags ?? []).join(", ")}
                onChange={e => set("tags", e.target.value.split(",").map(t => t.trim()).filter(Boolean))}
                placeholder="phishing, email, social engineering"
              />
            </div>
          </div>
          {/* Pricing */}
          <div className="border rounded-xl p-4 bg-slate-50 space-y-3">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="isPaid"
                checked={form.isPaid ?? false}
                onChange={e => set("isPaid", e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <label htmlFor="isPaid" className="text-sm font-semibold text-slate-700">
                {isAr ? "دورة مدفوعة" : "Paid Course (requires payment to access)"}
              </label>
            </div>
            {form.isPaid && (
              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">
                    {isAr ? "السعر (بالهللة / أصغر وحدة)" : "Price (in smallest unit, e.g. halalat for SAR)"}
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={form.price ?? 0}
                    onChange={e => set("price", parseInt(e.target.value) || 0)}
                    placeholder="e.g. 9900 = 99 SAR"
                  />
                  <p className="text-xs text-slate-400 mt-1">
                    = {((form.price ?? 0) / 100).toFixed(2)} {(form.currency ?? "SAR").toUpperCase()}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Currency</label>
                  <select
                    value={form.currency ?? "sar"}
                    onChange={e => set("currency", e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm bg-background"
                  >
                    <option value="sar">SAR — Saudi Riyal (ر.س)</option>
                    <option value="usd">USD — US Dollar ($)</option>
                    <option value="aed">AED — UAE Dirham (د.إ)</option>
                  </select>
                </div>
              </div>
            )}
          </div>
          {/* Post-Course Survey */}
          <div className="border rounded-xl p-4 bg-slate-50 space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              {isAr ? "استبيان ما بعد الدورة" : "Post-Course Survey"}
            </p>
            <select
              value={form.postCourseSurveyId ?? ""}
              onChange={e => set("postCourseSurveyId", e.target.value ? parseInt(e.target.value) : null)}
              className="w-full border rounded-lg px-3 py-2 text-sm bg-background"
            >
              <option value="">{isAr ? "— بدون استبيان —" : "— No survey —"}</option>
              {publishedSurveys.map((s: any) => (
                <option key={s.id} value={s.id}>
                  {s.titleEn || s.titleAr || `Survey #${s.id}`}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-400">
              {isAr ? "سيظهر الاستبيان للمتعلمين بعد إتمام الدورة" : "Shown to learners after they complete the course"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" id="published" checked={form.isPublished ?? false} onChange={e => set("isPublished", e.target.checked)} className="w-4 h-4 rounded" />
            <label htmlFor="published" className="text-sm font-medium">{isAr ? "نشر الدورة" : "Published (visible to users)"}</label>
          </div>
        </div>
        <div className="px-6 pb-6 pt-4 border-t flex gap-3">
          <Button onClick={() => mut.mutate()} disabled={mut.isPending || !form.titleEn} className="rounded-full flex items-center gap-2">
            {mut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {isAr ? (isEdit ? "حفظ" : "إضافة") : (isEdit ? "Save" : "Create")}
          </Button>
          <Button variant="outline" onClick={onClose} className="rounded-full">{isAr ? "إلغاء" : "Cancel"}</Button>
        </div>
      </div>
    </div>
  );
}

function CourseCard({ course, isAr, onEdit, enrollCount }: { course: LmsCourse; isAr: boolean; onEdit: () => void; enrollCount?: number }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [expanded, setExpanded] = useState(false);
  const [showAddQ, setShowAddQ] = useState(false);
  const [showEnroll, setShowEnroll] = useState(false);

  const { data: questions = [] } = useQuery({
    queryKey: ["lms-admin-questions", course.id],
    queryFn: () => api.getLmsAdminQuestions(course.id),
    enabled: expanded,
    staleTime: 60 * 1000,
  });

  const { data: completions = [] } = useQuery<LmsUserProgress[]>({
    queryKey: ["lms-admin-completions", course.id],
    queryFn: () => api.getLmsAdminCompletions(course.id),
    enabled: expanded,
    staleTime: 60 * 1000,
  });

  const publishMut = useMutation({
    mutationFn: (v: boolean) => api.toggleLmsCoursePublish(course.id, v),
    onSuccess: () => {
      toast({ title: isAr ? "تم التحديث" : "Updated" });
      qc.invalidateQueries({ queryKey: ["lms-admin-courses"] });
      qc.invalidateQueries({ queryKey: ["lms-courses"] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: () => api.deleteLmsCourse(course.id),
    onSuccess: () => {
      toast({ title: isAr ? "تم الحذف" : "Deleted" });
      qc.invalidateQueries({ queryKey: ["lms-admin-courses"] });
      qc.invalidateQueries({ queryKey: ["lms-courses"] });
    },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const deleteQMut = useMutation({
    mutationFn: (qid: number) => api.deleteLmsQuestion(qid),
    onSuccess: () => {
      toast({ title: isAr ? "تم الحذف" : "Deleted" });
      qc.invalidateQueries({ queryKey: ["lms-admin-questions", course.id] });
    },
  });

  const title = isAr && course.titleAr ? course.titleAr : course.titleEn;

  return (
    <>
    <Card className="border-border overflow-hidden">
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-base line-clamp-1">{title}</h3>
                <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{course.estimatedMinutes}m</span>
                  {course.quizEnabled && <span className="flex items-center gap-1"><Target className="w-3 h-3" />{course.passingScore}%</span>}
                  <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{course.questionCount ?? 0} Q</span>
                  <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-green-500" />{course.completionCount ?? 0} {isAr ? "اكتمال" : "completions"}</span>
                  <span className={`px-2 py-0.5 rounded-full font-medium text-xs ${
                    course.completionMode === "video_only" ? "bg-teal-50 text-teal-700" :
                    course.completionMode === "multi_module" ? "bg-violet-50 text-violet-700" :
                    "bg-blue-50 text-blue-700"
                  }`}>
                    {course.completionMode === "video_only" ? "Video Only" :
                     course.completionMode === "multi_module" ? "Multi-Module" : "Video + Quiz"}
                  </span>
                  {course.certificateEnabled && <span className="text-amber-600">🏅 Cert</span>}
                  <span className={`px-2 py-0.5 rounded-full font-medium text-xs ${
                    course.lmsContentType === "training_course"
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-100"
                      : "bg-slate-50 text-slate-500 border border-slate-200"
                  }`}>
                    {course.lmsContentType === "training_course"
                      ? (isAr ? "دورة تدريبية" : "Training Course")
                      : (isAr ? "محتوى عام" : "General")}
                  </span>
                  {course.hubContentId != null && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium text-xs bg-amber-50 text-amber-700 border border-amber-200">
                      <Lock className="w-2.5 h-2.5" />
                      {isAr ? "دورة من المحتوى" : "Hub-based Course"}
                    </span>
                  )}
                  {!course.isAssignable && (
                    <span className="px-2 py-0.5 rounded-full font-medium text-xs bg-red-50 text-red-600 border border-red-100">
                      {isAr ? "غير قابل للتعيين" : "Not Assignable"}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                <button
                  onClick={() => setShowEnroll(e => !e)}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-colors ${showEnroll ? "bg-emerald-600 text-white" : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"}`}
                  title={isAr ? "المسجّلون" : "Enrolled Learners"}
                >
                  <UserCheck className="w-3 h-3" />
                  {isAr ? "المسجّلون" : "Learners"}
                  {enrollCount !== undefined && enrollCount > 0 && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${showEnroll ? "bg-white/20 text-white" : "bg-emerald-600 text-white"}`}>
                      {enrollCount}
                    </span>
                  )}
                  {showEnroll ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
                <button
                  onClick={() => publishMut.mutate(!course.isPublished)}
                  disabled={publishMut.isPending}
                  title={course.isPublished ? "Unpublish" : "Publish"}
                  className={`p-1.5 rounded-lg transition-colors ${course.isPublished ? "text-green-600 bg-green-50 hover:bg-green-100" : "text-slate-400 bg-slate-50 hover:bg-slate-100"}`}
                >
                  {course.isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => { if (confirm(isAr ? "هل أنت متأكد؟" : "Delete this course?")) deleteMut.mutate(); }} className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setExpanded(e => !e)} className="p-1.5 rounded-lg hover:bg-muted text-slate-500 transition-colors">
                  {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {expanded && (
          <div className="mt-5 pt-4 border-t space-y-4">
            {/* Questions */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                  {isAr ? "أسئلة الاختبار" : "Quiz Questions"} ({questions.length})
                </h4>
                <Button size="sm" variant="outline" onClick={() => setShowAddQ(true)} className="rounded-full flex items-center gap-1.5 text-xs">
                  <Plus className="w-3 h-3" />
                  {isAr ? "إضافة" : "Add"}
                </Button>
              </div>
              {questions.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">{isAr ? "لا توجد أسئلة بعد" : "No questions yet"}</p>
              ) : (
                <div>
                  {questions.map(q => (
                    <QuestionRow key={q.id} q={q} isAr={isAr} onDelete={() => deleteQMut.mutate(q.id)} />
                  ))}
                </div>
              )}
              {showAddQ && (
                <AddQuestionForm courseId={course.id} isAr={isAr} onDone={() => setShowAddQ(false)} />
              )}
            </div>

            {/* Completions */}
            <div>
              <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide mb-2">
                {isAr ? "الإكمالات" : "Completions"} ({completions.length})
              </h4>
              {completions.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">{isAr ? "لا توجد إكمالات بعد" : "No completions yet"}</p>
              ) : (
                <div className="space-y-2">
                  {completions.slice(0, 5).map((c) => (
                    <div key={c.id} className="flex items-center justify-between text-xs bg-green-50 border border-green-100 rounded-xl px-3 py-2">
                      <span className="font-mono text-slate-600">{c.userId.slice(0, 20)}…</span>
                      <div className="flex items-center gap-3">
                        <span className="text-green-600 font-semibold">{c.lastScore}%</span>
                        <span className="text-muted-foreground">{c.completedAt ? new Date(c.completedAt).toLocaleDateString() : "—"}</span>
                      </div>
                    </div>
                  ))}
                  {completions.length > 5 && (
                    <p className="text-xs text-muted-foreground">+{completions.length - 5} {isAr ? "آخرين" : "more"}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
    <AnimatePresence>
      {showEnroll && (
        <motion.div
          initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }} className="overflow-hidden"
        >
          <LmsEnrollmentPanel courseId={course.id} isAr={isAr} />
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}

// ── LMS Enrollment Panel ──────────────────────────────────────────────────────
function LmsEnrollmentPanel({ courseId, isAr }: { courseId: number; isAr: boolean }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [assignMode, setAssignMode] = useState<"picker" | "email">("picker");
  const [search, setSearch] = useState("");
  const [confirmUserId, setConfirmUserId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [assignNotes, setAssignNotes] = useState("");
  const [emailInput, setEmailInput] = useState("");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["lms-enrollments", courseId],
    queryFn: () => api.getLmsCourseEnrollments(courseId),
    staleTime: 30_000,
  });

  const { data: clerkUsers = [], isLoading: usersLoading } = useQuery<LmsAdminUser[]>({
    queryKey: ["lms-admin-users"],
    queryFn: () => api.getLmsAdminUsers(),
    enabled: showAssignForm && assignMode === "picker",
    staleTime: 5 * 60_000,
  });

  const enrollees: LmsCourseEnrollee[] = data?.enrollees ?? [];
  const stats: LmsEnrollmentStats | undefined = data?.stats;

  const enrolledIds = useMemo(() => new Set(enrollees.map(e => e.userId)), [enrollees]);

  const filteredUsers = useMemo(() => {
    const q = search.toLowerCase().trim();
    return clerkUsers.filter(u =>
      !enrolledIds.has(u.id) &&
      (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    );
  }, [clerkUsers, search, enrolledIds]);

  const assignMut = useMutation({
    mutationFn: (emails: string[]) => api.assignUsersToLmsCourse(courseId, emails, assignNotes),
    onSuccess: (result) => {
      refetch();
      qc.invalidateQueries({ queryKey: ["lms-enrollment-stats"] });
      const created = result.created.length;
      const errCount = result.errors.length;
      toast({
        title: created > 0
          ? (isAr ? `تمت إضافة ${created} مستخدم` : `${created} user(s) enrolled`)
          : (isAr ? "لم يتم إضافة أي مستخدم" : "No users enrolled"),
        description: errCount > 0
          ? (isAr ? `${errCount} أخطاء` : `${errCount} error(s): ${result.errors.map(e => e.email).join(", ")}`)
          : undefined,
        variant: errCount > 0 && created === 0 ? "destructive" : "default",
      });
      setSelectedIds(new Set());
      setEmailInput("");
      setAssignNotes("");
      setShowAssignForm(false);
    },
    onError: (e: Error) => toast({ title: e.message, variant: "destructive" }),
  });

  const removeMut = useMutation({
    mutationFn: (userId: string) => api.removeLmsCourseEnrollment(courseId, userId),
    onSuccess: () => {
      refetch();
      setConfirmUserId(null);
      qc.invalidateQueries({ queryKey: ["lms-enrollment-stats"] });
      qc.invalidateQueries({ queryKey: ["lms-all-learners"] });
      toast({ title: isAr ? "تم إلغاء تسجيل المتعلم" : "Learner unenrolled from course" });
    },
    onError: () => toast({ title: isAr ? "فشل إلغاء التسجيل" : "Failed to unenroll learner", variant: "destructive" }),
  });

  const revokeMut = useMutation({
    mutationFn: ({ userId, paymentId }: { userId: string; paymentId?: number }) =>
      api.revokeLmsCourseAccess(courseId, userId, paymentId),
    onSuccess: () => {
      refetch();
      qc.invalidateQueries({ queryKey: ["lms-all-learners"] });
      toast({ title: isAr ? "تم إلغاء وصول المتعلم للدورة" : "Course access revoked — payment record preserved" });
    },
    onError: () => toast({ title: isAr ? "فشل إلغاء الوصول" : "Failed to revoke access", variant: "destructive" }),
  });

  const restoreMut = useMutation({
    mutationFn: (userId: string) => api.restoreLmsCourseAccess(courseId, userId),
    onSuccess: () => {
      refetch();
      qc.invalidateQueries({ queryKey: ["lms-all-learners"] });
      toast({ title: isAr ? "تم استعادة وصول المتعلم" : "Course access restored" });
    },
    onError: () => toast({ title: isAr ? "فشل استعادة الوصول" : "Failed to restore access", variant: "destructive" }),
  });

  function handlePickerAssign() {
    const emails = clerkUsers
      .filter(u => selectedIds.has(u.id))
      .map(u => u.email)
      .filter(Boolean);
    if (!emails.length) {
      toast({ title: isAr ? "اختر مستخدماً واحداً على الأقل" : "Select at least one user", variant: "destructive" });
      return;
    }
    assignMut.mutate(emails);
  }

  function handleEmailAssign() {
    const emails = emailInput.split(/[\n,;]+/).map(e => e.trim().toLowerCase()).filter(e => e.includes("@"));
    if (!emails.length) {
      toast({ title: isAr ? "أدخل بريد إلكتروني واحداً على الأقل" : "Enter at least one email", variant: "destructive" });
      return;
    }
    assignMut.mutate(emails);
  }

  function toggleUser(id: string) {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const sourceColor: Record<string, string> = {
    assigned: "bg-blue-100 text-blue-700",
    paid: "bg-emerald-100 text-emerald-700",
    self: "bg-slate-100 text-slate-600",
    refunded: "bg-rose-100 text-rose-700",
  };

  return (
    <div className="border border-t-0 border-border rounded-b-xl bg-slate-50/50 p-4 space-y-3">

      {/* Stats row */}
      <div className="flex flex-wrap gap-2 text-xs items-center">
        <span className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 font-semibold text-slate-700">
          {isAr ? "الكل:" : "Total:"} <span className="text-primary">{stats?.total ?? 0}</span>
        </span>
        <span className="bg-blue-50 border border-blue-100 rounded-lg px-2.5 py-1 font-semibold text-blue-700">
          {isAr ? "مُعيَّن:" : "Assigned:"} {stats?.assigned ?? 0}
        </span>
        <span className="bg-emerald-50 border border-emerald-100 rounded-lg px-2.5 py-1 font-semibold text-emerald-700">
          {isAr ? "مدفوع:" : "Paid:"} {stats?.paid ?? 0}
        </span>
        <span className="bg-violet-50 border border-violet-100 rounded-lg px-2.5 py-1 font-semibold text-violet-700">
          {isAr ? "مكتمل:" : "Completed:"} {stats?.completed ?? 0}
        </span>
        <button
          onClick={() => { setShowAssignForm(v => !v); setSelectedIds(new Set()); setSearch(""); }}
          className="ms-auto flex items-center gap-1 px-2.5 py-1 bg-primary text-white rounded-lg text-xs font-semibold hover:bg-primary/90 transition-colors"
        >
          <UserPlus className="w-3 h-3" /> {isAr ? "إضافة مستخدمين" : "Assign Users"}
        </button>
      </div>

      {/* Assign form */}
      {showAssignForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5">
          {/* Mode toggle */}
          <div className="flex gap-1 bg-slate-100 rounded-lg p-0.5 w-fit">
            <button
              onClick={() => setAssignMode("picker")}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${assignMode === "picker" ? "bg-white text-primary shadow-sm" : "text-slate-500"}`}
            >
              <Users className="w-3 h-3 inline me-1" />
              {isAr ? "اختر من القائمة" : "Pick from list"}
            </button>
            <button
              onClick={() => setAssignMode("email")}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${assignMode === "email" ? "bg-white text-primary shadow-sm" : "text-slate-500"}`}
            >
              <Mail className="w-3 h-3 inline me-1" />
              {isAr ? "أدخل بالبريد" : "Enter by email"}
            </button>
          </div>

          {assignMode === "picker" ? (
            <>
              {/* Search box */}
              <div className="relative">
                <Search className="absolute start-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                <Input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={isAr ? "بحث بالاسم أو البريد..." : "Search by name or email..."}
                  className="ps-7 text-xs rounded-lg h-8"
                />
              </div>

              {/* User list */}
              {usersLoading ? (
                <div className="flex justify-center py-4"><Loader2 className="w-4 h-4 animate-spin text-slate-400" /></div>
              ) : filteredUsers.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-3 italic">
                  {clerkUsers.length === 0
                    ? (isAr ? "لا يوجد مستخدمون في النظام بعد" : "No users in the system yet")
                    : (isAr ? "جميع المستخدمين مسجّلون بالفعل أو لا يوجد تطابق" : "All users are already enrolled or no match found")}
                </p>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-1 border border-slate-100 rounded-lg p-1">
                  {filteredUsers.map(u => {
                    const checked = selectedIds.has(u.id);
                    return (
                      <button
                        key={u.id}
                        onClick={() => toggleUser(u.id)}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left transition-colors ${checked ? "bg-primary/10 border border-primary/20" : "hover:bg-slate-50 border border-transparent"}`}
                      >
                        <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${checked ? "border-primary bg-primary" : "border-slate-300"}`}>
                          {checked && <Check className="w-2.5 h-2.5 text-white" />}
                        </div>
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">
                          {u.name[0]?.toUpperCase() ?? "?"}
                        </div>
                        <div className="min-w-0 flex-1 text-start">
                          <p className="text-xs font-semibold text-slate-800 truncate">{u.name}</p>
                          <p className="text-[10px] text-slate-400 truncate">{u.email}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedIds.size > 0 && (
                <p className="text-xs text-primary font-semibold">
                  {isAr ? `تم اختيار ${selectedIds.size} مستخدم(ين)` : `${selectedIds.size} user(s) selected`}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="text-xs font-semibold text-slate-700">{isAr ? "أضف مستخدمين بالبريد الإلكتروني:" : "Add users by email:"}</p>
              <textarea
                value={emailInput}
                onChange={e => setEmailInput(e.target.value)}
                placeholder={"user@example.com\nuser2@example.com"}
                rows={3}
                className="w-full text-xs rounded-lg border border-slate-200 px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
            </>
          )}

          <Input
            value={assignNotes}
            onChange={e => setAssignNotes(e.target.value)}
            placeholder={isAr ? "ملاحظات (اختياري)" : "Notes (optional)"}
            className="rounded-lg text-xs"
          />

          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={assignMode === "picker" ? handlePickerAssign : handleEmailAssign}
              disabled={assignMut.isPending || (assignMode === "picker" && selectedIds.size === 0)}
              className="rounded-lg text-xs"
            >
              {assignMut.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : (isAr ? "تسجيل" : "Enroll")}
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setShowAssignForm(false); setSelectedIds(new Set()); }} className="rounded-lg text-xs border-slate-200">
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
          </div>
        </div>
      )}

      {/* Enrollees list */}
      {isLoading ? (
        <div className="flex justify-center py-4"><Loader2 className="w-4 h-4 animate-spin text-slate-400" /></div>
      ) : enrollees.length === 0 ? (
        <div className="text-center py-5 space-y-1">
          <Users className="w-7 h-7 mx-auto text-slate-300" />
          <p className="text-xs text-slate-400">{isAr ? "لا يوجد مسجّلون بعد" : "No learners enrolled yet"}</p>
          <p className="text-[10px] text-slate-300">{isAr ? "انقر على \"إضافة مستخدمين\" لتسجيل المتعلمين" : "Click \"Assign Users\" to enroll learners"}</p>
        </div>
      ) : (
        <div className="space-y-1 max-h-56 overflow-y-auto">
          {enrollees.map(e => (
            <div key={e.userId} className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 border border-slate-100 hover:border-slate-200 transition-colors">
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">
                {e.name[0]?.toUpperCase() ?? "?"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 truncate">{e.name}</p>
                <p className="text-[10px] text-slate-400 truncate flex items-center gap-1">
                  <Mail className="w-2.5 h-2.5" />{e.email || "—"}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${sourceColor[e.source] ?? "bg-slate-100 text-slate-600"}`}>
                  {e.source === "assigned" ? (isAr ? "معيّن" : "Assigned") : e.source === "paid" ? (isAr ? "مدفوع" : "Paid") : e.source === "refunded" ? (isAr ? "مُسترد" : "Refunded") : (isAr ? "ذاتي" : "Self")}
                </span>
                {e.passed && (
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-green-100 text-green-700">
                    {isAr ? "مكتمل" : "Done"}
                  </span>
                )}
                {(e.videoProgress ?? 0) > 0 && !e.passed && (
                  <span className="text-[10px] text-slate-400">{e.videoProgress}%</span>
                )}
              </div>
              <span className="text-[10px] text-slate-300 shrink-0">{new Date(e.enrolledAt).toLocaleDateString()}</span>
              {/* Action — Refunded (audit only); Revoke/Restore for paid; Unenroll for assigned/self */}
              {e.source === "refunded" ? (
                <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-700 border border-rose-200 cursor-default select-none">
                  {isAr ? "مُسترد" : "Refunded"}
                </span>
              ) : e.source === "paid" ? (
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
                <div className="flex items-center gap-1 shrink-0 ms-auto">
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

// ── Assignment Panel ─────────────────────────────────────────────────────────
function AssignmentPanel({ isAr, courses }: { isAr: boolean; courses: LmsCourse[] }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [courseId, setCourseId] = useState<string>("");
  const [emailsRaw, setEmailsRaw] = useState("");
  const [deadline, setDeadline] = useState("");
  const [lastResult, setLastResult] = useState<{ created: LmsAssignment[]; errors: { email: string; error: string }[] } | null>(null);

  const { data: assignments = [], isLoading: loadingAssign } = useQuery<LmsAssignment[]>({
    queryKey: ["lms-admin-assignments"],
    queryFn: () => api.getLmsAdminAssignments(),
    staleTime: 30 * 1000,
  });

  const assignMut = useMutation({
    mutationFn: (data: { emails: string[]; courseId: number; deadline?: string }) =>
      api.createLmsAssignment(data),
    onSuccess: (result) => {
      setLastResult(result);
      qc.invalidateQueries({ queryKey: ["lms-admin-assignments"] });
      if (result.created.length > 0) {
        toast({ title: isAr ? "تم التعيين بنجاح" : "Assigned successfully", description: isAr ? `${result.created.length} مستخدم(ين) تم تعيينهم وتم إرسال إشعار البريد الإلكتروني.` : `${result.created.length} user(s) assigned. Email notifications sent.` });
        setEmailsRaw("");
        setCourseId("");
        setDeadline("");
      }
      if (result.errors.length > 0) {
        toast({ title: isAr ? "بعض التعيينات فشلت" : "Some assignments failed", description: result.errors.map(e => `${e.email}: ${e.error}`).join("\n"), variant: "destructive" });
      }
    },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", description: isAr ? "فشل في التعيين" : "Assignment failed", variant: "destructive" }),
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => api.deleteLmsAssignment(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["lms-admin-assignments"] });
      toast({ title: isAr ? "تم الحذف" : "Deleted" });
    },
  });

  const handleSubmit = (): void => {
    const emails = emailsRaw
      .split(/[\n,;]+/)
      .map(e => e.trim().toLowerCase())
      .filter(e => e.includes("@"));
    if (!emails.length) { toast({ title: isAr ? "أدخل بريدًا إلكترونيًا واحدًا على الأقل" : "Enter at least one email", variant: "destructive" }); return; }
    if (!courseId) { toast({ title: isAr ? "اختر دورة" : "Select a course", variant: "destructive" }); return; }
    assignMut.mutate({ emails, courseId: parseInt(courseId, 10), deadline: deadline || undefined });
  };

  const publishedCourses = courses.filter(
    c => c.isPublished && c.isAssignable && c.lmsContentType === "training_course"
  );

  return (
    <div className="space-y-6">
      {/* Assignment Form */}
      <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <UserCheck className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-sm">{isAr ? "تعيين دورة للمستخدمين" : "Assign Course to Users"}</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500">{isAr ? "الدورة" : "Course"}</label>
            <select
              value={courseId}
              onChange={e => setCourseId(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="">{isAr ? "-- اختر دورة --" : `-- Select a course (${publishedCourses.length} available) --`}</option>
              {publishedCourses.map(c => (
                <option key={c.id} value={String(c.id)}>
                  {isAr && c.titleAr ? c.titleAr : c.titleEn}
                  {c.hubContentId ? " ★" : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-500">{isAr ? "الموعد النهائي (اختياري)" : "Deadline (optional)"}</label>
            <Input
              type="date"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              className="rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" />
            {isAr ? "عناوين البريد الإلكتروني (فصل بسطر جديد أو فاصلة)" : "Email addresses (one per line or comma-separated)"}
          </label>
          <textarea
            value={emailsRaw}
            onChange={e => setEmailsRaw(e.target.value)}
            rows={4}
            placeholder={isAr ? "user@example.com\nuser2@example.com" : "user@example.com\nuser2@example.com"}
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 font-mono"
          />
          <p className="text-xs text-slate-400">{isAr ? "سيتم إرسال بريد إلكتروني إشعاري لكل مستخدم تلقائيًا." : "An assignment notification email will be sent to each user automatically."}</p>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={assignMut.isPending}
          className="rounded-full flex items-center gap-2"
          size="sm"
        >
          {assignMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          {isAr ? "تعيين وإرسال الإشعار" : "Assign & Send Notification"}
        </Button>

        {lastResult && (lastResult.created.length > 0 || lastResult.errors.length > 0) && (
          <div className="space-y-2 pt-2 border-t border-blue-100">
            {lastResult.created.length > 0 && (
              <div className="text-xs text-green-700 bg-green-50 rounded-lg px-3 py-2">
                ✓ {isAr ? `تم تعيين ${lastResult.created.length} مستخدم(ين) بنجاح` : `${lastResult.created.length} user(s) assigned successfully`}
              </div>
            )}
            {lastResult.errors.map(e => (
              <div key={e.email} className="text-xs text-red-700 bg-red-50 rounded-lg px-3 py-2">
                ✗ {e.email}: {e.error}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Existing Assignments */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm text-muted-foreground">
            {isAr ? "التعيينات الحالية" : "Current Assignments"} ({assignments.length})
          </h3>
          <button onClick={() => qc.invalidateQueries({ queryKey: ["lms-admin-assignments"] })} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
        {loadingAssign ? (
          <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
        ) : assignments.length === 0 ? (
          <p className="text-sm text-muted-foreground italic py-8 text-center">{isAr ? "لا توجد تعيينات بعد" : "No assignments yet"}</p>
        ) : (
          <div className="space-y-2">
            {assignments.map(a => {
              const course = courses.find(c => c.id === a.courseId);
              const cTitle = course ? (isAr && course.titleAr ? course.titleAr : course.titleEn) : `Course #${a.courseId}`;
              return (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-xs line-clamp-1">{cTitle}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {a.userEmail ?? a.userId.slice(0, 20) + "…"}
                    </p>
                    {a.deadline && (
                      <p className="text-xs text-amber-600 mt-0.5">
                        {isAr ? "الموعد النهائي:" : "Due:"} {new Date(a.deadline).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-muted-foreground">{new Date(a.createdAt).toLocaleDateString()}</span>
                    <button
                      onClick={() => deleteMut.mutate(a.id)}
                      disabled={deleteMut.isPending}
                      className="p-1 rounded-lg text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ── LMS Global Learners Section ───────────────────────────────────────────────
function LmsLearnersSection({ isAr, courses }: { isAr: boolean; courses: LmsCourse[] }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [filterCourse, setFilterCourse] = useState<string>("");
  const [filterSource, setFilterSource] = useState<string>("");
  const [confirmKey, setConfirmKey] = useState<string | null>(null); // "userId:courseId"

  const { data: learners = [], isLoading, refetch } = useQuery<LmsLearnerRecord[]>({
    queryKey: ["lms-all-learners"],
    queryFn: () => api.getLmsAllLearners(),
    staleTime: 30_000,
  });

  const removeMut = useMutation({
    mutationFn: ({ courseId, userId }: { courseId: number; userId: string }) =>
      api.removeLmsCourseEnrollment(courseId, userId),
    onSuccess: () => {
      setConfirmKey(null);
      refetch();
      qc.invalidateQueries({ queryKey: ["lms-enrollment-stats"] });
      qc.invalidateQueries({ queryKey: ["lms-admin-courses"] });
      toast({ title: isAr ? "تم إلغاء تسجيل المتعلم من الدورة" : "Learner unenrolled from course" });
    },
    onError: () => toast({ title: isAr ? "فشل إلغاء التسجيل" : "Failed to unenroll", variant: "destructive" }),
  });

  const globalRevokeMut = useMutation({
    mutationFn: ({ courseId, userId, paymentId }: { courseId: number; userId: string; paymentId?: number | null }) =>
      api.revokeLmsCourseAccess(courseId, userId, paymentId ?? undefined),
    onSuccess: () => { refetch(); toast({ title: isAr ? "تم إلغاء الوصول — سجل الدفع محفوظ" : "Access revoked — payment record preserved" }); },
    onError: () => toast({ title: isAr ? "فشل إلغاء الوصول" : "Failed to revoke access", variant: "destructive" }),
  });

  const globalRestoreMut = useMutation({
    mutationFn: ({ courseId, userId }: { courseId: number; userId: string }) =>
      api.restoreLmsCourseAccess(courseId, userId),
    onSuccess: () => { refetch(); toast({ title: isAr ? "تم استعادة الوصول" : "Access restored" }); },
    onError: () => toast({ title: isAr ? "فشل استعادة الوصول" : "Failed to restore access", variant: "destructive" }),
  });

  const filtered = useMemo(() => {
    let r = learners;
    if (filterCourse) r = r.filter(l => String(l.courseId) === filterCourse);
    if (filterSource) r = r.filter(l => l.source === filterSource);
    if (search.trim()) {
      const q = search.toLowerCase();
      r = r.filter(l => l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q));
    }
    return r;
  }, [learners, filterCourse, filterSource, search]);

  const uniqueUsers = new Set(learners.map(l => l.userId)).size;
  const completed = learners.filter(l => l.passed).length;

  const sourceColor: Record<string, string> = {
    assigned: "bg-blue-100 text-blue-700",
    paid: "bg-emerald-100 text-emerald-700",
    self: "bg-slate-100 text-slate-600",
    refunded: "bg-rose-100 text-rose-700",
  };

  return (
    <div className="space-y-5">
      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: isAr ? "إجمالي التسجيلات" : "Total Enrollments", value: learners.length, color: "text-primary bg-primary/10", icon: UserCheck },
          { label: isAr ? "مستخدمون فريدون" : "Unique Users", value: uniqueUsers, color: "text-violet-600 bg-violet-50", icon: Users },
          { label: isAr ? "اكتملوا" : "Completed", value: completed, color: "text-green-600 bg-green-50", icon: CheckCircle2 },
          { label: isAr ? "الدورات النشطة" : "Active Courses", value: courses.filter(c => c.isPublished).length, color: "text-amber-600 bg-amber-50", icon: GraduationCap },
        ].map(m => (
          <div key={m.label} className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <div className={`w-8 h-8 rounded-xl ${m.color} flex items-center justify-center mb-2`}>
              <m.icon className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold">{m.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[160px]">
          <Search className="absolute start-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={isAr ? "بحث بالاسم أو البريد..." : "Search by name or email..."}
            className="ps-8 text-xs rounded-xl h-9"
          />
        </div>
        <select
          value={filterCourse}
          onChange={e => setFilterCourse(e.target.value)}
          className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="">{isAr ? "كل الدورات" : "All Courses"}</option>
          {courses.map(c => (
            <option key={c.id} value={String(c.id)}>
              {isAr && c.titleAr ? c.titleAr : c.titleEn}
            </option>
          ))}
        </select>
        <select
          value={filterSource}
          onChange={e => setFilterSource(e.target.value)}
          className="border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="">{isAr ? "كل المصادر" : "All Sources"}</option>
          <option value="assigned">{isAr ? "معيّن" : "Assigned"}</option>
          <option value="paid">{isAr ? "مدفوع" : "Paid"}</option>
          <option value="self">{isAr ? "ذاتي" : "Self"}</option>
        </select>
        <button
          onClick={() => { refetch(); qc.invalidateQueries({ queryKey: ["lms-all-learners"] }); }}
          className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors border border-slate-200"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Results count */}
      {(search || filterCourse || filterSource) && (
        <p className="text-xs text-slate-500">{isAr ? `عرض ${filtered.length} من ${learners.length}` : `Showing ${filtered.length} of ${learners.length}`}</p>
      )}

      {/* Learners list */}
      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 space-y-2">
          <Users className="w-12 h-12 mx-auto text-slate-200" />
          <p className="text-sm text-slate-400 font-medium">
            {learners.length === 0
              ? (isAr ? "لا يوجد متعلمون مسجّلون بعد" : "No learners enrolled yet")
              : (isAr ? "لا توجد نتائج مطابقة" : "No matching results")}
          </p>
          {learners.length === 0 && (
            <p className="text-xs text-slate-300">
              {isAr ? "قم بتسجيل متعلمين من تبويب \"الدورات\"" : "Enroll learners from the Courses tab"}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((l, i) => {
            const courseTitle = isAr && l.courseTitleAr ? l.courseTitleAr : l.courseTitleEn;
            const rowKey = `${l.userId}:${l.courseId}`;
            const isConfirming = confirmKey === rowKey;
            const canRemove = l.source !== "paid";
            return (
              <div key={`${l.userId}-${l.courseId}-${i}`} className={`flex flex-wrap items-center gap-3 bg-white border rounded-xl px-4 py-3 transition-colors ${isConfirming ? "border-rose-200 bg-rose-50/30" : "border-slate-100 hover:border-slate-200"}`}>
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">
                  {l.name[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800">{l.name}</p>
                  <p className="text-xs text-slate-400 flex items-center gap-1"><Mail className="w-3 h-3" />{l.email || "—"}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  <span className="text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 max-w-[150px] truncate" title={courseTitle}>
                    <GraduationCap className="w-3 h-3 inline me-1 text-primary" />{courseTitle}
                  </span>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${sourceColor[l.source] ?? "bg-slate-100 text-slate-600"}`}>
                    {l.source === "assigned" ? (isAr ? "معيّن" : "Assigned") : l.source === "paid" ? (isAr ? "مدفوع" : "Paid") : l.source === "refunded" ? (isAr ? "مُسترد" : "Refunded") : (isAr ? "ذاتي" : "Self")}
                  </span>
                  {l.passed ? (
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-green-100 text-green-700">{isAr ? "مكتمل" : "Done"}</span>
                  ) : (
                    <span className="text-[10px] text-slate-400">{l.videoProgress}%</span>
                  )}
                  <span className="text-[10px] text-slate-300">{new Date(l.enrolledAt).toLocaleDateString()}</span>
                </div>
                {/* Action per enrollment type */}
                {l.source === "paid" ? (
                  l.accessRevoked ? (
                    <div className="ms-auto flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-orange-100 text-orange-700">{isAr ? "مُوقَف" : "Revoked"}</span>
                      <button
                        onClick={() => globalRestoreMut.mutate({ courseId: l.courseId, userId: l.userId })}
                        disabled={globalRestoreMut.isPending}
                        className="text-xs font-medium px-2 py-1 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 transition-colors disabled:opacity-60"
                      >
                        {globalRestoreMut.isPending ? "…" : (isAr ? "استعادة الوصول" : "Restore Access")}
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => globalRevokeMut.mutate({ courseId: l.courseId, userId: l.userId, paymentId: l.paymentId })}
                      disabled={globalRevokeMut.isPending}
                      title={isAr ? "إلغاء الوصول — سجل الدفع يبقى محفوظاً" : "Revoke access — payment record stays intact"}
                      className="ms-auto shrink-0 flex items-center gap-1 text-xs font-medium text-amber-600 border border-amber-200 rounded-lg px-2 py-1 hover:bg-amber-50 transition-colors disabled:opacity-60"
                    >
                      <X className="w-3 h-3" />
                      {isAr ? "إلغاء الوصول" : "Revoke Access"}
                    </button>
                  )
                ) : isConfirming ? (
                  <div className="flex items-center gap-1.5 shrink-0 ms-auto">
                    <span className="text-xs text-rose-600 font-medium">{isAr ? "إلغاء التسجيل؟" : "Unenroll?"}</span>
                    <button
                      onClick={() => removeMut.mutate({ courseId: l.courseId, userId: l.userId })}
                      disabled={removeMut.isPending}
                      className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition-colors disabled:opacity-60"
                    >
                      {removeMut.isPending ? "…" : (isAr ? "تأكيد الإلغاء" : "Confirm")}
                    </button>
                    <button
                      onClick={() => setConfirmKey(null)}
                      className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                    >
                      {isAr ? "إلغاء" : "Cancel"}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmKey(rowKey)}
                    className="ms-auto shrink-0 flex items-center gap-1 text-xs text-slate-400 hover:text-rose-500 hover:bg-rose-50 px-2 py-1 rounded-lg transition-colors border border-transparent hover:border-rose-100"
                  >
                    <X className="w-3 h-3" />
                    <span className="hidden sm:inline">{isAr ? "إلغاء التسجيل" : "Unenroll"}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── LMS Progress Section ──────────────────────────────────────────────────────
function LmsProgressSection({ isAr, courses }: { isAr: boolean; courses: LmsCourse[] }) {
  const qc = useQueryClient();

  const { data: allProgress = [], isLoading } = useQuery<LmsUserProgress[]>({
    queryKey: ["lms-admin-progress"],
    queryFn: () => api.getLmsAdminProgress(),
    staleTime: 60_000,
  });

  const { data: clerkUsers = [] } = useQuery<LmsAdminUser[]>({
    queryKey: ["lms-admin-users"],
    queryFn: () => api.getLmsAdminUsers(),
    staleTime: 5 * 60_000,
  });

  const userMap = Object.fromEntries(clerkUsers.map(u => [u.id, u]));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm text-muted-foreground">{isAr ? "سجل التقدم" : "Progress Log"} ({allProgress.length})</h3>
        <button onClick={() => qc.invalidateQueries({ queryKey: ["lms-admin-progress"] })} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
      ) : allProgress.length === 0 ? (
        <div className="text-center py-12 space-y-2">
          <Target className="w-10 h-10 mx-auto text-slate-200" />
          <p className="text-sm text-muted-foreground italic">{isAr ? "لا يوجد تقدم بعد" : "No learner progress yet"}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {allProgress.map(p => {
            const course = courses.find(c => c.id === p.courseId);
            const cTitle = course ? (isAr && course.titleAr ? course.titleAr : course.titleEn) : `Course #${p.courseId}`;
            const clerkUser = userMap[p.userId];
            return (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-xs line-clamp-1 text-primary">{cTitle}</p>
                  {clerkUser ? (
                    <div>
                      <p className="text-xs font-semibold text-slate-700">{clerkUser.name}</p>
                      <p className="text-xs text-muted-foreground">{clerkUser.email}</p>
                    </div>
                  ) : (
                    <p className="font-mono text-xs text-muted-foreground">{p.userId.slice(0, 24)}…</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                    {isAr ? `فيديو: ${p.videoProgress}%` : `Video: ${p.videoProgress}%`}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full font-medium ${p.passed ? "bg-green-50 text-green-600" : p.quizAttempts > 0 ? "bg-red-50 text-red-500" : "bg-slate-100 text-slate-500"}`}>
                    {p.passed
                      ? (isAr ? `نجح ${p.lastScore ? `(${p.lastScore}%)` : ""}` : `Passed ${p.lastScore ? `(${p.lastScore}%)` : ""}`)
                      : p.quizAttempts > 0
                        ? (isAr ? `رسب (${p.lastScore}%)` : `Failed (${p.lastScore}%)`)
                        : (isAr ? "لم يبدأ" : "Not started")}
                  </span>
                  {p.passed && p.certificateToken && (
                    <span className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                      <Award className="w-3 h-3" />{isAr ? "شهادة" : "Cert"}
                    </span>
                  )}
                  <span className="text-muted-foreground">{new Date(p.startedAt).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── LMS Section (main) ────────────────────────────────────────────────────────
export function LmsSection({ isAr, onNavigate }: Props) {
  const qc = useQueryClient();
  const [modalData, setModalData] = useState<Partial<LmsCourse> | null>(null);
  const [tab, setTab] = useState<"courses" | "learners" | "assignments" | "progress" | "revocations">("courses");
  const [sourceFilter, setSourceFilter] = useState<"all" | "hub" | "direct">("all");

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["lms-admin-courses"],
    queryFn: () => api.getLmsAdminCourses(),
    staleTime: 60 * 1000,
  });

  const { data: enrollmentStats = {} } = useQuery<Record<number, { assigned: number; paid: number; completed: number; total: number }>>({
    queryKey: ["lms-enrollment-stats"],
    queryFn: () => api.getLmsEnrollmentStats(),
    staleTime: 60_000,
  });

  const totalLearners = Object.values(enrollmentStats).reduce((s, v) => s + (v.total ?? 0), 0);
  const totalCompletions = Object.values(enrollmentStats).reduce((s, v) => s + (v.completed ?? 0), 0);
  const published = courses.filter(c => c.isPublished).length;

  const filteredCourses = courses.filter(c => {
    if (sourceFilter === "hub") return c.hubContentId != null;
    if (sourceFilter === "direct") return c.hubContentId == null;
    return true;
  });

  const { data: revocations = [] } = useQuery<LmsAccessRevocation[]>({
    queryKey: ["lms-admin-revocations"],
    queryFn: () => api.getAdminLmsRevocations(),
    enabled: tab === "revocations",
    staleTime: 60_000,
  });

  const childNav: { key: "courses" | "learners" | "assignments" | "progress" | "revocations"; icon: typeof GraduationCap; enLabel: string; arLabel: string; badge?: number }[] = [
    { key: "courses",     icon: GraduationCap, enLabel: "Courses",     arLabel: "الدورات",        badge: courses.length },
    { key: "learners",    icon: Users,          enLabel: "Learners",    arLabel: "المتعلمون",      badge: totalLearners },
    { key: "assignments", icon: UserCheck,      enLabel: "Assignments", arLabel: "التعيينات"       },
    { key: "progress",    icon: Target,         enLabel: "Progress",    arLabel: "التقدم",         badge: totalCompletions },
    { key: "revocations", icon: ShieldOff,      enLabel: "Revocations", arLabel: "سحب الوصول",    badge: revocations.length },
  ];

  return (
    <div className="space-y-0">
      {/* LMS module header */}
      <div className="flex items-center gap-3 pb-5 border-b border-slate-100 mb-5">
        <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
          <Award className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h2 className="text-base font-bold text-foreground">{isAr ? "عمليات التعلم" : "LMS Operations"}</h2>
          <p className="text-xs text-muted-foreground">{isAr ? "الدورات · المتعلمون · التعيينات · التقدم · الشهادات" : "Courses · Learners · Assignments · Progress · Certificates"}</p>
        </div>
        <div className="ms-auto flex gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-primary">{courses.length}</div>
            <div className="text-[10px] text-slate-400">{isAr ? "دورة" : "Courses"}</div>
          </div>
          <div>
            <div className="text-lg font-bold text-violet-600">{totalLearners}</div>
            <div className="text-[10px] text-slate-400">{isAr ? "متعلم" : "Learners"}</div>
          </div>
          <div>
            <div className="text-lg font-bold text-green-600">{totalCompletions}</div>
            <div className="text-[10px] text-slate-400">{isAr ? "اكتمال" : "Done"}</div>
          </div>
          <div>
            <div className="text-lg font-bold text-slate-500">{published}</div>
            <div className="text-[10px] text-slate-400">{isAr ? "منشور" : "Published"}</div>
          </div>
        </div>
      </div>

      {/* Module child navigation */}
      <div className="flex flex-wrap gap-1 bg-slate-50 border border-slate-200 rounded-2xl p-1.5 mb-6">
        {childNav.map(n => {
          const Icon = n.icon;
          const active = tab === n.key;
          return (
            <button
              key={n.key}
              onClick={() => setTab(n.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex-1 justify-center ${
                active
                  ? "bg-white text-primary shadow-sm border border-slate-200"
                  : "text-slate-500 hover:text-primary hover:bg-white/60"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{isAr ? n.arLabel : n.enLabel}</span>
              {n.badge !== undefined && n.badge > 0 && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none ${active ? "bg-primary text-white" : "bg-slate-200 text-slate-600"}`}>
                  {n.badge}
                </span>
              )}
            </button>
          );
        })}
        {tab === "courses" && (
          <Button size="sm" onClick={() => setModalData(BLANK_COURSE)} className="rounded-xl flex items-center gap-1.5 ms-auto">
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isAr ? "دورة جديدة" : "New Course"}</span>
          </Button>
        )}
      </div>

      {/* Child content panels */}
      {tab === "courses" && (
        <>
          {/* Source filter */}
          <div className="flex items-center gap-2 mb-5">
            <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
              {(["all", "hub", "direct"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setSourceFilter(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    sourceFilter === f
                      ? "bg-white text-primary shadow-sm border border-slate-200"
                      : "text-slate-500 hover:text-primary"
                  }`}
                >
                  {f === "all"    ? (isAr ? "الكل" : "All")
                   : f === "hub"  ? (isAr ? "من LMS Content" : "Hub Courses")
                   : (isAr ? "مباشر" : "Direct Courses")}
                  <span className="ms-1.5 text-[10px] text-slate-400">
                    ({courses.filter(c => f === "all" ? true : f === "hub" ? c.hubContentId != null : c.hubContentId == null).length})
                  </span>
                </button>
              ))}
            </div>
          </div>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground space-y-2">
              <GraduationCap className="w-12 h-12 mx-auto text-muted-foreground/20" />
              <p className="font-medium">{isAr ? "لا توجد دورات" : "No courses found"}</p>
              <p className="text-xs">
                {sourceFilter !== "all"
                  ? (isAr ? "جرّب تغيير المرشح" : "Try a different filter")
                  : (isAr ? "انقر على \"دورة جديدة\" لإنشاء أول دورة" : "Click \"New Course\" to create your first course")}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCourses.map(c => (
                <CourseCard key={c.id} course={c} isAr={isAr} onEdit={() => setModalData(c)} enrollCount={enrollmentStats[c.id]?.total} />
              ))}
            </div>
          )}
        </>
      )}

      {tab === "learners" && <LmsLearnersSection isAr={isAr} courses={courses} />}

      {tab === "assignments" && <AssignmentPanel isAr={isAr} courses={courses} />}

      {tab === "progress" && <LmsProgressSection isAr={isAr} courses={courses} />}

      {tab === "revocations" && (
        revocations.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <ShieldOff className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">{isAr ? "لا توجد إلغاءات وصول" : "No access revocations"}</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-left">
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Course ID</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">User ID</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Payment</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Revoked By</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Reason</th>
                  <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</th>
                </tr>
              </thead>
              <tbody>
                {revocations.map(r => (
                  <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">#{r.courseId}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 max-w-[140px] truncate">
                      {r.userId.length > 20 ? `${r.userId.slice(0, 12)}…${r.userId.slice(-6)}` : r.userId}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{r.paymentId ? `#${r.paymentId}` : "—"}</td>
                    <td className="px-4 py-3 text-xs text-slate-700">{r.revokedBy}</td>
                    <td className="px-4 py-3">
                      {r.reason && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">{r.reason}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                      {new Date(r.revokedAt).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* Modal */}
      {modalData && (
        <CourseModal
          isAr={isAr}
          initial={modalData}
          onClose={() => setModalData(null)}
          onSaved={() => { qc.invalidateQueries({ queryKey: ["lms-admin-courses"] }); qc.invalidateQueries({ queryKey: ["lms-courses"] }); }}
          onNavigate={onNavigate}
        />
      )}
    </div>
  );
}
