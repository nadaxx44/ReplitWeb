import { Router } from "express";
import { db } from "@workspace/db";
import {
  lmsOrgsTable, orgMembersTable, inviteTokensTable,
} from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { eq, and, desc } from "drizzle-orm";
import { randomBytes } from "crypto";
import { Resend } from "resend";
import { clerkClient } from "@clerk/express";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = process.env.FROM_EMAIL ?? "onboarding@resend.dev";

const INVITE_TTL_HOURS = 48;

async function sendInviteEmail(to: string, token: string, orgName: string, role: string) {
  const acceptUrl = `${process.env.PUBLIC_URL ?? ""}/org/invite/accept?token=${token}`;
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `You've been invited to join ${orgName} on BeAware`,
      html: `
        <p>Hello,</p>
        <p>You've been invited to join <strong>${orgName}</strong> as a <strong>${role}</strong> on the BeAware cybersecurity learning platform.</p>
        <p>This invitation expires in ${INVITE_TTL_HOURS} hours. Click the link below to accept:</p>
        <p><a href="${acceptUrl}">${acceptUrl}</a></p>
        <p>If you did not expect this invitation, you can safely ignore this email.</p>
      `,
    });
  } catch (e) {
    console.error("Invite email send failed:", e);
  }
}

const router = Router();

// ── Helper: get orgId for authenticated user (first active membership) ──────────
export async function getOrgIdForUser(userId: string): Promise<number | null> {
  const [membership] = await db
    .select({ orgId: orgMembersTable.orgId })
    .from(orgMembersTable)
    .where(and(eq(orgMembersTable.userId, userId), eq(orgMembersTable.status, "active")))
    .limit(1);
  return membership?.orgId ?? null;
}

// ── Admin: list all orgs ──────────────────────────────────────────────────────
router.get("/org", requireAdmin, async (_req, res) => {
  try {
    const orgs = await db.select().from(lmsOrgsTable).orderBy(desc(lmsOrgsTable.createdAt));
    res.json(orgs);
  } catch (err) {
    console.error("GET /org", err);
    res.status(500).json({ error: "Failed to list orgs" });
  }
});

// ── Auth: get orgs I belong to ─────────────────────────────────────────────────
router.get("/org/mine", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const memberships = await db
      .select({ orgId: orgMembersTable.orgId, role: orgMembersTable.role, status: orgMembersTable.status })
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.userId, userId), eq(orgMembersTable.status, "active")));

    if (!memberships.length) return res.json([]);

    const orgs = await Promise.all(
      memberships.map(async (m) => {
        const [org] = await db.select().from(lmsOrgsTable).where(eq(lmsOrgsTable.id, m.orgId)).limit(1);
        return org ? { ...org, role: m.role } : null;
      }),
    );
    res.json(orgs.filter(Boolean));
  } catch (err) {
    console.error("GET /org/mine", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: create org ──────────────────────────────────────────────────────────
router.post("/org", requireAdmin, async (req, res) => {
  try {
    const createdBy = (req as any).userId as string;
    const { name, slug, description } = req.body as { name: string; slug: string; description?: string };
    if (!name || !slug) return res.status(400).json({ error: "name and slug are required" });

    const [existing] = await db.select({ id: lmsOrgsTable.id }).from(lmsOrgsTable)
      .where(eq(lmsOrgsTable.slug, slug)).limit(1);
    if (existing) return res.status(409).json({ error: "Slug already taken" });

    const [org] = await db.insert(lmsOrgsTable).values({
      name, slug: slug.toLowerCase().replace(/[^a-z0-9-]/g, "-"), description, createdBy,
    }).returning();
    res.status(201).json(org);
  } catch (err) {
    console.error("POST /org", err);
    res.status(500).json({ error: "Failed to create org" });
  }
});

// ── Admin/Manager: get org detail ─────────────────────────────────────────────
router.get("/org/:id", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const userId = (req as any).userId as string;

    const [org] = await db.select().from(lmsOrgsTable).where(eq(lmsOrgsTable.id, orgId)).limit(1);
    if (!org) return res.status(404).json({ error: "Org not found" });

    // Must be admin or active member of this org
    const [membership] = await db.select().from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.userId, userId), eq(orgMembersTable.status, "active")))
      .limit(1);
    const isAdmin = (req as any).isAdmin;
    if (!isAdmin && !membership) return res.status(403).json({ error: "Access denied" });

    res.json(org);
  } catch (err) {
    console.error("GET /org/:id", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: update org ──────────────────────────────────────────────────────────
router.put("/org/:id", requireAdmin, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const { name, description } = req.body;
    const [updated] = await db.update(lmsOrgsTable)
      .set({ name: name ?? undefined, description: description ?? undefined, updatedAt: new Date() })
      .where(eq(lmsOrgsTable.id, orgId))
      .returning();
    if (!updated) return res.status(404).json({ error: "Org not found" });
    res.json(updated);
  } catch (err) {
    console.error("PUT /org/:id", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: delete org ──────────────────────────────────────────────────────────
router.delete("/org/:id", requireAdmin, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    await db.delete(lmsOrgsTable).where(eq(lmsOrgsTable.id, orgId));
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /org/:id", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin/Manager: list org members ──────────────────────────────────────────
router.get("/org/:id/members", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const userId = (req as any).userId as string;

    const [callerMembership] = await db.select({ role: orgMembersTable.role })
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.userId, userId), eq(orgMembersTable.status, "active")))
      .limit(1);
    const isAdmin = (req as any).isAdmin;
    if (!isAdmin && (!callerMembership || callerMembership.role !== "manager"))
      return res.status(403).json({ error: "Access denied" });

    const members = await db.select().from(orgMembersTable)
      .where(eq(orgMembersTable.orgId, orgId))
      .orderBy(desc(orgMembersTable.createdAt));

    // Enrich with Clerk name where userId is available
    const enriched = await Promise.all(members.map(async (m) => {
      if (!m.userId) return m;
      try {
        const u = await clerkClient.users.getUser(m.userId);
        return {
          ...m,
          name: [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || "User",
        };
      } catch {
        return m;
      }
    }));
    res.json(enriched);
  } catch (err) {
    console.error("GET /org/:id/members", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin/Manager: invite member (creates invite token, sends email) ─────────
router.post("/org/:id/invite", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const createdBy = (req as any).userId as string;
    const { email, role = "learner" } = req.body as { email: string; role?: string };

    if (!email) return res.status(400).json({ error: "email is required" });
    if (!["manager", "learner"].includes(role)) return res.status(400).json({ error: "role must be manager or learner" });

    const isAdmin = (req as any).isAdmin;
    const [callerMembership] = await db.select({ role: orgMembersTable.role })
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.userId, createdBy), eq(orgMembersTable.status, "active")))
      .limit(1);
    if (!isAdmin && (!callerMembership || callerMembership.role !== "manager"))
      return res.status(403).json({ error: "Only org managers or admins can invite members" });

    const [org] = await db.select({ name: lmsOrgsTable.name }).from(lmsOrgsTable)
      .where(eq(lmsOrgsTable.id, orgId)).limit(1);
    if (!org) return res.status(404).json({ error: "Org not found" });

    const normalizedEmail = email.trim().toLowerCase();

    // Check if already an active member
    const [existing] = await db.select({ status: orgMembersTable.status })
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.email, normalizedEmail)))
      .limit(1);
    if (existing?.status === "active") return res.status(409).json({ error: "Already an active member" });

    // Upsert org_members row as "invited"
    await db.insert(orgMembersTable).values({
      orgId, email: normalizedEmail, role, status: "invited",
    }).onConflictDoUpdate({
      target: [orgMembersTable.orgId, orgMembersTable.email],
      set: { role, status: "invited", updatedAt: new Date() },
    });

    // Generate a secure one-time token (48-byte random = 96 hex chars)
    const token = randomBytes(48).toString("hex");
    const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 60 * 60 * 1000);

    const [invite] = await db.insert(inviteTokensTable).values({
      token, email: normalizedEmail, orgId, role, expiresAt, createdBy,
    }).returning();

    await sendInviteEmail(normalizedEmail, token, org.name, role);

    res.status(201).json({ ok: true, inviteId: invite.id, expiresAt: invite.expiresAt });
  } catch (err) {
    console.error("POST /org/:id/invite", err);
    res.status(500).json({ error: "Failed to create invite" });
  }
});

// ── Public: accept invite (validates token → marks used → activates member) ──
router.post("/org/invite/accept", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const { token } = req.body as { token: string };
    if (!token) return res.status(400).json({ error: "token is required" });

    // Look up the invite token
    const [invite] = await db.select().from(inviteTokensTable)
      .where(eq(inviteTokensTable.token, token)).limit(1);

    if (!invite) return res.status(404).json({ error: "Invalid invite token" });
    if (invite.used) return res.status(410).json({ error: "Invite already used" });
    if (new Date() > invite.expiresAt) return res.status(410).json({ error: "Invite has expired" });

    // Verify the authenticated user's email matches the invite email
    const clerkUser = await clerkClient.users.getUser(userId);
    const userEmail = clerkUser.emailAddresses[0]?.emailAddress?.toLowerCase() ?? "";
    if (userEmail !== invite.email) {
      return res.status(403).json({
        error: "This invite was sent to a different email address",
        expectedEmail: invite.email,
      });
    }

    // Mark token as used
    await db.update(inviteTokensTable)
      .set({ used: true, usedAt: new Date() })
      .where(eq(inviteTokensTable.id, invite.id));

    // Activate org_members row
    await db.update(orgMembersTable)
      .set({ userId, status: "active", updatedAt: new Date() })
      .where(and(eq(orgMembersTable.orgId, invite.orgId), eq(orgMembersTable.email, invite.email)));

    res.json({ ok: true, orgId: invite.orgId, role: invite.role });
  } catch (err) {
    console.error("POST /org/invite/accept", err);
    res.status(500).json({ error: "Failed to accept invite" });
  }
});

// ── Admin/Manager: remove member from org ─────────────────────────────────────
router.delete("/org/:orgId/members/:memberId", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.orgId, 10);
    const memberId = parseInt(req.params.memberId, 10);
    const callerId = (req as any).userId as string;

    const isAdmin = (req as any).isAdmin;
    const [callerMembership] = await db.select({ role: orgMembersTable.role })
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.userId, callerId), eq(orgMembersTable.status, "active")))
      .limit(1);
    if (!isAdmin && (!callerMembership || callerMembership.role !== "manager"))
      return res.status(403).json({ error: "Access denied" });

    await db.delete(orgMembersTable)
      .where(and(eq(orgMembersTable.id, memberId), eq(orgMembersTable.orgId, orgId)));
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /org/:orgId/members/:memberId", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin/Manager: list pending invites for an org ────────────────────────────
router.get("/org/:id/invites", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const callerId = (req as any).userId as string;

    const isAdmin = (req as any).isAdmin;
    const [callerMembership] = await db.select({ role: orgMembersTable.role })
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.userId, callerId), eq(orgMembersTable.status, "active")))
      .limit(1);
    if (!isAdmin && (!callerMembership || callerMembership.role !== "manager"))
      return res.status(403).json({ error: "Access denied" });

    const invites = await db.select({
      id: inviteTokensTable.id,
      email: inviteTokensTable.email,
      role: inviteTokensTable.role,
      expiresAt: inviteTokensTable.expiresAt,
      used: inviteTokensTable.used,
      createdAt: inviteTokensTable.createdAt,
    }).from(inviteTokensTable)
      .where(eq(inviteTokensTable.orgId, orgId))
      .orderBy(desc(inviteTokensTable.createdAt));

    res.json(invites);
  } catch (err) {
    console.error("GET /org/:id/invites", err);
    res.status(500).json({ error: "Failed" });
  }
});

export default router;
