import { useState } from "react";
import { useUser, useClerk } from "@clerk/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { api, UserBooking, UserAssessment, UserSurvey, UserNotification } from "@/lib/api";
import { DeleteAccountModal } from "@/components/delete-account-modal";
import {
  User, Mail, Calendar, Shield, Globe, Settings,
  BookOpen, ClipboardCheck, CalendarDays, ExternalLink,
  ChevronRight, Award, Lock, TrendingUp, CheckCircle,
  Clock, AlertCircle, Star, Zap, GraduationCap,
  Bell, BellOff, CheckCheck, GraduationCap as CourseIcon,
  CalendarCheck, FileText, Info, Trash2, RotateCcw, Loader2,
} from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

const SERVICE_LABELS: Record<string, { en: string; ar: string }> = {
  consult:   { en: "Consulting",       ar: "استشارات"        },
  vciso:     { en: "Virtual CISO",     ar: "CISO افتراضي"   },
  vapt:      { en: "Pen Testing",      ar: "اختبار الاختراق" },
  awareness: { en: "Awareness",        ar: "توعية"           },
  survey:    { en: "Assessments",      ar: "تقييمات"         },
  other:     { en: "Other",            ar: "أخرى"            },
};

const DIFFICULTY_COLOR: Record<string, string> = {
  easy:   "bg-green-50 text-green-700 border-green-200",
  medium: "bg-amber-50 text-amber-700 border-amber-200",
  hard:   "bg-red-50 text-red-700 border-red-200",
};

const STATUS_COLOR: Record<string, string> = {
  pending:   "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  completed: "bg-blue-50 text-blue-700 border-blue-200",
};

function fmtDate(s: string, short = false) {
  try {
    return new Date(s).toLocaleDateString("en-GB", short
      ? { day: "2-digit", month: "short", year: "numeric" }
      : { day: "2-digit", month: "long", year: "numeric" });
  } catch { return s; }
}

function ScoreBadge({ pct }: { pct: number }) {
  const color = pct >= 80 ? "text-green-700 bg-green-50 border-green-200"
    : pct >= 60 ? "text-amber-700 bg-amber-50 border-amber-200"
    : "text-red-700 bg-red-50 border-red-200";
  return (
    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${color}`}>
      {pct}%
    </span>
  );
}

function StatCard({ icon: Icon, value, label, color }: {
  icon: React.ComponentType<{ className?: string }>;
  value: number;
  label: string;
  color: string;
}) {
  return (
    <motion.div variants={fadeUp} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </motion.div>
  );
}

const NOTIF_TYPE_CONFIG: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; bg: string }> = {
  learning: { icon: GraduationCap, color: "text-blue-700",  bg: "bg-blue-50 border-blue-200"   },
  booking:  { icon: CalendarCheck, color: "text-violet-700", bg: "bg-violet-50 border-violet-200" },
  account:  { icon: User,          color: "text-slate-600",  bg: "bg-slate-50 border-slate-200"  },
  content:  { icon: FileText,      color: "text-teal-700",   bg: "bg-teal-50 border-teal-200"    },
  system:   { icon: Info,          color: "text-amber-700",  bg: "bg-amber-50 border-amber-200"  },
};

export default function ProfilePage() {
  const { language } = useLanguage();
  const ar = language === "ar";
  const { user, isLoaded } = useUser();
  const { openUserProfile } = useClerk();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { data: activity, isLoading: activityLoading } = useQuery({
    queryKey: ["profile-activity"],
    queryFn: () => api.getProfileActivity(),
    staleTime: 60_000,
    enabled: isLoaded && !!user,
  });

  const { data: notifications = [], isLoading: notifLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.getNotifications(),
    staleTime: 30_000,
    enabled: isLoaded && !!user,
  });

  const unread = notifications.filter(n => !n.isRead);

  const { data: deletionStatus } = useQuery({
    queryKey: ["deletion-status"],
    queryFn: () => api.getDeletionStatus(),
    staleTime: 60_000,
    enabled: isLoaded && !!user,
  });

  const cancelDeletionMut = useMutation({
    mutationFn: () => api.cancelAccountDeletion(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deletion-status"] });
    },
  });

  async function handleMarkRead(id: number) {
    await api.markNotificationRead(id);
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
    queryClient.invalidateQueries({ queryKey: ["notifications-unread"] });
  }

  async function handleMarkAllRead() {
    await api.markAllNotificationsRead();
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
    queryClient.invalidateQueries({ queryKey: ["notifications-unread"] });
  }

  if (!isLoaded) return null;
  if (!user) {
    setLocation("/sign-in");
    return null;
  }

  const displayName =
    user.fullName ||
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.emailAddresses?.[0]?.emailAddress?.split("@")[0] ||
    (ar ? "المستخدم" : "User");

  const email = user.emailAddresses?.[0]?.emailAddress ?? "";
  const memberSince = user.createdAt ? fmtDate(new Date(user.createdAt).toISOString()) : "—";

  const bookings: UserBooking[] = activity?.bookings ?? [];
  const assessments: UserAssessment[] = activity?.assessments ?? [];
  const surveys: UserSurvey[] = activity?.surveys ?? [];

  const bestAssessment = assessments.reduce<UserAssessment | null>((best, a) =>
    !best || a.percentage > best.percentage ? a : best, null);

  return (
    <Layout>
      <div dir={ar ? "rtl" : "ltr"}>

        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="bg-gradient-to-br from-[#0F4C81] via-[#1565a8] to-indigo-700 pt-24 pb-14 px-4">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col sm:flex-row items-center sm:items-end gap-6"
            >
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="w-24 h-24 rounded-3xl bg-white/20 border-2 border-white/40 overflow-hidden flex items-center justify-center shadow-xl">
                  {user.imageUrl ? (
                    <img src={user.imageUrl} alt={displayName} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-12 h-12 text-white/80" />
                  )}
                </div>
                <div className="absolute -bottom-1 -end-1 w-6 h-6 rounded-full bg-green-400 border-2 border-white" title="Active" />
              </div>

              {/* Name / email */}
              <div className="flex-1 text-center sm:text-start">
                <div className="flex items-center gap-2 justify-center sm:justify-start flex-wrap">
                  <h1 className="text-3xl font-bold text-white font-display">{displayName}</h1>
                  {user.publicMetadata?.role === "admin" && (
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-400 text-amber-900">
                      {ar ? "مدير" : "Admin"}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 mt-2 justify-center sm:justify-start flex-wrap">
                  <span className="flex items-center gap-1.5 text-white/70 text-sm">
                    <Mail className="w-3.5 h-3.5" />
                    {email}
                  </span>
                  <span className="flex items-center gap-1.5 text-white/70 text-sm">
                    <Calendar className="w-3.5 h-3.5" />
                    {ar ? "عضو منذ" : "Member since"} {memberSince}
                  </span>
                </div>
              </div>

              {/* Manage Account */}
              <Button
                onClick={() => openUserProfile()}
                className="shrink-0 bg-white/15 hover:bg-white/25 text-white border border-white/30 rounded-full px-5 h-10 flex items-center gap-2 backdrop-blur-sm transition-all"
              >
                <Settings className="w-4 h-4" />
                {ar ? "إدارة الحساب" : "Manage Account"}
                <ExternalLink className="w-3.5 h-3.5 opacity-60" />
              </Button>
            </motion.div>
          </div>
        </section>

        {/* ── Main content ─────────────────────────────────────── */}
        <section className="py-12 bg-gradient-to-br from-slate-50 to-blue-50/30 min-h-screen">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

            {/* Stats row */}
            <motion.div
              initial="hidden" animate="visible" variants={stagger}
              className="grid grid-cols-2 sm:grid-cols-4 gap-4"
            >
              <StatCard
                icon={ClipboardCheck}
                value={assessments.length}
                label={ar ? "تقييمات مكتملة" : "Assessments Taken"}
                color="bg-blue-50 text-[#0F4C81]"
              />
              <StatCard
                icon={CalendarDays}
                value={bookings.length}
                label={ar ? "جلسات محجوزة" : "Sessions Booked"}
                color="bg-violet-50 text-violet-700"
              />
              <StatCard
                icon={TrendingUp}
                value={surveys.length}
                label={ar ? "تقييمات النضج" : "Maturity Surveys"}
                color="bg-teal-50 text-teal-700"
              />
              <StatCard
                icon={Bell}
                value={unread.length}
                label={ar ? "إشعارات غير مقروءة" : "Unread Notifications"}
                color="bg-amber-50 text-amber-700"
              />
            </motion.div>

            {/* Best score highlight */}
            {bestAssessment && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-3xl p-5 flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-indigo-100 flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 text-sm">
                    {ar ? "أفضل نتيجة لك" : "Your Personal Best"}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {ar ? `${bestAssessment.score}/${bestAssessment.total} في الاختبار — ${fmtDate(bestAssessment.completedAt, true)}`
                      : `${bestAssessment.score}/${bestAssessment.total} on assessment · ${fmtDate(bestAssessment.completedAt, true)}`}
                  </p>
                </div>
                <ScoreBadge pct={bestAssessment.percentage} />
              </motion.div>
            )}

            {/* ── Notifications ──────────────────────────────────────── */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
            >
              <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-50 bg-amber-50/40">
                <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center">
                  <Bell className="w-4 h-4 text-amber-700" />
                </div>
                <h2 className="font-semibold text-slate-800 text-sm">
                  {ar ? "الإشعارات" : "Notifications"}
                </h2>
                {unread.length > 0 && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 ms-1">
                    {unread.length} {ar ? "غير مقروءة" : "unread"}
                  </span>
                )}
                <div className="ms-auto flex items-center gap-2">
                  {unread.length > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81] hover:text-indigo-700 transition-colors px-3 py-1.5 rounded-full hover:bg-blue-50"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      {ar ? "تحديد الكل كمقروء" : "Mark all read"}
                    </button>
                  )}
                </div>
              </div>

              {notifLoading ? (
                <div className="p-6 space-y-3">
                  {[0, 1, 2].map(i => <div key={i} className="h-14 rounded-xl bg-slate-100 animate-pulse" />)}
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-10 text-center text-slate-400">
                  <BellOff className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  <p className="text-sm">{ar ? "لا توجد إشعارات بعد" : "No notifications yet"}</p>
                  <p className="text-xs mt-1 text-slate-300">
                    {ar ? "ستظهر إشعاراتك هنا عند اتخاذ إجراء مهم" : "Important actions will appear here"}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-50 max-h-[420px] overflow-y-auto">
                  {notifications.map((n: UserNotification) => {
                    const cfg = NOTIF_TYPE_CONFIG[n.type] ?? NOTIF_TYPE_CONFIG.system;
                    const Icon = cfg.icon;
                    const title = ar ? n.titleAr : n.title;
                    const message = ar ? n.messageAr : n.message;
                    return (
                      <div
                        key={n.id}
                        className={`px-6 py-4 flex items-start gap-3 transition-colors ${n.isRead ? "hover:bg-slate-50/50" : "bg-blue-50/30 hover:bg-blue-50/50"}`}
                      >
                        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${cfg.bg}`}>
                          <Icon className={`w-4 h-4 ${cfg.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className={`text-sm font-semibold ${n.isRead ? "text-slate-700" : "text-slate-900"}`}>
                              {title}
                            </p>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{message}</p>
                          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                            <span className="text-[10px] text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(n.createdAt).toLocaleDateString(ar ? "ar-SA" : "en-GB", {
                                day: "2-digit", month: "short", year: "numeric",
                              })}
                            </span>
                            {n.link && (
                              <Link href={n.link}>
                                <span className="text-[11px] font-semibold text-[#0F4C81] hover:underline flex items-center gap-0.5">
                                  {ar ? "عرض" : "View"}
                                  <ChevronRight className="w-3 h-3" />
                                </span>
                              </Link>
                            )}
                            {!n.isRead && (
                              <button
                                onClick={() => handleMarkRead(n.id)}
                                className="text-[11px] font-semibold text-slate-400 hover:text-[#0F4C81] transition-colors flex items-center gap-0.5"
                              >
                                <CheckCircle className="w-3 h-3" />
                                {ar ? "تحديد كمقروء" : "Mark read"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>

            {/* Two-column activity area */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              {/* Assessments */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
              >
                <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-50 bg-blue-50/40">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center">
                    <ClipboardCheck className="w-4 h-4 text-[#0F4C81]" />
                  </div>
                  <h2 className="font-semibold text-slate-800 text-sm">
                    {ar ? "سجل التقييمات" : "Assessment History"}
                  </h2>
                  <span className="ms-auto text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#0F4C81]">
                    {assessments.length}
                  </span>
                </div>

                {activityLoading ? (
                  <div className="p-6 space-y-3">
                    {[0, 1, 2].map(i => <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />)}
                  </div>
                ) : assessments.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    <GraduationCap className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">{ar ? "لم تكمل أي تقييم بعد" : "No assessments completed yet"}</p>
                    <Link href="/question-bank">
                      <button className="mt-3 text-xs font-semibold text-[#0F4C81] hover:underline flex items-center gap-1 mx-auto">
                        {ar ? "ابدأ الآن" : "Start one now"}
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-50">
                    {assessments.map(a => (
                      <div key={a.id} className="px-6 py-3.5 flex items-center gap-3 hover:bg-slate-50/60 transition-colors">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border capitalize ${DIFFICULTY_COLOR[a.difficulty] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
                              {a.difficulty}
                            </span>
                            <span className="text-sm font-semibold text-slate-700">
                              {a.score}/{a.total}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {fmtDate(a.completedAt, true)}
                          </p>
                        </div>
                        <ScoreBadge pct={a.percentage} />
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>

              {/* Bookings */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
              >
                <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-50 bg-violet-50/40">
                  <div className="w-8 h-8 rounded-xl bg-violet-100 flex items-center justify-center">
                    <CalendarDays className="w-4 h-4 text-violet-700" />
                  </div>
                  <h2 className="font-semibold text-slate-800 text-sm">
                    {ar ? "سجل الحجوزات" : "Booking History"}
                  </h2>
                  <span className="ms-auto text-xs font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">
                    {bookings.length}
                  </span>
                </div>

                {activityLoading ? (
                  <div className="p-6 space-y-3">
                    {[0, 1, 2].map(i => <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />)}
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="p-8 text-center text-slate-400">
                    <CalendarDays className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">{ar ? "لا توجد حجوزات بعد" : "No sessions booked yet"}</p>
                    <Link href="/book-a-session">
                      <button className="mt-3 text-xs font-semibold text-[#0F4C81] hover:underline flex items-center gap-1 mx-auto">
                        {ar ? "احجز جلسة" : "Book a session"}
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-50">
                    {bookings.map(b => (
                      <div key={b.id} className="px-6 py-3.5 flex items-center gap-3 hover:bg-slate-50/60 transition-colors">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-slate-700 truncate">
                              {SERVICE_LABELS[b.service ?? ""]?.[ar ? "ar" : "en"] ?? b.service ?? "—"}
                            </span>
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border capitalize ${STATUS_COLOR[b.status] ?? "bg-slate-50 text-slate-600 border-slate-200"}`}>
                              {b.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {b.date} · {b.time}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>

            {/* Maturity surveys */}
            {surveys.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
              >
                <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-50 bg-teal-50/40">
                  <div className="w-8 h-8 rounded-xl bg-teal-100 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-teal-700" />
                  </div>
                  <h2 className="font-semibold text-slate-800 text-sm">
                    {ar ? "تقييمات النضج الأمني" : "Security Maturity Surveys"}
                  </h2>
                  <span className="ms-auto text-xs font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-700">
                    {surveys.length}
                  </span>
                </div>
                <div className="divide-y divide-slate-50">
                  {surveys.map((s: UserSurvey) => (
                    <div key={s.id} className="px-6 py-3.5 flex items-center gap-3">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-700">
                          {ar ? "تقييم النضج" : "Maturity Assessment"}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {fmtDate(s.completedAt, true)}
                        </p>
                        {s.domainScores && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {Object.entries(s.domainScores).slice(0, 4).map(([domain, score]) => (
                              <span key={domain} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                {domain}: {score}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      {s.overallScore != null && (
                        <div className="text-end shrink-0">
                          <p className="text-xl font-bold text-teal-700">{s.overallScore}</p>
                          <p className="text-[10px] text-slate-400">{ar ? "النتيجة" : "score"}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Account Settings + Future */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

              {/* Account Settings */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                    <Settings className="w-4 h-4 text-slate-600" />
                  </div>
                  <h2 className="font-semibold text-slate-800 text-sm">
                    {ar ? "إعدادات الحساب" : "Account Settings"}
                  </h2>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={() => openUserProfile()}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/40 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-slate-500 group-hover:text-[#0F4C81]" />
                      <div className="text-start">
                        <p className="text-sm font-semibold text-slate-700 group-hover:text-[#0F4C81]">
                          {ar ? "المعلومات الشخصية" : "Personal Information"}
                        </p>
                        <p className="text-xs text-slate-400">{ar ? "الاسم والبريد الإلكتروني والصورة" : "Name, email, profile photo"}</p>
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0F4C81]" />
                  </button>

                  <button
                    onClick={() => openUserProfile()}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/40 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <Lock className="w-4 h-4 text-slate-500 group-hover:text-[#0F4C81]" />
                      <div className="text-start">
                        <p className="text-sm font-semibold text-slate-700 group-hover:text-[#0F4C81]">
                          {ar ? "الأمان وكلمة المرور" : "Security & Password"}
                        </p>
                        <p className="text-xs text-slate-400">{ar ? "كلمة المرور والمصادقة الثنائية" : "Password and 2FA"}</p>
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0F4C81]" />
                  </button>

                  <Link href="/survey">
                    <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl border border-slate-100 hover:border-teal-200 hover:bg-teal-50/40 transition-all group">
                      <div className="flex items-center gap-3">
                        <TrendingUp className="w-4 h-4 text-slate-500 group-hover:text-teal-700" />
                        <div className="text-start">
                          <p className="text-sm font-semibold text-slate-700 group-hover:text-teal-700">
                            {ar ? "تقييم النضج الأمني" : "Security Maturity Survey"}
                          </p>
                          <p className="text-xs text-slate-400">{ar ? "قيّم وضعك الأمني" : "Assess your security posture"}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-700" />
                    </button>
                  </Link>
                </div>

                {/* Deletion status notice (grace period) */}
                {deletionStatus?.status === "grace_period" && (
                  <div className="mt-4 bg-red-50 border border-red-200 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center gap-2 text-red-700 text-sm font-semibold">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {ar ? "الحساب مجدول للحذف" : "Account Scheduled for Deletion"}
                    </div>
                    <p className="text-xs text-red-600">
                      {ar
                        ? `سيتم الحذف النهائي في: ${deletionStatus.gracePeriodEndsAt ? new Date(deletionStatus.gracePeriodEndsAt).toLocaleDateString("ar-SA", { day: "2-digit", month: "long", year: "numeric" }) : "—"}`
                        : `Permanent deletion on: ${deletionStatus.gracePeriodEndsAt ? new Date(deletionStatus.gracePeriodEndsAt).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" }) : "—"}`}
                    </p>
                    <button
                      onClick={() => cancelDeletionMut.mutate()}
                      disabled={cancelDeletionMut.isPending}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition-colors"
                    >
                      {cancelDeletionMut.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                      {ar ? "استعادة الحساب" : "Restore Account"}
                    </button>
                  </div>
                )}

                {/* Delete Account — only show if not already in deletion flow */}
                {(!deletionStatus?.status || deletionStatus.status === "cancelled" || deletionStatus.status === "completed") && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => setShowDeleteModal(true)}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-2xl border border-red-100 hover:border-red-200 hover:bg-red-50/40 transition-all group"
                    >
                      <div className="flex items-center gap-3">
                        <Trash2 className="w-4 h-4 text-red-400 group-hover:text-red-500" />
                        <div className="text-start">
                          <p className="text-sm font-semibold text-red-500 group-hover:text-red-600">
                            {ar ? "حذف الحساب" : "Delete Account"}
                          </p>
                          <p className="text-xs text-slate-400">{ar ? "فترة سماح 30 يوماً قبل الحذف النهائي" : "30-day grace period before permanent deletion"}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-red-300 group-hover:text-red-400" />
                    </button>
                  </div>
                )}
              </motion.div>

              {/* Coming soon — Future features */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="bg-gradient-to-br from-slate-50 to-indigo-50/50 rounded-3xl border border-slate-100 shadow-sm p-6"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-100 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-indigo-600" />
                  </div>
                  <h2 className="font-semibold text-slate-800 text-sm">
                    {ar ? "قريباً" : "Coming Soon"}
                  </h2>
                </div>
                <div className="space-y-3">
                  {[
                    { icon: Award,          en: "Certificates & Badges",  ar: "الشهادات والأوسمة"   },
                    { icon: Shield,         en: "CTF & Lab Progress",     ar: "تقدم CTF والمختبرات" },
                    { icon: BookOpen,       en: "Enrolled Courses",       ar: "الدورات المسجلة"      },
                    { icon: Star,           en: "Saved Content",          ar: "المحتوى المحفوظ"      },
                  ].map(({ icon: Icon, en, ar: arLabel }) => (
                    <div key={en} className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/60 border border-slate-100">
                      <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-sm text-slate-500">{ar ? arLabel : en}</span>
                      <span className="ms-auto text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-400">
                        {ar ? "قريباً" : "Soon"}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Quick links */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap gap-3 justify-center"
            >
              {[
                { href: "/question-bank", icon: ClipboardCheck, en: "Take Assessment",     ar: "ابدأ تقييماً"       },
                { href: "/knowledge-hub", icon: BookOpen,       en: "Cyber Knowledge Hub", ar: "مركز المعرفة السيبراني" },
                { href: "/book-a-session", icon: CalendarDays,  en: "Book a Session",      ar: "احجز جلسة"          },
                { href: "/roadmap",       icon: TrendingUp,     en: "Cyber Roadmap",       ar: "خارطة الطريق الأمنية" },
              ].map(({ href, icon: Icon, en, ar: arLabel }) => (
                <Link key={href} href={href}>
                  <button className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81] text-slate-600 text-sm font-semibold transition-all shadow-sm hover:shadow-md">
                    <Icon className="w-4 h-4" />
                    {ar ? arLabel : en}
                    <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                  </button>
                </Link>
              ))}
            </motion.div>

          </div>
        </section>
      </div>

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <DeleteAccountModal
          isAr={ar}
          onClose={() => setShowDeleteModal(false)}
        />
      )}
    </Layout>
  );
}
