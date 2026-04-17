import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, AdminNotification } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Bell, Send, Radio } from "lucide-react";

type SendResult = AdminNotification | { sent: number };

function fmt(d: string) {
  try { return new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
  catch { return d; }
}

function shortUserId(id: string) {
  return id.length > 20 ? `${id.slice(0, 12)}…${id.slice(-6)}` : id;
}

interface Props { isAr: boolean }

export function AdminNotificationsSection({ isAr }: Props) {
  const { toast } = useToast();
  const qc = useQueryClient();

  const [broadcast, setBroadcast] = useState(false);
  const [userId, setUserId] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const { data: notifications = [], isLoading } = useQuery<AdminNotification[]>({
    queryKey: ["admin-notifications"],
    queryFn: () => api.getAdminNotifications(),
    staleTime: 30_000,
  });

  const sendMut = useMutation<SendResult, Error>({
    mutationFn: () => broadcast
      ? api.broadcastAdminNotification(title, message)
      : api.sendAdminNotification(userId, title, message),
    onSuccess: (data: SendResult) => {
      const isBroadcastResult = "sent" in data;
      const msg = isBroadcastResult
        ? (isAr ? `تم الإرسال لـ ${(data as { sent: number }).sent} مستخدم` : `Sent to ${(data as { sent: number }).sent} users`)
        : (isAr ? "تم إرسال الإشعار" : "Notification sent");
      toast({ title: msg });
      setUserId(""); setTitle(""); setMessage("");
      qc.invalidateQueries({ queryKey: ["admin-notifications"] });
    },
    onError: (e: Error) => toast({ title: isAr ? "خطأ" : "Error", description: e.message, variant: "destructive" }),
  });

  const canSend = title.trim() && message.trim() && (broadcast || userId.trim());

  return (
    <div className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
            <Send className="w-4 h-4 text-blue-600" />
          </div>
          <h3 className="font-bold text-base">{isAr ? "إرسال إشعار" : "Send Notification"}</h3>
        </div>

        <label className="flex items-center gap-3 cursor-pointer select-none">
          <div
            onClick={() => setBroadcast(b => !b)}
            className={`relative w-10 h-5 rounded-full transition-colors ${broadcast ? "bg-blue-600" : "bg-slate-200"}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${broadcast ? "translate-x-5" : "translate-x-0.5"}`} />
          </div>
          <span className="text-sm font-medium flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5" />
            {isAr ? "بث لجميع المستخدمين" : "Broadcast to all users"}
          </span>
        </label>

        {!broadcast && (
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">
              {isAr ? "معرّف المستخدم (Clerk ID)" : "User ID (Clerk ID)"}
            </label>
            <Input
              value={userId}
              onChange={e => setUserId(e.target.value)}
              placeholder="user_2abc..."
              className="font-mono text-sm"
            />
          </div>
        )}

        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            {isAr ? "العنوان" : "Title"}
          </label>
          <Input value={title} onChange={e => setTitle(e.target.value)} placeholder={isAr ? "عنوان الإشعار" : "Notification title"} />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">
            {isAr ? "الرسالة" : "Message"}
          </label>
          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={3}
            placeholder={isAr ? "نص الإشعار..." : "Notification message..."}
            className="w-full border border-input rounded-xl px-3 py-2 text-sm bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <Button
          onClick={() => sendMut.mutate()}
          disabled={sendMut.isPending || !canSend}
          className="rounded-full flex items-center gap-2"
        >
          {sendMut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {broadcast ? (
            <><Radio className="w-3.5 h-3.5" />{isAr ? "بث للجميع" : "Broadcast"}</>
          ) : (
            <><Send className="w-3.5 h-3.5" />{isAr ? "إرسال" : "Send"}</>
          )}
        </Button>
      </div>

      <div>
        <h3 className="font-bold text-base mb-3 flex items-center gap-2">
          <Bell className="w-4 h-4 text-muted-foreground" />
          {isAr ? "سجل الإشعارات" : "Notification History"}
          <span className="text-xs font-normal text-muted-foreground">({notifications.length})</span>
        </h3>

        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">{isAr ? "لا توجد إشعارات" : "No notifications yet"}</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {notifications.map(n => (
              <div key={n.id} className={`border rounded-2xl p-4 ${n.isRead ? "bg-white border-slate-100" : "bg-blue-50/30 border-blue-200"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />}
                      <span className="font-semibold text-sm text-slate-800">{n.title}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-50 text-slate-600 border border-slate-200">{n.type}</span>
                    </div>
                    <p className="text-xs text-slate-600 mb-1">{n.message}</p>
                    <div className="flex flex-wrap gap-2 text-[10px] text-slate-400">
                      <span className="font-mono">{shortUserId(n.userId)}</span>
                      <span>·</span>
                      <span>{fmt(n.createdAt)}</span>
                      {n.link && <span>→ {n.link}</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
