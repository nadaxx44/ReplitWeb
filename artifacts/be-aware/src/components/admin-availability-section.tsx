import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, AvailabilityConfig } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, Plus, X, Clock, Calendar, Ban } from "lucide-react";

const DAY_LABELS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_LABELS_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

const DURATION_OPTIONS = [15, 30, 45, 60, 90, 120];

export function AdminAvailabilitySection({ isAr }: { isAr: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: config, isLoading } = useQuery({
    queryKey: ["availability-config"],
    queryFn: () => api.getAvailabilityConfig(),
    staleTime: 60_000,
  });

  const [workingDays, setWorkingDays] = useState<number[]>([1, 2, 3, 4]);
  const [hoursStart, setHoursStart] = useState("09:00");
  const [hoursEnd, setHoursEnd] = useState("17:00");
  const [sessionDuration, setSessionDuration] = useState(60);
  const [blockedDates, setBlockedDates] = useState<string[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<{ date: string; time: string }[]>([]);
  const [newBlockDate, setNewBlockDate] = useState("");
  const [newBlockSlotDate, setNewBlockSlotDate] = useState("");
  const [newBlockSlotTime, setNewBlockSlotTime] = useState("");

  useEffect(() => {
    if (config) {
      setWorkingDays((config.workingDays as number[]) ?? [1, 2, 3, 4]);
      setHoursStart(config.workingHoursStart ?? "09:00");
      setHoursEnd(config.workingHoursEnd ?? "17:00");
      setSessionDuration(config.sessionDuration ?? 60);
      setBlockedDates((config.blockedDates as string[]) ?? []);
      setBlockedSlots((config.blockedTimeSlots as { date: string; time: string }[]) ?? []);
    }
  }, [config]);

  const saveMutation = useMutation({
    mutationFn: () => api.updateAvailabilityConfig({
      workingDays,
      workingHoursStart: hoursStart,
      workingHoursEnd: hoursEnd,
      sessionDuration,
      blockedDates,
      blockedTimeSlots: blockedSlots,
    }),
    onSuccess: () => {
      // Invalidate the admin config cache
      qc.invalidateQueries({ queryKey: ["availability-config"] });
      // Invalidate the public config cache used by /book-a-session
      qc.invalidateQueries({ queryKey: ["availability-config-public"] });
      // Invalidate all cached slot queries (prefix match clears every date variant)
      qc.invalidateQueries({ queryKey: ["availability-slots"] });
      toast({ title: isAr ? "تم الحفظ" : "Availability settings saved" });
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  function toggleDay(day: number) {
    setWorkingDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day].sort((a, b) => a - b)
    );
  }

  function addBlockedDate() {
    if (!newBlockDate || blockedDates.includes(newBlockDate)) return;
    setBlockedDates(prev => [...prev, newBlockDate].sort());
    setNewBlockDate("");
  }

  function removeBlockedDate(date: string) {
    setBlockedDates(prev => prev.filter(d => d !== date));
  }

  function addBlockedSlot() {
    if (!newBlockSlotDate || !newBlockSlotTime) return;
    const exists = blockedSlots.some(s => s.date === newBlockSlotDate && s.time === newBlockSlotTime);
    if (exists) return;
    setBlockedSlots(prev => [...prev, { date: newBlockSlotDate, time: newBlockSlotTime }]);
    setNewBlockSlotTime("");
  }

  function removeBlockedSlot(date: string, time: string) {
    setBlockedSlots(prev => prev.filter(s => !(s.date === date && s.time === time)));
  }

  const dayLabels = isAr ? DAY_LABELS_AR : DAY_LABELS_EN;

  if (isLoading) {
    return <div className="space-y-3">{[0,1,2,3].map(i => <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />)}</div>;
  }

  return (
    <div className="space-y-8">

      {/* Working Days */}
      <div>
        <h4 className="text-sm font-bold text-slate-700 mb-3">{isAr ? "أيام العمل" : "Working Days"}</h4>
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2, 3, 4, 5, 6].map(day => (
            <button
              key={day}
              onClick={() => toggleDay(day)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${
                workingDays.includes(day)
                  ? "bg-[#0F4C81] border-[#0F4C81] text-white"
                  : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
              }`}
            >
              {dayLabels[day]}
            </button>
          ))}
        </div>
      </div>

      {/* Working Hours */}
      <div>
        <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-500" />
          {isAr ? "ساعات العمل" : "Working Hours"}
        </h4>
        <div className="flex items-center gap-4">
          <div>
            <label className="block text-xs text-slate-500 mb-1">{isAr ? "من" : "From"}</label>
            <Input type="time" value={hoursStart} onChange={e => setHoursStart(e.target.value)} className="w-36 h-9 text-sm" />
          </div>
          <span className="text-slate-400 mt-5">—</span>
          <div>
            <label className="block text-xs text-slate-500 mb-1">{isAr ? "إلى" : "To"}</label>
            <Input type="time" value={hoursEnd} onChange={e => setHoursEnd(e.target.value)} className="w-36 h-9 text-sm" />
          </div>
        </div>
      </div>

      {/* Session Duration */}
      <div>
        <h4 className="text-sm font-bold text-slate-700 mb-3">{isAr ? "مدة الجلسة الافتراضية (دقيقة)" : "Default Session Duration (min)"}</h4>
        <div className="flex flex-wrap gap-2">
          {DURATION_OPTIONS.map(d => (
            <button
              key={d}
              onClick={() => setSessionDuration(d)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border-2 transition-all ${
                sessionDuration === d
                  ? "bg-[#0F4C81] border-[#0F4C81] text-white"
                  : "bg-white border-slate-200 text-slate-500 hover:border-slate-300"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Blocked Dates */}
      <div>
        <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
          <Ban className="w-4 h-4 text-red-500" />
          {isAr ? "التواريخ المحجوبة" : "Blocked Dates"}
        </h4>
        <div className="flex gap-2 mb-3">
          <Input type="date" value={newBlockDate} onChange={e => setNewBlockDate(e.target.value)} className="h-9 text-sm w-44" />
          <Button size="sm" variant="outline" onClick={addBlockedDate} disabled={!newBlockDate} className="gap-1">
            <Plus className="w-3.5 h-3.5" />{isAr ? "إضافة" : "Add"}
          </Button>
        </div>
        {blockedDates.length === 0 ? (
          <p className="text-xs text-slate-400">{isAr ? "لا توجد تواريخ محجوبة" : "No blocked dates"}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {blockedDates.map(date => (
              <span key={date} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                <Calendar className="w-3 h-3" />
                {date}
                <button onClick={() => removeBlockedDate(date)} className="ml-1 hover:text-red-900">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Blocked Time Slots */}
      <div>
        <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-500" />
          {isAr ? "الفترات الزمنية المحجوبة" : "Blocked Time Slots"}
        </h4>
        <div className="flex gap-2 mb-3 flex-wrap">
          <Input type="date" value={newBlockSlotDate} onChange={e => setNewBlockSlotDate(e.target.value)} className="h-9 text-sm w-44" />
          <Input type="time" value={newBlockSlotTime} onChange={e => setNewBlockSlotTime(e.target.value)} className="h-9 text-sm w-32" />
          <Button size="sm" variant="outline" onClick={addBlockedSlot} disabled={!newBlockSlotDate || !newBlockSlotTime} className="gap-1">
            <Plus className="w-3.5 h-3.5" />{isAr ? "إضافة" : "Add"}
          </Button>
        </div>
        {blockedSlots.length === 0 ? (
          <p className="text-xs text-slate-400">{isAr ? "لا توجد فترات محجوبة" : "No blocked time slots"}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {blockedSlots.map((slot, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
                <Clock className="w-3 h-3" />
                {slot.date} {slot.time}
                <button onClick={() => removeBlockedSlot(slot.date, slot.time)} className="ml-1 hover:text-amber-900">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Save */}
      <div className="pt-2 border-t border-slate-100">
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="gap-2 bg-[#0F4C81] text-white">
          <Save className="w-4 h-4" />
          {saveMutation.isPending ? (isAr ? "جاري الحفظ..." : "Saving...") : (isAr ? "حفظ الإعدادات" : "Save Settings")}
        </Button>
      </div>
    </div>
  );
}
