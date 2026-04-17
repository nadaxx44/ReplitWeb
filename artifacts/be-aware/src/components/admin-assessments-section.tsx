import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, AdminAssessmentResult } from "@/lib/api";
import { Loader2, Target } from "lucide-react";

function fmt(d: string) {
  try { return new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
  catch { return d; }
}

function shortUserId(id: string) {
  return id.length > 20 ? `${id.slice(0, 12)}…${id.slice(-6)}` : id;
}

const DIFFICULTY_COLORS: Record<string, string> = {
  beginner:     "bg-green-50 text-green-700 border-green-200",
  intermediate: "bg-amber-50 text-amber-700 border-amber-200",
  advanced:     "bg-red-50 text-red-700 border-red-200",
};

interface Props { isAr: boolean }

export function AdminAssessmentsSection({ isAr }: Props) {
  const [difficultyFilter, setDifficultyFilter] = useState("all");

  const { data: results = [], isLoading } = useQuery<AdminAssessmentResult[]>({
    queryKey: ["admin-assessment-results"],
    queryFn: () => api.getAdminAssessmentResults(),
    staleTime: 30_000,
  });

  const difficulties = [...new Set(results.map(r => r.difficulty))].sort();
  const filtered = difficultyFilter === "all" ? results : results.filter(r => r.difficulty === difficultyFilter);

  const avgPercent = results.length > 0
    ? Math.round(results.reduce((s, r) => s + r.percentage, 0) / results.length)
    : 0;
  const passed = results.filter(r => r.percentage >= 60).length;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-slate-100 rounded-2xl p-4">
          <p className="text-xs text-muted-foreground mb-1">{isAr ? "إجمالي الاختبارات" : "Total Assessments"}</p>
          <p className="text-2xl font-bold">{results.length}</p>
        </div>
        <div className="bg-white border border-green-100 rounded-2xl p-4">
          <p className="text-xs text-muted-foreground mb-1">{isAr ? "نجح (≥60%)" : "Passed (≥60%)"}</p>
          <p className="text-2xl font-bold text-green-700">{passed}</p>
        </div>
        <div className="bg-white border border-blue-100 rounded-2xl p-4">
          <p className="text-xs text-muted-foreground mb-1">{isAr ? "متوسط النسبة" : "Avg. Score"}</p>
          <p className="text-2xl font-bold text-blue-700">{avgPercent}%</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setDifficultyFilter("all")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${difficultyFilter === "all" ? "bg-[#0F4C81] text-white" : "text-slate-500 hover:bg-slate-100"}`}
        >
          {isAr ? "الكل" : "All"}
        </button>
        {difficulties.map(d => (
          <button
            key={d}
            onClick={() => setDifficultyFilter(d)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${difficultyFilter === d ? "bg-[#0F4C81] text-white" : "text-slate-500 hover:bg-slate-100"}`}
          >
            {d}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Target className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">{isAr ? "لا توجد نتائج" : "No results found"}</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-left">
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">User</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Name</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Difficulty</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Score</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">%</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500 max-w-[120px] truncate">{shortUserId(r.userId)}</td>
                  <td className="px-4 py-3 text-xs text-slate-700">{r.userName ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border capitalize ${DIFFICULTY_COLORS[r.difficulty] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
                      {r.difficulty}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-slate-800">{r.score}/{r.total}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-bold ${r.percentage >= 60 ? "text-green-700" : "text-red-600"}`}>
                      {r.percentage}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">{fmt(r.completedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
