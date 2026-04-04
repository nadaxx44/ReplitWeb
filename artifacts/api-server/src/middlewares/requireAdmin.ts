import { getAuth, clerkClient } from "@clerk/express";
import type { Request, Response, NextFunction } from "express";

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = getAuth(req);
  const userId = auth?.userId;

  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const user = await clerkClient.users.getUser(userId);
    const role = (user.publicMetadata as Record<string, unknown>)?.role;

    if (role !== "admin") {
      res.status(403).json({ error: "Forbidden: admin role required" });
      return;
    }

    (req as any).userId = userId;
    next();
  } catch (err) {
    console.error("requireAdmin error", err);
    res.status(403).json({ error: "Could not verify admin role" });
  }
}
