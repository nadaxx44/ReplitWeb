import { Router } from "express";
import { db } from "@workspace/db";
import { bookableServicesTable, servicesTable } from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { eq, asc } from "drizzle-orm";

const router = Router();

router.get("/booking/services", async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(bookableServicesTable)
      .where(eq(bookableServicesTable.enabled, true))
      .orderBy(asc(bookableServicesTable.id));
    res.json(rows);
  } catch (err) {
    console.error("GET /booking/services", err);
    res.status(500).json({ error: "Failed to fetch bookable services" });
  }
});

router.get("/admin/booking/services", requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: bookableServicesTable.id,
        name: bookableServicesTable.name,
        nameAr: bookableServicesTable.nameAr,
        description: bookableServicesTable.description,
        descriptionAr: bookableServicesTable.descriptionAr,
        duration: bookableServicesTable.duration,
        price: bookableServicesTable.price,
        category: bookableServicesTable.category,
        enabled: bookableServicesTable.enabled,
        serviceId: bookableServicesTable.serviceId,
        createdAt: bookableServicesTable.createdAt,
        updatedAt: bookableServicesTable.updatedAt,
        serviceNameEn: servicesTable.nameEn,
        serviceNameAr: servicesTable.nameAr,
        serviceSlug: servicesTable.slug,
      })
      .from(bookableServicesTable)
      .leftJoin(servicesTable, eq(bookableServicesTable.serviceId, servicesTable.id))
      .orderBy(asc(bookableServicesTable.id));
    res.json(rows);
  } catch (err) {
    console.error("GET /admin/booking/services", err);
    res.status(500).json({ error: "Failed to fetch bookable services" });
  }
});

router.post("/admin/booking/services", requireAdmin, async (req, res) => {
  try {
    const { name, nameAr, description, descriptionAr, duration, price, category, serviceId } = req.body;
    if (!name) return res.status(400).json({ error: "name is required" });
    const [row] = await db
      .insert(bookableServicesTable)
      .values({
        name,
        nameAr: nameAr ?? null,
        description,
        descriptionAr: descriptionAr ?? null,
        duration: duration ?? 60,
        price: price ?? "0",
        category: category ?? "general",
        serviceId: serviceId ?? null,
        updatedAt: new Date(),
      })
      .returning();
    res.status(201).json(row);
  } catch (err) {
    console.error("POST /admin/booking/services", err);
    res.status(500).json({ error: "Failed to create service" });
  }
});

router.put("/admin/booking/services/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const { name, nameAr, description, descriptionAr, duration, price, category, serviceId } = req.body;
    const [row] = await db
      .update(bookableServicesTable)
      .set({
        name,
        nameAr: nameAr !== undefined ? nameAr : undefined,
        description,
        descriptionAr: descriptionAr !== undefined ? descriptionAr : undefined,
        duration,
        price,
        category,
        serviceId: serviceId !== undefined ? serviceId : undefined,
        updatedAt: new Date(),
      })
      .where(eq(bookableServicesTable.id, id))
      .returning();
    if (!row) return res.status(404).json({ error: "Service not found" });
    res.json(row);
  } catch (err) {
    console.error("PUT /admin/booking/services/:id", err);
    res.status(500).json({ error: "Failed to update service" });
  }
});

router.patch("/admin/booking/services/:id/toggle", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [current] = await db.select().from(bookableServicesTable).where(eq(bookableServicesTable.id, id));
    if (!current) return res.status(404).json({ error: "Service not found" });
    const [row] = await db
      .update(bookableServicesTable)
      .set({ enabled: !current.enabled, updatedAt: new Date() })
      .where(eq(bookableServicesTable.id, id))
      .returning();
    res.json(row);
  } catch (err) {
    console.error("PATCH /admin/booking/services/:id/toggle", err);
    res.status(500).json({ error: "Failed to toggle service" });
  }
});

router.delete("/admin/booking/services/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db.delete(bookableServicesTable).where(eq(bookableServicesTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Service not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/booking/services/:id", err);
    res.status(500).json({ error: "Failed to delete service" });
  }
});

export default router;
