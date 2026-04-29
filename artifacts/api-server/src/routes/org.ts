import { Router } from "express";
import { db } from "@workspace/db";
import {
  lmsOrgsTable, orgMembersTable, inviteTokensTable,
  lmsAssignmentsTable, lmsUserProgressTable, lmsCourseEnrollmentsTable, lmsCoursesTable,
} from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { eq, and, desc, count, inArray, sql } from "drizzle-orm";
import { randomBytes } from "crypto";
import { Resend } from "resend";
import { clerkClient } from "@clerk/express";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = process.env.FROM_EMAIL ?? "onboarding@resend.dev";

const INVITE_TTL_HOURS = 48;

async function sendInviteEmail(to: string, token: string, orgName: string, role: string) {
  const acceptUrl = `${process.env.PUBLIC_URL ?? ""}/lms/accept-invite?token=${token}`;
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `You've been invited to join ${orgName} on BeAware`,
      html: `
        <p>Hello,</p>
        <p>You've been invited to join <strong>${orgName}</strong> as a <strong>${role}</strong> on the BeAware Cybersecurity learning platform.</p>
        <p>This invitation expires in ${INVITE_TTL_HOURS} hours. Click the link below to accept:</p>
        <p><a href="${acceptUrl}">${acceptUrl}</a></p>
        <p>If you did not expect this invitation, you can safely ignore this email.</p>
      `,
    });
  } catch (e) {
    console.error("Invite email send failed:", e);
  }
}

async function sendCourseAssignmentEmail(
  to: string, token: string, orgName: string, courseName: string, deadline: Date | null
) {
  const acceptUrl = `${process.env.PUBLIC_URL ?? ""}/lms/accept-invite?token=${token}`;
  const deadlineStr = deadline
    ? ` Please complete it by <strong>${deadline.toLocaleDateString("en-GB")}</strong>.`
    : "";
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject: `[${orgName}] You've been assigned a course: ${courseName}`,
      html: `
        <p>Hello,</p>
        <p>Your organization <strong>${orgName}</strong> has assigned you the cybersecurity training course: <strong>${courseName}</strong>.${deadlineStr}</p>
        <p>Click the link below to accept your invitation and start learning:</p>
        <p><a href="${acceptUrl}">${acceptUrl}</a></p>
        <p>This link expires in ${INVITE_TTL_HOURS} hours.</p>
      `,
    });
  } catch (e) {
    console.error("Course assignment email send failed:", e);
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

// ── Exported types for org-level course assignment ────────────────────────────
export type OrgAssignResult = { email: string; userId: string | null; name: string | null };
export type OrgAssignError  = { email: string; error: string };

// ── Exported core assign function (shared by /org/:id/assign and /lms/org/assign) ─
export async function performOrgAssign(params: {
  orgId: number;
  assignedBy: string;
  emailList: string[];
  courseId: number;
  deadlineDate: Date | null;
}): Promise<{ created: OrgAssignResult[]; errors: OrgAssignError[] }> {
  const { orgId, assignedBy, emailList, courseId, deadlineDate } = params;

  const [org] = await db.select({ name: lmsOrgsTable.name }).from(lmsOrgsTable)
    .where(eq(lmsOrgsTable.id, orgId)).limit(1);
  if (!org) throw new Error("Org not found");

  const [course] = await db.select({ titleEn: lmsCoursesTable.titleEn })
    .from(lmsCoursesTable).where(eq(lmsCoursesTable.id, courseId)).limit(1);
  if (!course) throw new Error("Course not found");

  const created: OrgAssignResult[] = [];
  const errors: OrgAssignError[]   = [];
  const now = new Date();

  for (const learnerEmail of emailList) {
    try {
      const clerkResult = await clerkClient.users.getUserList({ emailAddress: [learnerEmail] });
      const clerkUser = clerkResult.data[0] ?? null;
      const learnerId: string | null = clerkUser?.id ?? null;
      const learnerName = clerkUser
        ? [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || clerkUser.username || "Learner"
        : null;

      const memberInsert: typeof orgMembersTable.$inferInsert = {
        orgId, email: learnerEmail, role: "learner",
        status: learnerId ? "active" : "invited",
        ...(learnerId ? { userId: learnerId } : {}),
      };
      await db.insert(orgMembersTable).values(memberInsert).onConflictDoUpdate({
        target: [orgMembersTable.orgId, orgMembersTable.email],
        set: {
          role: "learner",
          ...(learnerId ? { userId: learnerId, status: "active" } : {}),
          updatedAt: new Date(),
        },
      });

      const pendingUserId = `pending:${learnerEmail}`;
      const assignUserId  = learnerId ?? pendingUserId;

      if (learnerId) {
        const [existing] = await db.select({ id: lmsAssignmentsTable.id })
          .from(lmsAssignmentsTable)
          .where(and(
            eq(lmsAssignmentsTable.userId, learnerId),
            eq(lmsAssignmentsTable.courseId, courseId),
            eq(lmsAssignmentsTable.orgId, orgId),
          )).limit(1);
        if (existing) {
          errors.push({ email: learnerEmail, error: "Already assigned to this course in this org" });
          continue;
        }

        await db.insert(lmsCourseEnrollmentsTable).values({
          courseId, userId: learnerId, assignedBy, source: "assigned", orgId,
        }).onConflictDoNothing();

        // COALESCE: first org wins — do not overwrite existing org context
        await db.insert(lmsUserProgressTable).values({
          userId: learnerId, courseId, orgId,
        }).onConflictDoUpdate({
          target: [lmsUserProgressTable.userId, lmsUserProgressTable.courseId],
          set: { orgId: sql`COALESCE(lms_user_progress.org_id, EXCLUDED.org_id)` },
        });
      }

      const assignInsert: typeof lmsAssignmentsTable.$inferInsert = {
        userId: assignUserId, courseId, assignedBy,
        assignmentType: "course", orgId, deadline: deadlineDate, assignedAt: now,
      };
      await db.insert(lmsAssignmentsTable).values(assignInsert);

      const token = randomBytes(48).toString("hex");
      const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 60 * 60 * 1000);
      await db.insert(inviteTokensTable).values({
        token, email: learnerEmail, orgId, role: "learner", expiresAt, createdBy: assignedBy,
      });

      await sendCourseAssignmentEmail(learnerEmail, token, org.name, course.titleEn, deadlineDate);
      created.push({ email: learnerEmail, userId: learnerId, name: learnerName });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      errors.push({ email: learnerEmail, error: msg });
    }
  }

  return { created, errors };
}

// ── Helper: require caller is admin or org manager ────────────────────────────
async function requireOrgAccess(
  orgId: number, callerId: string, isAdmin: boolean
): Promise<boolean> {
  if (isAdmin) return true;
  const [m] = await db.select({ role: orgMembersTable.role })
    .from(orgMembersTable)
    .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.userId, callerId), eq(orgMembersTable.status, "active")))
    .limit(1);
  return !!(m && m.role === "manager");
}

// ── Admin: list all orgs (enriched with member + completion counts) ────────────
router.get("/org", requireAdmin, async (_req, res) => {
  try {
    const orgs = await db.select().from(lmsOrgsTable).orderBy(desc(lmsOrgsTable.createdAt));

    const enriched = await Promise.all(orgs.map(async (org) => {
      const [memberRow] = await db.select({ cnt: count() })
        .from(orgMembersTable)
        .where(and(eq(orgMembersTable.orgId, org.id), eq(orgMembersTable.status, "active")));

      // Use assignments as source of truth for org-scoped completion stats
      const assignments = await db.select({
        userId: lmsAssignmentsTable.userId,
        courseId: lmsAssignmentsTable.courseId,
      }).from(lmsAssignmentsTable).where(eq(lmsAssignmentsTable.orgId, org.id));

      const realAssignments = assignments.filter(a => !a.userId.startsWith("pending:"));
      let completionRate = 0;

      if (realAssignments.length > 0) {
        const learnerIds = [...new Set(realAssignments.map(a => a.userId))];
        const progressRows = await db.select({
          userId: lmsUserProgressTable.userId,
          courseId: lmsUserProgressTable.courseId,
          passed: lmsUserProgressTable.passed,
        }).from(lmsUserProgressTable)
          .where(and(
            inArray(lmsUserProgressTable.userId, learnerIds),
            eq(lmsUserProgressTable.orgId, org.id),
          ));

        const passedSet = new Set(progressRows.filter(p => p.passed).map(p => `${p.userId}:${p.courseId}`));
        const completed = realAssignments.filter(a => passedSet.has(`${a.userId}:${a.courseId}`)).length;
        completionRate = Math.round((completed / realAssignments.length) * 100);
      }

      // Resolve manager display name
      let managerName: string | null = null;
      if (org.managerId) {
        try {
          const u = await clerkClient.users.getUser(org.managerId);
          managerName = [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || null;
        } catch { /* ignore */ }
      }

      return {
        ...org,
        memberCount: Number(memberRow?.cnt ?? 0),
        completionRate,
        managerName,
      };
    }));

    res.json(enriched);
  } catch (err) {
    console.error("GET /org", err);
    res.status(500).json({ error: "Failed to list orgs" });
  }
});

// ── Auth: get orgs I belong to ─────────────────────────────────────────────────
router.get("/org/mine", requireAuth, async (req, res) => {
  try {
    const userId = (req as { userId: string } & typeof req).userId;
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
    const createdBy = (req as { userId: string } & typeof req).userId;
    const { name, slug, description, contactEmail } = req.body as {
      name: string; slug: string; description?: string; contactEmail?: string;
    };
    if (!name || !slug) return res.status(400).json({ error: "name and slug are required" });

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    const [existing] = await db.select({ id: lmsOrgsTable.id }).from(lmsOrgsTable)
      .where(eq(lmsOrgsTable.slug, cleanSlug)).limit(1);
    if (existing) return res.status(409).json({ error: "Slug already taken" });

    const [org] = await db.insert(lmsOrgsTable).values({
      name, slug: cleanSlug, description, contactEmail: contactEmail ?? null, createdBy,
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
    const userId = (req as { userId: string } & typeof req).userId;
    const isAdmin = (req as { isAdmin?: boolean } & typeof req).isAdmin ?? false;

    const [org] = await db.select().from(lmsOrgsTable).where(eq(lmsOrgsTable.id, orgId)).limit(1);
    if (!org) return res.status(404).json({ error: "Org not found" });

    if (!await requireOrgAccess(orgId, userId, isAdmin))
      return res.status(403).json({ error: "Access denied" });

    res.json(org);
  } catch (err) {
    console.error("GET /org/:id", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: update org (name, description, contactEmail, isActive) ──────────────
router.put("/org/:id", requireAdmin, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const { name, description, contactEmail, isActive } = req.body as {
      name?: string; description?: string; contactEmail?: string; isActive?: boolean;
    };

    // Build typed update values
    type OrgUpdateValues = typeof lmsOrgsTable.$inferInsert;
    const updateValues: Partial<OrgUpdateValues> & { updatedAt: Date } = { updatedAt: new Date() };
    if (name !== undefined) updateValues.name = name;
    if (description !== undefined) updateValues.description = description;
    if (contactEmail !== undefined) updateValues.contactEmail = contactEmail;
    if (isActive !== undefined) updateValues.isActive = Boolean(isActive);

    const [updated] = await db.update(lmsOrgsTable)
      .set(updateValues)
      .where(eq(lmsOrgsTable.id, orgId))
      .returning();
    if (!updated) return res.status(404).json({ error: "Org not found" });
    res.json(updated);
  } catch (err) {
    console.error("PUT /org/:id", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin: assign manager to org ──────────────────────────────────────────────
// Looks up Clerk user by email, sets org.managerId, upserts org_members as manager.
router.put("/org/:id/manager", requireAdmin, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const { email } = req.body as { email: string };
    if (!email) return res.status(400).json({ error: "email is required" });

    const [org] = await db.select({ name: lmsOrgsTable.name }).from(lmsOrgsTable)
      .where(eq(lmsOrgsTable.id, orgId)).limit(1);
    if (!org) return res.status(404).json({ error: "Org not found" });

    const normalizedEmail = email.trim().toLowerCase();

    // Try to resolve Clerk user
    const clerkResult = await clerkClient.users.getUserList({ emailAddress: [normalizedEmail] });
    const clerkUser = clerkResult.data[0] ?? null;
    const userId = clerkUser?.id ?? null;
    const name = clerkUser
      ? [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || clerkUser.username || "Manager"
      : null;

    // Update org managerId
    await db.update(lmsOrgsTable)
      .set({ managerId: userId, updatedAt: new Date() })
      .where(eq(lmsOrgsTable.id, orgId));

    // Upsert org_members as manager
    const memberValues: typeof orgMembersTable.$inferInsert = {
      orgId, email: normalizedEmail, role: "manager",
      status: userId ? "active" : "invited",
      ...(userId ? { userId } : {}),
    };
    await db.insert(orgMembersTable).values(memberValues).onConflictDoUpdate({
      target: [orgMembersTable.orgId, orgMembersTable.email],
      set: {
        role: "manager",
        status: userId ? "active" : "invited",
        ...(userId ? { userId } : {}),
        updatedAt: new Date(),
      },
    });

    // If not in Clerk yet, send invite
    if (!userId) {
      const token = randomBytes(48).toString("hex");
      const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 60 * 60 * 1000);
      const createdBy = (req as { userId: string } & typeof req).userId;
      await db.insert(inviteTokensTable).values({
        token, email: normalizedEmail, orgId, role: "manager", expiresAt, createdBy,
      });
      await sendInviteEmail(normalizedEmail, token, org.name, "manager");
    }

    res.json({ ok: true, userId, name, email: normalizedEmail });
  } catch (err) {
    console.error("PUT /org/:id/manager", err);
    res.status(500).json({ error: "Failed to assign manager" });
  }
});

// ── Admin: toggle org active / inactive ───────────────────────────────────────
router.patch("/org/:id/status", requireAdmin, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const { isActive } = req.body as { isActive: boolean };
    const [updated] = await db.update(lmsOrgsTable)
      .set({ isActive: Boolean(isActive), updatedAt: new Date() })
      .where(eq(lmsOrgsTable.id, orgId))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error("PATCH /org/:id/status", err);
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

// ── Admin/Manager: list org members (enriched with Clerk name) ────────────────
router.get("/org/:id/members", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const userId = (req as { userId: string } & typeof req).userId;
    const isAdmin = (req as { isAdmin?: boolean } & typeof req).isAdmin ?? false;

    if (!await requireOrgAccess(orgId, userId, isAdmin))
      return res.status(403).json({ error: "Access denied" });

    const members = await db.select().from(orgMembersTable)
      .where(eq(orgMembersTable.orgId, orgId))
      .orderBy(desc(orgMembersTable.createdAt));

    const enriched = await Promise.all(members.map(async (m) => {
      if (!m.userId) return { ...m, name: null };
      try {
        const u = await clerkClient.users.getUser(m.userId);
        return {
          ...m,
          name: [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || "User",
        };
      } catch {
        return { ...m, name: null };
      }
    }));
    res.json(enriched);
  } catch (err) {
    console.error("GET /org/:id/members", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin/Manager: org stats (via assignments as source of truth) ─────────────
router.get("/org/:id/stats", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const userId = (req as { userId: string } & typeof req).userId;
    const isAdmin = (req as { isAdmin?: boolean } & typeof req).isAdmin ?? false;

    if (!await requireOrgAccess(orgId, userId, isAdmin))
      return res.status(403).json({ error: "Access denied" });

    // Source of truth: org-scoped assignments
    const assignments = await db.select({
      userId: lmsAssignmentsTable.userId,
      courseId: lmsAssignmentsTable.courseId,
      deadline: lmsAssignmentsTable.deadline,
    }).from(lmsAssignmentsTable).where(eq(lmsAssignmentsTable.orgId, orgId));

    // Exclude placeholder pending records (not yet accepted invites)
    const realAssignments = assignments.filter(a => !a.userId.startsWith("pending:"));
    const pendingAssignments = assignments.filter(a => a.userId.startsWith("pending:"));

    const [learnerRow] = await db.select({ cnt: count() })
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.role, "learner")));

    const now = new Date();
    let completedCount = 0;
    let overdueCount = 0;

    if (realAssignments.length > 0) {
      const learnerIds = [...new Set(realAssignments.map(a => a.userId))];
      // Fetch progress scoped to this org (orgId filter ensures tenant isolation)
      const progressRows = await db.select({
        userId: lmsUserProgressTable.userId,
        courseId: lmsUserProgressTable.courseId,
        passed: lmsUserProgressTable.passed,
      }).from(lmsUserProgressTable)
        .where(and(
          inArray(lmsUserProgressTable.userId, learnerIds),
          eq(lmsUserProgressTable.orgId, orgId),
        ));

      // Build a passed-lookup set: "userId:courseId"
      const passedSet = new Set(progressRows.filter(p => p.passed).map(p => `${p.userId}:${p.courseId}`));

      for (const a of realAssignments) {
        const passed = passedSet.has(`${a.userId}:${a.courseId}`);
        if (passed) completedCount++;
        else if (a.deadline && a.deadline < now) overdueCount++;
      }
    }

    // Pending assignments count toward overdue if deadline has passed
    for (const a of pendingAssignments) {
      if (a.deadline && a.deadline < now) overdueCount++;
    }

    res.json({
      orgId,
      learnerCount: Number(learnerRow?.cnt ?? 0),
      totalAssigned: assignments.length,
      totalProgress: realAssignments.length,
      completedCount,
      completionRate: realAssignments.length > 0
        ? Math.round((completedCount / realAssignments.length) * 100)
        : 0,
      overdueCount,
    });
  } catch (err) {
    console.error("GET /org/:id/stats", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin/Manager: list org learners with per-learner assignment progress ─────
router.get("/org/:id/learners", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const userId = (req as { userId: string } & typeof req).userId;
    const isAdmin = (req as { isAdmin?: boolean } & typeof req).isAdmin ?? false;

    if (!await requireOrgAccess(orgId, userId, isAdmin))
      return res.status(403).json({ error: "Access denied" });

    const members = await db.select()
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.role, "learner")))
      .orderBy(desc(orgMembersTable.createdAt));

    const activeMemberIds = members.filter(m => m.userId).map(m => m.userId as string);

    // All org-scoped assignments
    const allAssignments = await db.select({
      userId: lmsAssignmentsTable.userId,
      courseId: lmsAssignmentsTable.courseId,
      deadline: lmsAssignmentsTable.deadline,
    }).from(lmsAssignmentsTable).where(eq(lmsAssignmentsTable.orgId, orgId));

    // Per-member assignment map
    const assignmentMap = new Map<string, typeof allAssignments>();
    for (const a of allAssignments) {
      if (!assignmentMap.has(a.userId)) assignmentMap.set(a.userId, []);
      assignmentMap.get(a.userId)!.push(a);
    }

    // Fetch progress scoped to this org (orgId ensures tenant isolation)
    const progressRows = activeMemberIds.length > 0
      ? await db.select({
          userId: lmsUserProgressTable.userId,
          courseId: lmsUserProgressTable.courseId,
          passed: lmsUserProgressTable.passed,
        }).from(lmsUserProgressTable)
          .where(and(
            inArray(lmsUserProgressTable.userId, activeMemberIds),
            eq(lmsUserProgressTable.orgId, orgId),
          ))
      : [];

    // Build progress lookup: userId → Set of courseId (passed)
    const passedMap = new Map<string, Set<number>>();
    for (const p of progressRows) {
      if (!p.passed) continue;
      if (!passedMap.has(p.userId)) passedMap.set(p.userId, new Set());
      passedMap.get(p.userId)!.add(p.courseId);
    }

    const now = new Date();

    const learners = await Promise.all(members.map(async (m) => {
      let name: string | null = null;
      if (m.userId) {
        try {
          const u = await clerkClient.users.getUser(m.userId);
          name = [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || null;
        } catch { /* ignore */ }
      }

      const userAssignments = m.userId ? (assignmentMap.get(m.userId) ?? []) : [];
      const passedCourses = m.userId ? (passedMap.get(m.userId) ?? new Set<number>()) : new Set<number>();

      const completedCount = userAssignments.filter(a => passedCourses.has(a.courseId)).length;
      const overdueCount = userAssignments.filter(
        a => a.deadline && a.deadline < now && !passedCourses.has(a.courseId)
      ).length;

      return {
        ...m,
        name,
        assignedCount: userAssignments.length,
        completedCount,
        overdueCount,
        completionRate: userAssignments.length > 0
          ? Math.round((completedCount / userAssignments.length) * 100)
          : 0,
      };
    }));

    res.json(learners);
  } catch (err) {
    console.error("GET /org/:id/learners", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin/Manager: assign course by email(s) ──────────────────────────────────
// For each email:
//   1. Resolve Clerk user by email (userId = null if not registered yet)
//   2. Upsert org_members (active if found in Clerk, invited otherwise)
//   3. Create lms_assignments record scoped to this org
//      - If userId resolved: also upsert enrollment + progress (onConflictDoNothing —
//        enrollment/progress are global; the assignment record carries the org context)
//      - If not resolved: userId set to "pending:<email>" — updated on invite accept
//   4. Create invite token + send course assignment email
router.post("/org/:id/assign", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const assignedBy = (req as { userId: string } & typeof req).userId;
    const isAdmin = (req as { isAdmin?: boolean } & typeof req).isAdmin ?? false;

    if (!await requireOrgAccess(orgId, assignedBy, isAdmin))
      return res.status(403).json({ error: "Access denied" });

    const { email, courseId, deadline } = req.body as {
      email: string | string[];
      courseId: number;
      deadline?: string;
    };
    if (!courseId) return res.status(400).json({ error: "courseId is required" });

    const emailList = (Array.isArray(email) ? email : [email])
      .map((e: string) => e?.trim().toLowerCase()).filter(Boolean);
    if (!emailList.length) return res.status(400).json({ error: "email is required" });

    const result = await performOrgAssign({
      orgId, assignedBy, emailList, courseId,
      deadlineDate: deadline ? new Date(deadline) : null,
    });
    res.json(result);
  } catch (err) {
    console.error("POST /org/:id/assign", err);
    res.status(500).json({ error: "Failed to assign course" });
  }
});

// ── Admin/Manager: invite member (creates invite token, sends email) ─────────
router.post("/org/:id/invite", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const createdBy = (req as { userId: string } & typeof req).userId;
    const isAdmin = (req as { isAdmin?: boolean } & typeof req).isAdmin ?? false;
    const { email, role = "learner" } = req.body as { email: string; role?: string };

    if (!email) return res.status(400).json({ error: "email is required" });
    if (!["manager", "learner"].includes(role))
      return res.status(400).json({ error: "role must be manager or learner" });

    if (!await requireOrgAccess(orgId, createdBy, isAdmin))
      return res.status(403).json({ error: "Only org managers or admins can invite members" });

    const [org] = await db.select({ name: lmsOrgsTable.name }).from(lmsOrgsTable)
      .where(eq(lmsOrgsTable.id, orgId)).limit(1);
    if (!org) return res.status(404).json({ error: "Org not found" });

    const normalizedEmail = email.trim().toLowerCase();

    const [existing] = await db.select({ status: orgMembersTable.status })
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.email, normalizedEmail)))
      .limit(1);
    if (existing?.status === "active") return res.status(409).json({ error: "Already an active member" });

    const inviteInsert: typeof orgMembersTable.$inferInsert = {
      orgId, email: normalizedEmail, role, status: "invited",
    };
    await db.insert(orgMembersTable).values(inviteInsert).onConflictDoUpdate({
      target: [orgMembersTable.orgId, orgMembersTable.email],
      set: { role, status: "invited", updatedAt: new Date() },
    });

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

// ── Auth: accept invite (validates token → marks used → activates member) ────
// Route must be declared BEFORE /org/:id to avoid param capture
router.post("/org/invite/accept", requireAuth, async (req, res) => {
  try {
    const userId = (req as { userId: string } & typeof req).userId;
    const { token } = req.body as { token: string };
    if (!token) return res.status(400).json({ error: "token is required" });

    const [invite] = await db.select().from(inviteTokensTable)
      .where(eq(inviteTokensTable.token, token)).limit(1);

    if (!invite) return res.status(404).json({ error: "Invalid invite token" });
    if (invite.used) return res.status(410).json({ error: "Invite already used" });
    if (new Date() > invite.expiresAt) return res.status(410).json({ error: "Invite has expired" });

    // Verify email match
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

    // Fix pending assignments: replace placeholder userId with real userId
    const pendingUserId = `pending:${invite.email}`;
    const pendingAssignments = await db.select()
      .from(lmsAssignmentsTable)
      .where(and(
        eq(lmsAssignmentsTable.userId, pendingUserId),
        eq(lmsAssignmentsTable.orgId, invite.orgId),
      ));

    for (const a of pendingAssignments) {
      await db.update(lmsAssignmentsTable)
        .set({ userId })
        .where(eq(lmsAssignmentsTable.id, a.id));

      // Create enrollment + progress records now that we have a real userId.
      // onConflictDoNothing: enrollment/progress may already exist if learner was
      // previously enrolled individually — that is fine; progress is global.
      await db.insert(lmsCourseEnrollmentsTable).values({
        courseId: a.courseId, userId, assignedBy: a.assignedBy, source: "assigned",
        orgId: invite.orgId,
      }).onConflictDoNothing();

      await db.insert(lmsUserProgressTable).values({
        userId, courseId: a.courseId, orgId: invite.orgId,
      }).onConflictDoUpdate({
        target: [lmsUserProgressTable.userId, lmsUserProgressTable.courseId],
        set: {
          orgId: sql`COALESCE(lms_user_progress.org_id, EXCLUDED.org_id)`,
        },
      });
    }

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
    const callerId = (req as { userId: string } & typeof req).userId;
    const isAdmin = (req as { isAdmin?: boolean } & typeof req).isAdmin ?? false;

    if (!await requireOrgAccess(orgId, callerId, isAdmin))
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
// ── Public: validate invite token (no auth, no consume) ──────────────────────
router.get("/org/invite/validate", async (req, res) => {
  try {
    const { token } = req.query as { token?: string };
    if (!token) return res.status(400).json({ error: "token is required" });

    const [invite] = await db.select({
      id: inviteTokensTable.id,
      email: inviteTokensTable.email,
      orgId: inviteTokensTable.orgId,
      role: inviteTokensTable.role,
      expiresAt: inviteTokensTable.expiresAt,
      used: inviteTokensTable.used,
    }).from(inviteTokensTable)
      .where(eq(inviteTokensTable.token, token as string))
      .limit(1);

    if (!invite) return res.status(404).json({ error: "Invalid invite token" });
    if (invite.used) return res.status(410).json({ error: "Invite already used" });
    if (new Date() > invite.expiresAt) return res.status(410).json({ error: "Invite has expired" });

    const [org] = await db.select({ id: lmsOrgsTable.id, name: lmsOrgsTable.name })
      .from(lmsOrgsTable).where(eq(lmsOrgsTable.id, invite.orgId)).limit(1);

    res.json({ valid: true, email: invite.email, orgName: org?.name ?? "", role: invite.role });
  } catch (err) {
    console.error("GET /org/invite/validate", err);
    res.status(500).json({ error: "Failed" });
  }
});

router.get("/org/:id/invites", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const callerId = (req as { userId: string } & typeof req).userId;
    const isAdmin = (req as { isAdmin?: boolean } & typeof req).isAdmin ?? false;

    if (!await requireOrgAccess(orgId, callerId, isAdmin))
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
