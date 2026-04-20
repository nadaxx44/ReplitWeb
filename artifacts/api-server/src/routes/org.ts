import { Router } from "express";
import { db } from "@workspace/db";
import {
  lmsOrgsTable, orgMembersTable, inviteTokensTable,
  lmsAssignmentsTable, lmsUserProgressTable, lmsCourseEnrollmentsTable, lmsCoursesTable,
} from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { eq, and, desc, count } from "drizzle-orm";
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

async function sendCourseAssignmentEmail(
  to: string, token: string, orgName: string, courseName: string, deadline?: Date | null
) {
  const acceptUrl = `${process.env.PUBLIC_URL ?? ""}/org/invite/accept?token=${token}`;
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
      const [completedRow] = await db.select({ cnt: count() })
        .from(lmsUserProgressTable)
        .where(and(eq(lmsUserProgressTable.orgId, org.id), eq(lmsUserProgressTable.passed, true)));
      const [totalProgressRow] = await db.select({ cnt: count() })
        .from(lmsUserProgressTable)
        .where(eq(lmsUserProgressTable.orgId, org.id));

      const total = Number(totalProgressRow?.cnt ?? 0);
      const completed = Number(completedRow?.cnt ?? 0);

      // Resolve manager name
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
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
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
    const userId = (req as any).userId as string;
    const isAdmin = (req as any).isAdmin;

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
    const { name, description, contactEmail, isActive } = req.body;
    const updateSet: Record<string, unknown> = { updatedAt: new Date() };
    if (name !== undefined) updateSet.name = name;
    if (description !== undefined) updateSet.description = description;
    if (contactEmail !== undefined) updateSet.contactEmail = contactEmail;
    if (isActive !== undefined) updateSet.isActive = Boolean(isActive);

    const [updated] = await db.update(lmsOrgsTable)
      .set(updateSet as any)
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
    await db.insert(orgMembersTable).values({
      orgId, email: normalizedEmail, role: "manager",
      userId: userId ?? undefined,
      status: userId ? "active" : "invited",
    }).onConflictDoUpdate({
      target: [orgMembersTable.orgId, orgMembersTable.email],
      set: { role: "manager", userId: userId ?? undefined, status: userId ? "active" : "invited", updatedAt: new Date() },
    });

    // If not in Clerk yet, send invite
    if (!userId) {
      const token = randomBytes(48).toString("hex");
      const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 60 * 60 * 1000);
      const createdBy = (req as any).userId as string;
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

// ── Admin: deactivate / reactivate org ────────────────────────────────────────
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
    const userId = (req as any).userId as string;
    const isAdmin = (req as any).isAdmin;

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

// ── Admin/Manager: org stats (completion rate, overdue, learner count) ────────
router.get("/org/:id/stats", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const userId = (req as any).userId as string;
    const isAdmin = (req as any).isAdmin;

    if (!await requireOrgAccess(orgId, userId, isAdmin))
      return res.status(403).json({ error: "Access denied" });

    const [learnerRow] = await db.select({ cnt: count() })
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.role, "learner")));

    const [totalProgress] = await db.select({ cnt: count() })
      .from(lmsUserProgressTable)
      .where(eq(lmsUserProgressTable.orgId, orgId));

    const [completedProgress] = await db.select({ cnt: count() })
      .from(lmsUserProgressTable)
      .where(and(eq(lmsUserProgressTable.orgId, orgId), eq(lmsUserProgressTable.passed, true)));

    const [totalAssigned] = await db.select({ cnt: count() })
      .from(lmsAssignmentsTable)
      .where(eq(lmsAssignmentsTable.orgId, orgId));

    // Overdue: past deadline, not passed
    const now = new Date();
    const allAssignments = await db
      .select({ userId: lmsAssignmentsTable.userId, courseId: lmsAssignmentsTable.courseId, deadline: lmsAssignmentsTable.deadline })
      .from(lmsAssignmentsTable)
      .where(eq(lmsAssignmentsTable.orgId, orgId));

    const passedKeys = new Set(
      (await db.select({ userId: lmsUserProgressTable.userId, courseId: lmsUserProgressTable.courseId })
        .from(lmsUserProgressTable)
        .where(and(eq(lmsUserProgressTable.orgId, orgId), eq(lmsUserProgressTable.passed, true)))
      ).map(r => `${r.userId}:${r.courseId}`)
    );

    const overdueCount = allAssignments.filter(
      a => a.deadline && a.deadline < now && !passedKeys.has(`${a.userId}:${a.courseId}`)
    ).length;

    const total = Number(totalProgress?.cnt ?? 0);
    const completed = Number(completedProgress?.cnt ?? 0);

    res.json({
      orgId,
      learnerCount: Number(learnerRow?.cnt ?? 0),
      totalAssigned: Number(totalAssigned?.cnt ?? 0),
      totalProgress: total,
      completedCount: completed,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      overdueCount,
    });
  } catch (err) {
    console.error("GET /org/:id/stats", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin/Manager: list org learners with per-learner progress ────────────────
router.get("/org/:id/learners", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const userId = (req as any).userId as string;
    const isAdmin = (req as any).isAdmin;

    if (!await requireOrgAccess(orgId, userId, isAdmin))
      return res.status(403).json({ error: "Access denied" });

    const members = await db.select()
      .from(orgMembersTable)
      .where(and(eq(orgMembersTable.orgId, orgId), eq(orgMembersTable.role, "learner")))
      .orderBy(desc(orgMembersTable.createdAt));

    // Fetch progress for all active members
    const activeMemberIds = members.filter(m => m.userId).map(m => m.userId as string);
    const progressRows = activeMemberIds.length
      ? await db.select().from(lmsUserProgressTable).where(eq(lmsUserProgressTable.orgId, orgId))
      : [];
    const progressMap: Record<string, typeof progressRows[0][]> = {};
    for (const p of progressRows) {
      if (!progressMap[p.userId]) progressMap[p.userId] = [];
      progressMap[p.userId].push(p);
    }

    const assignmentRows = activeMemberIds.length
      ? await db.select().from(lmsAssignmentsTable).where(eq(lmsAssignmentsTable.orgId, orgId))
      : [];
    const assignmentMap: Record<string, typeof assignmentRows[0][]> = {};
    for (const a of assignmentRows) {
      if (!assignmentMap[a.userId]) assignmentMap[a.userId] = [];
      assignmentMap[a.userId].push(a);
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

      const userProgress = m.userId ? (progressMap[m.userId] ?? []) : [];
      const userAssignments = m.userId ? (assignmentMap[m.userId] ?? []) : [];
      const completedCourses = userProgress.filter(p => p.passed).length;
      const overdueAssignments = userAssignments.filter(
        a => a.deadline && a.deadline < now && !userProgress.find(p => p.courseId === a.courseId && p.passed)
      ).length;

      return {
        ...m,
        name,
        assignedCount: userAssignments.length,
        completedCount: completedCourses,
        overdueCount: overdueAssignments,
        completionRate: userAssignments.length > 0
          ? Math.round((completedCourses / userAssignments.length) * 100)
          : 0,
      };
    }));

    res.json(learners);
  } catch (err) {
    console.error("GET /org/:id/learners", err);
    res.status(500).json({ error: "Failed" });
  }
});

// ── Admin/Manager: assign course by email (pending if not yet registered) ─────
// Creates org_member + assignment + invite token + sends email.
// If the learner already has a Clerk account, links userId immediately.
// If not, creates a pending record (userId null) to be linked on invite accept.
router.post("/org/:id/assign", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const assignedBy = (req as any).userId as string;
    const isAdmin = (req as any).isAdmin;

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

    const [org] = await db.select({ name: lmsOrgsTable.name }).from(lmsOrgsTable)
      .where(eq(lmsOrgsTable.id, orgId)).limit(1);
    if (!org) return res.status(404).json({ error: "Org not found" });

    const [course] = await db.select({ titleEn: lmsCoursesTable.titleEn })
      .from(lmsCoursesTable).where(eq(lmsCoursesTable.id, courseId)).limit(1);
    if (!course) return res.status(404).json({ error: "Course not found" });

    const deadlineDate = deadline ? new Date(deadline) : null;
    const created: any[] = [];
    const errors: { email: string; error: string }[] = [];

    for (const learnerEmail of emailList) {
      try {
        // Look up Clerk user
        const clerkResult = await clerkClient.users.getUserList({ emailAddress: [learnerEmail] });
        const clerkUser = clerkResult.data[0] ?? null;
        const learnerId: string | null = clerkUser?.id ?? null;
        const learnerName = clerkUser
          ? [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || clerkUser.username || "Learner"
          : null;

        // Upsert org_members (pending if no Clerk account yet)
        await db.insert(orgMembersTable).values({
          orgId, email: learnerEmail, role: "learner",
          userId: learnerId ?? undefined,
          status: learnerId ? "active" : "invited",
        }).onConflictDoUpdate({
          target: [orgMembersTable.orgId, orgMembersTable.email],
          set: {
            role: "learner",
            ...(learnerId ? { userId: learnerId, status: "active" } : {}),
            updatedAt: new Date(),
          },
        });

        // Create assignment (orgId scoped)
        const now = new Date();
        const assignmentValues: any = {
          courseId,
          assignedBy,
          assignmentType: "course",
          orgId,
          deadline: deadlineDate,
          assignedAt: now,
        };

        if (learnerId) {
          assignmentValues.userId = learnerId;
          // Check if already assigned
          const [existingAssignment] = await db.select({ id: lmsAssignmentsTable.id })
            .from(lmsAssignmentsTable)
            .where(and(
              eq(lmsAssignmentsTable.userId, learnerId),
              eq(lmsAssignmentsTable.courseId, courseId),
              eq(lmsAssignmentsTable.orgId, orgId),
            )).limit(1);
          if (existingAssignment) {
            errors.push({ email: learnerEmail, error: "Already assigned to this course in this org" });
            continue;
          }
          // Also create lms_course_enrollments row
          await db.insert(lmsCourseEnrollmentsTable).values({
            courseId, userId: learnerId, assignedBy, source: "assigned", orgId,
          }).onConflictDoNothing();
          // Create progress record
          await db.insert(lmsUserProgressTable).values({
            userId: learnerId, courseId, orgId,
          }).onConflictDoNothing();
        } else {
          // Pending record — use email as userId placeholder (will be updated on accept)
          assignmentValues.userId = `pending:${learnerEmail}`;
        }

        await db.insert(lmsAssignmentsTable).values(assignmentValues);

        // Generate invite token + send email
        const token = randomBytes(48).toString("hex");
        const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 60 * 60 * 1000);
        await db.insert(inviteTokensTable).values({
          token, email: learnerEmail, orgId, role: "learner", expiresAt, createdBy: assignedBy,
        });

        await sendCourseAssignmentEmail(learnerEmail, token, org.name, course.titleEn, deadlineDate);

        created.push({ email: learnerEmail, userId: learnerId, name: learnerName });
      } catch (e: any) {
        errors.push({ email: learnerEmail, error: e.message ?? "Unknown error" });
      }
    }

    res.json({ created, errors });
  } catch (err) {
    console.error("POST /org/:id/assign", err);
    res.status(500).json({ error: "Failed to assign course" });
  }
});

// ── Admin/Manager: invite member (creates invite token, sends email) ─────────
router.post("/org/:id/invite", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const createdBy = (req as any).userId as string;
    const isAdmin = (req as any).isAdmin;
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

    await db.insert(orgMembersTable).values({
      orgId, email: normalizedEmail, role, status: "invited",
    }).onConflictDoUpdate({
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
// Routes: POST /api/org/invite/accept (must be registered BEFORE /org/:id routes)
router.post("/org/invite/accept", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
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
      .where(and(eq(lmsAssignmentsTable.userId, pendingUserId), eq(lmsAssignmentsTable.orgId, invite.orgId)));

    for (const a of pendingAssignments) {
      await db.update(lmsAssignmentsTable)
        .set({ userId })
        .where(eq(lmsAssignmentsTable.id, a.id));

      // Create enrollment + progress records now that we have a real userId
      await db.insert(lmsCourseEnrollmentsTable).values({
        courseId: a.courseId, userId, assignedBy: a.assignedBy, source: "assigned", orgId: invite.orgId,
      }).onConflictDoNothing();
      await db.insert(lmsUserProgressTable).values({
        userId, courseId: a.courseId, orgId: invite.orgId,
      }).onConflictDoNothing();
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
    const callerId = (req as any).userId as string;
    const isAdmin = (req as any).isAdmin;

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
router.get("/org/:id/invites", requireAuth, async (req, res) => {
  try {
    const orgId = parseInt(req.params.id, 10);
    const callerId = (req as any).userId as string;
    const isAdmin = (req as any).isAdmin;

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
