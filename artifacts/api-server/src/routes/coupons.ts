import { Router } from "express";
import { db } from "@workspace/db";
import { couponsTable, couponUsesTable } from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { requireAdmin } from "../middlewares/requireAdmin";
import { eq, and, sql } from "drizzle-orm";

const router = Router();

// ─── Validate a coupon code ────────────────────────────────────────────────────
// POST /coupons/validate
// Body: { code, amount, courseId?, lmsCourseId?, framework? }
router.post("/coupons/validate", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const { code, amount, courseId, lmsCourseId, framework } = req.body as {
      code: string;
      amount: number;
      courseId?: number;
      lmsCourseId?: number;
      framework?: string;
    };

    if (!code || !amount) {
      return res.status(400).json({ valid: false, error: "Missing code or amount" });
    }

    const [coupon] = await db.select().from(couponsTable).where(eq(couponsTable.code, code.toUpperCase().trim())).limit(1);

    if (!coupon) return res.status(404).json({ valid: false, error: "Invalid discount code" });
    if (!coupon.isActive) return res.status(400).json({ valid: false, error: "This discount code is inactive" });

    const now = new Date();
    if (coupon.validFrom && now < coupon.validFrom) return res.status(400).json({ valid: false, error: "This discount code is not yet valid" });
    if (coupon.validTo && now > coupon.validTo) return res.status(400).json({ valid: false, error: "This discount code has expired" });
    if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) return res.status(400).json({ valid: false, error: "This discount code has reached its usage limit" });

    // Check min amount
    if (coupon.minAmount && amount < coupon.minAmount) {
      return res.status(400).json({
        valid: false,
        error: `Minimum purchase amount required: ${(coupon.minAmount / 100).toFixed(2)}`,
      });
    }

    // Check if applicable to this course/lms course
    const applicableCourses = (coupon.applicableCourseIds as number[] | null) ?? [];
    const applicableLms = (coupon.applicableLmsCourseIds as number[] | null) ?? [];
    const applicableFrameworks = (coupon.applicableFrameworks as string[] | null) ?? [];

    if (courseId && applicableCourses.length > 0 && !applicableCourses.includes(courseId)) {
      return res.status(400).json({ valid: false, error: "This discount code is not applicable to this course" });
    }
    if (lmsCourseId && applicableLms.length > 0 && !applicableLms.includes(lmsCourseId)) {
      return res.status(400).json({ valid: false, error: "This discount code is not applicable to this course" });
    }
    if (framework && applicableFrameworks.length > 0 && !applicableFrameworks.includes(framework)) {
      return res.status(400).json({ valid: false, error: "This discount code is not applicable to this framework" });
    }

    // Check per-user usage
    const [userUsage] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(couponUsesTable)
      .where(and(eq(couponUsesTable.couponId, coupon.id), eq(couponUsesTable.userId, userId)));

    const userUsed = userUsage?.count ?? 0;
    if (userUsed >= coupon.maxUsesPerUser) {
      return res.status(400).json({ valid: false, error: "You have already used this discount code" });
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === "percentage") {
      discountAmount = Math.round((amount * coupon.value) / 100);
    } else {
      discountAmount = Math.min(coupon.value, amount);
    }
    const finalAmount = Math.max(0, amount - discountAmount);

    return res.json({
      valid: true,
      couponId: coupon.id,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.value,
      discountAmount,
      originalAmount: amount,
      finalAmount,
    });
  } catch (err) {
    console.error("POST /coupons/validate", err);
    res.status(500).json({ valid: false, error: "Failed to validate coupon" });
  }
});

// ─── Admin CRUD ─────────────────────────────────────────────────────────────────

// GET /admin/coupons
router.get("/admin/coupons", requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(couponsTable).orderBy(couponsTable.createdAt);
    res.json(rows);
  } catch (err) {
    console.error("GET /admin/coupons", err);
    res.status(500).json({ error: "Failed to fetch coupons" });
  }
});

// POST /admin/coupons
router.post("/admin/coupons", requireAdmin, async (req, res) => {
  try {
    const body = req.body as Partial<typeof couponsTable.$inferInsert>;
    if (!body.code || !body.discountType || body.value === undefined) {
      return res.status(400).json({ error: "code, discountType, and value are required" });
    }
    body.code = body.code.toUpperCase().trim();
    const [row] = await db.insert(couponsTable).values(body as any).returning();
    res.status(201).json(row);
  } catch (err: any) {
    if (err.code === "23505") return res.status(409).json({ error: "Coupon code already exists" });
    console.error("POST /admin/coupons", err);
    res.status(500).json({ error: "Failed to create coupon" });
  }
});

// PUT /admin/coupons/:id
router.put("/admin/coupons/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const body = req.body as Partial<typeof couponsTable.$inferInsert>;
    if (body.code) body.code = body.code.toUpperCase().trim();
    const [row] = await db.update(couponsTable).set({ ...body, updatedAt: new Date() } as any).where(eq(couponsTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Coupon not found" });
    res.json(row);
  } catch (err: any) {
    if (err.code === "23505") return res.status(409).json({ error: "Coupon code already exists" });
    console.error("PUT /admin/coupons/:id", err);
    res.status(500).json({ error: "Failed to update coupon" });
  }
});

// DELETE /admin/coupons/:id
router.delete("/admin/coupons/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(couponsTable).where(eq(couponsTable.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/coupons/:id", err);
    res.status(500).json({ error: "Failed to delete coupon" });
  }
});

export default router;
