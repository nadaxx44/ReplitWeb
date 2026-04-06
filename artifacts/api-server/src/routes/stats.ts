import { Router } from "express";
import { db } from "@workspace/db";
import { cyberStats } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

const SEED_STATS = [
  {
    textEn: "of data breaches involve the human element",
    textAr: "من اختراقات البيانات تنطوي على العنصر البشري",
    value: "74%",
    sourceName: "Verizon DBIR",
    sourceUrl: "https://www.verizon.com/business/resources/reports/dbir/",
    year: 2023,
    status: "published",
  },
  {
    textEn: "average cost of a data breach globally",
    textAr: "متوسط تكلفة اختراق البيانات عالمياً",
    value: "$4.45M",
    sourceName: "IBM Security",
    sourceUrl: "https://www.ibm.com/reports/data-breach",
    year: 2023,
    status: "published",
  },
  {
    textEn: "of social engineering breaches involve phishing",
    textAr: "من خروقات الهندسة الاجتماعية تتضمن التصيد الاحتيالي",
    value: "44%",
    sourceName: "Verizon DBIR",
    sourceUrl: "https://www.verizon.com/business/resources/reports/dbir/",
    year: 2023,
    status: "published",
  },
  {
    textEn: "average days to identify and contain a data breach",
    textAr: "متوسط الأيام اللازمة لتحديد الاختراق واحتوائه",
    value: "277",
    sourceName: "IBM Security",
    sourceUrl: "https://www.ibm.com/reports/data-breach",
    year: 2023,
    status: "published",
  },
  {
    textEn: "projected annual global cybercrime damages by 2025",
    textAr: "الخسائر السيبرانية العالمية السنوية المتوقعة بحلول 2025",
    value: "$10.5T",
    sourceName: "Cybersecurity Ventures",
    sourceUrl: "https://cybersecurityventures.com/hackerpocalypse-cybercrime-report-2016/",
    year: 2025,
    status: "published",
  },
  {
    textEn: "of organizations lack a consistently applied security awareness program",
    textAr: "من المنظمات تفتقر إلى برنامج توعية أمنية مطبق باستمرار",
    value: "70%",
    sourceName: "SANS Institute",
    sourceUrl: "https://www.sans.org/security-awareness-training/",
    year: 2023,
    status: "published",
  },
  {
    textEn: "of businesses now use the cloud, increasing cyber exposure",
    textAr: "من الشركات تستخدم الآن الحوسبة السحابية مما يزيد التعرض للهجمات",
    value: "94%",
    sourceName: "Flexera",
    sourceUrl: "https://info.flexera.com/CM-RESEARCH-State-of-the-Cloud-Report",
    year: 2023,
    status: "published",
  },
  {
    textEn: "of all cyber incidents involve ransomware",
    textAr: "من جميع الحوادث السيبرانية تتضمن برامج الفدية",
    value: "24%",
    sourceName: "Verizon DBIR",
    sourceUrl: "https://www.verizon.com/business/resources/reports/dbir/",
    year: 2023,
    status: "published",
  },
  {
    textEn: "of cyberattacks target small and medium-sized businesses",
    textAr: "من الهجمات الإلكترونية تستهدف الشركات الصغيرة والمتوسطة",
    value: "43%",
    sourceName: "Accenture",
    sourceUrl: "https://www.accenture.com/us-en/insights/security/cost-cybercrime-study",
    year: 2023,
    status: "published",
  },
  {
    textEn: "increase in cyber incidents against critical infrastructure reported to ENISA",
    textAr: "زيادة في الحوادث السيبرانية ضد البنية التحتية الحيوية",
    value: "30%",
    sourceName: "ENISA Threat Landscape",
    sourceUrl: "https://www.enisa.europa.eu/publications/enisa-threat-landscape-2023",
    year: 2023,
    status: "published",
  },
];

async function seedIfEmpty() {
  const existing = await db.select().from(cyberStats).limit(1);
  if (existing.length === 0) {
    await db.insert(cyberStats).values(SEED_STATS);
  }
}

// ── Public: published stats only ──────────────────────────────────────────────
router.get("/stats", async (_req, res) => {
  try {
    await seedIfEmpty();
    const stats = await db
      .select()
      .from(cyberStats)
      .where(eq(cyberStats.status, "published"))
      .orderBy(desc(cyberStats.createdAt));
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// ── Admin: all stats ───────────────────────────────────────────────────────────
router.get("/admin/stats", requireAdmin, async (_req, res) => {
  try {
    await seedIfEmpty();
    const stats = await db
      .select()
      .from(cyberStats)
      .orderBy(desc(cyberStats.createdAt));
    res.json(stats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// ── Admin: create stat ────────────────────────────────────────────────────────
router.post("/admin/stats", requireAdmin, async (req, res) => {
  try {
    const { textEn, textAr, value, sourceName, sourceUrl, year } = req.body;
    if (!textEn || !value || !sourceName || !sourceUrl || !year) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const [created] = await db.insert(cyberStats).values({
      textEn,
      textAr: textAr || "",
      value,
      sourceName,
      sourceUrl,
      year: Number(year),
      status: "draft",
    }).returning();
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create stat" });
  }
});

// ── Admin: update stat ────────────────────────────────────────────────────────
router.put("/admin/stats/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { textEn, textAr, value, sourceName, sourceUrl, year } = req.body;
    const [updated] = await db
      .update(cyberStats)
      .set({ textEn, textAr: textAr || "", value, sourceName, sourceUrl, year: Number(year), updatedAt: new Date() })
      .where(eq(cyberStats.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update stat" });
  }
});

// ── Admin: change status ──────────────────────────────────────────────────────
router.patch("/admin/stats/:id/status", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    if (!["draft", "approved", "published"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    const [updated] = await db
      .update(cyberStats)
      .set({ status, updatedAt: new Date() })
      .where(eq(cyberStats.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update status" });
  }
});

// ── Admin: delete stat ────────────────────────────────────────────────────────
router.delete("/admin/stats/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(cyberStats).where(eq(cyberStats.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete stat" });
  }
});

export default router;
