import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, ContentSubmission, ContentVersion } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Check, X, Clock, ArrowLeft, History, RotateCcw,
  FileText, BookOpen, Map, AlertCircle, ChevronDown, ChevronUp,
} from "lucide-react";

const TYPE_META: Record<string, { label: string; labelAr: string; icon: typeof FileText; color: string; bg: string; border: string }> = {
  hub:     { label: "Knowledge Hub", labelAr: "المحتوى", icon: FileText, color: "text-indigo-700", bg: "bg-indigo-50", border: "border-indigo-200" },
  course:  { label: "Course",        labelAr: "دورة",    icon: BookOpen, color: "text-blue-700",   bg: "bg-blue-50",   border: "border-blue-200"   },
  roadmap: { label: "Roadmap Track", labelAr: "مسار",   icon: Map,      color: "text-violet-700", bg: "bg-violet-50", border: "border-violet-200" },
};

const ACTION_META: Record<string, { label: string; color: string; bg: string }> = {
  create: { label: "New",    color: "text-emerald-700", bg: "bg-emerald-50" },
  edit:   { label: "Edit",   color: "text-amber-700",   bg: "bg-amber-50"   },
  delete: { label: "Delete", color: "text-red-700",     bg: "bg-red-50"     },
};

const STATUS_META: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:  { label: "Pending",  color: "text-amber-700",  bg: "bg-amber-50",   border: "border-amber-200"  },
  approved: { label: "Approved", color: "text-green-700",  bg: "bg-green-50",   border: "border-green-200"  },
  rejected: { label: "Rejected", color: "text-red-700",    bg: "bg-red-50",     border: "border-red-200"    },
};

function ts(d: string) {
  return new Date(d).toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

function shortId(id: string) {
  return id.length > 16 ? `${id.slice(0, 8)}…${id.slice(-4)}` : id;
}

function DiffField({ label, oldVal, newVal }: { label: string; oldVal: unknown; newVal: unknown }) {
  const oldStr = oldVal == null ? "" : String(oldVal);
  const newStr = newVal == null ? "" : String(newVal);
  if (oldStr === newStr) return null;
  return (
    <div className="mb-3">
      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1">{label}</p>
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-red-50 border border-red-200 rounded-xl p-2 text-xs text-red-800 font-mono break-all">
          {oldStr || <span className="italic text-red-400">—</span>}
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-2 text-xs text-green-800 font-mono break-all">
          {newStr || <span className="italic text-green-400">—</span>}
        </div>
      </div>
    </div>
  );
}

function ContentDiff({ sub }: { sub: ContentSubmission }) {
  const proposed = sub.proposedData;
  const previous = sub.previousData;
  const [showAll, setShowAll] = useState(false);

  if (sub.action === "create" || !previous) {
    const fields = Object.entries(proposed).filter(([k]) => !["id", "createdAt", "updatedAt"].includes(k));
    const visible = showAll ? fields : fields.slice(0, 8);
    return (
      <div>
        <p className="text-xs font-semibold text-slate-600 mb-3">New content proposal:</p>
        <div className="space-y-2">
          {visible.map(([k, v]) => (
            <div key={k} className="flex gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 w-28 shrink-0 mt-1">{k}</span>
              <span className="text-xs text-slate-700 font-mono break-all bg-green-50 border border-green-100 rounded-lg px-2 py-1 flex-1">
                {Array.isArray(v) ? JSON.stringify(v) : String(v ?? "—")}
              </span>
            </div>
          ))}
          {fields.length > 8 && (
            <button onClick={() => setShowAll(v => !v)}
              className="flex items-center gap-1 text-xs text-primary font-medium mt-1">
              {showAll ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {showAll ? "Show less" : `Show ${fields.length - 8} more fields`}
            </button>
          )}
        </div>
      </div>
    );
  }

  const keys = Array.from(new Set([...Object.keys(previous), ...Object.keys(proposed)]))
    .filter(k => !["id", "createdAt", "updatedAt"].includes(k));

  const changed = keys.filter(k => String(previous[k] ?? "") !== String(proposed[k] ?? ""));
  const unchanged = keys.filter(k => String(previous[k] ?? "") === String(proposed[k] ?? ""));
  const visible = showAll ? unchanged : [];

  return (
    <div>
      <div className="grid grid-cols-2 gap-1 mb-3">
        <div className="text-[10px] font-bold text-red-600 text-center uppercase tracking-wide">Previous</div>
        <div className="text-[10px] font-bold text-green-600 text-center uppercase tracking-wide">Proposed</div>
      </div>
      {changed.length === 0 ? (
        <p className="text-xs text-slate-400 italic text-center py-4">No field changes detected</p>
      ) : (
        changed.map(k => (
          <DiffField key={k} label={k} oldVal={previous[k]} newVal={proposed[k]} />
        ))
      )}
      {unchanged.length > 0 && (
        <>
          <button onClick={() => setShowAll(v => !v)}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 mt-1 mb-2">
            {showAll ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {showAll ? "Hide" : `Show`} {unchanged.length} unchanged fields
          </button>
          {visible.map(k => (
            <div key={k} className="flex gap-2 mb-1.5 opacity-50">
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400 w-28 shrink-0 mt-1">{k}</span>
              <span className="text-xs text-slate-500 font-mono break-all bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 flex-1">
                {String(previous[k] ?? "—")}
              </span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function VersionPanel({ contentType, contentId }: { contentType: string; contentId: number }) {
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: versions = [], isLoading } = useQuery<ContentVersion[]>({
    queryKey: ["versions", contentType, contentId],
    queryFn: () => api.getVersionHistory(contentType, contentId),
  });

  const revert = useMutation({
    mutationFn: ({ versionId }: { versionId: number }) =>
      api.revertToVersion(contentType, contentId, versionId),
    onSuccess: (_, { versionId }) => {
      const v = versions.find(x => x.id === versionId);
      toast({ title: `Reverted to version ${v?.version ?? ""}` });
      qc.invalidateQueries({ queryKey: ["versions", contentType, contentId] });
    },
    onError: (err: Error) => toast({ title: "Revert failed", description: err.message, variant: "destructive" }),
  });

  if (isLoading) {
    return <div className="space-y-2">{[0,1,2].map(i => <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />)}</div>;
  }

  if (versions.length === 0) {
    return <p className="text-xs text-slate-400 italic text-center py-6">No version history yet</p>;
  }

  return (
    <div className="space-y-2">
      {versions.map((v, i) => (
        <div key={v.id} className={`flex items-center justify-between p-3 rounded-xl border ${i === 0 ? "bg-blue-50 border-blue-200" : "bg-white border-slate-200"}`}>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold ${i === 0 ? "text-blue-700" : "text-slate-600"}`}>
                v{v.version} {i === 0 && <span className="text-[10px] font-normal text-blue-500 ml-1">(latest)</span>}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">{ts(v.createdAt)} · {shortId(v.createdBy)}</p>
          </div>
          {i > 0 && (
            <button
              onClick={() => { if (confirm(`Revert to version ${v.version}?`)) revert.mutate({ versionId: v.id }); }}
              disabled={revert.isPending}
              className="flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-primary border border-slate-200 hover:border-primary rounded-lg px-2.5 py-1.5 transition-colors">
              <RotateCcw className="w-3 h-3" />
              Revert
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function SubmissionDetail({
  sub,
  onBack,
}: {
  sub: ContentSubmission;
  onBack: () => void;
}) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [note, setNote] = useState("");
  const [activePanel, setActivePanel] = useState<"diff" | "versions">("diff");

  const typeMeta = TYPE_META[sub.contentType] ?? TYPE_META.hub;
  const actionMeta = ACTION_META[sub.action] ?? ACTION_META.edit;
  const statusMeta = STATUS_META[sub.status] ?? STATUS_META.pending;
  const TypeIcon = typeMeta.icon;

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["approvals"] });
    qc.invalidateQueries({ queryKey: ["approvals-count"] });
    onBack();
  };

  const approve = useMutation({
    mutationFn: () => api.approveSubmission(sub.id, note || undefined),
    onSuccess: () => { toast({ title: "Approved", description: "Content has been published." }); invalidate(); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const reject = useMutation({
    mutationFn: () => api.rejectSubmission(sub.id, note || undefined),
    onSuccess: () => { toast({ title: "Rejected", description: "Submission has been rejected." }); invalidate(); },
    onError: (e: Error) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <span className="text-slate-300">|</span>
        <span className="text-sm font-semibold text-slate-700">Submission #{sub.id}</span>
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${typeMeta.bg} ${typeMeta.color} border ${typeMeta.border}`}>
          <TypeIcon className="w-3 h-3" /> {typeMeta.label}
        </span>
        <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${actionMeta.bg} ${actionMeta.color}`}>
          {actionMeta.label}
        </span>
        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${statusMeta.bg} ${statusMeta.color} ${statusMeta.border}`}>
          {statusMeta.label}
        </span>
        <span className="text-xs text-slate-400">#{sub.contentId ?? "new"}</span>
      </div>

      {/* Submitter + time */}
      <div className="flex items-center gap-4 text-xs text-slate-500 bg-slate-50 rounded-xl px-4 py-3">
        <div>
          <span className="font-semibold text-slate-600">Submitted by</span>
          <span className="ml-2 font-mono bg-white border border-slate-200 rounded-md px-2 py-0.5">{shortId(sub.submittedBy)}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {ts(sub.submittedAt)}
        </div>
        {sub.reviewedAt && (
          <div>
            <span className="font-semibold">Reviewed:</span>
            <span className="ml-1">{ts(sub.reviewedAt)}</span>
          </div>
        )}
      </div>

      {/* Panel tabs */}
      <div className="flex gap-1 border-b border-slate-200">
        {([
          { id: "diff" as const, label: sub.action === "create" ? "Proposed Content" : "Changes (Diff)" },
          ...(sub.contentId ? [{ id: "versions" as const, label: "Version History" }] : []),
        ]).map(tab => (
          <button key={tab.id} onClick={() => setActivePanel(tab.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activePanel === tab.id ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700"}`}>
            {tab.id === "versions" && <History className="inline w-3.5 h-3.5 mr-1" />}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        {activePanel === "diff" && <ContentDiff sub={sub} />}
        {activePanel === "versions" && sub.contentId && (
          <VersionPanel contentType={sub.contentType} contentId={sub.contentId} />
        )}
      </div>

      {/* Review note + actions (only for pending) */}
      {sub.status === "pending" && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
          <p className="text-sm font-semibold text-slate-700">Review Decision</p>
          <textarea
            className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 resize-none focus:outline-none focus:border-primary"
            rows={3}
            placeholder="Optional note for submitter (shown on approve or reject)..."
            value={note}
            onChange={e => setNote(e.target.value)}
          />
          <div className="flex gap-2">
            <Button
              onClick={() => approve.mutate()}
              disabled={approve.isPending || reject.isPending}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl">
              <Check className="w-4 h-4" />
              {approve.isPending ? "Approving…" : "Approve & Publish"}
            </Button>
            <Button
              variant="outline"
              onClick={() => reject.mutate()}
              disabled={approve.isPending || reject.isPending}
              className="flex items-center gap-2 border-red-300 text-red-700 hover:bg-red-50 rounded-xl">
              <X className="w-4 h-4" />
              {reject.isPending ? "Rejecting…" : "Reject"}
            </Button>
          </div>
        </div>
      )}

      {/* Review note shown for reviewed items */}
      {sub.status !== "pending" && sub.reviewNote && (
        <div className={`flex items-start gap-3 p-4 rounded-2xl border ${
          sub.status === "approved" ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"
        }`}>
          <AlertCircle className={`w-4 h-4 mt-0.5 shrink-0 ${sub.status === "approved" ? "text-green-600" : "text-red-600"}`} />
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-0.5">Review note</p>
            <p className="text-sm text-slate-600">{sub.reviewNote}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminApprovalsSection({ isAr }: { isAr: boolean }) {
  const [statusFilter, setStatusFilter] = useState<"pending" | "approved" | "rejected">("pending");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const { data: submissions = [], isLoading, refetch } = useQuery<ContentSubmission[]>({
    queryKey: ["approvals", statusFilter, typeFilter],
    queryFn: () => api.getApprovals(statusFilter, typeFilter === "all" ? undefined : typeFilter),
    retry: 1,
  });

  const selected = selectedId != null ? submissions.find(s => s.id === selectedId) : null;

  const pendingCount = submissions.filter(s => s.status === "pending").length;

  if (selected) {
    return <SubmissionDetail sub={selected} onBack={() => setSelectedId(null)} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            {isAr ? "موافقة المحتوى" : "Content Approvals"}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {isAr
              ? "مراجعة واعتماد أو رفض طلبات المحتوى المعلقة"
              : "Review, approve, or reject pending content submissions"}
          </p>
        </div>
        <button onClick={() => refetch()}
          className="text-xs text-slate-500 hover:text-primary border border-slate-200 rounded-lg px-3 py-1.5 transition-colors">
          ↻ Refresh
        </button>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-1 border-b border-slate-200">
        {(["pending", "approved", "rejected"] as const).map(s => {
          const m = STATUS_META[s];
          return (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize flex items-center gap-1.5 ${
                statusFilter === s ? "border-primary text-primary" : "border-transparent text-slate-500 hover:text-slate-700"
              }`}>
              {isAr ? m.label : s.charAt(0).toUpperCase() + s.slice(1)}
              {s === "pending" && pendingCount > 0 && (
                <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Type filter */}
      <div className="flex gap-2 flex-wrap">
        {[{ id: "all", label: "All Types" }, { id: "hub", label: "Knowledge Hub" }, { id: "course", label: "Courses" }, { id: "roadmap", label: "Roadmap" }].map(t => (
          <button key={t.id} onClick={() => setTypeFilter(t.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              typeFilter === t.id
                ? "bg-primary text-white border-primary"
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Submissions list */}
      {isLoading ? (
        <div className="space-y-3">
          {[0,1,2,3].map(i => <div key={i} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />)}
        </div>
      ) : submissions.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Check className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium">
            {statusFilter === "pending"
              ? (isAr ? "لا توجد طلبات معلقة" : "No pending submissions")
              : isAr ? "لا توجد طلبات" : `No ${statusFilter} submissions`}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {submissions.map(sub => {
            const typeMeta = TYPE_META[sub.contentType] ?? TYPE_META.hub;
            const actionMeta = ACTION_META[sub.action] ?? ACTION_META.edit;
            const statusMeta = STATUS_META[sub.status] ?? STATUS_META.pending;
            const TypeIcon = typeMeta.icon;
            const title = (sub.proposedData?.titleEn as string) || (sub.proposedData?.title as string) || `${typeMeta.label} #${sub.contentId ?? "new"}`;

            return (
              <button
                key={sub.id}
                onClick={() => setSelectedId(sub.id)}
                className="w-full text-left bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-4 transition-all hover:shadow-sm">
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${typeMeta.bg} border ${typeMeta.border}`}>
                    <TypeIcon className={`w-4 h-4 ${typeMeta.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-slate-800 truncate">{title}</p>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${actionMeta.bg} ${actionMeta.color}`}>
                        {actionMeta.label}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${statusMeta.bg} ${statusMeta.color} ${statusMeta.border}`}>
                        {statusMeta.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {ts(sub.submittedAt)}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">{shortId(sub.submittedBy)}</span>
                    </div>
                  </div>
                  <span className="text-slate-300 text-lg shrink-0">›</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
