import { useState, useCallback } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Mail, Search, Download, UserX, UserCheck, Trash2,
  Users, UserCheck2, UserX2, RefreshCw, Send, Plus,
  Eye, AlertTriangle, X, FlaskConical,
  Bold, Heading2, Heading3, List, ListOrdered, Link2, Unlink,
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface Subscriber {
  id: number;
  email: string;
  source: string;
  status: "active" | "unsubscribed";
  subscribedAt: string;
  unsubscribedAt: string | null;
}

interface Campaign {
  id: number;
  subject: string;
  preheaderText: string | null;
  contentHtml: string;
  status: "draft" | "sent";
  sentCount: number | null;
  createdAt: string;
  sentAt: string | null;
}

// ─────────────────────────────────────────────────────────────────────────────
// API helpers
// ─────────────────────────────────────────────────────────────────────────────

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
  if (!res.ok) throw new Error("Failed to delete");
}

async function fetchCampaigns(): Promise<Campaign[]> {
  const res = await fetch("/api/newsletter/campaigns", { credentials: "include" });
  if (!res.ok) throw new Error("Failed to fetch campaigns");
  return res.json();
}
async function createCampaign(data: { subject: string; contentHtml: string; preheaderText?: string }): Promise<Campaign> {
  const res = await fetch("/api/newsletter/campaigns", {
    method: "POST", headers: { "Content-Type": "application/json" },
    credentials: "include", body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to create campaign");
  return json;
}
async function deleteCampaign(id: number) {
  const res = await fetch(`/api/newsletter/campaigns/${id}`, { method: "DELETE", credentials: "include" });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to delete");
}
async function sendCampaign(id: number) {
  const res = await fetch(`/api/newsletter/campaigns/${id}/send`, { method: "POST", credentials: "include" });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to send");
  return json as { message: string; totalRecipients: number };
}
async function sendTestEmail(id: number, testEmail: string) {
  const res = await fetch(`/api/newsletter/campaigns/${id}/test`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    credentials: "include", body: JSON.stringify({ testEmail }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to send test");
  return json;
}
async function fetchPreviewHtml(contentHtml: string, preheaderText: string): Promise<string> {
  const res = await fetch("/api/newsletter/campaigns/preview", {
    method: "POST", headers: { "Content-Type": "application/json" },
    credentials: "include", body: JSON.stringify({ contentHtml, preheaderText }),
  });
  if (!res.ok) throw new Error("Preview failed");
  return res.text();
}

// ─────────────────────────────────────────────────────────────────────────────
// CSV Export
// ─────────────────────────────────────────────────────────────────────────────

function exportToCSV(rows: Subscriber[]) {
  const csv = ["id,email,source,status,subscribed_at,unsubscribed_at",
    ...rows.map(r => [r.id, r.email, r.source, r.status, r.subscribedAt, r.unsubscribedAt ?? ""].join(","))
  ].join("\n");
  const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(new Blob([csv], { type: "text/csv" })),
    download: `newsletter_subscribers_${new Date().toISOString().slice(0, 10)}.csv`,
  });
  a.click();
}

// ─────────────────────────────────────────────────────────────────────────────
// Stat card
// ─────────────────────────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────────────────────────
// Subscriber row
// ─────────────────────────────────────────────────────────────────────────────

function SubscriberRow({ row, isAr, onAction }: {
  row: Subscriber; isAr: boolean;
  onAction: (a: "unsubscribe" | "resubscribe" | "delete", id: number) => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const active = row.status === "active";
  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
      <td className="px-4 py-3 text-sm text-slate-800 font-medium">{row.email}</td>
      <td className="px-4 py-3 text-xs text-slate-500 capitalize">{row.source}</td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${active ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
          {active ? <UserCheck2 className="w-3 h-3" /> : <UserX2 className="w-3 h-3" />}
          {active ? (isAr ? "نشط" : "Active") : (isAr ? "ألغى الاشتراك" : "Unsubscribed")}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">
        {new Date(row.subscribedAt).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { day: "2-digit", month: "short", year: "numeric" })}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          {active ? (
            <button onClick={() => onAction("unsubscribe", row.id)} className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-800 border border-amber-200 hover:border-amber-400 bg-amber-50 hover:bg-amber-100 rounded-lg px-2.5 py-1 transition-colors">
              <UserX className="w-3 h-3" />{isAr ? "إلغاء" : "Unsub"}
            </button>
          ) : (
            <button onClick={() => onAction("resubscribe", row.id)} className="flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-800 border border-emerald-200 hover:border-emerald-400 bg-emerald-50 hover:bg-emerald-100 rounded-lg px-2.5 py-1 transition-colors">
              <UserCheck className="w-3 h-3" />{isAr ? "إعادة" : "Resub"}
            </button>
          )}
          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button onClick={() => { onAction("delete", row.id); setConfirmDelete(false); }} className="text-xs text-red-600 font-semibold hover:underline">{isAr ? "تأكيد" : "Confirm"}</button>
              <button onClick={() => setConfirmDelete(false)} className="text-xs text-slate-400 hover:underline">{isAr ? "إلغاء" : "Cancel"}</button>
            </div>
          ) : (
            <button onClick={() => setConfirmDelete(true)} className="flex items-center gap-1 text-xs text-rose-500 hover:text-rose-700 border border-rose-200 hover:border-rose-400 bg-rose-50 hover:bg-rose-100 rounded-lg px-2.5 py-1 transition-colors">
              <Trash2 className="w-3 h-3" />{isAr ? "حذف" : "Delete"}
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Send Confirmation Modal
// ─────────────────────────────────────────────────────────────────────────────

function SendConfirmModal({ campaign, activeCount, onConfirm, onCancel, isAr, sending }: {
  campaign: Campaign; activeCount: number;
  onConfirm: () => void; onCancel: () => void;
  isAr: boolean; sending: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">{isAr ? "تأكيد الإرسال" : "Confirm Send"}</h3>
            <p className="text-xs text-slate-500">
              {isAr
                ? `هل أنت متأكد أنك تريد إرسال هذه الحملة إلى ${activeCount} مشترك نشط؟`
                : `Are you sure you want to send this campaign to ${activeCount} active subscriber${activeCount !== 1 ? "s" : ""}?`}
            </p>
          </div>
        </div>
        <div className="bg-slate-50 rounded-xl border border-slate-200 px-4 py-3 mb-5">
          <p className="text-xs text-slate-500 mb-0.5">{isAr ? "الموضوع" : "Subject"}</p>
          <p className="text-sm font-semibold text-slate-800 truncate">{campaign.subject}</p>
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={onCancel} disabled={sending} className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50">
            {isAr ? "إلغاء" : "Cancel"}
          </button>
          <button onClick={onConfirm} disabled={sending} className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-60">
            {sending ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> {isAr ? "جارٍ الإرسال…" : "Sending…"}</> : <><Send className="w-3.5 h-3.5" /> {isAr ? "إرسال الآن" : "Send Now"}</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Email Preview Modal
// ─────────────────────────────────────────────────────────────────────────────

function PreviewModal({ html, onClose, isAr }: { html: string; onClose: () => void; isAr: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-8">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl flex flex-col" style={{ maxHeight: "90vh" }}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-semibold text-slate-700">{isAr ? "معاينة البريد الكامل" : "Full Email Preview"}</span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-hidden rounded-b-2xl">
          <iframe
            srcDoc={html}
            title="Email preview"
            className="w-full h-full border-0"
            style={{ minHeight: "500px" }}
            sandbox="allow-same-origin"
          />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Rich Text Toolbar
// ─────────────────────────────────────────────────────────────────────────────

function ToolbarButton({ active, onClick, title, children }: {
  active?: boolean; onClick: () => void; title: string; children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onMouseDown={e => { e.preventDefault(); onClick(); }}
      title={title}
      className={`w-7 h-7 flex items-center justify-center rounded text-xs transition-colors ${
        active
          ? "bg-slate-800 text-white"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div className="w-px h-5 bg-slate-200 mx-0.5" />;
}

// ─────────────────────────────────────────────────────────────────────────────
// Rich Text Editor
// ─────────────────────────────────────────────────────────────────────────────

function RichTextEditor({ onChange }: { onChange: (html: string) => void }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        code: false,
        codeBlock: false,
        blockquote: false,
        strike: false,
        horizontalRule: false,
        link: false,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
    ],
    content: "<p></p>",
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none min-h-[180px] px-4 py-3 text-slate-800 focus:outline-none",
      },
    },
  });

  const setLink = () => {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("URL", prev ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
  };

  if (!editor) return null;

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
      {/* Toolbar */}
      <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-slate-200 bg-slate-50 flex-wrap">
        <ToolbarButton active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()} title="Bold">
          <Bold className="w-3.5 h-3.5" />
        </ToolbarButton>
        <Divider />
        <ToolbarButton active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} title="Heading 2">
          <Heading2 className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} title="Heading 3">
          <Heading3 className="w-3.5 h-3.5" />
        </ToolbarButton>
        <Divider />
        <ToolbarButton active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()} title="Bullet list">
          <List className="w-3.5 h-3.5" />
        </ToolbarButton>
        <ToolbarButton active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()} title="Numbered list">
          <ListOrdered className="w-3.5 h-3.5" />
        </ToolbarButton>
        <Divider />
        <ToolbarButton active={editor.isActive("link")} onClick={setLink} title="Add / edit link">
          <Link2 className="w-3.5 h-3.5" />
        </ToolbarButton>
        {editor.isActive("link") && (
          <ToolbarButton onClick={() => editor.chain().focus().unsetLink().run()} title="Remove link">
            <Unlink className="w-3.5 h-3.5" />
          </ToolbarButton>
        )}
      </div>

      {/* Editor area */}
      <EditorContent editor={editor} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Campaign Form (create + send)
// ─────────────────────────────────────────────────────────────────────────────

function CampaignForm({ isAr, activeCount, onCreated, onCancel }: {
  isAr: boolean; activeCount: number;
  onCreated: (c: Campaign) => void; onCancel: () => void;
}) {
  const [subject,       setSubject]       = useState("");
  const [preheader,     setPreheader]     = useState("");
  const [contentHtml,   setContentHtml]   = useState("");
  const [previewHtml,   setPreviewHtml]   = useState<string | null>(null);
  const [testEmail,     setTestEmail]     = useState("");
  const [pendingSend,   setPendingSend]   = useState<Campaign | null>(null);
  const [testSending,   setTestSending]   = useState(false);
  const [sending,       setSending]       = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const { toast } = useToast();
  const qc = useQueryClient();

  const subjectLen = subject.length;
  const subjectOk  = subjectLen >= 10 && subjectLen <= 80;

  async function saveAsDraft(): Promise<Campaign | null> {
    if (!subject.trim()) {
      toast({ title: isAr ? "الموضوع مطلوب" : "Subject is required", variant: "destructive" });
      return null;
    }
    if (!contentHtml.trim() || contentHtml === "<p></p>") {
      toast({ title: isAr ? "المحتوى مطلوب" : "Content is required", variant: "destructive" });
      return null;
    }
    try {
      const c = await createCampaign({ subject: subject.trim(), contentHtml, preheaderText: preheader.trim() });
      qc.invalidateQueries({ queryKey: ["newsletter-campaigns"] });
      return c;
    } catch (e: unknown) {
      toast({ title: isAr ? "خطأ" : "Error", description: (e as Error).message, variant: "destructive" });
      return null;
    }
  }

  async function handleSaveDraft() {
    const c = await saveAsDraft();
    if (c) { toast({ title: isAr ? "تم حفظ المسودة" : "Draft saved" }); onCreated(c); }
  }

  async function handleSend() {
    const c = await saveAsDraft();
    if (c) setPendingSend(c);
  }

  async function handleConfirmSend() {
    if (!pendingSend) return;
    setSending(true);
    try {
      const result = await sendCampaign(pendingSend.id);
      qc.invalidateQueries({ queryKey: ["newsletter-campaigns"] });
      toast({ title: isAr ? "بدأ الإرسال" : "Campaign sending started", description: isAr ? `إجمالي المستلمين: ${result.totalRecipients}` : `${result.totalRecipients} recipients queued` });
      onCreated(pendingSend);
    } catch (e: unknown) {
      toast({ title: isAr ? "فشل الإرسال" : "Send failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setSending(false);
      setPendingSend(null);
    }
  }

  async function handlePreview() {
    if (!contentHtml.trim() || contentHtml === "<p></p>") {
      toast({ title: isAr ? "أضف محتوى أولاً" : "Add some content first", variant: "destructive" });
      return;
    }
    setPreviewLoading(true);
    try {
      const html = await fetchPreviewHtml(contentHtml, preheader);
      setPreviewHtml(html);
    } catch {
      toast({ title: isAr ? "فشل تحميل المعاينة" : "Preview failed", variant: "destructive" });
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleTestEmail() {
    if (!subject.trim() || !contentHtml.trim() || contentHtml === "<p></p>") {
      toast({ title: isAr ? "أضف الموضوع والمحتوى أولاً" : "Add subject and content first", variant: "destructive" });
      return;
    }
    if (!testEmail.trim()) {
      toast({ title: isAr ? "أدخل بريد الاختبار" : "Enter a test email address", variant: "destructive" });
      return;
    }
    setTestSending(true);
    try {
      const c = await createCampaign({ subject: subject.trim(), contentHtml, preheaderText: preheader.trim() });
      qc.invalidateQueries({ queryKey: ["newsletter-campaigns"] });
      await sendTestEmail(c.id, testEmail.trim());
      toast({ title: isAr ? "تم إرسال الاختبار" : "Test email sent", description: testEmail.trim() });
    } catch (e: unknown) {
      toast({ title: isAr ? "فشل الإرسال" : "Test send failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setTestSending(false);
    }
  }

  return (
    <>
      {pendingSend && (
        <SendConfirmModal campaign={pendingSend} activeCount={activeCount} onConfirm={handleConfirmSend} onCancel={() => setPendingSend(null)} isAr={isAr} sending={sending} />
      )}
      {previewHtml && (
        <PreviewModal html={previewHtml} onClose={() => setPreviewHtml(null)} isAr={isAr} />
      )}

      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800">{isAr ? "حملة جديدة" : "New Campaign"}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isAr ? `سيتم الإرسال إلى ${activeCount} مشترك نشط` : `Will send to ${activeCount} active subscriber${activeCount !== 1 ? "s" : ""}`}
            </p>
          </div>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-700 transition-colors"><X className="w-5 h-5" /></button>
        </div>

        {/* Subject */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {isAr ? "موضوع البريد" : "Email Subject"} *
          </label>
          <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder={isAr ? "مثال: أحدث نصائح الأمن السيبراني" : "e.g. Latest cybersecurity tips from BeAware"} className="h-10 text-sm" />
          <div className="flex items-center justify-between mt-1.5">
            <p className="text-xs text-slate-400">{isAr ? "اجعل الموضوع قصيراً وواضحاً (40–60 حرفاً مُنصح به)" : "Keep subject short and clear (40–60 characters recommended)"}</p>
            <span className={`text-xs tabular-nums ${subjectLen === 0 ? "text-slate-300" : subjectOk ? "text-emerald-600" : "text-amber-500"}`}>
              {subjectLen}
            </span>
          </div>
        </div>

        {/* Preheader */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            {isAr ? "نص المعاينة (اختياري)" : "Preheader text (optional)"}
          </label>
          <Input value={preheader} onChange={e => setPreheader(e.target.value)} placeholder={isAr ? "النص الذي يظهر في معاينة البريد في صندوق الوارد" : "Preview snippet shown in inbox before opening the email"} className="h-10 text-sm" maxLength={200} />
          <p className="text-xs text-slate-400 mt-1.5">
            {isAr ? "يظهر في صندوق الوارد بعد الموضوع (مخفي داخل البريد)" : "Visible in inbox preview after subject line — hidden inside email"}
          </p>
        </div>

        {/* Rich text editor */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-600">
              {isAr ? "محتوى البريد" : "Email Content"} *
            </label>
            <button type="button" onClick={handlePreview} disabled={previewLoading}
              className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-800 font-semibold transition-colors disabled:opacity-50">
              {previewLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Eye className="w-3.5 h-3.5" />}
              {isAr ? "معاينة كاملة" : "Full preview"}
            </button>
          </div>
          <RichTextEditor onChange={setContentHtml} />
          <p className="text-xs text-slate-400 mt-1.5">
            {isAr ? "سيتم إضافة رأس BeAware وتذييل إلغاء الاشتراك تلقائياً قبل الإرسال" : "BeAware header and unsubscribe footer are added automatically before sending"}
          </p>
        </div>

        {/* Test email */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-semibold text-slate-600">{isAr ? "إرسال اختباري" : "Test Email"}</span>
          </div>
          <div className="flex gap-2">
            <Input type="email" value={testEmail} onChange={e => setTestEmail(e.target.value)} placeholder={isAr ? "أدخل بريدك الإلكتروني" : "your@email.com"} className="h-9 text-sm flex-1" />
            <button onClick={handleTestEmail} disabled={testSending || !testEmail.trim()}
              className="flex items-center gap-1.5 shrink-0 text-xs font-semibold px-3 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-50">
              {testSending ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              {isAr ? "إرسال" : "Send test"}
            </button>
          </div>
          <p className="text-xs text-slate-400">{isAr ? "ترسل نسخة اختبارية مع [TEST] في الموضوع — لا تؤثر على حالة الحملة" : "Sends a copy with [TEST] prefix — does not affect campaign status"}</p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button onClick={onCancel} className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
            {isAr ? "إلغاء" : "Cancel"}
          </button>
          <button onClick={handleSaveDraft} className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
            {isAr ? "حفظ كمسودة" : "Save draft"}
          </button>
          <button onClick={handleSend} disabled={activeCount === 0}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            <Send className="w-3.5 h-3.5" />
            {isAr ? `إرسال إلى ${activeCount} مشترك` : `Send to ${activeCount} subscriber${activeCount !== 1 ? "s" : ""}`}
          </button>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Campaign row
// ─────────────────────────────────────────────────────────────────────────────

function CampaignRow({ campaign, isAr, activeCount, onSend, onDelete }: {
  campaign: Campaign; isAr: boolean; activeCount: number;
  onSend: () => void; onDelete: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const sent = campaign.status === "sent";
  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
      <td className="px-4 py-3 text-sm text-slate-800 font-medium max-w-[220px] truncate">{campaign.subject}</td>
      <td className="px-4 py-3">
        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${sent ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
          {sent ? <Send className="w-3 h-3" /> : <Mail className="w-3 h-3" />}
          {sent ? (isAr ? "مرسل" : "Sent") : (isAr ? "مسودة" : "Draft")}
        </span>
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">
        {sent ? (isAr ? `${campaign.sentCount ?? 0} مشترك` : `${campaign.sentCount ?? 0} recipients`) : "—"}
      </td>
      <td className="px-4 py-3 text-xs text-slate-500">
        {new Date(campaign.createdAt).toLocaleDateString(isAr ? "ar-SA" : "en-GB", { day: "2-digit", month: "short", year: "numeric" })}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          {!sent && (
            <button onClick={onSend} disabled={activeCount === 0}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 border border-blue-200 hover:border-blue-400 bg-blue-50 hover:bg-blue-100 rounded-lg px-2.5 py-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              <Send className="w-3 h-3" />{isAr ? "إرسال" : "Send"}
            </button>
          )}
          {!sent && (
            confirmDelete ? (
              <div className="flex items-center gap-1">
                <button onClick={() => { onDelete(); setConfirmDelete(false); }} className="text-xs text-red-600 font-semibold hover:underline">{isAr ? "تأكيد" : "Confirm"}</button>
                <button onClick={() => setConfirmDelete(false)} className="text-xs text-slate-400 hover:underline">{isAr ? "إلغاء" : "Cancel"}</button>
              </div>
            ) : (
              <button onClick={() => setConfirmDelete(true)}
                className="flex items-center gap-1 text-xs text-rose-500 hover:text-rose-700 border border-rose-200 hover:border-rose-400 bg-rose-50 hover:bg-rose-100 rounded-lg px-2.5 py-1 transition-colors">
                <Trash2 className="w-3 h-3" />{isAr ? "حذف" : "Delete"}
              </button>
            )
          )}
        </div>
      </td>
    </tr>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Campaigns panel
// ─────────────────────────────────────────────────────────────────────────────

function CampaignsPanel({ isAr, activeCount }: { isAr: boolean; activeCount: number }) {
  const [showForm,     setShowForm]     = useState(false);
  const [pendingSend,  setPendingSend]  = useState<Campaign | null>(null);
  const [sending,      setSending]      = useState(false);
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: campaigns = [], isLoading, refetch } = useQuery({
    queryKey: ["newsletter-campaigns"],
    queryFn: fetchCampaigns,
    staleTime: 30_000,
  });

  const deleteMut = useMutation({
    mutationFn: (id: number) => deleteCampaign(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["newsletter-campaigns"] }); toast({ title: isAr ? "تم الحذف" : "Deleted" }); },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  async function handleConfirmSend() {
    if (!pendingSend) return;
    setSending(true);
    try {
      const result = await sendCampaign(pendingSend.id);
      qc.invalidateQueries({ queryKey: ["newsletter-campaigns"] });
      toast({ title: isAr ? "بدأ الإرسال" : "Campaign sending started", description: isAr ? `إجمالي المستلمين: ${result.totalRecipients}` : `${result.totalRecipients} recipients queued` });
    } catch (e: unknown) {
      toast({ title: isAr ? "فشل الإرسال" : "Send failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setSending(false);
      setPendingSend(null);
    }
  }

  if (showForm) {
    return (
      <CampaignForm isAr={isAr} activeCount={activeCount}
        onCreated={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ["newsletter-campaigns"] }); }}
        onCancel={() => setShowForm(false)} />
    );
  }

  return (
    <>
      {pendingSend && (
        <SendConfirmModal campaign={pendingSend} activeCount={activeCount} onConfirm={handleConfirmSend} onCancel={() => setPendingSend(null)} isAr={isAr} sending={sending} />
      )}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button onClick={() => refetch()}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 border border-slate-200 rounded-lg px-3 py-2 hover:bg-slate-50 transition-colors">
            <RefreshCw className="w-3.5 h-3.5" />{isAr ? "تحديث" : "Refresh"}
          </button>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl px-4 py-2 transition-colors">
            <Plus className="w-4 h-4" />{isAr ? "حملة جديدة" : "New Campaign"}
          </button>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-slate-400 text-sm animate-pulse">{isAr ? "جارٍ التحميل…" : "Loading…"}</div>
        ) : campaigns.length === 0 ? (
          <div className="p-12 text-center border border-dashed border-slate-200 rounded-2xl">
            <Send className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-500">{isAr ? "لا توجد حملات بعد" : "No campaigns yet"}</p>
            <p className="text-xs text-slate-400 mt-1">{isAr ? "أنشئ أول حملة بريدية لك" : "Create your first campaign to get started"}</p>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  {[isAr ? "الموضوع" : "Subject", isAr ? "الحالة" : "Status", isAr ? "المرسل إليهم" : "Sent to", isAr ? "التاريخ" : "Date", isAr ? "الإجراءات" : "Actions"].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {campaigns.map(c => (
                  <CampaignRow key={c.id} campaign={c} isAr={isAr} activeCount={activeCount}
                    onSend={() => setPendingSend(c)} onDelete={() => deleteMut.mutate(c.id)} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Section — sub-tab switcher (Subscribers | Campaigns)
// ─────────────────────────────────────────────────────────────────────────────

export function AdminNewsletterSection({ isAr }: { isAr: boolean }) {
  const [subTab, setSubTab] = useState<"subscribers" | "campaigns">("subscribers");
  const [search, setSearch] = useState("");
  const [query,  setQuery ] = useState("");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: rows = [], isLoading, refetch } = useQuery({
    queryKey: ["newsletter-subscribers", query],
    queryFn:  () => fetchSubscribers(query || undefined),
    staleTime: 30_000,
  });

  const totalActive       = rows.filter(r => r.status === "active").length;
  const totalUnsubscribed = rows.filter(r => r.status === "unsubscribed").length;

  const mut = useMutation({
    mutationFn: async ({ action, id }: { action: "unsubscribe" | "resubscribe" | "delete"; id: number }) => {
      if (action === "unsubscribe") await unsubscribe(id);
      if (action === "resubscribe") await resubscribe(id);
      if (action === "delete")      await deleteSubscriber(id);
    },
    onSuccess: (_, { action }) => {
      qc.invalidateQueries({ queryKey: ["newsletter-subscribers"] });
      toast({ title: ({ unsubscribe: isAr ? "تم إلغاء الاشتراك" : "Unsubscribed", resubscribe: isAr ? "تم إعادة الاشتراك" : "Re-subscribed", delete: isAr ? "تم الحذف" : "Deleted" })[action] });
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const handleAction = useCallback(
    (action: "unsubscribe" | "resubscribe" | "delete", id: number) => mut.mutate({ action, id }),
    [mut],
  );

  function handleSearch(e: React.FormEvent) { e.preventDefault(); setQuery(search.trim()); }

  const tabs = [
    { key: "subscribers" as const, label: isAr ? "المشتركون" : "Subscribers" },
    { key: "campaigns"   as const, label: isAr ? "الحملات"    : "Campaigns"   },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label={isAr ? "إجمالي المشتركين" : "Total subscribers"} value={rows.length}      icon={Users}      color="bg-blue-100 text-blue-700" />
        <StatCard label={isAr ? "نشطون"            : "Active"}            value={totalActive}       icon={UserCheck2} color="bg-emerald-100 text-emerald-700" />
        <StatCard label={isAr ? "ألغوا الاشتراك"   : "Unsubscribed"}      value={totalUnsubscribed} icon={UserX2}     color="bg-rose-100 text-rose-700" />
      </div>

      {/* Sub-tab switcher */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setSubTab(t.key)}
            className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-all ${subTab === t.key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Subscribers tab ── */}
      {subTab === "subscribers" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-[220px]">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={isAr ? "ابحث بالبريد الإلكتروني…" : "Search by email…"} className="pl-9 h-9 text-sm" />
              </div>
              <Button type="submit" size="sm" variant="outline" className="h-9 shrink-0">{isAr ? "بحث" : "Search"}</Button>
              {query && <Button size="sm" variant="ghost" className="h-9 shrink-0" onClick={() => { setSearch(""); setQuery(""); }}>{isAr ? "مسح" : "Clear"}</Button>}
            </form>
            <div className="flex items-center gap-2">
              <button onClick={() => refetch()} className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 border border-slate-200 rounded-lg px-3 py-2 hover:bg-slate-50 transition-colors">
                <RefreshCw className="w-3.5 h-3.5" />{isAr ? "تحديث" : "Refresh"}
              </button>
              <button onClick={() => exportToCSV(rows)} disabled={rows.length === 0}
                className="flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg px-3 py-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                <Download className="w-3.5 h-3.5" />{isAr ? "تصدير CSV" : "Export CSV"}
              </button>
            </div>
          </div>

          <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm bg-white">
            {isLoading ? (
              <div className="p-8 text-center text-slate-400 text-sm animate-pulse">{isAr ? "جارٍ التحميل…" : "Loading…"}</div>
            ) : rows.length === 0 ? (
              <div className="p-12 text-center">
                <Mail className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-500">{query ? (isAr ? "لا توجد نتائج" : "No results found") : (isAr ? "لا يوجد مشتركون بعد" : "No subscribers yet")}</p>
                {!query && <p className="text-xs text-slate-400 mt-1">{isAr ? "سيظهر المشتركون هنا عند تفعيل نموذج الاشتراك في التذييل" : "Subscribers appear here once the footer newsletter form is active"}</p>}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      {[isAr ? "البريد الإلكتروني" : "Email", isAr ? "المصدر" : "Source", isAr ? "الحالة" : "Status", isAr ? "تاريخ الاشتراك" : "Subscribed", isAr ? "الإجراءات" : "Actions"].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(r => <SubscriberRow key={r.id} row={r} isAr={isAr} onAction={handleAction} />)}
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
        </div>
      )}

      {/* ── Campaigns tab ── */}
      {subTab === "campaigns" && <CampaignsPanel isAr={isAr} activeCount={totalActive} />}
    </div>
  );
}
