import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { api, LmsCourse, LmsQuizQuestion, LmsUserProgress, LmsAssignment, LmsAdminUser, LmsCourseEnrollee, LmsEnrollmentStats } from "@/lib/api";
import {
  Plus, Pencil, Trash2, ChevronDown, ChevronUp,
  Eye, EyeOff, GraduationCap, Target, Users, CheckCircle2,
  X, Loader2, BookOpen, Clock, RefreshCw, Mail, Award, Send, UserCheck, UserPlus, Search, Check,
} from "lucide-react";

interface Props { isAr: boolean }

const BLANK_COURSE: Partial<LmsCourse> = {
  titleEn: "", titleAr: "", descEn: "", descAr: "",
  thumbnailUrl: "", videoUrl: "", videoProvider: "youtube",
  completionMode: "video_quiz", quizEnabled: true, certificateEnabled: true,
  passingScore: 75, maxAttempts: 3, estimatedMinutes: 30,
  category: "awareness", audience: "general", framework: "",
  tags: [], tagsAr: [], isPublished: false, sortOrder: 0,
  isPaid: false, price: 0, currency: "sar",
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
  isAr, initial, onClose, onSaved,
}: { isAr: boolean; initial: Partial<LmsCourse>; onClose: () => void; onSaved: () => void }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState<Partial<LmsCourse>>(initial);
  const isEdit = !!initial.id;

  const mut = useMutation({
    mutationFn: () => isEdit ? api.updateLmsCourse(initial.id!, form) : api.createLmsCourse(form),
    onSuccess: () => {
      toast({ title: isAr ? (isEdit ? "تم التحديث" : "تمت الإضافة") : (isEdit ? "Updated" : "Created") });
      qc.invalidateQueries({ queryKey: ["lms-admin-courses"] });
      onSaved();
      onClose();
    },
    onError: () => toast({ title: isAr ? "خطأ" : "Error", variant: "destructive" }),
  });

  const set = (k: keyof LmsCourse, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl my-4">
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b">
          <h3 className="font-bold text-lg">{isAr ? (isEdit ? "تعديل الدورة" : "إضافة دورة جديدة") : (isEdit ? "Edit Course" : "New Course")}</h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-muted transition-colors"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Title (EN) *</label>
              <Input value={form.titleEn ?? ""} onChange={e => set("titleEn", e.target.value)} placeholder="Course title" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">العنوان (AR)</label>
              <Input value={form.titleAr ?? ""} onChange={e => set("titleAr", e.target.value)} placeholder="عنوان الدورة" dir="rtl" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Description (EN)</label>
              <Input value={form.descEn ?? ""} onChange={e => set("descEn", e.target.value)} placeholder="Short description" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">الوصف (AR)</label>
              <Input value={form.descAr ?? ""} onChange={e => set("descAr", e.target.value)} placeholder="وصف مختصر" dir="rtl" />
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
    },
  });

  const deleteMut = useMutation({
    mutationFn: () => api.deleteLmsCourse(course.id),
    onSuccess: () => {
      toast({ title: isAr ? "تم الحذف" : "Deleted" });
      qc.invalidateQueries({ queryKey: ["lms-admin-courses"] });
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
      qc.invalidateQueries({ queryKey: ["lms-enrollment-stats"] });
      toast({ title: isAr ? "تم إلغاء التسجيل" : "Enrollment removed" });
    },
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
                  {e.source === "assigned" ? (isAr ? "معيّن" : "Assigned") : e.source === "paid" ? (isAr ? "مدفوع" : "Paid") : (isAr ? "ذاتي" : "Self")}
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
              {e.source === "assigned" && (
                <button
                  onClick={() => { if (window.confirm(isAr ? "إلغاء التسجيل؟" : "Remove enrollment?")) removeMut.mutate(e.userId); }}
                  className="p-0.5 rounded hover:bg-rose-50 text-slate-300 hover:text-rose-500 transition-colors"
                >
                  <X className="w-3 h-3" />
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

export function LmsSection({ isAr }: Props) {
  const qc = useQueryClient();
  const [modalData, setModalData] = useState<Partial<LmsCourse> | null>(null);
  const [tab, setTab] = useState<"courses" | "assignments" | "progress">("courses");

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["lms-admin-courses"],
    queryFn: () => api.getLmsAdminCourses(),
    staleTime: 60 * 1000,
  });

  const { data: allProgress = [] } = useQuery<LmsUserProgress[]>({
    queryKey: ["lms-admin-progress"],
    queryFn: () => api.getLmsAdminProgress(),
    enabled: tab === "progress",
    staleTime: 60 * 1000,
  });

  const { data: clerkUsers = [] } = useQuery<LmsAdminUser[]>({
    queryKey: ["lms-admin-users"],
    queryFn: () => api.getLmsAdminUsers(),
    enabled: tab === "progress",
    staleTime: 5 * 60 * 1000,
  });

  const { data: enrollmentStats = {} } = useQuery<Record<number, { assigned: number; paid: number; completed: number; total: number }>>({
    queryKey: ["lms-enrollment-stats"],
    queryFn: () => api.getLmsEnrollmentStats(),
    staleTime: 60_000,
  });

  const userMap = Object.fromEntries(clerkUsers.map(u => [u.id, u]));

  const totalCompletions = courses.reduce((s, c) => s + (c.completionCount ?? 0), 0);
  const published = courses.filter(c => c.isPublished).length;

  const tabs = [
    { key: "courses" as const, label: isAr ? "الدورات" : "Courses" },
    { key: "assignments" as const, label: isAr ? "تعيين الدورات" : "Assignments" },
    { key: "progress" as const, label: isAr ? "تقرير التقدم" : "Progress" },
  ];

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: isAr ? "إجمالي الدورات" : "Total Courses", value: courses.length, icon: GraduationCap, color: "text-primary bg-primary/10" },
          { label: isAr ? "منشورة" : "Published", value: published, icon: Eye, color: "text-green-600 bg-green-50" },
          { label: isAr ? "الإكمالات" : "Completions", value: totalCompletions, icon: CheckCircle2, color: "text-amber-600 bg-amber-50" },
          { label: isAr ? "المتعلمون" : "Learners", value: allProgress.length, icon: Users, color: "text-violet-600 bg-violet-50" },
        ].map(m => (
          <div key={m.label} className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <div className={`w-8 h-8 rounded-xl ${m.color} flex items-center justify-center mb-3`}>
              <m.icon className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold">{m.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${tab === t.key ? "bg-primary text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`}
          >
            {t.label}
          </button>
        ))}
        {tab === "courses" && (
          <Button size="sm" onClick={() => setModalData(BLANK_COURSE)} className="rounded-full ms-auto flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            {isAr ? "دورة جديدة" : "New Course"}
          </Button>
        )}
      </div>

      {tab === "courses" && (
        isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <GraduationCap className="w-10 h-10 mx-auto mb-3 text-muted-foreground/30" />
            <p>{isAr ? "لا توجد دورات بعد. أضف دورتك الأولى." : "No courses yet. Create your first course."}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {courses.map(c => (
              <CourseCard key={c.id} course={c} isAr={isAr} onEdit={() => setModalData(c)} enrollCount={enrollmentStats[c.id]?.total} />
            ))}
          </div>
        )
      )}

      {tab === "assignments" && <AssignmentPanel isAr={isAr} courses={courses} />}

      {tab === "progress" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm text-muted-foreground">{isAr ? "سجل التقدم" : "Progress Log"} ({allProgress.length})</h3>
            <button onClick={() => qc.invalidateQueries({ queryKey: ["lms-admin-progress"] })} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
          {allProgress.length === 0 ? (
            <p className="text-sm text-muted-foreground italic py-8 text-center">{isAr ? "لا يوجد تقدم بعد" : "No learner progress yet"}</p>
          ) : (
            <div className="space-y-2">
              {allProgress.map(p => {
                const course = courses.find(c => c.id === p.courseId);
                const cTitle = course ? (isAr && course.titleAr ? course.titleAr : course.titleEn) : `Course #${p.courseId}`;
                const clerkUser = userMap[p.userId];
                return (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-xs line-clamp-1">{cTitle}</p>
                      {clerkUser ? (
                        <div>
                          <p className="text-xs font-medium text-slate-700">{clerkUser.name}</p>
                          <p className="text-xs text-muted-foreground">{clerkUser.email}</p>
                        </div>
                      ) : (
                        <p className="font-mono text-xs text-muted-foreground">{p.userId.slice(0, 28)}…</p>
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
                          <Award className="w-3 h-3" />
                          {isAr ? "شهادة" : "Cert"}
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
      )}

      {/* Modal */}
      {modalData && (
        <CourseModal
          isAr={isAr}
          initial={modalData}
          onClose={() => setModalData(null)}
          onSaved={() => qc.invalidateQueries({ queryKey: ["lms-admin-courses"] })}
        />
      )}
    </div>
  );
}
