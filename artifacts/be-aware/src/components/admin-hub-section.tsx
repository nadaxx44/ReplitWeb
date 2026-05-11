import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { api, HomepageVideo, HubContent } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus, Pencil, Trash2, X, Eye, EyeOff, Video,
  FileText, BookOpen, Link2, Star, StarOff, ChevronUp, ChevronDown,
  Search, Film, Layers, Filter, Award, Upload, FileUp, Loader2,
  FileSpreadsheet, AlertTriangle,
} from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

// ── Constants ─────────────────────────────────────────────────────────────────
const CONTENT_TYPES = ["article", "video", "pdf", "word", "guide", "checklist", "awareness post", "link", "excel"] as const;
const SOURCE_TYPES = ["internal", "youtube", "upload", "external"] as const;
const CATEGORIES = [
  "awareness", "phishing", "social engineering", "password security", "mfa",
  "data protection", "incident response", "cloud security", "remote work",
  "compliance", "nca", "sama", "iso 27001", "pdpl",
] as const;
const AUDIENCES = ["general", "employees", "management", "grc", "technical"] as const;
const FRAMEWORKS = [
  { value: "nca",     label: "NCA ECC",   labelAr: "الضوابط الأساسية NCA" },
  { value: "sama",    label: "SAMA CSF",  labelAr: "إطار SAMA للأمن السيبراني" },
  { value: "iso27001",label: "ISO 27001", labelAr: "ISO 27001" },
  { value: "pdpl",    label: "PDPL",      labelAr: "نظام حماية البيانات الشخصية" },
];
const LANGUAGES = ["both", "en", "ar"] as const;

const CONTENT_TYPE_META: Record<string, { icon: typeof Video; color: string; bg: string; label: string; labelAr: string }> = {
  article:          { icon: BookOpen,        color: "text-blue-700",    bg: "bg-blue-50 border-blue-200",        label: "Article",       labelAr: "مقالة"       },
  video:            { icon: Film,            color: "text-teal-700",    bg: "bg-teal-50 border-teal-200",        label: "Video",         labelAr: "فيديو"       },
  pdf:              { icon: FileText,        color: "text-red-700",     bg: "bg-red-50 border-red-200",          label: "PDF",           labelAr: "PDF"         },
  word:             { icon: FileText,        color: "text-blue-700",    bg: "bg-blue-50 border-blue-200",        label: "Word",          labelAr: "Word"        },
  guide:            { icon: Layers,          color: "text-indigo-700",  bg: "bg-indigo-50 border-indigo-200",    label: "Guide",         labelAr: "دليل"        },
  checklist:        { icon: Filter,          color: "text-green-700",   bg: "bg-green-50 border-green-200",      label: "Checklist",     labelAr: "قائمة تدقيق" },
  "awareness post": { icon: BookOpen,        color: "text-purple-700",  bg: "bg-purple-50 border-purple-200",    label: "Awareness Post",labelAr: "منشور توعوي" },
  link:             { icon: Link2,           color: "text-amber-700",   bg: "bg-amber-50 border-amber-200",      label: "Link",          labelAr: "رابط"        },
  excel:            { icon: FileSpreadsheet, color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200",  label: "Excel / CSV",   labelAr: "Excel / CSV" },
};

// ── Blank helpers ─────────────────────────────────────────────────────────────
function blankVideo(): Omit<HomepageVideo, "id" | "createdAt" | "updatedAt"> {
  return {
    titleEn: "", titleAr: "", descEn: "", descAr: "",
    img: "", sourceType: "upload", videoUrl: "", duration: "",
    tags: [], tagsAr: [], language: "both", sortOrder: 0, isPublished: true,
  };
}

function blankHub(): Omit<HubContent, "id" | "createdAt" | "updatedAt"> {
  return {
    titleEn: "", titleAr: "", descEn: "", descAr: "",
    contentType: "article", sourceType: "internal", url: "", fileName: "", img: "",
    bodyEn: "", bodyAr: "", category: "awareness",
    tags: [], tagsAr: [], audience: "general", framework: "", frameworks: [], language: "both",
    isFeatured: false, isPublished: true, sortOrder: 0, readTime: "", duration: "",
    lmsEnabled: false, lmsContentType: "training_course", lmsVideoUrl: "",
    lmsCompletionMode: "video_quiz", lmsQuizEnabled: true, lmsCertEnabled: true,
    lmsAssignable: true, lmsPassingScore: 75, lmsMaxAttempts: 3,
    hubType: "knowledge",
  };
}

// ── Inline tag editor helper ──────────────────────────────────────────────────
function TagInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [raw, setRaw] = useState(value.join(", "));
  return (
    <Input
      value={raw}
      placeholder={placeholder}
      onChange={e => { setRaw(e.target.value); onChange(e.target.value.split(",").map(s => s.trim()).filter(Boolean)); }}
    />
  );
}

// ── Image upload field ────────────────────────────────────────────────────────
function ImageUploadField({
  value, onChange, isAr, placeholder,
}: {
  value: string;
  onChange: (url: string) => void;
  isAr: boolean;
  placeholder?: string;
}) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const previewSrc = value
    ? value.startsWith("http") || value.startsWith("/")
      ? value
      : `/images/${value}`
    : null;

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await api.uploadImage(file);
      onChange(url);
    } catch (err) {
      toast({ title: isAr ? "فشل رفع الصورة" : "Image upload failed", description: (err as Error).message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder || (isAr ? "اسم الصورة أو رابط" : "image.png or URL")}
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 gap-1.5"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          {isAr ? "رفع صورة" : "Upload Image"}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={handleFile}
        />
      </div>
      {previewSrc && (
        <div className="flex items-start gap-3 p-2 bg-muted/40 rounded-lg border border-border">
          <img
            src={previewSrc}
            alt="preview"
            className="w-20 h-14 object-cover rounded-md border border-border shrink-0 bg-muted"
            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground truncate">{value}</p>
            <div className="flex gap-2 mt-1">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-xs text-primary hover:underline"
                disabled={uploading}
              >
                {isAr ? "استبدال" : "Replace"}
              </button>
              <span className="text-muted-foreground text-xs">·</span>
              <button
                type="button"
                onClick={() => onChange("")}
                className="text-xs text-red-500 hover:underline"
              >
                {isAr ? "إزالة" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── File upload field ─────────────────────────────────────────────────────────
function FileUploadField({
  value, onChange, onFileNameChange, isAr,
}: {
  value: string;
  onChange: (url: string) => void;
  onFileNameChange: (name: string) => void;
  isAr: boolean;
}) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { url, filename } = await api.uploadFile(file);
      onChange(url);
      onFileNameChange(filename);
      setUploadedName(filename);
    } catch (err) {
      toast({ title: isAr ? "فشل رفع الملف" : "File upload failed", description: (err as Error).message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function handleRemove() {
    onChange("");
    onFileNameChange("");
    setUploadedName(null);
  }

  const displayName = value ? (uploadedName || (value.startsWith("/api/uploads/") ? value.replace("/api/uploads/", "") : value.startsWith("/uploads/") ? value.replace("/uploads/", "") : null)) : null;

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={e => { onChange(e.target.value); setUploadedName(null); }}
          placeholder={isAr ? "رابط الملف أو YouTube ID" : "https://... or YouTube embed ID"}
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 gap-1.5"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileUp className="w-3.5 h-3.5" />}
          {isAr ? "رفع ملف" : "Upload File"}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv"
          className="hidden"
          onChange={handleFile}
        />
      </div>
      {displayName && (
        <div className="flex items-center gap-3 p-2 bg-muted/40 rounded-lg border border-border">
          <FileText className="w-4 h-4 text-primary shrink-0" />
          <span className="text-xs text-muted-foreground truncate flex-1">{displayName}</span>
          <button
            type="button"
            onClick={handleRemove}
            className="text-xs text-red-500 hover:underline shrink-0"
          >
            {isAr ? "إزالة" : "Remove"}
          </button>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// Homepage Videos Manager
// ══════════════════════════════════════════════════════════════════════════════
function HomepageVideosManager({ isAr }: { isAr: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<HomepageVideo | null>(null);
  const [form, setForm] = useState<Omit<HomepageVideo, "id" | "createdAt" | "updatedAt">>(blankVideo());
  const [search, setSearch] = useState("");

  const { data: videos = [], isLoading } = useQuery({
    queryKey: ["admin-homepage-videos"],
    queryFn: api.getAdminHomepageVideos,
  });

  const createMut = useMutation({
    mutationFn: api.createHomepageVideo,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-homepage-videos"] }); closeForm(); toast({ title: isAr ? "تم إنشاء الفيديو" : "Video created" }); },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<HomepageVideo> }) => api.updateHomepageVideo(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-homepage-videos"] }); closeForm(); toast({ title: isAr ? "تم التحديث" : "Video updated" }); },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMut = useMutation({
    mutationFn: api.deleteHomepageVideo,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin-homepage-videos"] }); toast({ title: isAr ? "تم الحذف" : "Video deleted" }); },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const publishMut = useMutation({
    mutationFn: ({ id, isPublished }: { id: number; isPublished: boolean }) => api.publishHomepageVideo(id, isPublished),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-homepage-videos"] }),
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const reorderMut = useMutation({
    mutationFn: ({ id, sortOrder }: { id: number; sortOrder: number }) => api.reorderHomepageVideo(id, sortOrder),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-homepage-videos"] }),
  });

  function closeForm() { setFormOpen(false); setEditing(null); setForm(blankVideo()); }
  function openEdit(v: HomepageVideo) {
    setEditing(v);
    setForm({ titleEn: v.titleEn, titleAr: v.titleAr, descEn: v.descEn, descAr: v.descAr, img: v.img, sourceType: v.sourceType, videoUrl: v.videoUrl, duration: v.duration, tags: v.tags, tagsAr: v.tagsAr, language: v.language, sortOrder: v.sortOrder, isPublished: v.isPublished });
    setFormOpen(true);
  }
  function handleSubmit() {
    if (editing) updateMut.mutate({ id: editing.id, data: form });
    else createMut.mutate(form);
  }
  function handleReorder(v: HomepageVideo, dir: "up" | "down") {
    const sorted = [...videos].sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = sorted.findIndex(x => x.id === v.id);
    if (dir === "up" && idx > 0) {
      reorderMut.mutate({ id: v.id, sortOrder: sorted[idx - 1].sortOrder });
      reorderMut.mutate({ id: sorted[idx - 1].id, sortOrder: v.sortOrder });
    } else if (dir === "down" && idx < sorted.length - 1) {
      reorderMut.mutate({ id: v.id, sortOrder: sorted[idx + 1].sortOrder });
      reorderMut.mutate({ id: sorted[idx + 1].id, sortOrder: v.sortOrder });
    }
  }

  const filtered = videos
    .filter(v => !search || v.titleEn.toLowerCase().includes(search.toLowerCase()) || v.titleAr.includes(search))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="ps-9" placeholder={isAr ? "بحث عن فيديو..." : "Search videos..."} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Button onClick={() => { closeForm(); setFormOpen(true); }} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          {isAr ? "إضافة فيديو" : "Add Video"}
        </Button>
      </div>

      {/* Form panel */}
      <AnimatePresence>
        {formOpen && (
          <motion.div initial="hidden" animate="visible" exit="hidden" variants={fadeUp}>
            <Card className="border-primary/30 shadow-md">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg">{editing ? (isAr ? "تعديل الفيديو" : "Edit Video") : (isAr ? "إضافة فيديو جديد" : "Add New Video")}</h3>
                  <button onClick={closeForm} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "العنوان (إنجليزي)" : "Title (English)"}</label>
                    <Input value={form.titleEn} onChange={e => setForm(f => ({ ...f, titleEn: e.target.value }))} placeholder="Introduction to Cybersecurity" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "العنوان (عربي)" : "Title (Arabic)"}</label>
                    <Input value={form.titleAr} onChange={e => setForm(f => ({ ...f, titleAr: e.target.value }))} placeholder="مقدمة في الأمن السيبراني" dir="rtl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "الوصف (إنجليزي)" : "Description (English)"}</label>
                    <Input value={form.descEn} onChange={e => setForm(f => ({ ...f, descEn: e.target.value }))} placeholder="Short description..." />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "الوصف (عربي)" : "Description (Arabic)"}</label>
                    <Input value={form.descAr} onChange={e => setForm(f => ({ ...f, descAr: e.target.value }))} placeholder="وصف مختصر..." dir="rtl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "مصدر الفيديو" : "Source Type"}</label>
                    <select value={form.sourceType} onChange={e => setForm(f => ({ ...f, sourceType: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                      {SOURCE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "رابط الفيديو / YouTube ID" : "Video URL / YouTube ID"}</label>
                    <Input value={form.videoUrl} onChange={e => setForm(f => ({ ...f, videoUrl: e.target.value }))} placeholder="https://... or YouTube video ID" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "الصورة المصغرة" : "Thumbnail Image"}</label>
                    <ImageUploadField
                      value={form.img}
                      onChange={v => setForm(f => ({ ...f, img: v }))}
                      isAr={isAr}
                      placeholder={isAr ? "video-thumb-1.png أو رابط" : "video-thumb-1.png or URL"}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "المدة" : "Duration"}</label>
                    <Input value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} placeholder="3:24" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "التصنيفات (إنجليزي) — فصل بفاصلة" : "Tags (English) — comma separated"}</label>
                    <TagInput value={form.tags} onChange={v => setForm(f => ({ ...f, tags: v }))} placeholder="Beginner, Awareness" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "التصنيفات (عربي) — فصل بفاصلة" : "Tags (Arabic) — comma separated"}</label>
                    <TagInput value={form.tagsAr} onChange={v => setForm(f => ({ ...f, tagsAr: v }))} placeholder="للمبتدئين, توعية" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "اللغة" : "Language"}</label>
                    <select value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                      {LANGUAGES.map(l => <option key={l} value={l}>{l === "both" ? "Both" : l === "en" ? "English only" : "Arabic only"}</option>)}
                    </select>
                  </div>
                  <div className="flex items-center gap-3">
                    <input type="checkbox" id="vid-published" checked={form.isPublished} onChange={e => setForm(f => ({ ...f, isPublished: e.target.checked }))} className="w-4 h-4" />
                    <label htmlFor="vid-published" className="text-sm font-medium">{isAr ? "منشور" : "Published"}</label>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button onClick={handleSubmit} disabled={createMut.isPending || updateMut.isPending}>
                    {editing ? (isAr ? "حفظ التغييرات" : "Save Changes") : (isAr ? "إنشاء الفيديو" : "Create Video")}
                  </Button>
                  <Button variant="outline" onClick={closeForm}>{isAr ? "إلغاء" : "Cancel"}</Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video list */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{isAr ? "جاري التحميل..." : "Loading..."}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">{isAr ? "لا توجد فيديوهات" : "No videos yet"}</div>
      ) : (
        <motion.div initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }} className="space-y-3">
          {filtered.map((v) => (
            <motion.div key={v.id} variants={fadeUp}>
              <Card className={`border ${v.isPublished ? "border-border" : "border-dashed border-muted-foreground/40 opacity-70"}`}>
                <CardContent className="p-4 flex items-start gap-4">
                  {/* Thumbnail */}
                  <div className="shrink-0 w-20 h-14 rounded-lg overflow-hidden bg-muted border border-border">
                    {v.img ? (
                      <img src={`/images/${v.img}`} alt={v.titleEn} className="w-full h-full object-cover" onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><Video className="w-5 h-5 text-muted-foreground" /></div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-sm">{v.titleEn || v.titleAr}</span>
                      {v.duration && <span className="bg-black/10 text-xs font-mono px-2 py-0.5 rounded">{v.duration}</span>}
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${v.isPublished ? "bg-green-50 text-green-700 border-green-200" : "bg-muted text-muted-foreground border-muted-foreground/30"}`}>
                        {v.isPublished ? (isAr ? "منشور" : "Published") : (isAr ? "مخفي" : "Hidden")}
                      </span>
                      <span className="text-xs text-muted-foreground">#{v.sortOrder}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">{v.descEn || v.descAr}</p>
                    {v.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {v.tags.map((t, i) => <span key={i} className="bg-teal-50 text-teal-700 text-xs px-2 py-0.5 rounded-full border border-teal-200">{t}</span>)}
                      </div>
                    )}
                    {v.sourceType === "youtube" && v.videoUrl && (
                      <span className="text-xs text-muted-foreground mt-1 block">YouTube: {v.videoUrl}</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => handleReorder(v, "up")} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Move up"><ChevronUp className="w-4 h-4" /></button>
                    <button onClick={() => handleReorder(v, "down")} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title="Move down"><ChevronDown className="w-4 h-4" /></button>
                    <button onClick={() => publishMut.mutate({ id: v.id, isPublished: !v.isPublished })} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title={v.isPublished ? "Unpublish" : "Publish"}>
                      {v.isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button onClick={() => openEdit(v)} className="p-1 rounded hover:bg-muted text-primary hover:text-primary/80 transition-colors"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => { if (confirm(isAr ? "هل تريد حذف هذا الفيديو؟" : "Delete this video?")) deleteMut.mutate(v.id); }} className="p-1 rounded hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// Knowledge Hub Content Manager
// lmsFilter: "hub" = show only non-LMS items, "lms" = show only LMS items, undefined = show all
// ══════════════════════════════════════════════════════════════════════════════
function HubContentManager({ isAr, lmsFilter }: { isAr: boolean; lmsFilter?: "hub" | "lms" }) {
  const qc = useQueryClient();
  const { toast } = useToast();

  function defaultForm() {
    const base = blankHub();
    if (lmsFilter === "lms") return { ...base, lmsEnabled: true };
    return base;
  }

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<HubContent | null>(null);
  const [form, setForm] = useState<Omit<HubContent, "id" | "createdAt" | "updatedAt">>(defaultForm());
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [deletingItem, setDeletingItem] = useState<HubContent | null>(null);
  const [blockingItem, setBlockingItem] = useState<HubContent | null>(null);

  const { data: lmsInfo, isLoading: lmsInfoLoading } = useQuery({
    queryKey: ["hub-lms-info", blockingItem?.id],
    queryFn: () => api.getHubContentLmsInfo(blockingItem!.id),
    enabled: !!blockingItem,
  });

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["admin-hub-content"],
    queryFn: api.getAdminHubContent,
  });

  function invalidateHub() {
    qc.invalidateQueries({ queryKey: ["admin-hub-content"], exact: false, refetchType: "all" });
    qc.invalidateQueries({ queryKey: ["hub-content"], exact: false, refetchType: "all" });
  }

  const createMut = useMutation({
    mutationFn: api.createHubContent,
    onSuccess: () => { invalidateHub(); closeForm(); toast({ title: isAr ? "تم إنشاء المحتوى" : "Content created" }); },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<HubContent> }) => api.updateHubContent(id, data),
    onSuccess: () => { invalidateHub(); closeForm(); toast({ title: isAr ? "تم التحديث" : "Content updated" }); },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMut = useMutation({
    mutationFn: api.deleteHubContent,
    onSuccess: () => {
      invalidateHub();
      setDeletingItem(null);
      toast({ title: isAr ? "تم حذف المحتوى بنجاح" : "Content deleted successfully" });
    },
    onError: (e: Error) => {
      setDeletingItem(null);
      console.error("[delete hub content]", e);
      toast({
        title: isAr ? "فشل الحذف" : "Delete failed",
        description: e.message,
        variant: "destructive",
      });
    },
  });

  const publishMut = useMutation({
    mutationFn: ({ id, isPublished }: { id: number; isPublished: boolean }) => api.publishHubContent(id, isPublished),
    onSuccess: () => invalidateHub(),
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const featureMut = useMutation({
    mutationFn: ({ id, isFeatured }: { id: number; isFeatured: boolean }) => api.featureHubContent(id, isFeatured),
    onSuccess: () => invalidateHub(),
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  function closeForm() { setFormOpen(false); setEditing(null); setForm(defaultForm()); }
  function openEdit(item: HubContent) {
    setEditing(item);
    const { id: _id, createdAt: _ca, updatedAt: _ua, ...rest } = item;
    setForm(rest);
    setFormOpen(true);
  }
  function handleSubmit() {
    if (editing) updateMut.mutate({ id: editing.id, data: form });
    else createMut.mutate(form);
  }

  const baseItems = lmsFilter === "hub"
    ? items.filter(i => !i.lmsEnabled || i.hubType === "knowledge")
    : lmsFilter === "lms"
      ? items.filter(i => i.lmsEnabled)
      : items;

  const filtered = baseItems
    .filter(item => {
      if (filterType && item.contentType !== filterType) return false;
      if (filterCat && item.category !== filterCat) return false;
      if (search && !item.titleEn.toLowerCase().includes(search.toLowerCase()) && !item.titleAr.includes(search)) return false;
      return true;
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const Meta = (type: string) => CONTENT_TYPE_META[type] || CONTENT_TYPE_META.article;

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[180px] max-w-sm">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input className="ps-9" placeholder={isAr ? "بحث في المحتوى..." : "Search content..."} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="border rounded-md px-3 py-2 text-sm bg-background">
          <option value="">{isAr ? "جميع الأنواع" : "All Types"}</option>
          {CONTENT_TYPES.map(t => <option key={t} value={t}>{CONTENT_TYPE_META[t]?.label || t}</option>)}
        </select>
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="border rounded-md px-3 py-2 text-sm bg-background">
          <option value="">{isAr ? "جميع الفئات" : "All Categories"}</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <Button onClick={() => { closeForm(); setFormOpen(true); }} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          {lmsFilter === "lms"
            ? (isAr ? "إضافة دورة LMS" : "Add LMS Course")
            : (isAr ? "إضافة محتوى" : "Add Content")}
        </Button>
      </div>

      {/* Stats bar */}
      <div className="flex gap-4 text-sm text-muted-foreground flex-wrap">
        <span><strong>{baseItems.length}</strong> {isAr ? "إجمالي" : "total"}</span>
        <span><strong>{baseItems.filter(i => i.isPublished).length}</strong> {isAr ? "منشور" : "published"}</span>
        <span><strong>{baseItems.filter(i => i.isFeatured).length}</strong> {isAr ? "مميز" : "featured"}</span>
        {(lmsFilter === "hub" || !lmsFilter) && baseItems.filter(i => i.lmsEnabled).length > 0 && (
          <span className="flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-amber-500" />
            <strong>{baseItems.filter(i => i.lmsEnabled).length}</strong> {isAr ? "أيضاً في LMS" : "also LMS"}
          </span>
        )}
        <span><strong>{filtered.length}</strong> {isAr ? "نتيجة" : "shown"}</span>
      </div>

      {/* Form panel */}
      <AnimatePresence>
        {formOpen && (
          <motion.div initial="hidden" animate="visible" exit="hidden" variants={fadeUp}>
            <Card className="border-primary/30 shadow-md">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-bold text-lg">
                    {editing
                      ? (isAr ? "تعديل المحتوى" : "Edit Content")
                      : lmsFilter === "lms"
                        ? (isAr ? "إضافة دورة LMS جديدة" : "Add New LMS Course")
                        : (isAr ? "إضافة محتوى جديد" : "Add New Content")}
                  </h3>
                  <button onClick={closeForm} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "العنوان (إنجليزي)" : "Title (English)"} *</label>
                    <Input value={form.titleEn} onChange={e => setForm(f => ({ ...f, titleEn: e.target.value }))} placeholder="Title in English" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "العنوان (عربي)" : "Title (Arabic)"}</label>
                    <Input value={form.titleAr} onChange={e => setForm(f => ({ ...f, titleAr: e.target.value }))} placeholder="العنوان بالعربية" dir="rtl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "نوع المحتوى" : "Content Type"}</label>
                    <select value={form.contentType} onChange={e => setForm(f => ({ ...f, contentType: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                      {CONTENT_TYPES.map(t => <option key={t} value={t}>{CONTENT_TYPE_META[t]?.label || t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "مكان عرض المحتوى" : "Display Location"}</label>
                    <select value={form.hubType ?? "knowledge"} onChange={e => setForm(f => ({ ...f, hubType: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                      <option value="knowledge">{isAr ? "مركز المعرفة السيبرانية" : "Cyber Knowledge Hub"}</option>
                      <option value="library">{isAr ? "مكتبة الأمن السيبراني" : "Cyber Library Hub"}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "مصدر المحتوى" : "Source Type"}</label>
                    <select value={form.sourceType} onChange={e => setForm(f => ({ ...f, sourceType: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                      {SOURCE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "الرابط / YouTube / ملف" : "URL / YouTube ID / File"}</label>
                    <FileUploadField
                      value={form.url}
                      onChange={v => setForm(f => ({ ...f, url: v }))}
                      onFileNameChange={v => setForm(f => ({ ...f, fileName: v }))}
                      isAr={isAr}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "الصورة" : "Thumbnail Image"}</label>
                    <ImageUploadField
                      value={form.img}
                      onChange={v => setForm(f => ({ ...f, img: v }))}
                      isAr={isAr}
                      placeholder={isAr ? "article-1.png أو رابط" : "article-1.png or full URL"}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "الفئة" : "Category"}</label>
                    <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "الجمهور المستهدف" : "Audience"}</label>
                    <select value={form.audience} onChange={e => setForm(f => ({ ...f, audience: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                      {AUDIENCES.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-2 block">{isAr ? "الأطر التنظيمية (متعددة الاختيار)" : "Frameworks (multi-select)"}</label>
                    <div className="flex flex-wrap gap-2">
                      {FRAMEWORKS.map(fw => {
                        const selected = (form.frameworks ?? []).includes(fw.value);
                        return (
                          <button
                            key={fw.value}
                            type="button"
                            onClick={() => setForm(f => {
                              const cur = f.frameworks ?? [];
                              const next = selected ? cur.filter(v => v !== fw.value) : [...cur, fw.value];
                              return { ...f, frameworks: next, framework: next[0] ?? "" };
                            })}
                            className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${selected ? "bg-primary text-primary-foreground border-primary shadow-sm" : "bg-muted text-muted-foreground border-border hover:bg-muted/70"}`}
                          >
                            {isAr ? fw.labelAr : fw.label}
                          </button>
                        );
                      })}
                    </div>
                    {(form.frameworks ?? []).length === 0 && (
                      <p className="text-xs text-muted-foreground mt-1">{isAr ? "لا يوجد إطار محدد (عام)" : "No framework selected (General)"}</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "الوصف المختصر (إنجليزي)" : "Short Description (English)"}</label>
                    <Input value={form.descEn} onChange={e => setForm(f => ({ ...f, descEn: e.target.value }))} placeholder="Brief description..." />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "الوصف المختصر (عربي)" : "Short Description (Arabic)"}</label>
                    <Input value={form.descAr} onChange={e => setForm(f => ({ ...f, descAr: e.target.value }))} placeholder="وصف مختصر..." dir="rtl" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "التصنيفات (إنجليزي) — فصل بفاصلة" : "Tags (English) — comma separated"}</label>
                    <TagInput value={form.tags} onChange={v => setForm(f => ({ ...f, tags: v }))} placeholder="NCA, ECC, Compliance" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "التصنيفات (عربي) — فصل بفاصلة" : "Tags (Arabic) — comma separated"}</label>
                    <TagInput value={form.tagsAr} onChange={v => setForm(f => ({ ...f, tagsAr: v }))} placeholder="هيئة الأمن السيبراني, ECC" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "وقت القراءة (دقائق)" : "Read Time (minutes)"}</label>
                    <Input value={form.readTime} onChange={e => setForm(f => ({ ...f, readTime: e.target.value }))} placeholder="5" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "المدة (للفيديو)" : "Duration (for video)"}</label>
                    <Input value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} placeholder="4:30" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "اللغة" : "Language"}</label>
                    <select value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))} className="w-full border rounded-md px-3 py-2 text-sm bg-background">
                      {LANGUAGES.map(l => <option key={l} value={l}>{l === "both" ? "Both" : l === "en" ? "English only" : "Arabic only"}</option>)}
                    </select>
                  </div>
                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={form.isPublished} onChange={e => setForm(f => ({ ...f, isPublished: e.target.checked }))} className="w-4 h-4" />
                      <span>{isAr ? "منشور" : "Published"}</span>
                    </label>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={form.isFeatured} onChange={e => setForm(f => ({ ...f, isFeatured: e.target.checked }))} className="w-4 h-4" />
                      <span>{isAr ? "مميز" : "Featured"}</span>
                    </label>
                  </div>
                </div>

                {/* Body fields for articles/guides */}
                {(form.contentType === "article" || form.contentType === "guide") && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "المحتوى الكامل (إنجليزي)" : "Full Body (English)"}</label>
                      <textarea rows={6} value={form.bodyEn} onChange={e => setForm(f => ({ ...f, bodyEn: e.target.value }))} placeholder="Full article/guide content in English..." className="w-full border rounded-md px-3 py-2 text-sm bg-background resize-y" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "المحتوى الكامل (عربي)" : "Full Body (Arabic)"}</label>
                      <textarea rows={6} value={form.bodyAr} onChange={e => setForm(f => ({ ...f, bodyAr: e.target.value }))} placeholder="المحتوى الكامل للمقالة بالعربية..." dir="rtl" className="w-full border rounded-md px-3 py-2 text-sm bg-background resize-y" />
                    </div>
                  </div>
                )}

                {/* ── LMS Settings Panel ──────────────────────────────────────────────── */}
                <div className="pt-2 border-t border-border">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center">
                      <Award className="w-3.5 h-3.5 text-amber-600" />
                    </div>
                    <span className="text-sm font-semibold text-foreground">{isAr ? "إعدادات نظام التعلم (LMS)" : "LMS Settings"}</span>
                    <label className="ms-auto flex items-center gap-2 cursor-pointer select-none">
                      <span className="text-xs text-muted-foreground">{isAr ? "تفعيل كدورة LMS" : "Enable as LMS Course"}</span>
                      <button
                        type="button"
                        onClick={() => setForm(f => ({ ...f, lmsEnabled: !f.lmsEnabled }))}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${form.lmsEnabled ? "bg-amber-500" : "bg-slate-200"}`}
                      >
                        <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${form.lmsEnabled ? "translate-x-4.5" : "translate-x-0.5"}`} />
                      </button>
                    </label>
                  </div>

                  {form.lmsEnabled && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-amber-50/50 rounded-xl p-4 border border-amber-100">
                      {/* Content Type — controls dropdown eligibility */}
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "نوع المحتوى التدريبي" : "LMS Content Type"}</label>
                        <select
                          value={form.lmsContentType ?? "training_course"}
                          onChange={e => setForm(f => ({ ...f, lmsContentType: e.target.value }))}
                          className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                        >
                          <option value="training_course">{isAr ? "دورة تدريبية" : "Training Course"}</option>
                          <option value="general_content">{isAr ? "محتوى عام" : "General Content"}</option>
                        </select>
                        <p className="text-xs text-muted-foreground mt-1">
                          {isAr
                            ? "الدورات التدريبية فقط تظهر في قائمة التعيين."
                            : "Only Training Courses appear in the assignment dropdown."}
                        </p>
                      </div>
                      {/* Completion Mode */}
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "نمط الإتمام" : "Completion Mode"}</label>
                        <select
                          value={form.lmsCompletionMode}
                          onChange={e => setForm(f => ({ ...f, lmsCompletionMode: e.target.value }))}
                          className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                        >
                          <option value="video_only">{isAr ? "فيديو فقط" : "Video Only"}</option>
                          <option value="video_quiz">{isAr ? "فيديو + اختبار" : "Video + Quiz"}</option>
                        </select>
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "رابط فيديو LMS (YouTube ID أو URL)" : "LMS Video URL (YouTube ID or URL)"}</label>
                        <Input
                          value={form.lmsVideoUrl}
                          onChange={e => setForm(f => ({ ...f, lmsVideoUrl: e.target.value }))}
                          placeholder="e.g. dQw4w9WgXcQ or https://..."
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "درجة النجاح (%)" : "Passing Score (%)"}</label>
                        <Input
                          type="number"
                          min={1} max={100}
                          value={form.lmsPassingScore}
                          onChange={e => setForm(f => ({ ...f, lmsPassingScore: Number(e.target.value) }))}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">{isAr ? "الحد الأقصى للمحاولات" : "Max Quiz Attempts"}</label>
                        <Input
                          type="number"
                          min={1} max={10}
                          value={form.lmsMaxAttempts}
                          onChange={e => setForm(f => ({ ...f, lmsMaxAttempts: Number(e.target.value) }))}
                        />
                      </div>
                      <div className="flex flex-wrap gap-4 md:col-span-2">
                        {[
                          { key: "lmsQuizEnabled" as const,  label: isAr ? "اختبار مفعّل"    : "Quiz Enabled" },
                          { key: "lmsCertEnabled" as const,  label: isAr ? "شهادة مفعّلة"   : "Certificate Enabled" },
                          { key: "lmsAssignable" as const,   label: isAr ? "قابل للتعيين"   : "Assignable" },
                        ].map(({ key, label }) => (
                          <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                              type="checkbox"
                              checked={form[key] as boolean}
                              onChange={e => setForm(f => ({ ...f, [key]: e.target.checked }))}
                              className="w-4 h-4 accent-amber-500"
                            />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>
                      <p className="md:col-span-2 text-xs text-amber-700 bg-amber-100 rounded-lg px-3 py-2">
                        {isAr
                          ? "عند الحفظ، سيظهر هذا المحتوى في قائمة دورات LMS. الدورات التدريبية القابلة للتعيين فقط تظهر في قائمة تعيين المستخدمين."
                          : "On save, this content syncs to the LMS course list. Only items marked Training Course + Assignable appear in the assignment dropdown."}
                      </p>
                    </div>
                  )}
                </div>
                {/* ─────────────────────────────────────────────────────────────────── */}

                <div className="flex gap-3 pt-2">
                  <Button onClick={handleSubmit} disabled={createMut.isPending || updateMut.isPending}>
                    {editing ? (isAr ? "حفظ التغييرات" : "Save Changes") : (isAr ? "إنشاء المحتوى" : "Create Content")}
                  </Button>
                  <Button variant="outline" onClick={closeForm}>{isAr ? "إلغاء" : "Cancel"}</Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content list */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">{isAr ? "جاري التحميل..." : "Loading..."}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          {isAr ? "لا يوجد محتوى بعد" : "No content yet"}
          {(filterType || filterCat || search) && (
            <button className="ms-2 text-primary underline text-sm" onClick={() => { setFilterType(""); setFilterCat(""); setSearch(""); }}>{isAr ? "مسح الفلاتر" : "Clear filters"}</button>
          )}
        </div>
      ) : (
        <motion.div initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }} className="space-y-3">
          {filtered.map((item) => {
            const meta = Meta(item.contentType);
            const Icon = meta.icon;
            return (
              <motion.div key={item.id} variants={fadeUp}>
                <Card className={`border ${item.isPublished ? "border-border" : "border-dashed border-muted-foreground/40 opacity-70"}`}>
                  <CardContent className="p-4 flex items-start gap-4">
                    {/* Type icon */}
                    <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border ${meta.bg}`}>
                      <Icon className={`w-5 h-5 ${meta.color}`} />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-semibold text-sm">{item.titleEn || item.titleAr}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${meta.bg} ${meta.color}`}>{isAr ? meta.labelAr : meta.label}</span>
                        {item.isFeatured && <span className="bg-amber-50 text-amber-700 text-xs px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-1"><Star className="w-3 h-3" />{isAr ? "مميز" : "Featured"}</span>}
                        {item.lmsEnabled && <span className="bg-amber-50 text-amber-700 text-xs px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-1"><Award className="w-3 h-3" />{isAr ? "دورة LMS" : "LMS Course"}</span>}
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${item.isPublished ? "bg-green-50 text-green-700 border-green-200" : "bg-muted text-muted-foreground border-muted-foreground/30"}`}>
                          {item.isPublished ? (isAr ? "منشور" : "Published") : (isAr ? "مخفي" : "Hidden")}
                        </span>
                        <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{item.category}</span>
                        {(item.frameworks ?? []).map(fw => {
                          const fwMeta = FRAMEWORKS.find(f => f.value === fw);
                          return fwMeta ? (
                            <span key={fw} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full border border-primary/20 font-medium">
                              {isAr ? fwMeta.labelAr : fwMeta.label}
                            </span>
                          ) : null;
                        })}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1">{item.descEn || item.descAr}</p>
                      {item.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {item.tags.slice(0, 4).map((t, i) => <span key={i} className="bg-muted text-muted-foreground text-xs px-2 py-0.5 rounded-full">{t}</span>)}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => featureMut.mutate({ id: item.id, isFeatured: !item.isFeatured })} className="p-1 rounded hover:bg-muted transition-colors" title={item.isFeatured ? "Unfeature" : "Feature"}>
                        {item.isFeatured ? <Star className="w-4 h-4 text-amber-500" /> : <StarOff className="w-4 h-4 text-muted-foreground" />}
                      </button>
                      <button onClick={() => publishMut.mutate({ id: item.id, isPublished: !item.isPublished })} className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors" title={item.isPublished ? "Unpublish" : "Publish"}>
                        {item.isPublished ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button onClick={() => openEdit(item)} className="p-1 rounded hover:bg-muted text-primary hover:text-primary/80 transition-colors"><Pencil className="w-4 h-4" /></button>
                      <button
                        onClick={() => {
                          if (item.lmsEnabled) {
                            setBlockingItem(item);
                            return;
                          }
                          setDeletingItem(item);
                        }}
                        disabled={deleteMut.isPending}
                        className="p-1 rounded hover:bg-red-50 text-red-500 hover:text-red-700 transition-colors disabled:opacity-40"
                        title={isAr ? "حذف" : "Delete"}
                      >
                        {deleteMut.isPending && deletingItem?.id === item.id
                          ? <Loader2 className="w-4 h-4 animate-spin" />
                          : <Trash2 className="w-4 h-4" />
                        }
                      </button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* ── Delete confirmation modal ─────────────────────────────────────── */}
      <AlertDialog open={!!deletingItem} onOpenChange={open => { if (!open) setDeletingItem(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              {isAr ? "تأكيد الحذف" : "Confirm Delete"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-slate-600 space-y-1">
              <span className="block">
                {isAr
                  ? "هل أنت متأكد أنك تريد حذف هذا المحتوى؟ لا يمكن التراجع عن هذا الإجراء."
                  : "Are you sure you want to delete this item? This action cannot be undone."}
              </span>
              {deletingItem && (
                <span className="block font-semibold text-slate-800 mt-1">
                  &ldquo;{deletingItem.titleEn || deletingItem.titleAr}&rdquo;
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMut.isPending}>
              {isAr ? "إلغاء" : "Cancel"}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => { if (deletingItem) deleteMut.mutate(deletingItem.id); }}
              disabled={deleteMut.isPending}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              {deleteMut.isPending
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin inline" />{isAr ? "جاري الحذف..." : "Deleting..."}</>
                : (isAr ? "حذف" : "Delete")
              }
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── LMS blocking dialog ─────────────────────────────────────────────── */}
      <Dialog open={!!blockingItem} onOpenChange={open => { if (!open) setBlockingItem(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              {isAr ? "لا يمكن حذف هذا المحتوى" : "Cannot Delete — LMS Linked"}
            </DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-3 pt-1">
                {lmsInfoLoading ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {isAr ? "جاري التحميل..." : "Loading course details…"}
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-slate-700">
                      {isAr
                        ? "هذا المحتوى مرتبط بدورة LMS نشطة. يجب فصله عن الدورة قبل الحذف."
                        : "This content is linked to an active LMS course and cannot be deleted directly."}
                    </p>
                    <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm space-y-1">
                      <div className="font-semibold text-slate-800">
                        {isAr ? "الدورة المرتبطة:" : "Linked LMS course:"}
                      </div>
                      <div className="text-slate-700">
                        {lmsInfo?.lmsCourse
                          ? (isAr ? lmsInfo.lmsCourse.titleAr || lmsInfo.lmsCourse.titleEn : lmsInfo.lmsCourse.titleEn)
                          : (isAr ? blockingItem?.titleAr || blockingItem?.titleEn : blockingItem?.titleEn || blockingItem?.titleAr)
                        }
                      </div>
                      {lmsInfo && lmsInfo.learnerCount > 0 && (
                        <div className="text-xs text-amber-700 mt-1">
                          {isAr
                            ? `${lmsInfo.learnerCount} متعلم مسجّل في هذه الدورة`
                            : `${lmsInfo.learnerCount} learner${lmsInfo.learnerCount === 1 ? "" : "s"} enrolled in this course`}
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {isAr
                        ? "لإزالة الارتباط، يمكنك تعطيل خيار LMS في إعدادات هذا المحتوى، أو حذف الدورة من قسم إدارة LMS أولاً."
                        : "To unlink, disable the LMS option in this content's settings, or delete the course from the LMS section first."}
                    </p>
                  </>
                )}
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setBlockingItem(null)}
            >
              {isAr ? "إغلاق" : "Close"}
            </Button>
            <Button
              variant="default"
              className="bg-amber-600 hover:bg-amber-700 text-white"
              onClick={() => {
                if (!blockingItem) return;
                updateMut.mutate(
                  { id: blockingItem.id, data: { lmsEnabled: false } },
                  { onSuccess: () => { setBlockingItem(null); } }
                );
              }}
              disabled={updateMut.isPending || lmsInfoLoading}
            >
              {updateMut.isPending
                ? <><Loader2 className="w-4 h-4 mr-1 animate-spin inline" />{isAr ? "جاري الفصل..." : "Unlinking…"}</>
                : (isAr ? "فصل عن LMS" : "Unlink from LMS")
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// ── Standalone section exports for individual admin tabs ─────────────────────
export function VideosSection({ isAr }: { isAr: boolean }) {
  return <HomepageVideosManager isAr={isAr} />;
}

export function KnowledgeHubSection({ isAr }: { isAr: boolean }) {
  return <HubContentManager isAr={isAr} lmsFilter="hub" />;
}

export function LmsHubSection({ isAr }: { isAr: boolean }) {
  return <HubContentManager isAr={isAr} lmsFilter="lms" />;
}

// Main combined export (legacy — kept for backward compat)
// ══════════════════════════════════════════════════════════════════════════════
export function HubSection({ isAr }: { isAr: boolean }) {
  const [subTab, setSubTab] = useState<"videos" | "content">("videos");

  const tabs = [
    { key: "videos" as const, label: isAr ? "فيديوهات الصفحة الرئيسية" : "Homepage Videos", icon: Film },
    { key: "content" as const, label: isAr ? "محتوى مركز المعرفة السيبراني" : "Cyber Knowledge Hub Content", icon: Layers },
  ];

  return (
    <div className="space-y-6">
      {/* Sub-tab bar */}
      <div className="flex gap-2 border-b border-border pb-0">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.key} onClick={() => setSubTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${subTab === tab.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {subTab === "videos" && <HomepageVideosManager isAr={isAr} />}
      {subTab === "content" && <HubContentManager isAr={isAr} />}
    </div>
  );
}
