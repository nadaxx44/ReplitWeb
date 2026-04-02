const API_BASE = "/api/records";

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
};
