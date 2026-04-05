const API_BASE = "/api/records";
const API_ROOT = "/api";

export interface AnalyticsSummary {
  range: string;
  startDate: string;
  endDate: string;
  today: { total: number; unique_sessions: number };
  pageViews: { page: string; total: number; unique_sessions: number }[];
  quiz: { starts: number; completions: number; avg_score: number | null };
  survey: { starts: number; completions: number; avg_pct: number | null };
  booking: { starts: number; submits: number };
  topServices: { service: string; clicks: number }[];
  topCtas: { label: string; clicks: number }[];
  recentEvents: {
    id: number;
    event_type: string;
    page: string | null;
    metadata: Record<string, unknown> | null;
    created_at: string;
  }[];
  dailyTrend: { date: string; total: number; unique_sessions: number }[];
  funnel: {
    pageViews: number;
    serviceClicks: number;
    bookingStarts: number;
    bookingSubmits: number;
    quizStarts: number;
    quizCompletions: number;
    surveyStarts: number;
    surveyCompletions: number;
  };
  serviceBreakdown: { service: string; clicks: number; bookings: number }[];
  insights: {
    topService: string | null;
    topServiceClicks: number;
    bookingConversionRate: number;
    quizCompletionRate: number;
    surveyCompletionRate: number;
  };
}

export interface SiteMetric {
  key: string;
  value: number;
  labelEn: string;
  labelAr: string;
  suffix: string;
  updatedAt: string;
}

export interface MetricAuditLog {
  id: number;
  metricKey: string;
  oldValue: number;
  newValue: number;
  changedBy: string;
  note: string | null;
  changedAt: string;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

export const api = {
  saveAssessmentResult: (data: {
    userName: string;
    difficulty: string;
    score: number;
    total: number;
    percentage: number;
    categoryBreakdown?: unknown;
  }) => apiFetch("/assessment-results", { method: "POST", body: JSON.stringify(data) }),

  saveQuizResult: (data: {
    userName: string;
    score: number;
    total: number;
    percentage: number;
  }) => apiFetch("/quiz-results", { method: "POST", body: JSON.stringify(data) }),

  saveBooking: (data: {
    name: string;
    email: string;
    phone?: string;
    service?: string;
    date: string;
    time: string;
    notes?: string;
  }) => apiFetch("/bookings", { method: "POST", body: JSON.stringify(data) }),

  saveSurveyResponse: (data: {
    answers: unknown;
    overallScore?: number;
    domainScores?: unknown;
  }) => apiFetch("/survey-responses", { method: "POST", body: JSON.stringify(data) }),

  getAssessmentResults: () => apiFetch<unknown[]>("/assessment-results"),
  getBookings: () => apiFetch<unknown[]>("/bookings"),
  getSurveyResponses: () => apiFetch<unknown[]>("/survey-responses"),
  getQuizResults: () => apiFetch<unknown[]>("/quiz-results"),

  getMetrics: () =>
    fetch(`${API_ROOT}/metrics`, { credentials: "include" })
      .then(r => r.json()) as Promise<SiteMetric[]>,

  updateMetric: (key: string, value: number, note?: string) =>
    fetch(`${API_ROOT}/metrics/${key}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value, note }),
    }).then(async (res) => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || "Request failed");
      }
      return res.json() as Promise<SiteMetric>;
    }),

  getMetricsAudit: () =>
    fetch(`${API_ROOT}/metrics/audit`, { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to fetch audit log");
        return res.json() as Promise<MetricAuditLog[]>;
      }),

  rollbackMetric: (key: string, auditId: number) =>
    fetch(`${API_ROOT}/metrics/${key}/rollback`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ auditId }),
    }).then(async (res) => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || "Rollback failed");
      }
      return res.json() as Promise<SiteMetric>;
    }),

  sendContactForm: (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    type?: string;
    message: string;
  }) =>
    fetch(`${API_ROOT}/contact`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async (res) => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error || "Request failed");
      }
      return res.json() as Promise<{ success: boolean }>;
    }),

  getAnalyticsSummary: (range = "30d", from?: string, to?: string) => {
    const params = new URLSearchParams({ range });
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    return fetch(`${API_ROOT}/analytics/summary?${params}`, { credentials: "include" }).then(
      async (res) => {
        if (!res.ok) throw new Error("Failed to fetch analytics");
        return res.json() as Promise<AnalyticsSummary>;
      },
    );
  },
};
