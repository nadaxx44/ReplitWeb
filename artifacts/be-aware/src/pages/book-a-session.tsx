import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useUser } from "@clerk/react";
import { track } from "@/lib/analytics";
import { useLanguage } from "@/lib/i18n";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Layout } from "@/components/layout";
import {
  Shield, Users, Target, GraduationCap, ClipboardList,
  Palette, BookOpen, ChevronRight, ChevronLeft, CheckCircle,
  Calendar, Clock, User, Mail, Phone, Building2, FileText,
  ArrowLeft, CalendarCheck, Home, Sparkles, Pencil, UserCheck
} from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45 } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

const SERVICES_EN = [
  { title: "Cybersecurity Consulting", short: "Building secure and compliant environments aligned with NCA, SAMA, and ISO.", icon: Shield, bg: "bg-blue-50", border: "border-blue-200", iconBg: "bg-blue-100", iconColor: "text-blue-600" },
  { title: "Virtual CISO (vCISO)", short: "Strategic cybersecurity leadership without full-time hiring.", icon: Users, bg: "bg-indigo-50", border: "border-indigo-200", iconBg: "bg-indigo-100", iconColor: "text-indigo-600" },
  { title: "Penetration Testing & Vulnerability Assessment", short: "Identify vulnerabilities through real-world attack simulations.", icon: Target, bg: "bg-violet-50", border: "border-violet-200", iconBg: "bg-violet-100", iconColor: "text-violet-600" },
  { title: "Cybersecurity Awareness & Training", short: "Enhancing employee awareness to reduce human-related risks.", icon: GraduationCap, bg: "bg-teal-50", border: "border-teal-200", iconBg: "bg-teal-100", iconColor: "text-teal-600" },
  { title: "Assessments & Surveys", short: "Measuring security maturity and identifying gaps.", icon: ClipboardList, bg: "bg-cyan-50", border: "border-cyan-200", iconBg: "bg-cyan-100", iconColor: "text-cyan-700" },
  { title: "Cyber Knowledge Hub", short: "Professional awareness content to strengthen security culture.", icon: Palette, bg: "bg-orange-50", border: "border-orange-200", iconBg: "bg-orange-100", iconColor: "text-orange-600" },
  { title: "Cybersecurity Framework Awareness", short: "Simplifying cybersecurity frameworks into practical understanding.", icon: BookOpen, bg: "bg-green-50", border: "border-green-200", iconBg: "bg-green-100", iconColor: "text-green-600" },
];

const SERVICES_AR = [
  { title: "الاستشارات السيبرانية", short: "بناء بيئات آمنة ومتوافقة مع NCA وSAMA وISO." },
  { title: "مدير الأمن السيبراني الافتراضي (vCISO)", short: "قيادة أمنية استراتيجية دون توظيف دائم." },
  { title: "اختبار الاختراق وتقييم الثغرات", short: "اكتشف الثغرات من خلال محاكاة هجمات واقعية." },
  { title: "التوعية والتدريب الأمني", short: "رفع وعي الموظفين للحد من المخاطر البشرية." },
  { title: "الاختبارات والاستبيانات", short: "قياس نضج الأمن السيبراني وتحديد الفجوات." },
  { title: "مركز المعرفة السيبراني", short: "محتوى توعوي احترافي يعزز الثقافة الأمنية." },
  { title: "التوعية بالأطر السيبرانية", short: "تبسيط الأطر السيبرانية إلى فهم عملي." },
];

const TIME_SLOTS_EN = [
  { group: "Morning", slots: ["9:00 AM", "10:00 AM", "11:00 AM"] },
  { group: "Afternoon", slots: ["1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM"] },
];
const TIME_SLOTS_AR = [
  { group: "الصباح", slots: ["9:00 ص", "10:00 ص", "11:00 ص"] },
  { group: "بعد الظهر", slots: ["1:00 م", "2:00 م", "3:00 م", "4:00 م"] },
];

function getWorkingDays(count = 14): Date[] {
  const days: Date[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let cursor = new Date(today);
  cursor.setDate(cursor.getDate() + 1);
  while (days.length < count) {
    const dow = cursor.getDay();
    if (dow !== 5 && dow !== 6) days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

function formatDate(d: Date, ar: boolean) {
  return d.toLocaleDateString(ar ? "ar-SA" : "en-US", { weekday: "short", month: "short", day: "numeric" });
}
function formatDateLong(d: Date, ar: boolean) {
  return d.toLocaleDateString(ar ? "ar-SA" : "en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

const STEPS_EN_GUEST  = ["Select Service", "Date & Time", "Your Details", "Confirmed"];
const STEPS_EN_AUTH   = ["Select Service", "Date & Time", "Confirm",       "Confirmed"];
const STEPS_AR_GUEST  = ["اختر الخدمة",   "التاريخ والوقت", "بياناتك",   "تم الحجز"];
const STEPS_AR_AUTH   = ["اختر الخدمة",   "التاريخ والوقت", "تأكيد الحجز", "تم الحجز"];

interface BookingState {
  serviceIdx: number | null;
  date: Date | null;
  time: string | null;
  name: string;
  email: string;
  phone: string;
  org: string;
  notes: string;
}

export default function BookASessionPage() {
  const { language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const ar = language === "ar";
  const { user, isLoaded, isSignedIn } = useUser();

  const [step, setStep] = useState(0);
  const [booking, setBooking] = useState<BookingState>({
    serviceIdx: null, date: null, time: null,
    name: "", email: "", phone: "", org: "", notes: "",
  });

  // Pre-fill from Clerk profile when user data loads
  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
      const primaryEmail = user.primaryEmailAddress?.emailAddress ?? "";
      const primaryPhone = user.primaryPhoneNumber?.phoneNumber ?? "";
      setBooking(b => ({
        ...b,
        name:  b.name  || fullName,
        email: b.email || primaryEmail,
        phone: b.phone || primaryPhone,
      }));
    }
  }, [isLoaded, isSignedIn, user]);

  // Reset on unmount (page re-mount)
  useEffect(() => {
    return () => {
      setStep(0);
    };
  }, []);

  const workingDays = useMemo(() => getWorkingDays(14), []);
  const services = SERVICES_EN.map((s, i) => ({ ...s, ...(ar ? SERVICES_AR[i] : {}) }));
  const timeSlots = ar ? TIME_SLOTS_AR : TIME_SLOTS_EN;
  const steps = ar
    ? (isSignedIn ? STEPS_AR_AUTH : STEPS_AR_GUEST)
    : (isSignedIn ? STEPS_EN_AUTH : STEPS_EN_GUEST);

  const canNext = [
    booking.serviceIdx !== null,
    booking.date !== null && booking.time !== null,
    booking.name.trim() !== "" && /\S+@\S+\.\S+/.test(booking.email),
  ];

  const submit = () => {
    const selectedService = booking.serviceIdx !== null ? services[booking.serviceIdx] : null;
    api.saveBooking({
      name: booking.name,
      email: booking.email,
      phone: booking.phone || undefined,
      service: selectedService?.title || undefined,
      date: booking.date ? booking.date.toISOString().split("T")[0] : "",
      time: booking.time || "",
      notes: booking.notes || undefined,
    }).catch(() => {});
    track("booking_submit", { service: selectedService?.title });
    setStep(3);
  };

  const selectedService = booking.serviceIdx !== null ? services[booking.serviceIdx] : null;

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-blue-50/60 to-white pt-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

          {/* Back button */}
          <button onClick={() => step > 0 ? setStep(step - 1) : setLocation("/")}
            className="flex items-center gap-2 text-slate-500 hover:text-[#0F4C81] text-sm mb-6 transition-colors">
            {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            {step > 0 ? (ar ? "الخطوة السابقة" : "Previous Step") : (ar ? "العودة للرئيسية" : "Back to Home")}
          </button>

          {/* Header */}
          <AnimatePresence mode="wait">
            {step < 3 && (
              <motion.div key="header" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-10">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-[#0F4C81] font-semibold text-sm mb-4">
                  <CalendarCheck className="w-4 h-4" />
                  {ar ? "احجز جلسة" : "Book a Session"}
                </div>
                <h1 className="text-4xl md:text-5xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-br from-[#0F4C81] via-[#2E86C1] to-indigo-600 mb-3">
                  {ar ? "جدول جلستك معنا" : "Schedule Your Session"}
                </h1>
                <p className="text-slate-500 text-lg max-w-xl">
                  {ar ? "اختر الخدمة المناسبة، حدد موعدك، وسنتواصل معك لتأكيد الحجز."
                       : "Choose a service, pick your preferred time, and we'll confirm your booking."}
                </p>

                {/* Step progress */}
                <div className="flex items-center gap-2 mt-8">
                  {steps.slice(0, 3).map((label, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className={`flex items-center gap-2 ${i <= step ? "opacity-100" : "opacity-40"}`}>
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                          i < step ? "bg-green-500 text-white" : i === step ? "bg-[#0F4C81] text-white shadow-md" : "bg-slate-200 text-slate-500"
                        }`}>
                          {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
                        </div>
                        <span className={`text-sm font-semibold hidden sm:block ${i === step ? "text-[#0F4C81]" : "text-slate-400"}`}>{label}</span>
                      </div>
                      {i < 2 && <div className={`flex-1 h-0.5 w-8 rounded-full transition-all ${i < step ? "bg-green-400" : "bg-slate-200"}`} />}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Step content */}
          <AnimatePresence mode="wait">
            {step === 0 && (
              <StepService key="s0" ar={ar} isRtl={isRtl} services={services}
                selected={booking.serviceIdx}
                onSelect={i => setBooking(b => ({ ...b, serviceIdx: i }))}
                onNext={() => {
                  const svc = booking.serviceIdx !== null ? services[booking.serviceIdx]?.title : undefined;
                  track("booking_start", { service: svc });
                  setStep(1);
                }} canNext={canNext[0]} />
            )}
            {step === 1 && (
              <StepDateTime key="s1" ar={ar} isRtl={isRtl}
                workingDays={workingDays} timeSlots={timeSlots}
                selectedDate={booking.date} selectedTime={booking.time}
                onDate={d => setBooking(b => ({ ...b, date: d }))}
                onTime={t => setBooking(b => ({ ...b, time: t }))}
                onNext={() => setStep(2)} canNext={canNext[1]}
                selectedService={selectedService} />
            )}
            {step === 2 && (
              <StepDetails key="s2" ar={ar} isRtl={isRtl}
                booking={booking}
                onChange={(k, v) => setBooking(b => ({ ...b, [k]: v }))}
                onSubmit={submit} canSubmit={canNext[2]}
                selectedService={selectedService}
                selectedDate={booking.date} selectedTime={booking.time}
                isSignedIn={!!isSignedIn}
                userAvatar={user?.imageUrl} />
            )}
            {step === 3 && (
              <StepConfirmed key="s3" ar={ar} isRtl={isRtl}
                booking={booking} selectedService={selectedService}
                onNew={() => { setBooking({ serviceIdx: null, date: null, time: null, name: "", email: "", phone: "", org: "", notes: "" }); setStep(0); }}
                onHome={() => setLocation("/")} />
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}

/* ── STEP 1: SERVICE SELECTION ── */
function StepService({ ar, services, selected, onSelect, onNext, canNext }: {
  ar: boolean; isRtl?: boolean;
  services: (typeof SERVICES_EN[0] & { short: string })[]; selected: number | null;
  onSelect: (i: number) => void; onNext: () => void; canNext: boolean;
}) {
  return (
    <motion.div initial="hidden" animate="visible" exit={{ opacity: 0 }} variants={stagger}>
      <motion.p variants={fadeUp} className="text-sm font-semibold text-slate-600 mb-5">
        {ar ? "أي خدمة تودّ الاستفسار عنها؟" : "Which service are you interested in?"}
      </motion.p>
      <motion.div variants={stagger} className="grid sm:grid-cols-2 gap-4 mb-8">
        {services.map((s, i) => {
          const IconComp = s.icon;
          const isSelected = selected === i;
          return (
            <motion.button key={i} variants={fadeUp} onClick={() => onSelect(i)}
              className={`w-full text-start p-5 rounded-3xl border-2 transition-all duration-200 group flex items-start gap-4 ${
                isSelected ? `${s.border} ${s.bg} shadow-md scale-[1.01]` : "border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm"
              }`}>
              <div className={`shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center transition-colors ${isSelected ? s.iconBg : "bg-slate-100 group-hover:bg-slate-200"}`}>
                <IconComp className={`w-5 h-5 transition-colors ${isSelected ? s.iconColor : "text-slate-500"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-bold text-sm leading-tight mb-1 ${isSelected ? "text-slate-900" : "text-slate-700"}`}>{s.title}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{s.short}</p>
              </div>
              <div className={`shrink-0 w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center transition-all ${isSelected ? `${s.border.replace("border-", "border-")} ${s.iconBg}` : "border-slate-200"}`}>
                {isSelected && <div className={`w-2.5 h-2.5 rounded-full ${s.iconBg.replace("-100", "-500")}`} />}
              </div>
            </motion.button>
          );
        })}
      </motion.div>
      <motion.div variants={fadeUp} className="flex justify-end">
        <Button onClick={onNext} disabled={!canNext}
          className="bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white rounded-full px-8 h-12 font-bold shadow-lg disabled:opacity-40">
          {ar ? "التالي" : "Next"} <ChevronRight className="w-4 h-4 ms-1" />
        </Button>
      </motion.div>
    </motion.div>
  );
}

/* ── STEP 2: DATE & TIME ── */
function StepDateTime({ ar, isRtl, workingDays, timeSlots, selectedDate, selectedTime, onDate, onTime, onNext, canNext, selectedService }: {
  ar: boolean; isRtl: boolean;
  workingDays: Date[]; timeSlots: { group: string; slots: string[] }[];
  selectedDate: Date | null; selectedTime: string | null;
  onDate: (d: Date) => void; onTime: (t: string) => void;
  onNext: () => void; canNext: boolean;
  selectedService: (typeof SERVICES_EN[0] & { short: string }) | null;
}) {
  return (
    <motion.div initial="hidden" animate="visible" exit={{ opacity: 0 }} variants={stagger}>
      {selectedService && (
        <motion.div variants={fadeUp} className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${selectedService.bg} ${selectedService.border} border mb-6 text-sm font-semibold ${selectedService.iconColor}`}>
          <selectedService.icon className="w-4 h-4" />
          {selectedService.title}
        </motion.div>
      )}

      <motion.div variants={fadeUp} className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-[#0F4C81]" />
          <h3 className="text-sm font-bold text-slate-800">{ar ? "اختر التاريخ" : "Select a Date"}</h3>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 gap-2">
          {workingDays.map((d, i) => {
            const isSelected = selectedDate?.toDateString() === d.toDateString();
            return (
              <button key={i} onClick={() => onDate(d)}
                className={`flex flex-col items-center p-3 rounded-2xl border-2 text-center transition-all duration-150 ${
                  isSelected ? "border-[#0F4C81] bg-[#0F4C81] text-white shadow-md" : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50"
                }`}>
                <span className="text-[10px] font-bold uppercase opacity-75 mb-0.5">
                  {d.toLocaleDateString(ar ? "ar-SA" : "en-US", { weekday: "short" })}
                </span>
                <span className="text-xl font-black font-display">{d.getDate()}</span>
                <span className="text-[10px] opacity-75">
                  {d.toLocaleDateString(ar ? "ar-SA" : "en-US", { month: "short" })}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      <motion.div variants={fadeUp} className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-[#0F4C81]" />
          <h3 className="text-sm font-bold text-slate-800">{ar ? "اختر الوقت" : "Select a Time Slot"}</h3>
        </div>
        {timeSlots.map(group => (
          <div key={group.group} className="mb-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">{group.group}</p>
            <div className="flex flex-wrap gap-2">
              {group.slots.map(slot => {
                const isSelected = selectedTime === slot;
                return (
                  <button key={slot} onClick={() => onTime(slot)}
                    className={`px-5 py-2.5 rounded-xl text-sm font-bold border-2 transition-all duration-150 ${
                      isSelected ? "border-[#0F4C81] bg-[#0F4C81] text-white shadow-md" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}>
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </motion.div>

      {selectedDate && selectedTime && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 px-5 py-3.5 bg-green-50 border border-green-200 rounded-2xl mb-6">
          <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
          <p className="text-sm font-semibold text-green-800">
            {ar ? `${formatDateLong(selectedDate, ar)} — ${selectedTime}` : `${formatDateLong(selectedDate, ar)} at ${selectedTime}`}
          </p>
        </motion.div>
      )}

      <motion.div variants={fadeUp} className="flex justify-end">
        <Button onClick={onNext} disabled={!canNext}
          className="bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white rounded-full px-8 h-12 font-bold shadow-lg disabled:opacity-40">
          {ar ? "التالي" : "Next"} <ChevronRight className="w-4 h-4 ms-1" />
        </Button>
      </motion.div>
    </motion.div>
  );
}

/* ── STEP 3: CONTACT DETAILS ── */
function StepDetails({ ar, isRtl, booking, onChange, onSubmit, canSubmit, selectedService, selectedDate, selectedTime, isSignedIn, userAvatar }: {
  ar: boolean; isRtl: boolean;
  booking: BookingState;
  onChange: (key: string, val: string) => void;
  onSubmit: () => void; canSubmit: boolean;
  selectedService: (typeof SERVICES_EN[0] & { short: string }) | null;
  selectedDate: Date | null; selectedTime: string | null;
  isSignedIn: boolean;
  userAvatar?: string;
}) {
  const [showEditForm, setShowEditForm] = useState(false);

  /* ── Booking summary chips (shared) ── */
  const summaryChips = (
    <div className="flex flex-wrap gap-3">
      {selectedService && (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold ${selectedService.bg} ${selectedService.iconColor} border ${selectedService.border}`}>
          <selectedService.icon className="w-3.5 h-3.5" />
          {selectedService.title}
        </span>
      )}
      {selectedDate && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 text-[#0F4C81] border border-blue-200">
          <Calendar className="w-3.5 h-3.5" />
          {formatDate(selectedDate, ar)}
        </span>
      )}
      {selectedTime && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 text-[#0F4C81] border border-blue-200">
          <Clock className="w-3.5 h-3.5" />
          {selectedTime}
        </span>
      )}
    </div>
  );

  /* ── Full form (guests always, signed-in users optionally) ── */
  const fullForm = (
    <>
      <motion.div variants={stagger} className="grid sm:grid-cols-2 gap-4 mb-6">
        <motion.div variants={fadeUp}>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            <User className="w-3.5 h-3.5 inline me-1" />
            {ar ? "الاسم الكامل" : "Full Name"} <span className="text-red-500">*</span>
          </label>
          <Input value={booking.name} onChange={e => onChange("name", e.target.value)}
            placeholder={ar ? "أدخل اسمك الكامل" : "Enter your full name"}
            className="bg-white border-slate-200 rounded-2xl h-12 focus:border-[#0F4C81]" />
        </motion.div>

        <motion.div variants={fadeUp}>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            <Mail className="w-3.5 h-3.5 inline me-1" />
            {ar ? "البريد الإلكتروني" : "Email Address"} <span className="text-red-500">*</span>
          </label>
          <Input type="email" value={booking.email} onChange={e => onChange("email", e.target.value)}
            placeholder={ar ? "example@company.com" : "you@company.com"}
            className="bg-white border-slate-200 rounded-2xl h-12 focus:border-[#0F4C81]" />
        </motion.div>

        <motion.div variants={fadeUp}>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            <Phone className="w-3.5 h-3.5 inline me-1" />
            {ar ? "رقم الهاتف" : "Phone Number"} <span className="text-xs font-normal text-slate-400">({ar ? "اختياري" : "optional"})</span>
          </label>
          <Input type="tel" value={booking.phone} onChange={e => onChange("phone", e.target.value)}
            placeholder={ar ? "+966 5X XXX XXXX" : "+1 (555) 000-0000"}
            className="bg-white border-slate-200 rounded-2xl h-12 focus:border-[#0F4C81]" />
        </motion.div>

        <motion.div variants={fadeUp}>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            <Building2 className="w-3.5 h-3.5 inline me-1" />
            {ar ? "اسم المنظمة" : "Organization"} <span className="text-xs font-normal text-slate-400">({ar ? "اختياري" : "optional"})</span>
          </label>
          <Input value={booking.org} onChange={e => onChange("org", e.target.value)}
            placeholder={ar ? "اسم شركتك أو جهتك" : "Your company or organization"}
            className="bg-white border-slate-200 rounded-2xl h-12 focus:border-[#0F4C81]" />
        </motion.div>

        <motion.div variants={fadeUp} className="sm:col-span-2">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            <FileText className="w-3.5 h-3.5 inline me-1" />
            {ar ? "ملاحظات أو تفاصيل إضافية" : "Additional Notes"} <span className="text-xs font-normal text-slate-400">({ar ? "اختياري" : "optional"})</span>
          </label>
          <Textarea value={booking.notes} onChange={e => onChange("notes", e.target.value)}
            placeholder={ar ? "أي معلومات إضافية تودّ مشاركتها..." : "Any additional context or questions..."}
            rows={3}
            className="bg-white border-slate-200 rounded-2xl resize-none focus:border-[#0F4C81]" />
        </motion.div>
      </motion.div>

      <motion.div variants={fadeUp}>
        <p className="text-xs text-slate-400 mb-4">
          {ar ? "* سيتم التواصل معك لتأكيد موعد الجلسة خلال يوم عمل واحد."
               : "* We'll reach out to confirm your session within one business day."}
        </p>
        <Button onClick={onSubmit} disabled={!canSubmit}
          className="w-full sm:w-auto bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white rounded-full px-10 h-13 font-bold shadow-lg disabled:opacity-40 text-base">
          {ar ? "تأكيد الحجز" : "Confirm Booking"}
          <CalendarCheck className="w-5 h-5 ms-2" />
        </Button>
      </motion.div>
    </>
  );

  /* ────────────────────────────────────────
     SIGNED-IN: compact confirmation view
  ──────────────────────────────────────── */
  if (isSignedIn && !showEditForm) {
    return (
      <motion.div initial="hidden" animate="visible" exit={{ opacity: 0 }} variants={stagger} className="space-y-5">

        {/* Session summary */}
        <motion.div variants={fadeUp} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            {ar ? "الجلسة المختارة" : "Selected Session"}
          </p>
          {summaryChips}
          {selectedDate && selectedTime && (
            <div className="mt-3 flex items-center gap-2 text-sm font-semibold text-green-700 bg-green-50 border border-green-200 rounded-2xl px-4 py-2.5">
              <CheckCircle className="w-4 h-4 shrink-0" />
              {ar
                ? `${formatDateLong(selectedDate, ar)} — ${selectedTime}`
                : `${formatDateLong(selectedDate, ar)} at ${selectedTime}`}
            </div>
          )}
        </motion.div>

        {/* User info (read-only) */}
        <motion.div variants={fadeUp} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {ar ? "بياناتك" : "Your Details"}
            </p>
            <button
              onClick={() => setShowEditForm(true)}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81] hover:text-indigo-600 transition-colors px-3 py-1.5 rounded-xl hover:bg-blue-50 border border-transparent hover:border-blue-200"
            >
              <Pencil className="w-3 h-3" />
              {ar ? "تعديل البيانات" : "Edit Details"}
            </button>
          </div>

          <div className="flex items-center gap-4">
            {userAvatar ? (
              <img src={userAvatar} alt="" className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shrink-0" />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center shrink-0">
                <UserCheck className="w-6 h-6 text-[#0F4C81]" />
              </div>
            )}
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-sm font-bold text-slate-800 truncate">{booking.name || "—"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-sm text-slate-600 truncate">{booking.email || "—"}</span>
              </div>
              {booking.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="text-sm text-slate-600 truncate">{booking.phone}</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Optional notes for signed-in users */}
        <motion.div variants={fadeUp} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5">
          <label className="block text-xs font-bold text-slate-700 mb-2">
            <FileText className="w-3.5 h-3.5 inline me-1" />
            {ar ? "ملاحظات إضافية" : "Additional Notes"} <span className="text-xs font-normal text-slate-400">({ar ? "اختياري" : "optional"})</span>
          </label>
          <Textarea
            value={booking.notes}
            onChange={e => onChange("notes", e.target.value)}
            placeholder={ar ? "أي معلومات إضافية تودّ مشاركتها..." : "Any additional context or questions..."}
            rows={2}
            className="bg-slate-50 border-slate-200 rounded-2xl resize-none focus:border-[#0F4C81]"
          />
        </motion.div>

        {/* Confirm button */}
        <motion.div variants={fadeUp} className="pt-1">
          <p className="text-xs text-slate-400 mb-4">
            {ar ? "* سيتم التواصل معك لتأكيد موعد الجلسة خلال يوم عمل واحد."
                 : "* We'll reach out to confirm your session within one business day."}
          </p>
          <Button
            onClick={onSubmit}
            disabled={!canSubmit}
            className="w-full sm:w-auto bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white rounded-full px-12 h-13 font-bold shadow-lg shadow-blue-900/20 disabled:opacity-40 text-base"
          >
            {ar ? "تأكيد الحجز" : "Confirm Booking"}
            <CalendarCheck className="w-5 h-5 ms-2" />
          </Button>
        </motion.div>
      </motion.div>
    );
  }

  /* ────────────────────────────────────────
     GUEST or "Edit Details" mode: full form
  ──────────────────────────────────────── */
  return (
    <motion.div initial="hidden" animate="visible" exit={{ opacity: 0 }} variants={stagger}>
      {/* Booking summary */}
      <motion.div variants={fadeUp} className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            {ar ? "ملخص الحجز" : "Booking Summary"}
          </p>
          {/* Back to confirm view for signed-in users */}
          {isSignedIn && (
            <button
              onClick={() => setShowEditForm(false)}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F4C81] transition-colors px-3 py-1.5 rounded-xl hover:bg-blue-50"
            >
              <ChevronLeft className="w-3 h-3" />
              {ar ? "العودة للتأكيد" : "Back to Confirm"}
            </button>
          )}
        </div>
        {summaryChips}
      </motion.div>

      {fullForm}
    </motion.div>
  );
}

/* ── STEP 4: CONFIRMED ── */
function StepConfirmed({ ar, isRtl, booking, selectedService, onNew, onHome }: {
  ar: boolean; isRtl: boolean;
  booking: BookingState;
  selectedService: (typeof SERVICES_EN[0] & { short: string }) | null;
  onNew: () => void; onHome: () => void;
}) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}
      className="text-center py-6">
      <motion.div
        initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
        className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl shadow-green-500/30">
        <CheckCircle className="w-12 h-12 text-white" />
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="text-3xl font-black font-display text-slate-900 mb-2">
          {ar ? "تم إرسال طلبك بنجاح!" : "Booking Request Sent!"}
        </h2>
        <p className="text-slate-500 text-lg mb-8">
          {ar ? `شكراً ${booking.name}، سنتواصل معك قريباً لتأكيد موعدك.`
               : `Thank you, ${booking.name}! We'll be in touch soon to confirm your session.`}
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
        <Card className="max-w-md mx-auto rounded-3xl border border-slate-100 shadow-lg mb-8 text-start overflow-hidden">
          <div className="bg-gradient-to-r from-[#0F4C81] to-indigo-600 px-6 py-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-white/80" />
              <span className="text-white text-sm font-bold">{ar ? "ملخص طلب الحجز" : "Booking Request Summary"}</span>
            </div>
          </div>
          <CardContent className="p-6 space-y-3">
            {selectedService && (
              <div className="flex items-start gap-3">
                <div className={`shrink-0 w-8 h-8 rounded-xl ${selectedService.iconBg} flex items-center justify-center`}>
                  <selectedService.icon className={`w-4 h-4 ${selectedService.iconColor}`} />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">{ar ? "الخدمة" : "Service"}</p>
                  <p className="text-sm font-bold text-slate-800">{selectedService.title}</p>
                </div>
              </div>
            )}
            {booking.date && (
              <div className="flex items-start gap-3">
                <div className="shrink-0 w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-[#0F4C81]" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">{ar ? "التاريخ" : "Date"}</p>
                  <p className="text-sm font-bold text-slate-800">{formatDateLong(booking.date, ar)}</p>
                </div>
              </div>
            )}
            {booking.time && (
              <div className="flex items-start gap-3">
                <div className="shrink-0 w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Clock className="w-4 h-4 text-[#0F4C81]" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">{ar ? "الوقت" : "Time"}</p>
                  <p className="text-sm font-bold text-slate-800">{booking.time}</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-3 pt-2 border-t border-slate-100">
              <div className="shrink-0 w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                <Mail className="w-4 h-4 text-slate-600" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">{ar ? "البريد الإلكتروني" : "Contact Email"}</p>
                <p className="text-sm font-bold text-slate-800">{booking.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
        className="flex flex-wrap gap-3 justify-center">
        <Button onClick={onNew} variant="outline" className="rounded-full border-slate-200 gap-2">
          <CalendarCheck className="w-4 h-4" />
          {ar ? "حجز جلسة أخرى" : "Book Another Session"}
        </Button>
        <Button onClick={onHome} className="rounded-full bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white gap-2">
          <Home className="w-4 h-4" />
          {ar ? "الرئيسية" : "Home"}
        </Button>
      </motion.div>
    </motion.div>
  );
}
