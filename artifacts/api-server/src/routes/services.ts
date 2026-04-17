import { Router } from "express";
import { db } from "@workspace/db";
import { servicesTable, testimonialsTable, bookableServicesTable } from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { getAuth } from "@clerk/express";
import { eq, asc, desc } from "drizzle-orm";

const router = Router();

// ══════════════════════════════════════════════════════════════════════════════
// SERVICES
// ══════════════════════════════════════════════════════════════════════════════

// ── GET /services ─────────────────────────────────────────────────────────────
// Public — returns published + visible services ordered by sortOrder
router.get("/services", async (req, res) => {
  try {
    const all = req.query.all === "1"; // admin can pass ?all=1 to see all
    const auth = getAuth(req);
    const isAdmin = all && !!auth?.userId;

    const rows = await db
      .select()
      .from(servicesTable)
      .orderBy(asc(servicesTable.sortOrder), asc(servicesTable.id));

    const visible = isAdmin ? rows : rows.filter(r => r.status === "published" && r.isVisible);
    res.json(visible);
  } catch (err) {
    console.error("GET /services", err);
    res.status(500).json({ error: "Failed to fetch services" });
  }
});

// ── GET /services/:slug ───────────────────────────────────────────────────────
// Public — single service by slug
router.get("/services/:slug", async (req, res) => {
  try {
    const [row] = await db
      .select()
      .from(servicesTable)
      .where(eq(servicesTable.slug, req.params.slug))
      .limit(1);
    if (!row) return res.status(404).json({ error: "Service not found" });
    res.json(row);
  } catch (err) {
    console.error("GET /services/:slug", err);
    res.status(500).json({ error: "Failed to fetch service" });
  }
});

// ── POST /services ────────────────────────────────────────────────────────────
// Admin — create service
router.post("/services", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const body = req.body ?? {};
    if (!body.slug || !body.nameEn) {
      return res.status(400).json({ error: "slug and nameEn are required" });
    }
    const [row] = await db
      .insert(servicesTable)
      .values({ ...body, createdBy: userId, lastEditedBy: userId, updatedAt: new Date() })
      .returning();
    res.status(201).json(row);
  } catch (err: any) {
    if (err?.code === "23505") return res.status(409).json({ error: "Slug already exists" });
    console.error("POST /services", err);
    res.status(500).json({ error: "Failed to create service" });
  }
});

// ── PUT /services/:id ─────────────────────────────────────────────────────────
// Admin — update service
router.put("/services/:id", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const { id: _id, createdAt, createdBy, ...rest } = req.body ?? {};
    const [row] = await db
      .update(servicesTable)
      .set({ ...rest, lastEditedBy: userId, updatedAt: new Date() })
      .where(eq(servicesTable.id, id))
      .returning();
    if (!row) return res.status(404).json({ error: "Service not found" });
    res.json(row);
  } catch (err: any) {
    if (err?.code === "23505") return res.status(409).json({ error: "Slug already exists" });
    console.error("PUT /services/:id", err);
    res.status(500).json({ error: "Failed to update service" });
  }
});

// ── DELETE /services/:id ──────────────────────────────────────────────────────
// Admin — delete service
router.delete("/services/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db.delete(servicesTable).where(eq(servicesTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Service not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /services/:id", err);
    res.status(500).json({ error: "Failed to delete service" });
  }
});

// ── PATCH /services/:id/visibility ───────────────────────────────────────────
// Admin — quick toggle visibility
router.patch("/services/:id/visibility", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const id = parseInt(req.params.id, 10);
    const { isVisible } = req.body ?? {};
    const [row] = await db
      .update(servicesTable)
      .set({ isVisible: !!isVisible, lastEditedBy: userId, updatedAt: new Date() })
      .where(eq(servicesTable.id, id))
      .returning();
    res.json(row);
  } catch (err) {
    console.error("PATCH /services/:id/visibility", err);
    res.status(500).json({ error: "Failed to update visibility" });
  }
});

// ── PATCH /services/reorder ───────────────────────────────────────────────────
// Admin — batch reorder
router.patch("/services/reorder", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const { order } = req.body ?? {}; // [{id, sortOrder}]
    if (!Array.isArray(order)) return res.status(400).json({ error: "order array required" });
    await Promise.all(
      order.map(({ id, sortOrder }: { id: number; sortOrder: number }) =>
        db.update(servicesTable)
          .set({ sortOrder, lastEditedBy: userId, updatedAt: new Date() })
          .where(eq(servicesTable.id, id))
      )
    );
    res.json({ ok: true });
  } catch (err) {
    console.error("PATCH /services/reorder", err);
    res.status(500).json({ error: "Failed to reorder services" });
  }
});

// ── GET /services/:id/bookable ────────────────────────────────────────────────
// Admin — get the linked bookable service for a marketing service
router.get("/services/:id/bookable", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db
      .select()
      .from(bookableServicesTable)
      .where(eq(bookableServicesTable.serviceId, id))
      .limit(1);
    res.json(row ?? null);
  } catch (err) {
    console.error("GET /services/:id/bookable", err);
    res.status(500).json({ error: "Failed to fetch bookable service" });
  }
});

// ── POST /services/:id/bookable ───────────────────────────────────────────────
// Admin — create or update the linked bookable service for a marketing service
router.post("/services/:id/bookable", requireAdmin, async (req, res) => {
  try {
    const serviceId = parseInt(req.params.id, 10);
    if (isNaN(serviceId)) return res.status(400).json({ error: "Invalid id" });

    const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, serviceId)).limit(1);
    if (!service) return res.status(404).json({ error: "Service not found" });

    const { duration, price, category, description, enabled } = req.body;

    const [existing] = await db
      .select()
      .from(bookableServicesTable)
      .where(eq(bookableServicesTable.serviceId, serviceId))
      .limit(1);

    if (existing) {
      const [row] = await db
        .update(bookableServicesTable)
        .set({
          duration: duration ?? existing.duration,
          price: price ?? existing.price,
          category: category ?? existing.category,
          description: description !== undefined ? description : existing.description,
          enabled: enabled !== undefined ? enabled : existing.enabled,
          updatedAt: new Date(),
        })
        .where(eq(bookableServicesTable.id, existing.id))
        .returning();
      return res.json(row);
    }

    const [row] = await db
      .insert(bookableServicesTable)
      .values({
        name: service.nameEn,
        description: description ?? service.shortDescEn ?? null,
        duration: duration ?? 60,
        price: price ?? "0",
        category: category ?? service.category ?? "general",
        enabled: enabled !== undefined ? enabled : true,
        serviceId,
        updatedAt: new Date(),
      })
      .returning();
    res.status(201).json(row);
  } catch (err) {
    console.error("POST /services/:id/bookable", err);
    res.status(500).json({ error: "Failed to update bookable service" });
  }
});

// ── DELETE /services/:id/bookable ─────────────────────────────────────────────
// Admin — unlink / remove the bookable service for a marketing service
router.delete("/services/:id/bookable", requireAdmin, async (req, res) => {
  try {
    const serviceId = parseInt(req.params.id, 10);
    if (isNaN(serviceId)) return res.status(400).json({ error: "Invalid id" });
    const [existing] = await db
      .select()
      .from(bookableServicesTable)
      .where(eq(bookableServicesTable.serviceId, serviceId))
      .limit(1);
    if (!existing) return res.status(404).json({ error: "No linked bookable service" });
    await db.delete(bookableServicesTable).where(eq(bookableServicesTable.id, existing.id));
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /services/:id/bookable", err);
    res.status(500).json({ error: "Failed to remove bookable service" });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// TESTIMONIALS
// ══════════════════════════════════════════════════════════════════════════════

// ── GET /testimonials ─────────────────────────────────────────────────────────
router.get("/testimonials", async (req, res) => {
  try {
    const all = req.query.all === "1";
    const rows = await db
      .select()
      .from(testimonialsTable)
      .orderBy(asc(testimonialsTable.sortOrder), asc(testimonialsTable.id));
    const visible = all ? rows : rows.filter(r => r.isVisible);
    res.json(visible);
  } catch (err) {
    console.error("GET /testimonials", err);
    res.status(500).json({ error: "Failed to fetch testimonials" });
  }
});

// ── POST /testimonials ────────────────────────────────────────────────────────
router.post("/testimonials", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const [row] = await db
      .insert(testimonialsTable)
      .values({ ...req.body, createdBy: userId, updatedAt: new Date() })
      .returning();
    res.status(201).json(row);
  } catch (err) {
    console.error("POST /testimonials", err);
    res.status(500).json({ error: "Failed to create testimonial" });
  }
});

// ── PUT /testimonials/:id ─────────────────────────────────────────────────────
router.put("/testimonials/:id", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const id = parseInt(req.params.id, 10);
    const { id: _id, createdAt, createdBy, ...rest } = req.body ?? {};
    const [row] = await db
      .update(testimonialsTable)
      .set({ ...rest, updatedAt: new Date() })
      .where(eq(testimonialsTable.id, id))
      .returning();
    if (!row) return res.status(404).json({ error: "Testimonial not found" });
    res.json(row);
  } catch (err) {
    console.error("PUT /testimonials/:id", err);
    res.status(500).json({ error: "Failed to update testimonial" });
  }
});

// ── DELETE /testimonials/:id ──────────────────────────────────────────────────
router.delete("/testimonials/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const [row] = await db.delete(testimonialsTable).where(eq(testimonialsTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Testimonial not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /testimonials/:id", err);
    res.status(500).json({ error: "Failed to delete testimonial" });
  }
});

export default router;
