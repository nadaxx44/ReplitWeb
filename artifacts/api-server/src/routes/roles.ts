import { Router } from "express";
import { db } from "@workspace/db";
import { userRolesTable, roleAuditLogTable } from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { clerkClient, getAuth } from "@clerk/express";
import { eq, desc } from "drizzle-orm";

const router = Router();

const VALID_ROLES = ["user", "reviewer", "approver", "auditor", "admin"] as const;
type Role = (typeof VALID_ROLES)[number];

// ── Helpers ────────────────────────────────────────────────────────────────────

async function logRoleChange(
  targetUserId: string,
  targetUserEmail: string | null,
  changedBy: string,
  changedByEmail: string | null,
  action: string,
  oldRole: string | null,
  newRole: string | null,
) {
  await db.insert(roleAuditLogTable).values({
    targetUserId,
    targetUserEmail: targetUserEmail ?? undefined,
    changedBy,
    changedByEmail: changedByEmail ?? undefined,
    action,
    oldRole: oldRole ?? undefined,
    newRole: newRole ?? undefined,
  });
}

// ── GET /roles/users — list all Clerk users merged with DB roles ────────────
router.get("/roles/users", requireAdmin, async (req, res) => {
  try {
    const clerkUsers = await clerkClient.users.getUserList({ limit: 200, orderBy: "-created_at" });

    const dbRoles = await db.select().from(userRolesTable);
    const roleMap = new Map(dbRoles.map((r) => [r.userId, r]));

    const users = clerkUsers.data.map((u) => {
      const email = u.emailAddresses?.[0]?.emailAddress ?? "";
      const dbRow = roleMap.get(u.id);
      const clerkRole = (u.publicMetadata as Record<string, unknown>)?.role as string | undefined;
      return {
        userId:      u.id,
        email,
        displayName: [u.firstName, u.lastName].filter(Boolean).join(" ") || email,
        imageUrl:    u.imageUrl ?? null,
        role:        dbRow?.role ?? (clerkRole === "admin" ? "admin" : "user"),
        isActive:    dbRow?.isActive ?? true,
        assignedBy:  dbRow?.assignedBy ?? null,
        assignedAt:  dbRow?.assignedAt ?? null,
        lastActiveAt: u.lastActiveAt ? new Date(u.lastActiveAt).toISOString() : null,
        createdAt:   new Date(u.createdAt).toISOString(),
      };
    });

    res.json(users);
  } catch (err) {
    console.error("GET /roles/users error", err);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// ── PUT /roles/users/:userId/role — assign or change role ──────────────────
router.put("/roles/users/:userId/role", requireAdmin, async (req, res) => {
  const { userId } = req.params;
  const adminId    = (req as any).userId as string;
  const adminEmail = (req as any).adminEmail as string | null;
  const { role }   = req.body ?? {};

  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: `Invalid role. Must be one of: ${VALID_ROLES.join(", ")}` });
  }

  if (userId === adminId) {
    return res.status(403).json({ error: "Admins cannot change their own role" });
  }

  try {
    const [existing] = await db
      .select()
      .from(userRolesTable)
      .where(eq(userRolesTable.userId, userId));

    const oldRole  = existing?.role ?? null;
    let targetEmail: string | null = null;

    try {
      const clerkUser = await clerkClient.users.getUser(userId);
      targetEmail = clerkUser.emailAddresses?.[0]?.emailAddress ?? null;

      if (role === "admin") {
        await clerkClient.users.updateUserMetadata(userId, {
          publicMetadata: { role: "admin" },
        });
      } else if (oldRole === "admin") {
        await clerkClient.users.updateUserMetadata(userId, {
          publicMetadata: { role: "user" },
        });
      }
    } catch {
    }

    await db
      .insert(userRolesTable)
      .values({
        userId,
        email: targetEmail ?? userId,
        role: role as Role,
        isActive: existing?.isActive ?? true,
        assignedBy: adminId,
        assignedAt: new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: userRolesTable.userId,
        set: { role: role as Role, assignedBy: adminId, updatedAt: new Date() },
      });

    await logRoleChange(
      userId,
      targetEmail,
      adminId,
      adminEmail,
      oldRole ? "changed" : "assigned",
      oldRole,
      role,
    );

    res.json({ userId, role, updatedAt: new Date().toISOString() });
  } catch (err) {
    console.error("PUT /roles/users/:userId/role error", err);
    res.status(500).json({ error: "Failed to update role" });
  }
});

// ── PUT /roles/users/:userId/status — activate or deactivate user ──────────
router.put("/roles/users/:userId/status", requireAdmin, async (req, res) => {
  const { userId }  = req.params;
  const adminId     = (req as any).userId as string;
  const adminEmail  = (req as any).adminEmail as string | null;
  const { isActive } = req.body ?? {};

  if (typeof isActive !== "boolean") {
    return res.status(400).json({ error: "isActive must be a boolean" });
  }

  if (userId === adminId) {
    return res.status(403).json({ error: "Admins cannot change their own status" });
  }

  try {
    const [existing] = await db
      .select()
      .from(userRolesTable)
      .where(eq(userRolesTable.userId, userId));

    let targetEmail: string | null = null;
    try {
      const clerkUser = await clerkClient.users.getUser(userId);
      targetEmail = clerkUser.emailAddresses?.[0]?.emailAddress ?? null;
    } catch {}

    const currentRole = existing?.role ?? "user";

    await db
      .insert(userRolesTable)
      .values({
        userId,
        email: targetEmail ?? userId,
        role: currentRole as Role,
        isActive,
        assignedBy: existing?.assignedBy ?? adminId,
        assignedAt: existing?.assignedAt ?? new Date(),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: userRolesTable.userId,
        set: { isActive, updatedAt: new Date() },
      });

    await logRoleChange(
      userId,
      targetEmail,
      adminId,
      adminEmail,
      isActive ? "activated" : "deactivated",
      null,
      null,
    );

    res.json({ userId, isActive, updatedAt: new Date().toISOString() });
  } catch (err) {
    console.error("PUT /roles/users/:userId/status error", err);
    res.status(500).json({ error: "Failed to update status" });
  }
});

// ── GET /roles/audit — role change audit log ───────────────────────────────
router.get("/roles/audit", requireAdmin, async (req, res) => {
  try {
    const limit = Math.min(parseInt(String(req.query.limit ?? "100"), 10), 500);
    const rows = await db
      .select()
      .from(roleAuditLogTable)
      .orderBy(desc(roleAuditLogTable.changedAt))
      .limit(limit);
    res.json(rows);
  } catch (err) {
    console.error("GET /roles/audit error", err);
    res.status(500).json({ error: "Failed to fetch audit log" });
  }
});

// ── GET /roles/my-role — get current user's role (auth required) ────────────
const PLATFORM_OWNER_ID = "user_3BxEO1Dl7UMgCpSv3vWFTxIVogQ";

router.get("/roles/my-role", async (req, res) => {
  // Primary: cookie-based session (set by clerkMiddleware)
  let userId = getAuth(req).userId ?? null;

  // Fallback: Authorization Bearer token — bypasses azp/cookie issues on
  // custom domains with dev Clerk keys (e.g. beawaresecurity.net).
  // clerkClient.verifyToken() validates the JWT signature without azp checks.
  if (!userId) {
    const header = req.headers.authorization ?? "";
    const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
    if (bearer) {
      try {
        const payload = await clerkClient.verifyToken(bearer);
        userId = payload.sub ?? null;
      } catch (e) {
        console.warn("[roles] Bearer token verification failed:", (e as Error).message);
      }
    }
  }

  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  // Hardcoded platform-owner guarantee — always admin regardless of DB/Clerk state.
  // This ensures the owner can always access the admin panel even if the DB row
  // hasn't been seeded yet (e.g. on the very first cold-start after a new deploy).
  if (userId === PLATFORM_OWNER_ID) {
    return res.json({ role: "admin", isActive: true });
  }

  try {
    const [row] = await db
      .select({ role: userRolesTable.role, isActive: userRolesTable.isActive })
      .from(userRolesTable)
      .where(eq(userRolesTable.userId, userId));

    if (!row) {
      const clerkUser = await clerkClient.users.getUser(userId);
      const clerkRole = (clerkUser.publicMetadata as Record<string, unknown>)?.role;
      return res.json({ role: clerkRole === "admin" ? "admin" : "user", isActive: true });
    }

    res.json({ role: row.role, isActive: row.isActive });
  } catch (err) {
    console.error("GET /roles/my-role error", err);
    res.status(500).json({ error: "Failed to fetch role" });
  }
});

export { router as rolesRouter };
