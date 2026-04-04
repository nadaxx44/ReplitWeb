import { getAuth, clerkClient } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";

const ADMIN_ALLOWLIST = (process.env.ADMIN_ALLOWLIST ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const ADMIN_REQUIRE_MFA = process.env.ADMIN_REQUIRE_MFA === "true";

const ADMIN_ALLOWED_ORIGINS = (process.env.ADMIN_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

function securityLog(event: string, detail: Record<string, unknown>) {
  process.stderr.write(
    `[SECURITY] ${new Date().toISOString()} ${event} ${JSON.stringify(detail)}\n`
  );
}

export { securityLog };

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const ip =
    (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ??
    req.socket?.remoteAddress ??
    "unknown";
  const origin = req.get("origin") ?? req.get("referer") ?? "unknown";
  const path = req.path;
  const method = req.method;

  const auth = getAuth(req);
  const userId = auth?.userId;

  if (!userId) {
    securityLog("ADMIN_ACCESS_DENIED", {
      reason: "unauthenticated",
      ip,
      origin,
      method,
      path,
    });
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const user = await clerkClient.users.getUser(userId);
    const meta = user.publicMetadata as Record<string, unknown>;
    const role = meta?.role;
    const email = user.emailAddresses?.[0]?.emailAddress ?? null;

    if (role !== "admin") {
      securityLog("ADMIN_ACCESS_DENIED", {
        reason: "role_mismatch",
        userId,
        role,
        ip,
        origin,
        method,
        path,
      });
      res.status(403).json({ error: "Forbidden: admin role required" });
      return;
    }

    if (ADMIN_ALLOWLIST.length > 0) {
      const inList =
        ADMIN_ALLOWLIST.includes(userId) ||
        (email !== null && ADMIN_ALLOWLIST.includes(email));
      if (!inList) {
        securityLog("ADMIN_ACCESS_DENIED", {
          reason: "not_in_allowlist",
          userId,
          email,
          ip,
          origin,
          method,
          path,
        });
        res.status(403).json({ error: "Forbidden: account not in admin allowlist" });
        return;
      }
    }

    if (ADMIN_REQUIRE_MFA && !user.twoFactorEnabled) {
      securityLog("ADMIN_ACCESS_DENIED", {
        reason: "mfa_not_enabled",
        userId,
        ip,
        origin,
        method,
        path,
      });
      res.status(403).json({
        error: "Admin access requires MFA. Please enable two-factor authentication in your account settings.",
      });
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
          userId,
          origin: reqOrigin,
          ip,
          method,
          path,
        });
        res.status(403).json({ error: "Forbidden: origin not allowed" });
        return;
      }
    }

    (req as any).userId = userId;
    (req as any).adminEmail = email;
    next();
  } catch (err) {
    securityLog("ADMIN_AUTH_ERROR", {
      userId,
      ip,
      origin,
      method,
      path,
      error: String(err),
    });
    res.status(403).json({ error: "Could not verify admin credentials" });
  }
}
