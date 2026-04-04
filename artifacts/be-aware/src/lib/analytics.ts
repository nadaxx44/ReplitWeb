const SESSION_KEY = "ba_sid";

function getSessionId(): string {
  try {
    let sid = sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return "anon";
  }
}

export function track(
  eventType: string,
  metadata?: Record<string, unknown>,
  overridePage?: string,
): void {
  const sessionId = getSessionId();
  const page = overridePage ?? window.location.pathname;

  fetch("/api/analytics/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ eventType, page, metadata, sessionId }),
  }).catch(() => {});
}
