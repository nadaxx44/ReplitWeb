import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../lib/jwt";

const ADMIN_ALLOWED_ORIGINS = (process.env.ADMIN_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const SECURITY_WEBHOOK_URL = process.env.SECURITY_WEBHOOK_URL ?? "";

type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

const SEVERITY_MAP: Record<string, Severity> = {
  ADMIN_ACCESS_DENIED_unauthenticated:  "MEDIUM",
  ADMIN_ACCESS_DENIED_role_mismatch:    "HIGH",
  ADMIN_AUTH_ERROR:                     "CRITICAL",
  CSRF_ORIGIN_REJECTED:                 "CRITICAL",
  METRIC_UPDATE_REJECTED:               "HIGH",
  METRIC_UPDATE_ERROR:                  "CRITICAL",
  METRIC_ROLLBACK:                      "LOW",
  METRIC_ROLLBACK_ERROR:                "CRITICAL",
};

function resolveSeverity(event: string, detail: Record<string, unknown>): Severity {
  const specific = `${event}_${detail["reason"] ?? ""}`;
  return SEVERITY_MAP[specific] ?? SEVERITY_MAP[event] ?? "MEDIUM";
}

export function securityLog(event: string, detail: Record<string, unknown>): void {
  const severity = resolveSeverity(event, detail);
  const entry = {
    level:     severity,
    event,
    timestamp: new Date().toISOString(),
    ...detail,
  };
  process.stderr.write(`[SECURITY] ${JSON.stringify(entry)}\n`);

  if (SECURITY_WEBHOOK_URL && (severity === "HIGH" || severity === "CRITICAL")) {
    dispatchSecurityAlert(event, severity, detail).catch(() => {});
  }
}

async function dispatchSecurityAlert(
  event: string,
  severity: Severity,
  detail: Record<string, unknown>
): Promise<void> {
  const emoji = severity === "CRITICAL" ? "🚨" : "⚠️";
  const lines = Object.entries(detail)
    .map(([k, v]) => `• *${k}*: \`${String(v)}\``)
    .join("\n");

  const payload = {
    text: `${emoji} *[BeAware Security Alert]* \`${severity}\` — \`${event}\`\n${lines}`,
  };

  await fetch(SECURITY_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const ip =
    (req.headers["x-forwarded-for"] as string | undefined)
      ?.split(",")[0]
      ?.trim() ??
    req.socket?.remoteAddress ??
    "unknown";
  const origin = req.get("origin") ?? req.get("referer") ?? "unknown";
  const path   = req.path;
  const method = req.method;

  const token = req.cookies?.auth_token;
  if (!token) {
    securityLog("ADMIN_ACCESS_DENIED", { reason: "unauthenticated", ip, origin, method, path });
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const payload = verifyToken(token);
  if (!payload) {
    securityLog("ADMIN_ACCESS_DENIED", { reason: "unauthenticated", ip, origin, method, path });
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  if (payload.role !== "admin") {
    securityLog("ADMIN_ACCESS_DENIED", {
      reason: "role_mismatch",
      userId: payload.userId,
      role: payload.role,
      ip, origin, method, path,
    });
    res.status(403).json({ error: "Forbidden: admin role required" });
    return;
  }

  if (
    ADMIN_ALLOWED_ORIGINS.length > 0 &&
    ["PUT", "POST", "PATCH", "DELETE"].includes(method)
  ) {
    const reqOrigin = req.get("origin");
    if (
      reqOrigin &&
      !ADMIN_ALLOWED_ORIGINS.some((allowed) => reqOrigin.startsWith(allowed))
    ) {
      securityLog("CSRF_ORIGIN_REJECTED", {
        userId: payload.userId,
        origin: reqOrigin,
        ip, method, path,
      });
      res.status(403).json({ error: "Forbidden: origin not allowed" });
      return;
    }
  }

  (req as any).userId     = String(payload.userId);
  (req as any).adminEmail = payload.email;
  next();
}
