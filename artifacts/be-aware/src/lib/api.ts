const API_BASE = "/api/records";
const API_ROOT = "/api";

export interface HomepageVideo {
  id: number;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  img: string;
  sourceType: string;
  videoUrl: string;
  duration: string;
  tags: string[];
  tagsAr: string[];
  language: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HubContent {
  id: number;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  contentType: string;
  sourceType: string;
  url: string;
  fileName: string;
  img: string;
  bodyEn: string;
  bodyAr: string;
  category: string;
  tags: string[];
  tagsAr: string[];
  audience: string;
  framework: string;
  frameworks: string[];
  language: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  readTime: string;
  duration: string;
  // LMS elevation fields
  lmsEnabled: boolean;
  lmsContentType: string;
  lmsVideoUrl: string;
  lmsCompletionMode: string;
  lmsQuizEnabled: boolean;
  lmsCertEnabled: boolean;
  lmsAssignable: boolean;
  lmsPassingScore: number;
  lmsMaxAttempts: number;
  hubType: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestion {
  id: string;
  questionEn: string;
  questionAr: string;
  options: { en: string; ar: string }[];
  correctIndex: number;
}

export interface ContentItem {
  id: string;
  type: "video" | "pdf" | "text" | "link" | "quiz" | "live_session";
  titleEn: string;
  titleAr: string;
  url?: string;         // video/pdf/link/live_session: embed, download, or meeting URL
  text?: string;        // text type: rich text content
  duration?: string;    // video: e.g. "12:30"
  questions?: QuizQuestion[];  // quiz type
  scheduledAt?: string;        // live_session: ISO date-time
  notes?: string;              // live_session: additional info
}

export interface CourseModule {
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  contentItems?: ContentItem[];
}

export type CourseStatus = "draft" | "in_review" | "approved" | "published" | "archived";

export interface AdminCourse {
  id: number;
  framework: string;
  category: string;
  nameEn: string;
  nameAr: string;
  fullNameEn: string;
  fullNameAr: string;
  shortDescEn: string;
  shortDescAr: string;
  descEn: string;
  descAr: string;
  learnEn: string[];
  learnAr: string[];
  duration: string;
  level: string;
  modules: CourseModule[];
  isPopular: boolean;
  isRecommended: boolean;
  isPublished: boolean;
  sortOrder: number;
  isPaid: boolean;
  price: number;
  currency: string;
  // Governance fields
  status: CourseStatus;
  createdBy: string | null;
  lastEditedBy: string | null;
  rejectionNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CourseHistoryVersion {
  id: number;
  version: number;
  createdBy: string;
  createdAt: string;
  data: Record<string, unknown>;
}

export interface CourseHistorySubmission {
  id: number;
  status: string;
  submittedBy: string;
  submittedAt: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNote: string | null;
}

export interface CourseSession {
  id: number;
  courseId: number;
  date: string;
  time: string;
  endTime: string;
  mode: string;
  location: string;
  capacity: number;
  registeredCount: number;
  timezone: string;
  registrationOpen: boolean;
  isActive: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
  courseNameEn?: string | null;
  courseNameAr?: string | null;
  framework?: string | null;
}

export interface AdminCourseBooking {
  id: number;
  sessionId: number;
  courseId: number;
  userId: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  notes: string;
  status: string;
  createdAt: string;
  sessionDate: string | null;
  sessionTime: string | null;
  sessionEndTime: string | null;
  sessionMode: string | null;
  sessionLocation: string | null;
  courseNameEn: string | null;
  courseNameAr: string | null;
}

export interface SurveyQuestion {
  id: string;
  type: "multiple_choice" | "text" | "rating";
  text: string;
  textAr?: string;
  domain?: string;
  domainAr?: string;
  shortDomain?: string;
  shortDomainAr?: string;
  options?: string[];
  optionsAr?: string[];
  required?: boolean;
  scoreWeight?: number;
  correctAnswer?: string;
}

export interface MaturityDomainRecommendation {
  low: string;
  lowAr: string;
  medium: string;
  mediumAr: string;
  high: string;
  highAr: string;
}

export interface MaturityScoreConfig {
  weights: Record<string, number>;
  recommendations: Record<string, MaturityDomainRecommendation>;
}

export type SurveyVisibility = "public" | "hidden" | "private" | "direct-link" | "authenticated";
export type SurveyStatus = "draft" | "published" | "archived";

export interface AdminSurvey {
  id: number;
  title: string;
  titleAr?: string;
  framework: string | null;
  description: string | null;
  descriptionAr?: string;
  questions: SurveyQuestion[];
  isPublished: boolean;
  surveyStatus: SurveyStatus;
  // Visibility controls how this survey is exposed to the public
  visibility: SurveyVisibility;
  scoreConfig: MaturityScoreConfig | null;
  // Sharing & access settings
  requireLogin: boolean;
  allowAnonymous: boolean;
  oneResponsePerUser: boolean;
  oneResponsePerIp: boolean;
  expiryDate: string | null;
  maxResponses: number | null;
  createdAt: string;
  updatedAt: string;
  // Computed from join
  responseCount?: number;
}

export interface PublicSurvey {
  id: number;
  title: string;
  titleAr: string | null;
  description: string | null;
  descriptionAr: string | null;
  questions: SurveyQuestion[];
  visibility: SurveyVisibility;
  requireLogin: boolean;
  allowAnonymous: boolean;
  oneResponsePerUser: boolean;
  oneResponsePerIp: boolean;
  expiryDate: string | null;
  maxResponses: number | null;
}

export interface SurveySubmissionResponse {
  ok: boolean;
  id: number;
}

export interface SurveyResponsesResult {
  survey: { id: number; title: string; titleAr: string | null };
  total: number;
  submissions: Array<{
    id: number;
    surveyId: number;
    userId: string | null;
    ip: string | null;
    answers: Record<string, string | number | string[]>;
    submittedAt: string;
  }>;
  aggregated: Array<{
    questionId: string;
    text: string;
    type: string;
    tally: Record<string, number>;
    textAnswers: string[];
  }>;
}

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

export interface SiteSetting {
  key: string;
  value: string;
  labelEn: string;
  labelAr: string;
  updatedAt: string;
}

export interface FooterLink {
  id: number;
  section: string;
  titleEn: string;
  titleAr: string;
  url: string;
  openNewTab: boolean;
  isVisible: boolean;
  orderIndex: number;
}

export interface AdminBooking {
  id: number;
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  service: string | null;
  date: string;
  time: string;
  notes: string | null;
  status: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  type: string | null;
  message: string;
  isRead: boolean;
  createdAt: string;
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

export interface ContentSubmission {
  id: number;
  contentType: string;
  contentId: number | null;
  action: string;
  status: string;
  submittedBy: string;
  submittedAt: string;
  proposedData: Record<string, unknown>;
  previousData: Record<string, unknown> | null;
  reviewNote: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
}

export interface ContentVersion {
  id: number;
  contentType: string;
  contentId: number;
  version: number;
  data: Record<string, unknown>;
  createdBy: string;
  createdAt: string;
  submissionId: number | null;
}

export type SodRole = "user" | "reviewer" | "approver" | "auditor" | "admin";

export interface ManagedUser {
  userId: string;
  email: string;
  displayName: string;
  imageUrl: string | null;
  role: SodRole;
  isActive: boolean;
  assignedBy: string | null;
  assignedAt: string | null;
  lastActiveAt: string | null;
  createdAt: string;
}

export interface RoleAuditEntry {
  id: number;
  targetUserId: string;
  targetUserEmail: string | null;
  changedBy: string;
  changedByEmail: string | null;
  action: string;
  oldRole: string | null;
  newRole: string | null;
  changedAt: string;
}

export interface MyRole {
  role: SodRole;
  isActive: boolean;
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
    serviceId?: number;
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

  getBeneficiaries: () =>
    fetch(`${API_ROOT}/metrics/beneficiaries`)
      .then(r => r.json()) as Promise<{ total: number; last7Days: number; last30Days: number }>,

  trackBeneficiaryEvent: (payload: { userId?: string; sessionId?: string; eventType: string }) =>
    fetch(`${API_ROOT}/events/beneficiary`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(r => r.json()),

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

  // ── Content: Courses ──────────────────────────────────────────────────────
  getCourses: (framework?: string) => {
    const url = framework
      ? `${API_ROOT}/content/courses?framework=${framework}`
      : `${API_ROOT}/content/courses`;
    return fetch(url, { credentials: "include" }).then(r => r.json()) as Promise<AdminCourse[]>;
  },

  getCourseById: (id: number, preview = false) =>
    fetch(`${API_ROOT}/content/courses/${id}${preview ? "?preview=1" : ""}`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Course not found"); return r.json() as Promise<AdminCourse>; }),

  getAdminCourses: () =>
    fetch(`${API_ROOT}/content/admin/courses`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<AdminCourse[]>; }),

  createCourse: (data: Omit<AdminCourse, "id" | "createdAt" | "updatedAt">) =>
    fetch(`${API_ROOT}/content/admin/courses`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<AdminCourse>; }),

  updateCourse: (id: number, data: Partial<AdminCourse>) =>
    fetch(`${API_ROOT}/content/admin/courses/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<AdminCourse>; }),

  deleteCourse: (id: number) =>
    fetch(`${API_ROOT}/content/admin/courses/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed to delete course"); } return r.json(); }),

  duplicateCourse: (id: number) =>
    fetch(`${API_ROOT}/content/admin/courses/${id}/duplicate`, { method: "POST", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<AdminCourse>; }),

  submitCourseForReview: (id: number) =>
    fetch(`${API_ROOT}/content/admin/courses/${id}/submit-review`, { method: "POST", credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { course: AdminCourse } }),

  approveCourse: (id: number, note?: string) =>
    fetch(`${API_ROOT}/content/admin/courses/${id}/approve`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminCourse; }),

  rejectCourse: (id: number, note: string) =>
    fetch(`${API_ROOT}/content/admin/courses/${id}/reject`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminCourse; }),

  publishCourse: (id: number) =>
    fetch(`${API_ROOT}/content/admin/courses/${id}/publish`, { method: "POST", credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminCourse; }),

  archiveCourse: (id: number) =>
    fetch(`${API_ROOT}/content/admin/courses/${id}/archive`, { method: "POST", credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminCourse; }),

  getCourseHistory: (id: number) =>
    fetch(`${API_ROOT}/content/admin/courses/${id}/history`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { versions: CourseHistoryVersion[]; submissions: CourseHistorySubmission[] }; }),

  getSurveyHistory: (_id: number): Promise<{ versions: CourseHistoryVersion[]; submissions: CourseHistorySubmission[] }> =>
    Promise.resolve({ versions: [], submissions: [] }),

  bulkCourseAction: (ids: number[], action: "publish" | "unpublish" | "archive" | "delete") =>
    fetch(`${API_ROOT}/content/admin/courses/bulk-action`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, action }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { ok: boolean; affected: number }; }),

  translateFields: (fields: {
    nameEn?: string; nameAr?: string;
    fullNameEn?: string; fullNameAr?: string;
    shortDescEn?: string; shortDescAr?: string;
    descEn?: string; descAr?: string;
    learnEn?: string[]; learnAr?: string[];
  }) =>
    fetch(`${API_ROOT}/content/translate`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Translation failed"); return j as { translated: Record<string, unknown>; tasks: Array<{ key: string; dir: string }> }; }),

  // ── Sessions ──────────────────────────────────────────────────────────────
  getCourseSessions: (courseId: number) =>
    fetch(`${API_ROOT}/courses/${courseId}/sessions`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<CourseSession[]>; }),

  getAdminSessions: (courseId?: number) => {
    const url = courseId ? `${API_ROOT}/admin/sessions?courseId=${courseId}` : `${API_ROOT}/admin/sessions`;
    return fetch(url, { credentials: "include" }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<CourseSession[]>; });
  },

  createCourseSession: (courseId: number, data: { date: string; time: string; endTime?: string; mode?: string; location?: string; capacity?: number; timezone?: string; registrationOpen?: boolean; notes?: string }) =>
    fetch(`${API_ROOT}/admin/courses/${courseId}/sessions`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<CourseSession>; }),

  updateCourseSession: (id: number, data: Partial<CourseSession>) =>
    fetch(`${API_ROOT}/admin/sessions/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<CourseSession>; }),

  deleteCourseSession: (id: number) =>
    fetch(`${API_ROOT}/admin/sessions/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  bookCourse: (data: { sessionId: number; courseId: number; name: string; email: string; phone?: string; organization?: string; notes?: string }) =>
    fetch(`${API_ROOT}/courses/book`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<AdminCourseBooking>; }),

  getAdminCourseBookings: () =>
    fetch(`${API_ROOT}/admin/course-bookings`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<AdminCourseBooking[]>; }),

  updateCourseBookingStatus: (id: number, status: string) =>
    fetch(`${API_ROOT}/admin/course-bookings/${id}`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<AdminCourseBooking>; }),

  deleteCourseBooking: (id: number) =>
    fetch(`${API_ROOT}/admin/course-bookings/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  // ── Public Surveys ─────────────────────────────────────────────────────────
  getPublicSurvey: (id: number, userId?: string) => {
    const url = userId
      ? `${API_ROOT}/public/surveys/${id}?userId=${encodeURIComponent(userId)}`
      : `${API_ROOT}/public/surveys/${id}`;
    return fetch(url)
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as PublicSurvey; });
  },

  submitPublicSurvey: (id: number, data: { answers: Record<string, string | number | string[]>; userId?: string }) =>
    fetch(`${API_ROOT}/public/surveys/${id}/submit`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as SurveySubmissionResponse; }),

  getAdminSurveyResponses: (id: number) =>
    fetch(`${API_ROOT}/content/admin/surveys/${id}/responses`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as SurveyResponsesResult; }),

  // ── Content: Surveys ──────────────────────────────────────────────────────
  getAdminSurveys: () =>
    fetch(`${API_ROOT}/content/admin/surveys`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<AdminSurvey[]>; }),

  createSurvey: (data: Omit<AdminSurvey, "id" | "createdAt" | "updatedAt">) =>
    fetch(`${API_ROOT}/content/admin/surveys`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<AdminSurvey>; }),

  updateSurvey: (id: number, data: Partial<AdminSurvey>) =>
    fetch(`${API_ROOT}/content/admin/surveys/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<AdminSurvey>; }),

  deleteSurvey: (id: number) =>
    fetch(`${API_ROOT}/content/admin/surveys/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  duplicateSurvey: (id: number) =>
    fetch(`${API_ROOT}/content/admin/surveys/${id}/duplicate`, { method: "POST", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<AdminSurvey>; }),

  publishSurvey: (id: number) =>
    fetch(`${API_ROOT}/content/admin/surveys/${id}/publish`, { method: "POST", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<AdminSurvey>; }),

  unpublishSurvey: (id: number) =>
    fetch(`${API_ROOT}/content/admin/surveys/${id}/unpublish`, { method: "POST", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<AdminSurvey>; }),

  archiveSurvey: (id: number) =>
    fetch(`${API_ROOT}/content/admin/surveys/${id}/archive`, { method: "POST", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<AdminSurvey>; }),

  getSurveyResponseCount: (id: number) =>
    fetch(`${API_ROOT}/content/admin/surveys/${id}/response-count`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<{ count: number }>; }),

  // ── Hub: Homepage Videos ──────────────────────────────────────────────────
  getHomepageVideos: () =>
    fetch(`${API_ROOT}/hub/videos`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<HomepageVideo[]>; }),

  getAdminHomepageVideos: () =>
    fetch(`${API_ROOT}/hub/admin/videos`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<HomepageVideo[]>; }),

  createHomepageVideo: (data: Omit<HomepageVideo, "id" | "createdAt" | "updatedAt">) =>
    fetch(`${API_ROOT}/hub/admin/videos`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<HomepageVideo>; }),

  updateHomepageVideo: (id: number, data: Partial<HomepageVideo>) =>
    fetch(`${API_ROOT}/hub/admin/videos/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<HomepageVideo>; }),

  deleteHomepageVideo: (id: number) =>
    fetch(`${API_ROOT}/hub/admin/videos/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  reorderHomepageVideo: (id: number, sortOrder: number) =>
    fetch(`${API_ROOT}/hub/admin/videos/${id}/reorder`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sortOrder }),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<HomepageVideo>; }),

  publishHomepageVideo: (id: number, isPublished: boolean) =>
    fetch(`${API_ROOT}/hub/admin/videos/${id}/publish`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished }),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<HomepageVideo>; }),

  // ── Hub: Knowledge Hub Content ────────────────────────────────────────────
  getHubContent: (filters?: { type?: string; category?: string; search?: string; audience?: string; framework?: string; featured?: boolean; hubType?: string }) => {
    const params = new URLSearchParams();
    if (filters?.type) params.set("type", filters.type);
    if (filters?.category) params.set("category", filters.category);
    if (filters?.search) params.set("search", filters.search);
    if (filters?.audience) params.set("audience", filters.audience);
    if (filters?.framework) params.set("framework", filters.framework);
    if (filters?.featured) params.set("featured", "true");
    if (filters?.hubType) params.set("hubType", filters.hubType);
    const qs = params.toString();
    return fetch(`${API_ROOT}/hub/content${qs ? `?${qs}` : ""}`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<HubContent[]>; });
  },

  getAdminHubContent: () =>
    fetch(`${API_ROOT}/hub/admin/content`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<HubContent[]>; }),

  createHubContent: (data: Omit<HubContent, "id" | "createdAt" | "updatedAt">) =>
    fetch(`${API_ROOT}/hub/admin/content`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<HubContent>; }),

  updateHubContent: (id: number, data: Partial<HubContent>) =>
    fetch(`${API_ROOT}/hub/admin/content/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<HubContent>; }),

  deleteHubContent: (id: number) =>
    fetch(`${API_ROOT}/hub/admin/content/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => {
        if (!r.ok) {
          const body = await r.json().catch(() => ({}));
          throw new Error((body as { error?: string }).error || `Delete failed (${r.status})`);
        }
        return r.json();
      }),

  getHubContentLmsInfo: (id: number): Promise<{ lmsCourse: { id: number; titleEn: string; titleAr: string } | null; learnerCount: number }> =>
    fetch(`${API_ROOT}/hub/admin/content/${id}/lms-info`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  publishHubContent: (id: number, isPublished: boolean) =>
    fetch(`${API_ROOT}/hub/admin/content/${id}/publish`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished }),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<HubContent>; }),

  featureHubContent: (id: number, isFeatured: boolean) =>
    fetch(`${API_ROOT}/hub/admin/content/${id}/featured`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured }),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<HubContent>; }),

  // ── Settings ──────────────────────────────────────────────────────────────
  getSettings: () =>
    fetch(`${API_ROOT}/settings`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<SiteSetting[]>; }),

  updateSetting: (key: string, value: string) =>
    fetch(`${API_ROOT}/settings/${key}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value }),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<SiteSetting>; }),

  // ── Footer Links ────────────────────────────────────────────────────────────
  getFooterLinks: () =>
    fetch(`${API_ROOT}/footer-links`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<FooterLink[]>; }),

  createFooterLink: (data: Omit<FooterLink, "id">) =>
    fetch(`${API_ROOT}/footer-links`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<FooterLink>; }),

  updateFooterLink: (id: number, data: Partial<Omit<FooterLink, "id">>) =>
    fetch(`${API_ROOT}/footer-links/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<FooterLink>; }),

  deleteFooterLink: (id: number) =>
    fetch(`${API_ROOT}/footer-links/${id}`, {
      method: "DELETE", credentials: "include",
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json(); }),

  // ── Submissions ────────────────────────────────────────────────────────────
  getAdminBookings: () =>
    fetch(`${API_ROOT}/submissions/bookings`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<AdminBooking[]>; }),

  updateBookingStatus: (id: number, status: string) =>
    fetch(`${API_ROOT}/submissions/bookings/${id}/status`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).then(async r => { if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed"); } return r.json() as Promise<AdminBooking>; }),

  getAdminContacts: () =>
    fetch(`${API_ROOT}/submissions/contacts`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<ContactSubmission[]>; }),

  markContactRead: (id: number, isRead: boolean) =>
    fetch(`${API_ROOT}/submissions/contacts/${id}/read`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead }),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<ContactSubmission>; }),

  // ── Profile ────────────────────────────────────────────────────────────────
  getProfileActivity: () =>
    fetch(`${API_ROOT}/profile/activity`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<ProfileActivity>; }),

  // ── Maturity Survey ────────────────────────────────────────────────────────
  getMaturitySurveyDb: () =>
    fetch(`${API_ROOT}/surveys/maturity`, { credentials: "include" })
      .then(async r => { if (!r.ok) return null; return r.json() as Promise<MaturitySurveyRecord>; })
      .catch(() => null),

  resetMaturitySurveyDefaults: () =>
    fetch(`${API_ROOT}/content/admin/surveys/maturity/reset`, {
      method: "POST", credentials: "include",
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<MaturitySurveyRecord>; }),

  // ── Cyber Stats ─────────────────────────────────────────────────────────────
  getPublicStats: () =>
    fetch(`${API_ROOT}/stats`)
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<CyberStat[]>; }),

  getAdminStats: () =>
    fetch(`${API_ROOT}/admin/stats`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<CyberStat[]>; }),

  createStat: (data: Omit<CyberStat, "id" | "status" | "createdAt" | "updatedAt">) =>
    fetch(`${API_ROOT}/admin/stats`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<CyberStat>; }),

  updateStat: (id: number, data: Omit<CyberStat, "id" | "status" | "createdAt" | "updatedAt">) =>
    fetch(`${API_ROOT}/admin/stats/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<CyberStat>; }),

  updateStatStatus: (id: number, status: string) =>
    fetch(`${API_ROOT}/admin/stats/${id}/status`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<CyberStat>; }),

  deleteStat: (id: number) =>
    fetch(`${API_ROOT}/admin/stats/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  // ── LMS (public) ─────────────────────────────────────────────────────────────
  getLmsCourses: () =>
    fetch(`${API_ROOT}/lms/courses`)
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsCourse[]>; }),

  getLmsCourse: (id: number) =>
    fetch(`${API_ROOT}/lms/courses/${id}`)
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsCourseDetail>; }),

  getLmsMyCourseProgress: (courseId: number) =>
    fetch(`${API_ROOT}/lms/courses/${courseId}/my-progress`, { credentials: "include" })
      .then(async r => { if (!r.ok) return null; return r.json() as Promise<LmsUserProgress | null>; }),

  updateLmsVideoProgress: (courseId: number, percent: number) =>
    fetch(`${API_ROOT}/lms/courses/${courseId}/video-progress`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ percent }),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsUserProgress>; }),

  submitLmsQuiz: (courseId: number, answers: number[]) =>
    fetch(`${API_ROOT}/lms/courses/${courseId}/quiz`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers }),
    }).then(async r => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Failed");
      return data as LmsQuizResult;
    }),

  getLmsCertificate: (token: string) =>
    fetch(`${API_ROOT}/lms/certificate/${token}`)
      .then(async r => { if (!r.ok) throw new Error("Not found"); return r.json() as Promise<{ progress: LmsUserProgress; course: LmsCourse }>; }),

  getLmsMyProgress: () =>
    fetch(`${API_ROOT}/lms/my-progress`, { credentials: "include" })
      .then(async r => { if (!r.ok) return []; return r.json() as Promise<LmsUserProgress[]>; }),

  // ── LMS Admin ────────────────────────────────────────────────────────────────
  getLmsAdminCourses: () =>
    fetch(`${API_ROOT}/lms/admin/courses`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsCourse[]>; }),

  createLmsCourse: (data: Partial<LmsCourse>) =>
    fetch(`${API_ROOT}/lms/admin/courses`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsCourse>; }),

  updateLmsCourse: (id: number, data: Partial<LmsCourse>) =>
    fetch(`${API_ROOT}/lms/admin/courses/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => {
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error || "Failed to update course"); }
      return r.json() as Promise<LmsCourse>;
    }),

  deleteLmsCourse: (id: number) =>
    fetch(`${API_ROOT}/lms/admin/courses/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  toggleLmsCoursePublish: (id: number, isPublished: boolean) =>
    fetch(`${API_ROOT}/lms/admin/courses/${id}/publish`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished }),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsCourse>; }),

  getLmsAdminQuestions: (courseId: number) =>
    fetch(`${API_ROOT}/lms/admin/courses/${courseId}/questions`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsQuizQuestion[]>; }),

  createLmsQuestion: (courseId: number, data: Omit<LmsQuizQuestion, "id" | "courseId">) =>
    fetch(`${API_ROOT}/lms/admin/courses/${courseId}/questions`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsQuizQuestion>; }),

  updateLmsQuestion: (qid: number, data: Omit<LmsQuizQuestion, "id" | "courseId">) =>
    fetch(`${API_ROOT}/lms/admin/questions/${qid}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsQuizQuestion>; }),

  deleteLmsQuestion: (qid: number) =>
    fetch(`${API_ROOT}/lms/admin/questions/${qid}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  getLmsAdminCompletions: (courseId: number) =>
    fetch(`${API_ROOT}/lms/admin/courses/${courseId}/completions`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsUserProgress[]>; }),

  getLmsAdminAssignments: () =>
    fetch(`${API_ROOT}/lms/admin/assignments`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsAssignment[]>; }),

  createLmsAssignment: (data: { emails: string[]; courseId: number; deadline?: string }) =>
    fetch(`${API_ROOT}/lms/admin/assignments`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<{ created: LmsAssignment[]; errors: { email: string; error: string }[] }>; }),

  deleteLmsAssignment: (id: number) =>
    fetch(`${API_ROOT}/lms/admin/assignments/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  getLmsAdminProgress: () =>
    fetch(`${API_ROOT}/lms/admin/progress`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsUserProgress[]>; }),

  getLmsAdminUsers: () =>
    fetch(`${API_ROOT}/lms/admin/users`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<LmsAdminUser[]>; }),

  // ── Roadmap Tracks ──────────────────────────────────────────────────────────
  getRoadmapTracks: () =>
    fetch(`${API_ROOT}/roadmap/tracks`)
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<RoadmapTrack[]>; }),

  getRoadmapTracksAdmin: () =>
    fetch(`${API_ROOT}/roadmap/tracks/admin`, { credentials: "include" })
      .then(async r => {
        if (!r.ok) {
          const body = await r.json().catch(() => ({}));
          throw new Error(`HTTP ${r.status}: ${(body as any).error ?? r.statusText}`);
        }
        return r.json() as Promise<RoadmapTrack[]>;
      }),

  createRoadmapTrack: (data: Partial<RoadmapTrack>) =>
    fetch(`${API_ROOT}/roadmap/tracks`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<RoadmapTrack>; }),

  updateRoadmapTrack: (id: number, data: Partial<RoadmapTrack>) =>
    fetch(`${API_ROOT}/roadmap/tracks/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<RoadmapTrack>; }),

  toggleRoadmapTrack: (id: number, isEnabled: boolean) =>
    fetch(`${API_ROOT}/roadmap/tracks/${id}/toggle`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isEnabled }),
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<RoadmapTrack>; }),

  deleteRoadmapTrack: (id: number) =>
    fetch(`${API_ROOT}/roadmap/tracks/${id}`, {
      method: "DELETE", credentials: "include",
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  getPendingApprovalsCount: () =>
    fetch(`${API_ROOT}/approvals/count`, { credentials: "include" })
      .then(r => r.json()) as Promise<{ count: number }>,

  getApprovals: (status = "pending", contentType?: string) => {
    const params = new URLSearchParams({ status });
    if (contentType) params.set("contentType", contentType);
    return fetch(`${API_ROOT}/approvals?${params}`, { credentials: "include" })
      .then(async r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<ContentSubmission[]>;
      });
  },

  submitForApproval: (payload: {
    contentType: string;
    contentId?: number;
    action: string;
    proposedData: Record<string, unknown>;
    previousData?: Record<string, unknown>;
  }) =>
    fetch(`${API_ROOT}/approvals/submit`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(async r => {
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error ?? "Failed"); }
      return r.json() as Promise<ContentSubmission>;
    }),

  approveSubmission: (id: number, note?: string) =>
    fetch(`${API_ROOT}/approvals/${id}/approve`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    }).then(async r => {
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error ?? "Failed"); }
      return r.json() as Promise<ContentSubmission>;
    }),

  rejectSubmission: (id: number, note?: string) =>
    fetch(`${API_ROOT}/approvals/${id}/reject`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    }).then(async r => {
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error ?? "Failed"); }
      return r.json() as Promise<ContentSubmission>;
    }),

  getVersionHistory: (contentType: string, contentId: number) =>
    fetch(`${API_ROOT}/versions/${contentType}/${contentId}`, { credentials: "include" })
      .then(async r => {
        if (!r.ok) throw new Error("Failed");
        return r.json() as Promise<ContentVersion[]>;
      }),

  revertToVersion: (contentType: string, contentId: number, versionId: number) =>
    fetch(`${API_ROOT}/versions/${contentType}/${contentId}/revert/${versionId}`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
    }).then(async r => {
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error ?? "Failed"); }
      return r.json();
    }),

  listUsers: () =>
    fetch(`${API_ROOT}/roles/users`, { credentials: "include" })
      .then(async r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<ManagedUser[]>;
      }),

  setUserRole: (userId: string, role: SodRole) =>
    fetch(`${API_ROOT}/roles/users/${userId}/role`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    }).then(async r => {
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error ?? "Failed"); }
      return r.json();
    }),

  setUserStatus: (userId: string, isActive: boolean) =>
    fetch(`${API_ROOT}/roles/users/${userId}/status`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    }).then(async r => {
      if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error((e as any).error ?? "Failed"); }
      return r.json();
    }),

  getRoleAuditLog: (limit = 100) =>
    fetch(`${API_ROOT}/roles/audit?limit=${limit}`, { credentials: "include" })
      .then(async r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<RoleAuditEntry[]>;
      }),

  getMyRole: (token?: string) =>
    fetch(`${API_ROOT}/roles/my-role`, {
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then(async r => {
      if (!r.ok) return { role: "user" as const, isActive: true };
      return r.json() as Promise<MyRole>;
    }),

  // ── Notifications ──────────────────────────────────────────────────────────
  getNotifications: () =>
    fetch(`${API_ROOT}/notifications`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<UserNotification[]>; }),

  getUnreadCount: () =>
    fetch(`${API_ROOT}/notifications/unread-count`, { credentials: "include" })
      .then(async r => { if (!r.ok) return { count: 0 }; return r.json() as Promise<{ count: number }>; })
      .catch(() => ({ count: 0 })),

  markNotificationRead: (id: number) =>
    fetch(`${API_ROOT}/notifications/${id}/read`, {
      method: "PATCH", credentials: "include",
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<UserNotification>; }),

  markAllNotificationsRead: () =>
    fetch(`${API_ROOT}/notifications/read-all`, {
      method: "PATCH", credentials: "include",
    }).then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  // ── Account Deletion ────────────────────────────────────────────────────────
  getDeletionStatus: () =>
    fetch(`${API_ROOT}/account-deletion/status`, { credentials: "include" })
      .then(async r => { if (!r.ok) return { status: null }; return r.json() as Promise<DeletionStatus>; })
      .catch(() => ({ status: null } as DeletionStatus)),

  requestAccountDeletion: () =>
    fetch(`${API_ROOT}/account-deletion/request`, {
      method: "POST", credentials: "include",
    }).then(async r => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Failed");
      return j as { ok: true; email: string };
    }),

  verifyDeletionOtp: (otp: string) =>
    fetch(`${API_ROOT}/account-deletion/verify-otp`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ otp }),
    }).then(async r => {
      const j = await r.json();
      if (!r.ok) throw Object.assign(new Error(j.error || "Failed"), { code: j.code, remaining: j.remaining });
      return j as { ok: true; gracePeriodEndsAt: string };
    }),

  resendDeletionOtp: () =>
    fetch(`${API_ROOT}/account-deletion/resend-otp`, {
      method: "POST", credentials: "include",
    }).then(async r => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Failed");
      return j as { ok: true; email: string };
    }),

  cancelAccountDeletion: () =>
    fetch(`${API_ROOT}/account-deletion/cancel`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: "User cancelled" }),
    }).then(async r => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Failed");
      return j as { ok: true };
    }),

  // ── Framework course access (booking OR payment) ──────────────────────────
  getFrameworkAccess: (courseId: number) =>
    fetch(`${API_ROOT}/courses/${courseId}/my-access`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { hasAccess: boolean; revoked: boolean; reason?: string; source: "payment" | "booking" | null; booking: Record<string, unknown> | null }; }),

  // ── My Learning — all enrolled framework courses ──────────────────────────
  getMyLearning: () =>
    fetch(`${API_ROOT}/my-learning`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as MyLearningCourse[]; }),

  getLmsPostSurveyStatus: (courseId: number) =>
    fetch(`${API_ROOT}/lms/courses/${courseId}/post-survey-status`, { credentials: "include" })
      .then(async r => { if (!r.ok) return { submitted: false }; return r.json() as Promise<{ submitted: boolean }>; }),

  // ── Payments ──────────────────────────────────────────────────────────────
  getPaymentStatus: (type: string, referenceId: number) =>
    fetch(`${API_ROOT}/payments/status/${type}/${referenceId}`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as import("./api").PaymentStatus; }),

  confirmPayment: (paymentId: number) =>
    fetch(`${API_ROOT}/payments/confirm/${paymentId}`, { method: "POST", credentials: "include" })
      .then(async r => { const j = await r.json(); return j as { success: boolean; alreadyCompleted?: boolean; stripeStatus?: string; error?: string }; }),

  createPaymentSession: (body: {
    type: string; referenceId: number; parentCourseId?: number;
    amount: number; currency?: string;
    productName: string; productDescription?: string;
    couponCode?: string;
    name?: string; email?: string; phone?: string; organization?: string; notes?: string;
  }) =>
    fetch(`${API_ROOT}/payments/create-session`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(async r => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Failed to create payment session");
      return j as import("./api").CreatePaymentSessionResponse;
    }),

  // ── Coupon Validation ───────────────────────────────────────────────────────
  validateCoupon: (body: { code: string; amount: number; courseId?: number; lmsCourseId?: number; framework?: string }) =>
    fetch(`${API_ROOT}/coupons/validate`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(async r => {
      const j = await r.json();
      return j as { valid: boolean; error?: string; couponId?: number; code?: string; discountType?: string; discountValue?: number; discountAmount?: number; originalAmount?: number; finalAmount?: number };
    }),

  // ── Coupon Admin CRUD ──────────────────────────────────────────────────────
  getAdminCoupons: () =>
    fetch(`${API_ROOT}/admin/coupons`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminCoupon[]; }),

  createAdminCoupon: (body: Partial<AdminCoupon>) =>
    fetch(`${API_ROOT}/admin/coupons`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminCoupon; }),

  updateAdminCoupon: (id: number, body: Partial<AdminCoupon>) =>
    fetch(`${API_ROOT}/admin/coupons/${id}`, { method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminCoupon; }),

  deleteAdminCoupon: (id: number) =>
    fetch(`${API_ROOT}/admin/coupons/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error((j as any).error || "Failed"); } return r.json(); }),

  // ── Enrollment APIs ─────────────────────────────────────────────────────────
  getCourseEnrollments: (courseId: number) =>
    fetch(`${API_ROOT}/content/admin/courses/${courseId}/enrollments`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { enrollees: CourseEnrollee[]; stats: EnrollmentStats }; }),

  assignUsersToCourse: (courseId: number, emails: string[], notes?: string) =>
    fetch(`${API_ROOT}/content/admin/courses/${courseId}/enrollments/assign`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emails, notes }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { created: {email:string;userId:string}[]; errors: {email:string;error:string}[] }; }),

  removeCourseEnrollment: (courseId: number, userId: string) =>
    fetch(`${API_ROOT}/content/admin/courses/${courseId}/enrollments/${userId}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  getCourseEnrollmentStats: () =>
    fetch(`${API_ROOT}/content/admin/enrollment-stats`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as Record<number, EnrollmentStats>; }),

  getLmsCourseEnrollments: (courseId: number) =>
    fetch(`${API_ROOT}/lms/admin/courses/${courseId}/enrollments`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { enrollees: LmsCourseEnrollee[]; stats: LmsEnrollmentStats }; }),

  assignUsersToLmsCourse: (courseId: number, emails: string[], notes?: string) =>
    fetch(`${API_ROOT}/lms/admin/courses/${courseId}/enrollments/assign`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emails, notes }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { created: {email:string;userId:string}[]; errors: {email:string;error:string}[] }; }),

  removeLmsCourseEnrollment: (courseId: number, userId: string) =>
    fetch(`${API_ROOT}/lms/admin/courses/${courseId}/enrollments/${userId}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json(); }),

  getLmsEnrollmentStats: () =>
    fetch(`${API_ROOT}/lms/admin/enrollment-stats`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as Record<number, LmsEnrollmentStats>; }),

  getLmsAllLearners: () =>
    fetch(`${API_ROOT}/lms/admin/learners`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as LmsLearnerRecord[]; }),

  revokeLmsCourseAccess: (courseId: number, userId: string, paymentId?: number, reason?: string) =>
    fetch(`${API_ROOT}/lms/admin/courses/${courseId}/revoke/${userId}`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId, reason }),
    }).then(async r => { if (!r.ok) throw new Error("Failed to revoke access"); return r.json(); }),

  restoreLmsCourseAccess: (courseId: number, userId: string) =>
    fetch(`${API_ROOT}/lms/admin/courses/${courseId}/revoke/${userId}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed to restore access"); return r.json(); }),

  revokeCourseAccess: (courseId: number, userId: string, paymentId?: number, reason?: string) =>
    fetch(`${API_ROOT}/content/admin/courses/${courseId}/revoke/${userId}`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentId, reason }),
    }).then(async r => { if (!r.ok) throw new Error("Failed to revoke access"); return r.json(); }),

  restoreCourseAccess: (courseId: number, userId: string) =>
    fetch(`${API_ROOT}/content/admin/courses/${courseId}/revoke/${userId}`, { method: "DELETE", credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed to restore access"); return r.json(); }),

  // ── Services CMS ───────────────────────────────────────────────────────────
  getServices: (all = false) =>
    fetch(`${API_ROOT}/services${all ? "?all=1" : ""}`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminService[]; }),

  getService: (slug: string) =>
    fetch(`${API_ROOT}/services/${slug}`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminService; }),

  createService: (body: Partial<AdminService>) =>
    fetch(`${API_ROOT}/services`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminService; }),

  updateService: (id: number, body: Partial<AdminService>) =>
    fetch(`${API_ROOT}/services/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminService; }),

  deleteService: (id: number) =>
    fetch(`${API_ROOT}/services/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { ok: boolean }; }),

  toggleServiceVisibility: (id: number, isVisible: boolean) =>
    fetch(`${API_ROOT}/services/${id}/visibility`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVisible }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminService; }),

  // ── Testimonials ───────────────────────────────────────────────────────────
  getTestimonials: (all = false) =>
    fetch(`${API_ROOT}/testimonials${all ? "?all=1" : ""}`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminTestimonial[]; }),

  createTestimonial: (body: Partial<AdminTestimonial>) =>
    fetch(`${API_ROOT}/testimonials`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminTestimonial; }),

  updateTestimonial: (id: number, body: Partial<AdminTestimonial>) =>
    fetch(`${API_ROOT}/testimonials/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminTestimonial; }),

  deleteTestimonial: (id: number) =>
    fetch(`${API_ROOT}/testimonials/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { ok: boolean }; }),

  // ── Bookable Services ──────────────────────────────────────────────────────
  getBookingServices: () =>
    fetch(`${API_ROOT}/booking/services`)
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<BookableService[]>; }),

  getAdminBookingServices: () =>
    fetch(`${API_ROOT}/admin/booking/services`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<BookableService[]>; }),

  createBookingService: (data: CreateBookableServiceInput) =>
    fetch(`${API_ROOT}/admin/booking/services`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as BookableService; }),

  updateBookingService: (id: number, data: UpdateBookableServiceInput) =>
    fetch(`${API_ROOT}/admin/booking/services/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as BookableService; }),

  toggleBookingService: (id: number) =>
    fetch(`${API_ROOT}/admin/booking/services/${id}/toggle`, {
      method: "PATCH", credentials: "include",
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as BookableService; }),

  deleteBookingService: (id: number) =>
    fetch(`${API_ROOT}/admin/booking/services/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { ok: boolean }; }),

  getServiceBookable: (serviceId: number) =>
    fetch(`${API_ROOT}/services/${serviceId}/bookable`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as BookableService | null; }),

  setServiceBookable: (serviceId: number, data: { duration?: number; price?: string; category?: string; description?: string; enabled?: boolean }) =>
    fetch(`${API_ROOT}/services/${serviceId}/bookable`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as BookableService; }),

  removeServiceBookable: (serviceId: number) =>
    fetch(`${API_ROOT}/services/${serviceId}/bookable`, { method: "DELETE", credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { ok: boolean }; }),

  // ── Availability Config ────────────────────────────────────────────────────
  getPublicAvailabilityConfig: () =>
    fetch(`${API_ROOT}/availability/config/public`)
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<Pick<AvailabilityConfig, "workingDays" | "blockedDates">>; }),

  getAvailabilityConfig: () =>
    fetch(`${API_ROOT}/availability`, { credentials: "include" })
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<AvailabilityConfig>; }),

  updateAvailabilityConfig: (data: Partial<AvailabilityConfig>) =>
    fetch(`${API_ROOT}/availability`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AvailabilityConfig; }),

  getAvailabilitySlots: (date: string) =>
    fetch(`${API_ROOT}/availability/slots?date=${date}`)
      .then(async r => { if (!r.ok) throw new Error("Failed"); return r.json() as Promise<{ slots: string[] }>; }),

  // ── Admin Bookings (v2 with reschedule/cancel/pagination) ──────────────────
  getAdminBookingsV2: (params?: { serviceId?: number; date?: string; status?: string; page?: number; limit?: number }) => {
    const qs = new URLSearchParams();
    if (params?.serviceId) qs.set("serviceId", String(params.serviceId));
    if (params?.date) qs.set("date", params.date);
    if (params?.status) qs.set("status", params.status);
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));
    const query = qs.toString() ? `?${qs}` : "";
    return fetch(`${API_ROOT}/admin/bookings${query}`, { credentials: "include" })
      .then(async r => {
        if (!r.ok) throw new Error("Failed");
        return r.json() as Promise<{ data: AdminBookingV2[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>;
      });
  },

  rescheduleBooking: (id: number, date: string, time: string) =>
    fetch(`${API_ROOT}/admin/bookings/${id}/reschedule`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, time }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminBookingV2; }),

  cancelBooking: (id: number) =>
    fetch(`${API_ROOT}/admin/bookings/${id}/cancel`, {
      method: "PATCH", credentials: "include",
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminBookingV2; }),

  updateAdminBookingStatus: (id: number, status: string) =>
    fetch(`${API_ROOT}/admin/bookings/${id}/status`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminBookingV2; }),

  // ── Admin: Payments ──────────────────────────────────────────────────────────
  getAdminPayments: () =>
    fetch(`${API_ROOT}/payments/admin/all`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminPayment[]; }),

  getAdminPaymentAuditLog: () =>
    fetch(`${API_ROOT}/payments/admin/audit-log`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminPaymentAuditLog[]; }),

  // ── Admin: Assessments ───────────────────────────────────────────────────────
  getAdminAssessmentResults: () =>
    fetch(`${API_ROOT}/assessment-results/admin`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminAssessmentResult[]; }),

  // ── Admin: Notifications ─────────────────────────────────────────────────────
  getAdminNotifications: () =>
    fetch(`${API_ROOT}/notifications/admin/all`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as AdminNotification[]; }),

  sendAdminNotification: (userId: string, title: string, message: string) =>
    fetch(`${API_ROOT}/notifications/admin/send`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, title, message }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j; }),

  broadcastAdminNotification: (title: string, message: string) =>
    fetch(`${API_ROOT}/notifications/admin/broadcast`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, message }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { sent: number }; }),

  // ── Admin: LMS Revocations ───────────────────────────────────────────────────
  getAdminLmsRevocations: () =>
    fetch(`${API_ROOT}/lms/admin/revocations`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as LmsAccessRevocation[]; }),

  // ── Organizations ─────────────────────────────────────────────────────────
  listOrgs: () =>
    fetch(`${API_ROOT}/org`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as LmsOrgEnriched[]; }),

  createOrg: (data: { name: string; slug: string; description?: string; contactEmail?: string }) =>
    fetch(`${API_ROOT}/org`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as LmsOrgEnriched; }),

  updateOrg: (id: number, data: { name?: string; description?: string; contactEmail?: string; isActive?: boolean }) =>
    fetch(`${API_ROOT}/org/${id}`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as LmsOrgEnriched; }),

  setOrgManager: (id: number, email: string) =>
    fetch(`${API_ROOT}/org/${id}/manager`, {
      method: "PUT", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j; }),

  toggleOrgActive: (id: number, isActive: boolean) =>
    fetch(`${API_ROOT}/org/${id}/status`, {
      method: "PATCH", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as LmsOrgEnriched; }),

  deleteOrg: (id: number) =>
    fetch(`${API_ROOT}/org/${id}`, { method: "DELETE", credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j; }),

  getOrgMembers: (id: number) =>
    fetch(`${API_ROOT}/org/${id}/members`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as OrgMember[]; }),

  getOrgStats: (id: number) =>
    fetch(`${API_ROOT}/org/${id}/stats`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as OrgStats; }),

  getOrgLearners: (id: number) =>
    fetch(`${API_ROOT}/org/${id}/learners`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as OrgLearner[]; }),

  assignOrgCourse: (orgId: number, data: { email: string | string[]; courseId: number; deadline?: string }) =>
    fetch(`${API_ROOT}/org/${orgId}/assign`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { created: { email: string; userId: string | null; name: string | null }[]; errors: { email: string; error: string }[] }; }),

  inviteOrgMember: (orgId: number, email: string, role: "manager" | "learner" = "learner") =>
    fetch(`${API_ROOT}/org/${orgId}/invite`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j; }),

  removeOrgMember: (orgId: number, memberId: number) =>
    fetch(`${API_ROOT}/org/${orgId}/members/${memberId}`, { method: "DELETE", credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j; }),

  // ── Manager Dashboard ─────────────────────────────────────────────────────────
  getManagerDashboard: () =>
    fetch(`${API_ROOT}/lms/manager/dashboard`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as ManagerDashboard; }),

  getManagerLearnerDetail: (userId: string) =>
    fetch(`${API_ROOT}/lms/manager/learner/${encodeURIComponent(userId)}`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as LearnerCourseDetail[]; }),

  assignTraining: (data: { email: string | string[]; courseId: number; deadline?: string }) =>
    fetch(`${API_ROOT}/lms/org/assign`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { created: { email: string; userId: string | null; name: string | null }[]; errors: { email: string; error: string }[] }; }),

  // ── Learner: my assignments (enriched with progress + isOverdue) ──────────────
  getMyAssignments: () =>
    fetch(`${API_ROOT}/lms/my-assignments`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as MyAssignmentEnriched[]; }),

  // ── Learner: quiz history ─────────────────────────────────────────────────────
  getMyQuizHistory: () =>
    fetch(`${API_ROOT}/lms/my-quiz-history`, { credentials: "include" })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as MyQuizHistoryEntry[]; }),

  // ── Invite acceptance flow ────────────────────────────────────────────────────
  validateInviteToken: (token: string) =>
    fetch(`${API_ROOT}/org/invite/validate?token=${encodeURIComponent(token)}`)
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { valid: boolean; email: string; orgName: string; role: string }; }),

  acceptInvite: (token: string) =>
    fetch(`${API_ROOT}/org/invite/accept`, {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.error || "Failed"); return j as { ok: boolean; orgId: number; role: string }; }),

  // ── Uploads ──────────────────────────────────────────────────────────────────
  uploadImage: async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch(`${API_ROOT}/upload/image`, { method: "POST", credentials: "include", body: fd });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "Image upload failed");
    return j.url as string;
  },

  uploadFile: async (file: File): Promise<{ url: string; filename: string }> => {
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch(`${API_ROOT}/upload/file`, { method: "POST", credentials: "include", body: fd });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "File upload failed");
    return { url: j.url as string, filename: j.filename as string };
  },
};

// ── Profile types ──────────────────────────────────────────────────────────────
export interface UserBooking {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  service: string | null;
  date: string;
  time: string;
  notes: string | null;
  status: string;
  createdAt: string;
}

export interface UserAssessment {
  id: number;
  difficulty: string;
  score: number;
  total: number;
  percentage: number;
  categoryBreakdown: Record<string, unknown> | null;
  completedAt: string;
}

export interface UserSurvey {
  id: number;
  overallScore: number | null;
  domainScores: Record<string, number> | null;
  completedAt: string;
}

export interface ProfileActivity {
  bookings: UserBooking[];
  assessments: UserAssessment[];
  surveys: UserSurvey[];
}

// ── Maturity Survey types ──────────────────────────────────────────────────────
export interface MaturitySurveyQuestion {
  id: string;
  type: string;
  text: string;
  textAr?: string;
  domain?: string;
  domainAr?: string;
  shortDomain?: string;
  shortDomainAr?: string;
  options?: string[];
  required?: boolean;
  scoreWeight?: number;
}

export interface MaturitySurveyRecord {
  id: number;
  title: string;
  framework: string | null;
  description: string | null;
  questions: MaturitySurveyQuestion[];
  isPublished: boolean;
  scoreConfig: MaturityScoreConfig | null;
  createdAt: string;
  updatedAt: string;
}

export interface CyberStat {
  id: number;
  textEn: string;
  textAr: string;
  value: string;
  sourceName: string;
  sourceUrl: string;
  year: number;
  status: "draft" | "approved" | "published";
  createdAt: string;
  updatedAt: string;
}

// ── LMS Types ───────────────────────────────────────────────────────────────────
export interface LmsCourse {
  id: number;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
  thumbnailUrl: string;
  videoUrl: string;
  videoProvider: string;
  completionMode: "video_only" | "video_quiz" | "multi_module";
  quizEnabled: boolean;
  certificateEnabled: boolean;
  passingScore: number;
  maxAttempts: number;
  estimatedMinutes: number;
  category: string;
  framework: string;
  audience: string;
  tags: string[];
  tagsAr: string[];
  isPublished: boolean;
  isAssignable: boolean;
  lmsContentType: string;
  sortOrder: number;
  isPaid: boolean;
  price: number;
  currency: string;
  questionCount?: number;
  completionCount?: number;
  hubContentId?: number | null;
  postCourseSurveyId?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: number;
  userId: string;
  type: string;
  referenceId: number;
  parentCourseId?: number;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  amount: number;
  currency: string;
  status: "pending" | "completed" | "failed" | "refunded";
  couponCode?: string;
  discountAmount?: number;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentStatus {
  paid: boolean;
  payment: Payment | null;
}

export interface CreatePaymentSessionResponse {
  checkoutUrl: string;
  paymentId: number;
}

export interface AdminCoupon {
  id: number;
  code: string;
  discountType: "percentage" | "fixed";
  value: number;
  isActive: boolean;
  validFrom: string | null;
  validTo: string | null;
  maxUses: number | null;
  maxUsesPerUser: number;
  applicableCourseIds: number[];
  applicableLmsCourseIds: number[];
  applicableFrameworks: string[];
  minAmount: number;
  usedCount: number;
  descriptionEn: string;
  descriptionAr: string;
  createdAt: string;
  updatedAt: string;
}

export interface CourseEnrollee {
  userId: string;
  name: string;
  email: string;
  source: string;
  enrolledAt: string;
  paymentId?: number;
  accessRevoked?: boolean;
}

export interface EnrollmentStats {
  total: number;
  assigned: number;
  paid: number;
  booked: number;
}

export interface LmsCourseEnrollee {
  userId: string;
  name: string;
  email: string;
  source: string;
  paymentId?: number;
  enrolledAt: string;
  videoProgress: number;
  passed: boolean;
  completedAt: string | null;
  certificateToken: string | null;
  accessRevoked?: boolean;
}

export interface LmsEnrollmentStats {
  total: number;
  assigned: number;
  paid: number;
  completed: number;
}

export interface LmsLearnerRecord {
  userId: string;
  name: string;
  email: string;
  courseId: number;
  courseTitleEn: string;
  courseTitleAr: string;
  source: string;
  paymentId?: number | null;
  enrolledAt: string;
  videoProgress: number;
  passed: boolean;
  completedAt: string | null;
  accessRevoked?: boolean;
}

export interface LmsQuizQuestion {
  id: number;
  courseId: number;
  questionEn: string;
  questionAr: string;
  options: { en: string; ar: string }[];
  correctIndex?: number;
  sortOrder: number;
}

export interface LmsCourseDetail extends LmsCourse {
  questions: Omit<LmsQuizQuestion, "correctIndex">[];
}

export interface MyLearningCourse {
  id: number;
  nameEn: string;
  nameAr: string;
  shortDescEn: string;
  shortDescAr: string;
  framework: string;
  level?: string;
  duration?: string;
  modules?: unknown[];
  courseType: "framework" | "lms";
  enrollmentSource: "booking" | "payment" | "assigned";
  enrolledAt: string;
  videoProgress: number;
  passed: boolean;
  completedAt: string | null;
  deadline: string | null;
  postCourseSurveyId?: number | null;
  estimatedMinutes?: number;
  certificateToken?: string | null;
}

export interface LmsUserProgress {
  id: number;
  userId: string;
  courseId: number;
  videoProgress: number;
  quizAttempts: number;
  lastScore: number | null;
  passed: boolean;
  startedAt: string;
  completedAt: string | null;
  certificateToken: string | null;
}

export interface LmsQuizResult {
  score: number;
  passed: boolean;
  correct: number;
  total: number;
  attemptsUsed: number;
  maxAttempts: number;
  passingScore: number;
  certificateToken: string | null;
  progress: LmsUserProgress;
  already?: boolean;
}

export interface LmsAssignment {
  id: number;
  userId: string;
  courseId: number;
  assignedBy: string;
  deadline: string | null;
  createdAt: string;
  userEmail?: string;
  userName?: string;
}

export interface LmsAdminUser {
  id: string;
  name: string;
  email: string;
}

export interface UserNotification {
  id: number;
  userId: string;
  type: string;
  title: string;
  titleAr: string;
  message: string;
  messageAr: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface RoadmapTrack {
  id: number;
  slug: string;
  sectionKey: string;
  iconName: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  labelEn: string;
  labelAr: string;
  descriptionEn: string;
  descriptionAr: string;
  learnEn: string[];
  learnAr: string[];
  tools: string[];
  certs: { level: string; items: string[] }[];
  rolesEn: string[];
  rolesAr: string[];
  projectsEn: string[];
  projectsAr: string[];
  noteEn: string | null;
  noteAr: string | null;
  isEnabled: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface DeletionStatus {
  status: "pending_otp" | "grace_period" | "completed" | "cancelled" | null;
  gracePeriodEndsAt?: string | null;
  requestedAt?: string;
  cancelledAt?: string | null;
}

// ── Services CMS ──────────────────────────────────────────────────────────────
export interface ServiceScopeItem {
  titleEn: string; titleAr: string;
  descEn?: string; descAr?: string;
  pointsEn: string[]; pointsAr: string[];
}
export interface ServiceApproachStep {
  labelEn: string; labelAr: string;
  descEn: string; descAr: string;
}
export interface ServiceBilingualItem { en: string; ar: string; }

export interface AdminService {
  id: number;
  slug: string;
  category: string;
  iconName: string | null;
  nameEn: string; nameAr: string;
  shortDescEn: string | null; shortDescAr: string | null;
  descEn: string | null; descAr: string | null;
  pointsEn: string[]; pointsAr: string[];
  heroTitleEn: string | null; heroTitleAr: string | null;
  heroSubtitleEn: string | null; heroSubtitleAr: string | null;
  overviewEn: string | null; overviewAr: string | null;
  scopeItems: ServiceScopeItem[];
  approachSteps: ServiceApproachStep[];
  deliverables: ServiceBilingualItem[];
  businessValues: ServiceBilingualItem[];
  ctaTextEn: string | null; ctaTextAr: string | null;
  ctaLink: string | null;
  status: string;
  isVisible: boolean;
  sortOrder: number;
  createdBy: string | null;
  lastEditedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Testimonials ──────────────────────────────────────────────────────────────
export interface AdminTestimonial {
  id: number;
  nameEn: string | null; nameAr: string | null;
  roleEn: string | null; roleAr: string | null;
  orgEn: string | null; orgAr: string | null;
  quoteEn: string | null; quoteAr: string | null;
  rating: number | null;
  isVisible: boolean;
  sortOrder: number;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

// ── Admin Payments ─────────────────────────────────────────────────────────────
export interface AdminPayment {
  id: number;
  userId: string;
  type: string;
  referenceId: number;
  parentCourseId: number | null;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  amount: number;
  currency: string;
  status: string;
  couponCode: string | null;
  discountAmount: number;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  userDisplayName: string | null;
  userEmail: string | null;
  productName: string | null;
  originalAmount: number | null;
}

export interface AdminPaymentAuditLog {
  id: number;
  paymentId: number | null;
  stripeEventId: string | null;
  event: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

// ── Admin Assessment Results ───────────────────────────────────────────────────
export interface AdminAssessmentResult {
  id: number;
  userId: string;
  userName: string | null;
  difficulty: string;
  score: number;
  total: number;
  percentage: number;
  categoryBreakdown: Record<string, unknown> | null;
  completedAt: string;
}

// ── Admin Notifications ────────────────────────────────────────────────────────
export interface AdminNotification {
  id: number;
  userId: string;
  type: string;
  title: string;
  titleAr: string;
  message: string;
  messageAr: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

// ── LMS Access Revocation ──────────────────────────────────────────────────────
export interface LmsAccessRevocation {
  id: number;
  courseId: number;
  userId: string;
  paymentId: number | null;
  revokedBy: string;
  reason: string | null;
  revokedAt: string;
}

// ── Bookable Services ──────────────────────────────────────────────────────────
export interface BookableService {
  id: number;
  name: string;
  nameAr?: string | null;
  description: string | null;
  descriptionAr?: string | null;
  duration: number;
  price: string | null;
  category: string | null;
  enabled: boolean;
  serviceId: number | null;
  serviceNameEn?: string | null;
  serviceNameAr?: string | null;
  serviceSlug?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookableServiceInput {
  name: string;
  nameAr?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  duration: number;
  price?: string;
  category?: string;
  enabled: boolean;
  serviceId?: number | null;
}

export interface UpdateBookableServiceInput {
  name?: string;
  nameAr?: string | null;
  description?: string | null;
  descriptionAr?: string | null;
  duration?: number;
  price?: string;
  category?: string;
  enabled?: boolean;
  serviceId?: number | null;
}

// ── Availability Config ────────────────────────────────────────────────────────
export interface AvailabilityConfig {
  id: number;
  workingDays: number[];
  workingHoursStart: string;
  workingHoursEnd: string;
  sessionDuration: number;
  blockedDates: string[];
  blockedTimeSlots: { date: string; time: string }[];
  updatedAt: string;
}

// ── Manager Dashboard Types ────────────────────────────────────────────────────
export interface ManagerQuizResult {
  id: number;
  userId: string;
  userName: string | null;
  userEmail: string;
  courseId: number;
  courseTitleEn: string;
  courseTitleAr: string;
  score: number;
  passed: boolean;
  attemptedAt: string;
}

export interface ManagerDashboard {
  org: {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    contactEmail: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  };
  stats: OrgStats;
  learners: OrgLearner[];
  quizResults: ManagerQuizResult[];
  assignableCourses: { id: number; titleEn: string; titleAr: string; estimatedMinutes: number; category: string }[];
}

export interface LearnerCourseDetail {
  courseId: number;
  course: { id: number; titleEn: string; titleAr: string; estimatedMinutes: number; thumbnailUrl: string } | null;
  deadline: string | null;
  assignedAt: string | null;
  status: "not_started" | "in_progress" | "completed" | "overdue";
  videoProgress: number;
  score: number | null;
  attempts: number;
  completedAt: string | null;
  certificateToken: string | null;
}

export interface MyAssignmentEnriched {
  id: number;
  userId: string;
  courseId: number;
  assignedBy: string;
  orgId: number | null;
  deadline: string | null;
  assignedAt: string;
  course: {
    id: number;
    titleEn: string;
    titleAr: string;
    thumbnailUrl: string;
    estimatedMinutes: number;
    category: string;
  } | null;
  progress: {
    id: number;
    userId: string;
    courseId: number;
    videoProgress: number;
    quizAttempts: number;
    lastScore: number | null;
    passed: boolean;
    startedAt: string;
    completedAt: string | null;
    certificateToken: string | null;
  } | null;
  passed: boolean;
  isOverdue: boolean;
  daysUntilDeadline: number | null;
}

export interface MyQuizHistoryEntry {
  id: number;
  courseId: number;
  courseTitleEn: string;
  courseTitleAr: string;
  score: number;
  passed: boolean;
  attemptedAt: string;
}

// ── Organization Types ─────────────────────────────────────────────────────────
export interface LmsOrgEnriched {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  contactEmail: string | null;
  managerId: string | null;
  managerName: string | null;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  memberCount?: number;
  completionRate?: number;
}

export interface OrgMember {
  id: number;
  orgId: number;
  userId: string | null;
  email: string;
  role: "manager" | "learner";
  status: "invited" | "active";
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrgStats {
  orgId: number;
  learnerCount: number;
  totalAssigned: number;
  totalProgress: number;
  completedCount: number;
  completionRate: number;
  overdueCount: number;
}

export interface OrgLearner extends OrgMember {
  assignedCount: number;
  completedCount: number;
  overdueCount: number;
  completionRate: number;
  lastActivity: string | null;
}

// ── Framework Analyses ─────────────────────────────────────────────────────────
export interface FaAnalysis {
  id: number; slug: string;
  titleEn: string; titleAr: string;
  frameworkANameEn: string; frameworkANameAr: string;
  frameworkBNameEn: string; frameworkBNameAr: string;
  badgeEn: string; badgeAr: string;
  versionDate: string;
  tocTitleEn: string; tocTitleAr: string;
  backToTocEn: string; backToTocAr: string;
  backToHubEn: string; backToHubAr: string;
  footerTitleEn: string; footerTitleAr: string;
  footerWarnEn: string; footerWarnAr: string;
  isPublished: boolean;
  createdAt: string; updatedAt: string;
}
export interface FaStat {
  id: number; analysisId: number;
  value: string; labelEn: string; labelAr: string;
  tone: "blue" | "green" | "amber" | "rose";
  groupKey: string; sortOrder: number;
}
export interface FaSection {
  id: number; analysisId: number;
  parentSectionId: number | null;
  anchorId: string;
  titleEn: string; titleAr: string;
  tocLabelEn: string; tocLabelAr: string;
  isTocSub: boolean;
  introEn: string; introAr: string;
  noteEn: string; noteAr: string;
  conclusionEn: string; conclusionAr: string;
  sectionType: "text" | "mapping_table" | "roadmap" | "wrapper" | "methodology";
  colHeadersEn: string[]; colHeadersAr: string[];
  isVisible: boolean; sortOrder: number;
}
export interface FaMappingRow {
  id: number; sectionId: number;
  rowType: "data" | "group" | "mini_heading" | "sub_heading";
  col1En: string; col1Ar: string;
  col2En: string; col2Ar: string;
  col3En: string; col3Ar: string;
  col4En: string; col4Ar: string;
  coverage: string;
  coverageLabelEn: string; coverageLabelAr: string;
  isVisible: boolean; sortOrder: number;
}
export interface FaRoadmapStep {
  id: number; sectionId: number;
  stepNumEn: string; stepNumAr: string;
  titleEn: string; titleAr: string;
  bulletsEn: string[]; bulletsAr: string[];
  isVisible: boolean; sortOrder: number;
}

// ── Admin Booking V2 ───────────────────────────────────────────────────────────
export interface AdminBookingV2 {
  id: number;
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  service: string | null;
  serviceId: number | null;
  date: string;
  time: string;
  notes: string | null;
  status: string;
  rescheduledAt: string | null;
  createdAt: string;
}
