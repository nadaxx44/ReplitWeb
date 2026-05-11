import { Router, type Request, type Response } from "express";
import { getAuth } from "@clerk/express";
import { eq, and, asc, isNull } from "drizzle-orm";
import { db } from "@workspace/db";
import {
  frameworkAnalysesTable,
  faStatsTable,
  faSectionsTable,
  faMappingRowsTable,
  faRoadmapStepsTable,
} from "@workspace/db/schema";

const router = Router();

function requireAuth(req: Request, res: Response, next: () => void) {
  const { userId } = getAuth(req);
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  next();
}

// ── Public: get full analysis for renderer ──────────────────────────────────
router.get("/framework-analyses/:slug/full", async (req, res) => {
  try {
    const { slug } = req.params;
    const [analysis] = await db.select().from(frameworkAnalysesTable)
      .where(eq(frameworkAnalysesTable.slug, slug)).limit(1);
    if (!analysis) return res.status(404).json({ error: "Not found" });

    const stats = await db.select().from(faStatsTable)
      .where(eq(faStatsTable.analysisId, analysis.id))
      .orderBy(asc(faStatsTable.groupKey), asc(faStatsTable.sortOrder));

    const allSections = await db.select().from(faSectionsTable)
      .where(eq(faSectionsTable.analysisId, analysis.id))
      .orderBy(asc(faSectionsTable.sortOrder));

    const sectionIds = allSections.map(s => s.id);
    let allRows: typeof faMappingRowsTable.$inferSelect[] = [];
    let allSteps: typeof faRoadmapStepsTable.$inferSelect[] = [];

    if (sectionIds.length > 0) {
      for (const sid of sectionIds) {
        const rows = await db.select().from(faMappingRowsTable)
          .where(eq(faMappingRowsTable.sectionId, sid))
          .orderBy(asc(faMappingRowsTable.sortOrder));
        allRows.push(...rows);

        const steps = await db.select().from(faRoadmapStepsTable)
          .where(eq(faRoadmapStepsTable.sectionId, sid))
          .orderBy(asc(faRoadmapStepsTable.sortOrder));
        allSteps.push(...steps);
      }
    }

    const rowsBySectionId: Record<number, typeof allRows> = {};
    const stepsBySectionId: Record<number, typeof allSteps> = {};
    for (const r of allRows) {
      if (!rowsBySectionId[r.sectionId]) rowsBySectionId[r.sectionId] = [];
      rowsBySectionId[r.sectionId].push(r);
    }
    for (const s of allSteps) {
      if (!stepsBySectionId[s.sectionId]) stepsBySectionId[s.sectionId] = [];
      stepsBySectionId[s.sectionId].push(s);
    }

    const sections = allSections.map(s => ({
      ...s,
      rows: rowsBySectionId[s.id] ?? [],
      steps: stepsBySectionId[s.id] ?? [],
    }));

    res.json({ analysis, stats, sections });
  } catch (e) {
    console.error("[fa] full fetch error:", e);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Public: list published analyses ────────────────────────────────────────
router.get("/framework-analyses", async (_req, res) => {
  try {
    const list = await db.select().from(frameworkAnalysesTable)
      .orderBy(asc(frameworkAnalysesTable.createdAt));
    res.json(list);
  } catch (e) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// ── Admin CRUD: analyses ────────────────────────────────────────────────────
router.post("/framework-analyses", requireAuth, async (req, res) => {
  try {
    const [row] = await db.insert(frameworkAnalysesTable).values(req.body).returning();
    res.status(201).json(row);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.put("/framework-analyses/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [row] = await db.update(frameworkAnalysesTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(frameworkAnalysesTable.id, id))
      .returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.delete("/framework-analyses/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(frameworkAnalysesTable).where(eq(frameworkAnalysesTable.id, id));
    res.json({ ok: true });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// ── Admin CRUD: stats ───────────────────────────────────────────────────────
router.get("/framework-analyses/:id/stats", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const rows = await db.select().from(faStatsTable)
    .where(eq(faStatsTable.analysisId, id))
    .orderBy(asc(faStatsTable.groupKey), asc(faStatsTable.sortOrder));
  res.json(rows);
});

router.post("/framework-analyses/:id/stats", requireAuth, async (req, res) => {
  try {
    const analysisId = Number(req.params.id);
    const [row] = await db.insert(faStatsTable).values({ ...req.body, analysisId }).returning();
    res.status(201).json(row);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.put("/framework-analyses/:id/stats/:sid", requireAuth, async (req, res) => {
  try {
    const sid = Number(req.params.sid);
    const [row] = await db.update(faStatsTable).set(req.body)
      .where(eq(faStatsTable.id, sid)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.delete("/framework-analyses/:id/stats/:sid", requireAuth, async (req, res) => {
  try {
    const sid = Number(req.params.sid);
    await db.delete(faStatsTable).where(eq(faStatsTable.id, sid));
    res.json({ ok: true });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// ── Admin CRUD: sections ────────────────────────────────────────────────────
router.get("/framework-analyses/:id/sections", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const rows = await db.select().from(faSectionsTable)
    .where(eq(faSectionsTable.analysisId, id))
    .orderBy(asc(faSectionsTable.sortOrder));
  res.json(rows);
});

router.post("/framework-analyses/:id/sections", requireAuth, async (req, res) => {
  try {
    const analysisId = Number(req.params.id);
    const [row] = await db.insert(faSectionsTable).values({ ...req.body, analysisId }).returning();
    res.status(201).json(row);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.put("/framework-analyses/:id/sections/:sid", requireAuth, async (req, res) => {
  try {
    const sid = Number(req.params.sid);
    const [row] = await db.update(faSectionsTable).set(req.body)
      .where(eq(faSectionsTable.id, sid)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.delete("/framework-analyses/:id/sections/:sid", requireAuth, async (req, res) => {
  try {
    const sid = Number(req.params.sid);
    await db.delete(faSectionsTable).where(eq(faSectionsTable.id, sid));
    res.json({ ok: true });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// ── Admin CRUD: mapping rows ────────────────────────────────────────────────
router.get("/framework-analyses/sections/:sid/rows", requireAuth, async (req, res) => {
  const sid = Number(req.params.sid);
  const rows = await db.select().from(faMappingRowsTable)
    .where(eq(faMappingRowsTable.sectionId, sid))
    .orderBy(asc(faMappingRowsTable.sortOrder));
  res.json(rows);
});

router.post("/framework-analyses/sections/:sid/rows", requireAuth, async (req, res) => {
  try {
    const sectionId = Number(req.params.sid);
    const [row] = await db.insert(faMappingRowsTable).values({ ...req.body, sectionId }).returning();
    res.status(201).json(row);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.put("/framework-analyses/rows/:rid", requireAuth, async (req, res) => {
  try {
    const rid = Number(req.params.rid);
    const [row] = await db.update(faMappingRowsTable).set(req.body)
      .where(eq(faMappingRowsTable.id, rid)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.delete("/framework-analyses/rows/:rid", requireAuth, async (req, res) => {
  try {
    const rid = Number(req.params.rid);
    await db.delete(faMappingRowsTable).where(eq(faMappingRowsTable.id, rid));
    res.json({ ok: true });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// ── Admin CRUD: roadmap steps ───────────────────────────────────────────────
router.get("/framework-analyses/sections/:sid/steps", requireAuth, async (req, res) => {
  const sid = Number(req.params.sid);
  const rows = await db.select().from(faRoadmapStepsTable)
    .where(eq(faRoadmapStepsTable.sectionId, sid))
    .orderBy(asc(faRoadmapStepsTable.sortOrder));
  res.json(rows);
});

router.post("/framework-analyses/sections/:sid/steps", requireAuth, async (req, res) => {
  try {
    const sectionId = Number(req.params.sid);
    const [row] = await db.insert(faRoadmapStepsTable).values({ ...req.body, sectionId }).returning();
    res.status(201).json(row);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.put("/framework-analyses/steps/:rid", requireAuth, async (req, res) => {
  try {
    const rid = Number(req.params.rid);
    const [row] = await db.update(faRoadmapStepsTable).set(req.body)
      .where(eq(faRoadmapStepsTable.id, rid)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

router.delete("/framework-analyses/steps/:rid", requireAuth, async (req, res) => {
  try {
    const rid = Number(req.params.rid);
    await db.delete(faRoadmapStepsTable).where(eq(faRoadmapStepsTable.id, rid));
    res.json({ ok: true });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// ── Admin: manual seed trigger ──────────────────────────────────────────────
router.post("/framework-analyses/seed/nca-iso27001", requireAuth, async (_req, res) => {
  try {
    await seedNcaIso27001();
    res.json({ ok: true, message: "Seeded successfully" });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ── Seed ────────────────────────────────────────────────────────────────────
export async function ensureNcaIso27001Seed() {
  try {
    const existing = await db.select({ id: frameworkAnalysesTable.id })
      .from(frameworkAnalysesTable)
      .where(eq(frameworkAnalysesTable.slug, "nca-vs-iso27001"))
      .limit(1);
    if (existing.length === 0) {
      console.log("[fa] seeding NCA vs ISO 27001 analysis...");
      await seedNcaIso27001();
      console.log("[fa] seed complete");
    }
  } catch (e) {
    console.error("[fa] seed check failed:", e);
  }
}

async function seedNcaIso27001() {
  const existing = await db.select({ id: frameworkAnalysesTable.id })
    .from(frameworkAnalysesTable)
    .where(eq(frameworkAnalysesTable.slug, "nca-vs-iso27001"))
    .limit(1);
  if (existing.length > 0) {
    await db.delete(frameworkAnalysesTable).where(eq(frameworkAnalysesTable.id, existing[0].id));
  }

  const [analysis] = await db.insert(frameworkAnalysesTable).values({
    slug: "nca-vs-iso27001",
    titleEn: "National Cybersecurity Authority (NCA) Requirements vs ISO 27001:2022",
    titleAr: "متطلبات الهيئة الوطنية للأمن السيبراني (NCA) مقابل ISO 27001:2022",
    frameworkANameEn: "NCA",
    frameworkANameAr: "الهيئة الوطنية للأمن السيبراني",
    frameworkBNameEn: "ISO 27001:2022",
    frameworkBNameAr: "ISO 27001:2022",
    badgeEn: "Analytical Article",
    badgeAr: "مقالة تحليلية",
    versionDate: "March 2026 · Version 1.0",
    tocTitleEn: "Table of Contents",
    tocTitleAr: "فهرس المحتويات",
    backToTocEn: "Back to Contents",
    backToTocAr: "العودة للفهرس",
    backToHubEn: "Cyber Knowledge Hub",
    backToHubAr: "مركز المعرفة السيبرانية",
    footerTitleEn: "Gap Analysis – NCA Requirements vs ISO 27001:2022",
    footerTitleAr: "تحليل الفجوات - متطلبات NCA مقابل ISO 27001:2022",
    footerWarnEn: "⚠️ This analysis is for guidance only and does not replace specialist consultation and detailed assessment",
    footerWarnAr: "⚠️ هذا التحليل استرشادي ولا يغني عن الاستشارة المتخصصة والتقييم التفصيلي",
    isPublished: true,
  }).returning();

  // Stats
  await db.insert(faStatsTable).values([
    { analysisId: analysis.id, value: "707+",  labelEn: "Total NCA Controls",                   labelAr: "إجمالي ضوابط NCA",              tone: "blue",  groupKey: "primary",   sortOrder: 0 },
    { analysisId: analysis.id, value: "93",    labelEn: "ISO 27001 Annex A Controls",            labelAr: "ضوابط ISO 27001 Annex A",        tone: "blue",  groupKey: "primary",   sortOrder: 1 },
    { analysisId: analysis.id, value: "~68%",  labelEn: "Full or Partial Intersection",          labelAr: "تقاطع كامل أو جزئي",             tone: "green", groupKey: "primary",   sortOrder: 2 },
    { analysisId: analysis.id, value: "~32%",  labelEn: "NCA Additional Gaps",                   labelAr: "فجوات NCA إضافية",               tone: "rose",  groupKey: "primary",   sortOrder: 3 },
    { analysisId: analysis.id, value: "~185",  labelEn: "NCA Controls Fully Covered by ISO",     labelAr: "ضوابط NCA بتغطية كاملة من ISO", tone: "green", groupKey: "secondary", sortOrder: 0 },
    { analysisId: analysis.id, value: "~295",  labelEn: "NCA Controls Partially Covered by ISO", labelAr: "ضوابط NCA بتغطية جزئية من ISO", tone: "amber", groupKey: "secondary", sortOrder: 1 },
    { analysisId: analysis.id, value: "~227",  labelEn: "NCA Controls With No ISO Coverage",     labelAr: "ضوابط NCA بدون تغطية ISO",      tone: "rose",  groupKey: "secondary", sortOrder: 2 },
    { analysisId: analysis.id, value: "~12",   labelEn: "ISO Controls With No NCA Coverage",     labelAr: "ضوابط ISO بدون تغطية NCA",      tone: "blue",  groupKey: "secondary", sortOrder: 3 },
  ]);

  // Sections
  const secs = await db.insert(faSectionsTable).values([
    // s1
    { analysisId: analysis.id, parentSectionId: null, anchorId: "exec-summary", sortOrder: 10,
      titleEn: "1. Executive Summary",              titleAr: "١. الملخص التنفيذي",
      tocLabelEn: "1. Executive Summary",            tocLabelAr: "١. الملخص التنفيذي",
      isTocSub: false, sectionType: "text",
      introEn: "This report presents a comprehensive gap analysis between the National Cybersecurity Authority (NCA) requirements and ISO 27001:2022. The analysis covers **8 key documents** issued by NCA containing over **707 controls** compared to **93 controls** in Annex A of ISO 27001:2022.",
      introAr: "يقدم هذا التقرير تحليلاً شاملاً للفجوات بين متطلبات الهيئة الوطنية للأمن السيبراني (NCA) ومعيار ISO 27001:2022. يغطي التحليل **8 وثائق رئيسية** صادرة عن الهيئة تتضمن ما يزيد عن **707 ضوابط** مقارنة بـ **93 ضابطاً** في الملحق A لمعيار ISO 27001:2022.",
      noteEn: "**Key Finding:** Organisations certified against ISO 27001:2022 cover approximately 68% of NCA requirements. Full NCA compliance requires significant additional work in: national sovereignty requirements, government cybersecurity governance, advanced cloud security, specialised data security, and operational technology security.",
      noteAr: "**النتيجة الرئيسية:** المنظمات الحاصلة على شهادة ISO 27001:2022 تغطي تقريباً 68% من متطلبات NCA. يتطلب الامتثال الكامل لـ NCA عملاً إضافياً كبيراً في مجالات: متطلبات السيادة الوطنية، حوكمة الأمن السيبراني الحكومي، أمن الحوسبة السحابية المتقدم، أمن البيانات المتخصص، وأمن التقنيات التشغيلية.",
      colHeadersEn: JSON.parse('["Document","Abbreviation","Controls (approx.)","Intersection with ISO"]'),
      colHeadersAr: JSON.parse('["الوثيقة","الاختصار","عدد الضوابط (تقريبي)","نسبة التقاطع مع ISO"]'),
    },
    // s2
    { analysisId: analysis.id, parentSectionId: null, anchorId: "methodology", sortOrder: 20,
      titleEn: "2. Analysis Methodology",     titleAr: "٢. منهجية التحليل",
      tocLabelEn: "2. Analysis Methodology",  tocLabelAr: "٢. منهجية التحليل",
      isTocSub: false, sectionType: "methodology",
      introEn: "The comparison was conducted based on: **ISO 27001:2022 Annex A** – 93 controls across 4 themes: Organisational controls (A.5): 37 controls | People controls (A.6): 8 controls | Physical controls (A.7): 14 controls | Technological controls (A.8): 34 controls. **NCA Documents** – 8 key documents with over 707 controls.",
      introAr: "تم إجراء المقارنة بناءً على: **ISO 27001:2022 Annex A** - 93 ضابطاً في 4 مواضيع: الضوابط التنظيمية (A.5): 37 ضابطاً | ضوابط الأشخاص (A.6): 8 ضوابط | الضوابط المادية (A.7): 14 ضابطاً | الضوابط التقنية (A.8): 34 ضابطاً. **وثائق NCA** - 8 وثائق رئيسية بأكثر من 707 ضابط.",
      colHeadersEn: JSON.parse('["Level","Description","Symbol"]'),
      colHeadersAr: JSON.parse('["المستوى","الوصف","الرمز"]'),
    },
    // s3 wrapper
    { analysisId: analysis.id, parentSectionId: null, anchorId: "intersection", sortOrder: 30,
      titleEn: "3. Intersection – Shared Controls",            titleAr: "٣. نقاط التقاطع - الضوابط المشتركة",
      tocLabelEn: "3. Intersection – Shared Controls",         tocLabelAr: "٣. نقاط التقاطع - الضوابط المشتركة",
      isTocSub: false, sectionType: "wrapper",
    },
  ]).returning();

  const s1 = secs[0], s2 = secs[1], s3 = secs[2];

  // Sub-sections of s3
  const subSecs = await db.insert(faSectionsTable).values([
    { analysisId: analysis.id, parentSectionId: s3.id, anchorId: "int-ecc", sortOrder: 31,
      titleEn: "3.1 Essential Cybersecurity Controls (ECC-2-2024) ↔ ISO 27001:2022",
      titleAr: "٣.١ الضوابط الأساسية للأمن السيبراني (ECC-2-2024) ↔ ISO 27001:2022",
      tocLabelEn: "3.1 ECC-2-2024 ↔ ISO 27001", tocLabelAr: "٣.١ ECC-2-2024 ↔ ISO 27001",
      isTocSub: true, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["NCA Control #","NCA Control Description","ISO Control","ISO Control Description","Coverage"]'),
      colHeadersAr: JSON.parse('["رقم ضابط NCA","وصف ضابط NCA","ضابط ISO","وصف ضابط ISO","التغطية"]'),
    },
    { analysisId: analysis.id, parentSectionId: s3.id, anchorId: "int-ccc", sortOrder: 32,
      titleEn: "3.2 Cloud Cybersecurity Controls (CCC-2-2024) ↔ ISO 27001:2022",
      titleAr: "٣.٢ ضوابط الأمن السيبراني للحوسبة السحابية (CCC-2-2024) ↔ ISO 27001:2022",
      tocLabelEn: "3.2 CCC-2-2024 ↔ ISO 27001", tocLabelAr: "٣.٢ CCC-2-2024 ↔ ISO 27001",
      isTocSub: true, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["CCC Domain","Requirement Description","ISO Control","ISO Control Description","Coverage"]'),
      colHeadersAr: JSON.parse('["مجال CCC","وصف المتطلب","ضابط ISO","وصف ضابط ISO","التغطية"]'),
    },
    { analysisId: analysis.id, parentSectionId: s3.id, anchorId: "int-dcc", sortOrder: 33,
      titleEn: "3.3 Data Cybersecurity Controls (DCC) ↔ ISO 27001:2022",
      titleAr: "٣.٣ ضوابط الأمن السيبراني للبيانات (DCC) ↔ ISO 27001:2022",
      tocLabelEn: "3.3 DCC ↔ ISO 27001", tocLabelAr: "٣.٣ DCC ↔ ISO 27001",
      isTocSub: true, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["DCC Domain","Requirement Description","ISO Control","ISO Control Description","Coverage"]'),
      colHeadersAr: JSON.parse('["مجال DCC","وصف المتطلب","ضابط ISO","وصف ضابط ISO","التغطية"]'),
    },
    { analysisId: analysis.id, parentSectionId: s3.id, anchorId: "int-other", sortOrder: 34,
      titleEn: "3.4 Other Documents ↔ ISO 27001:2022",
      titleAr: "٣.٤ الوثائق الأخرى ↔ ISO 27001:2022",
      tocLabelEn: "3.4 Other Documents ↔ ISO 27001", tocLabelAr: "٣.٤ الوثائق الأخرى ↔ ISO 27001",
      isTocSub: true, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["Domain","Requirement Description","ISO Control","Coverage"]'),
      colHeadersAr: JSON.parse('["المجال","وصف المتطلب","ضابط ISO","التغطية"]'),
    },
  ]).returning();

  const [sEcc, sCcc, sDcc, sOther] = subSecs;

  // s4 – nca-gaps wrapper
  const [s4] = await db.insert(faSectionsTable).values({
    analysisId: analysis.id, parentSectionId: null, anchorId: "nca-gaps", sortOrder: 40,
    titleEn: "4. NCA Additional Gaps – Requirements Not Covered by ISO 27001",
    titleAr: "٤. فجوات NCA الإضافية - متطلبات غير مغطاة بـ ISO 27001",
    tocLabelEn: "4. NCA Additional Gaps", tocLabelAr: "٤. فجوات NCA الإضافية",
    isTocSub: false, sectionType: "wrapper",
    noteEn: "**Note:** These requirements represent gaps that ISO 27001-certified organisations must additionally address to achieve full NCA compliance.",
    noteAr: "**ملاحظة:** هذه المتطلبات تمثل الفجوات التي يجب على المنظمات الحاصلة على ISO 27001 العمل عليها بشكل إضافي لتحقيق الامتثال لمتطلبات NCA.",
  }).returning();

  // nca-gaps sub-sections
  const ncaSubs = await db.insert(faSectionsTable).values([
    { analysisId: analysis.id, parentSectionId: s4.id, anchorId: "nca-gaps-a", sortOrder: 41,
      titleEn: "A. Sovereignty & Nationalisation Requirements (All Documents)",
      titleAr: "أ. متطلبات السيادة والتوطين الوطني (جميع الوثائق)",
      isTocSub: false, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["Document","Requirement","Details"]'),
      colHeadersAr: JSON.parse('["الوثيقة","المتطلب","التفاصيل"]'),
    },
    { analysisId: analysis.id, parentSectionId: s4.id, anchorId: "nca-gaps-b", sortOrder: 42,
      titleEn: "B. Reporting & Coordination with NCA",
      titleAr: "ب. متطلبات الإبلاغ والتنسيق مع الهيئة",
      isTocSub: false, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["Document","Requirement","Details"]'),
      colHeadersAr: JSON.parse('["الوثيقة","المتطلب","التفاصيل"]'),
    },
    { analysisId: analysis.id, parentSectionId: s4.id, anchorId: "nca-gaps-c", sortOrder: 43,
      titleEn: "C. Operational Technology Requirements (OTCC)",
      titleAr: "ج. متطلبات التقنيات التشغيلية (OTCC)",
      isTocSub: false, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["Requirement","Details"]'),
      colHeadersAr: JSON.parse('["المتطلب","التفاصيل"]'),
    },
    { analysisId: analysis.id, parentSectionId: s4.id, anchorId: "nca-gaps-d", sortOrder: 44,
      titleEn: "D. Advanced Cloud Security Requirements (CCC)",
      titleAr: "د. متطلبات الحوسبة السحابية المتقدمة (CCC)",
      isTocSub: false, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["Requirement","Details"]'),
      colHeadersAr: JSON.parse('["المتطلب","التفاصيل"]'),
    },
    { analysisId: analysis.id, parentSectionId: s4.id, anchorId: "nca-gaps-e", sortOrder: 45,
      titleEn: "E. Critical System Requirements (CSCC)",
      titleAr: "هـ. متطلبات خاصة بالأنظمة الحساسة (CSCC)",
      isTocSub: false, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["Requirement","Details"]'),
      colHeadersAr: JSON.parse('["المتطلب","التفاصيل"]'),
    },
  ]).returning();

  const [sGapA, sGapB, sGapC, sGapD, sGapE] = ncaSubs;

  // s5 – iso-gaps
  const [s5] = await db.insert(faSectionsTable).values({
    analysisId: analysis.id, parentSectionId: null, anchorId: "iso-gaps", sortOrder: 50,
    titleEn: "5. ISO Additional Gaps – ISO Controls Not Explicitly Covered by NCA",
    titleAr: "٥. فجوات ISO الإضافية - ضوابط ISO غير مغطاة صراحة بـ NCA",
    tocLabelEn: "5. ISO Additional Gaps", tocLabelAr: "٥. فجوات ISO الإضافية",
    isTocSub: false, sectionType: "mapping_table",
    noteEn: "**Note:** These ISO 27001 controls are not explicitly addressed in NCA documents. Implementing them provides additional security coverage.",
    noteAr: "**ملاحظة:** هذه ضوابط في ISO 27001 لا تتناولها وثائق NCA بشكل صريح. تطبيقها يمنح المنظمة تغطية أمنية إضافية.",
    conclusionEn: "**Conclusion:** NCA documents cover most ISO 27001 controls directly or implicitly. Gaps are limited (~12 controls) and most are implicitly covered within other controls. Implementing ISO 27001 adds depth in areas such as segregation of duties, learning from incidents, and evidence collection.",
    conclusionAr: "**الخلاصة:** تغطي وثائق NCA معظم ضوابط ISO 27001 بشكل مباشر أو ضمني. الفجوات محدودة (~12 ضابط) وأغلبها مغطى ضمنياً ضمن ضوابط أخرى. تطبيق ISO 27001 يضيف عمقاً في مجالات مثل فصل المهام، التعلم من الحوادث، وجمع الأدلة.",
    colHeadersEn: JSON.parse('["ISO Control","Title","Observation"]'),
    colHeadersAr: JSON.parse('["ضابط ISO","العنوان","الملاحظة"]'),
  }).returning();

  // s6 – roadmap
  const [s6] = await db.insert(faSectionsTable).values({
    analysisId: analysis.id, parentSectionId: null, anchorId: "roadmap", sortOrder: 60,
    titleEn: "6. Compliance Roadmap – For ISO 27001-Certified Organisations",
    titleAr: "٦. خارطة طريق للامتثال - للمنظمات الحاصلة على ISO 27001",
    tocLabelEn: "6. Compliance Roadmap", tocLabelAr: "٦. خارطة طريق للامتثال",
    isTocSub: false, sectionType: "roadmap",
    introEn: "For organisations already certified against ISO 27001:2022, this section summarises the steps needed to achieve full NCA compliance.",
    introAr: "للمنظمات الحاصلة بالفعل على شهادة ISO 27001:2022، يلخص هذا القسم الخطوات اللازمة لتحقيق الامتثال الكامل لمتطلبات NCA.",
    noteEn: "**Estimated Timeline:** 10–12 months for ISO 27001-certified organisations. This may vary based on organisation size, infrastructure complexity, and availability of qualified national personnel. Non-certified organisations may require 18–24 months.",
    noteAr: "**الجدول الزمني المقدر:** 10-12 شهراً للمنظمات الحاصلة على ISO 27001. قد يختلف حسب حجم المنظمة وتعقيد بنيتها التحتية ومدى جاهزية الكوادر الوطنية. المنظمات غير الحاصلة على ISO قد تحتاج 18-24 شهراً.",
  }).returning();

  // s7 – appendix wrapper
  const [s7] = await db.insert(faSectionsTable).values({
    analysisId: analysis.id, parentSectionId: null, anchorId: "appendix", sortOrder: 70,
    titleEn: "7. Appendix: Full Comparison Table – ISO 27001 Annex A Controls vs NCA",
    titleAr: "٧. ملحق: جدول المقارنة الكامل - ضوابط ISO 27001 Annex A مع NCA",
    tocLabelEn: "7. Appendix: Full Comparison", tocLabelAr: "٧. ملحق: جدول المقارنة الكامل",
    isTocSub: false, sectionType: "wrapper",
  }).returning();

  // Appendix sub-sections
  const appSubs = await db.insert(faSectionsTable).values([
    { analysisId: analysis.id, parentSectionId: s7.id, anchorId: "app-a5", sortOrder: 71,
      titleEn: "Organisational Controls – A.5", titleAr: "الضوابط التنظيمية (Organizational Controls) - A.5",
      isTocSub: false, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["ISO Control","Title","Corresponding NCA Controls","Coverage"]'),
      colHeadersAr: JSON.parse('["ISO Control","العنوان","ضوابط NCA المقابلة","التغطية"]'),
    },
    { analysisId: analysis.id, parentSectionId: s7.id, anchorId: "app-a6", sortOrder: 72,
      titleEn: "People Controls – A.6", titleAr: "ضوابط الأشخاص (People Controls) - A.6",
      isTocSub: false, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["ISO Control","Title","Corresponding NCA Controls","Coverage"]'),
      colHeadersAr: JSON.parse('["ISO Control","العنوان","ضوابط NCA المقابلة","التغطية"]'),
    },
    { analysisId: analysis.id, parentSectionId: s7.id, anchorId: "app-a7", sortOrder: 73,
      titleEn: "Physical Controls – A.7", titleAr: "الضوابط المادية (Physical Controls) - A.7",
      isTocSub: false, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["ISO Control","Title","Corresponding NCA Controls","Coverage"]'),
      colHeadersAr: JSON.parse('["ISO Control","العنوان","ضوابط NCA المقابلة","التغطية"]'),
    },
    { analysisId: analysis.id, parentSectionId: s7.id, anchorId: "app-a8", sortOrder: 74,
      titleEn: "Technological Controls – A.8", titleAr: "الضوابط التقنية (Technological Controls) - A.8",
      isTocSub: false, sectionType: "mapping_table",
      colHeadersEn: JSON.parse('["ISO Control","Title","Corresponding NCA Controls","Coverage"]'),
      colHeadersAr: JSON.parse('["ISO Control","العنوان","ضوابط NCA المقابلة","التغطية"]'),
    },
  ]).returning();

  const [sAppA5, sAppA6, sAppA7, sAppA8] = appSubs;

  // ── Rows ──────────────────────────────────────────────────────────────────

  // s1 exec-summary table rows (sub-heading + 8 document rows)
  type R = typeof faMappingRowsTable.$inferInsert;
  const s1rows: R[] = [
    { sectionId: s1.id, rowType: "sub_heading", col1En: "Summary of Analysed Documents", col1Ar: "ملخص الوثائق المحللة", sortOrder: 0 },
    { sectionId: s1.id, rowType: "data", col1En: "Essential Cybersecurity Controls", col1Ar: "الضوابط الأساسية للأمن السيبراني", col2En: "ECC-2-2024", col2Ar: "ECC-2-2024", col3En: "108 + 92 sub-controls", col3Ar: "108 ضوابط + 92 فرعي", coverage: "full", coverageLabelEn: "75%", coverageLabelAr: "75%", sortOrder: 1 },
    { sectionId: s1.id, rowType: "data", col1En: "Cloud Cybersecurity Controls", col1Ar: "ضوابط الأمن السيبراني للحوسبة السحابية", col2En: "CCC-2-2024", col2Ar: "CCC-2-2024", col3En: "~85", col3Ar: "~85", coverage: "partial", coverageLabelEn: "55%", coverageLabelAr: "55%", sortOrder: 2 },
    { sectionId: s1.id, rowType: "data", col1En: "Data Cybersecurity Controls", col1Ar: "ضوابط الأمن السيبراني للبيانات", col2En: "DCC", col2Ar: "DCC", col3En: "~70", col3Ar: "~70", coverage: "partial", coverageLabelEn: "60%", coverageLabelAr: "60%", sortOrder: 3 },
    { sectionId: s1.id, rowType: "data", col1En: "Critical Systems Cybersecurity Controls", col1Ar: "ضوابط الأمن السيبراني للأنظمة الحساسة", col2En: "CSCC", col2Ar: "CSCC", col3En: "~90", col3Ar: "~90", coverage: "partial", coverageLabelEn: "50%", coverageLabelAr: "50%", sortOrder: 4 },
    { sectionId: s1.id, rowType: "data", col1En: "OT Cybersecurity Controls", col1Ar: "ضوابط الأمن السيبراني للتقنيات التشغيلية", col2En: "OTCC", col2Ar: "OTCC", col3En: "~100", col3Ar: "~100", coverage: "gap", coverageLabelEn: "35%", coverageLabelAr: "35%", sortOrder: 5 },
    { sectionId: s1.id, rowType: "data", col1En: "Telework Cybersecurity Controls", col1Ar: "ضوابط الأمن السيبراني للعمل عن بعد", col2En: "TCC", col2Ar: "TCC", col3En: "~55", col3Ar: "~55", coverage: "full", coverageLabelEn: "70%", coverageLabelAr: "70%", sortOrder: 6 },
    { sectionId: s1.id, rowType: "data", col1En: "Managed SOC Controls", col1Ar: "ضوابط مراكز عمليات الأمن السيبراني المُدارة", col2En: "OSMACC", col2Ar: "OSMACC", col3En: "~60", col3Ar: "~60", coverage: "partial", coverageLabelEn: "45%", coverageLabelAr: "45%", sortOrder: 7 },
    { sectionId: s1.id, rowType: "data", col1En: "National Critical Infrastructure Controls", col1Ar: "ضوابط الأمن السيبراني للبنى التحتية الوطنية الحرجة", col2En: "NCNICC", col2Ar: "NCNICC", col3En: "~80", col3Ar: "~80", coverage: "gap", coverageLabelEn: "40%", coverageLabelAr: "40%", sortOrder: 8 },
  ];
  await db.insert(faMappingRowsTable).values(s1rows);

  // s2 methodology coverage table rows
  const s2rows: R[] = [
    { sectionId: s2.id, rowType: "data", col1En: "", col1Ar: "", col2En: "NCA control fully covered by an equivalent ISO control", col2Ar: "ضابط NCA مغطى بالكامل بضابط ISO مقابل", col3En: "🟢", col3Ar: "🟢", coverage: "full", sortOrder: 0 },
    { sectionId: s2.id, rowType: "data", col1En: "", col1Ar: "", col2En: "NCA control partially covered – ISO requires additions/modifications", col2Ar: "ضابط NCA مغطى جزئياً - يتطلب ISO تعديلات/إضافات", col3En: "🟡", col3Ar: "🟡", coverage: "partial", sortOrder: 1 },
    { sectionId: s2.id, rowType: "data", col1En: "", col1Ar: "", col2En: "NCA control not covered by ISO – requires full additional work", col2Ar: "ضابط NCA غير مغطى بـ ISO - يتطلب عملاً إضافياً كاملاً", col3En: "🔴", col3Ar: "🔴", coverage: "gap", sortOrder: 2 },
  ];
  await db.insert(faMappingRowsTable).values(s2rows);

  // ECC rows
  const eccRows: R[] = [
    { sectionId: sEcc.id, rowType: "mini_heading", col1En: "Component 1: Cybersecurity Governance", col1Ar: "المكون الأول: حوكمة الأمن السيبراني (Cybersecurity Governance)", sortOrder: 0 },
    { sectionId: sEcc.id, rowType: "group", col1En: "1-1 Cybersecurity Strategy", col1Ar: "١-١ إستراتيجية الأمن السيبراني (Cybersecurity Strategy)", sortOrder: 1 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-1-1", col1Ar: "1-1-1", col2En: "Define, document and approve the cybersecurity strategy", col2Ar: "تحديد وتوثيق واعتماد إستراتيجية الأمن السيبراني", col3En: "A.5.1", col3Ar: "A.5.1", col4En: "Policies for information security", col4Ar: "السياسات الأمنية", coverage: "partial", sortOrder: 2 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-1-2", col1Ar: "1-1-2", col2En: "Implement an action plan for the cybersecurity strategy", col2Ar: "تنفيذ خطة عمل لتطبيق إستراتيجية الأمن السيبراني", col3En: "A.5.1", col3Ar: "A.5.1", col4En: "Policies for information security", col4Ar: "السياسات الأمنية", coverage: "partial", sortOrder: 3 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-1-3", col1Ar: "1-1-3", col2En: "Periodically review the cybersecurity strategy", col2Ar: "مراجعة إستراتيجية الأمن السيبراني دورياً", col3En: "A.5.1", col3Ar: "A.5.1", col4En: "Policies for information security", col4Ar: "السياسات الأمنية", coverage: "partial", sortOrder: 4 },
    { sectionId: sEcc.id, rowType: "group", col1En: "1-2 Cybersecurity Management", col1Ar: "١-٢ إدارة الأمن السيبراني (Cybersecurity Management)", sortOrder: 5 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-2-1", col1Ar: "1-2-1", col2En: "Establish a cybersecurity department independent of IT", col2Ar: "إنشاء إدارة معنية بالأمن السيبراني مستقلة عن IT", col3En: "A.5.2", col3Ar: "A.5.2", col4En: "Information security roles and responsibilities", col4Ar: "أدوار ومسؤوليات الأمن", coverage: "partial", sortOrder: 6 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-2-2", col1Ar: "1-2-2", col2En: "Staff cybersecurity roles with full-time Saudi nationals", col2Ar: "شغل وظائف الأمن السيبراني من مواطنين سعوديين متفرغين", col3En: "-", col3Ar: "-", col4En: "No equivalent (sovereign requirement)", col4Ar: "لا يوجد مقابل (متطلب سيادي)", coverage: "gap", sortOrder: 7 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-2-3", col1Ar: "1-2-3", col2En: "Establish a cybersecurity oversight committee", col2Ar: "إنشاء لجنة إشرافية للأمن السيبراني", col3En: "A.5.2", col3Ar: "A.5.2", col4En: "Information security roles and responsibilities", col4Ar: "أدوار ومسؤوليات الأمن", coverage: "partial", sortOrder: 8 },
    { sectionId: sEcc.id, rowType: "group", col1En: "1-3 Cybersecurity Policies and Procedures", col1Ar: "١-٣ سياسات وإجراءات الأمن السيبراني", sortOrder: 9 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-3-1", col1Ar: "1-3-1", col2En: "Define, document and approve cybersecurity policies and procedures", col2Ar: "تحديد وتوثيق واعتماد سياسات وإجراءات الأمن السيبراني", col3En: "A.5.1", col3Ar: "A.5.1", col4En: "Policies for information security", col4Ar: "السياسات الأمنية", coverage: "full", sortOrder: 10 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-3-2", col1Ar: "1-3-2", col2En: "Ensure policies and procedures are implemented", col2Ar: "ضمان تطبيق السياسات والإجراءات", col3En: "A.5.36", col3Ar: "A.5.36", col4En: "Compliance with policies, rules and standards", col4Ar: "الامتثال للسياسات والمعايير", coverage: "full", sortOrder: 11 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-3-3", col1Ar: "1-3-3", col2En: "Back policies with technical security standards", col2Ar: "دعم السياسات بمعايير تقنية أمنية", col3En: "A.5.1, A.8.9", col3Ar: "A.5.1, A.8.9", col4En: "Policies + Configuration management", col4Ar: "السياسات + إدارة التكوين", coverage: "full", sortOrder: 12 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-3-4", col1Ar: "1-3-4", col2En: "Periodically review and update policies", col2Ar: "مراجعة السياسات وتحديثها دورياً", col3En: "A.5.1", col3Ar: "A.5.1", col4En: "Policies for information security", col4Ar: "السياسات الأمنية", coverage: "full", sortOrder: 13 },
    { sectionId: sEcc.id, rowType: "group", col1En: "1-4 Cybersecurity Roles and Responsibilities", col1Ar: "١-٤ أدوار ومسؤوليات الأمن السيبراني", sortOrder: 14 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-4-1", col1Ar: "1-4-1", col2En: "Define and document organisational structure, roles and responsibilities", col2Ar: "تحديد وتوثيق الهيكل التنظيمي والأدوار والمسؤوليات", col3En: "A.5.2", col3Ar: "A.5.2", col4En: "Information security roles and responsibilities", col4Ar: "أدوار ومسؤوليات الأمن", coverage: "full", sortOrder: 15 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-4-2", col1Ar: "1-4-2", col2En: "Periodically review roles and responsibilities", col2Ar: "مراجعة الأدوار والمسؤوليات دورياً", col3En: "A.5.2", col3Ar: "A.5.2", col4En: "Information security roles and responsibilities", col4Ar: "أدوار ومسؤوليات الأمن", coverage: "full", sortOrder: 16 },
    { sectionId: sEcc.id, rowType: "group", col1En: "1-5 Cybersecurity Risk Management", col1Ar: "١-٥ إدارة مخاطر الأمن السيبراني", sortOrder: 17 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-5-1", col1Ar: "1-5-1", col2En: "Define and document a cybersecurity risk management methodology", col2Ar: "تحديد وتوثيق منهجية إدارة مخاطر الأمن السيبراني", col3En: "A.5.7 (+ 6.1)", col3Ar: "A.5.7 (+ 6.1)", col4En: "Threat intelligence + Risk assessment", col4Ar: "استخبارات التهديدات + تقييم المخاطر", coverage: "full", sortOrder: 18 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-5-2", col1Ar: "1-5-2", col2En: "Apply the risk management methodology", col2Ar: "تطبيق منهجية إدارة المخاطر", col3En: "6.1, 8.2", col3Ar: "6.1, 8.2", col4En: "Risk assessment process", col4Ar: "عملية تقييم المخاطر", coverage: "full", sortOrder: 19 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-5-3", col1Ar: "1-5-3", col2En: "Assess risks in projects and changes", col2Ar: "تقييم المخاطر في المشاريع والتغييرات", col3En: "A.5.8", col3Ar: "A.5.8", col4En: "Information security in project management", col4Ar: "الأمن في إدارة المشاريع", coverage: "full", sortOrder: 20 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-5-4", col1Ar: "1-5-4", col2En: "Periodically review the risk methodology", col2Ar: "مراجعة منهجية المخاطر دورياً", col3En: "8.2, 10.1", col3Ar: "8.2, 10.1", col4En: "Risk assessment + Continual improvement", col4Ar: "تقييم المخاطر + التحسين المستمر", coverage: "full", sortOrder: 21 },
    { sectionId: sEcc.id, rowType: "group", col1En: "1-6 Cybersecurity in Project Management", col1Ar: "١-٦ الأمن السيبراني ضمن إدارة المشاريع", sortOrder: 22 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-6-1", col1Ar: "1-6-1", col2En: "Embed cybersecurity requirements in project management", col2Ar: "تضمين متطلبات الأمن السيبراني في إدارة المشاريع", col3En: "A.5.8", col3Ar: "A.5.8", col4En: "Information security in project management", col4Ar: "الأمن في إدارة المشاريع", coverage: "full", sortOrder: 23 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-6-2", col1Ar: "1-6-2", col2En: "Assess vulnerabilities and harden before project launch", col2Ar: "تقييم الثغرات والتحصين قبل إطلاق المشاريع", col3En: "A.8.8, A.8.9", col3Ar: "A.8.8, A.8.9", col4En: "Technical vulnerability mgmt + Config mgmt", col4Ar: "إدارة الثغرات + إدارة التكوين", coverage: "full", sortOrder: 24 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-6-3", col1Ar: "1-6-3", col2En: "Secure application development requirements", col2Ar: "متطلبات التطوير الآمن للتطبيقات", col3En: "A.8.25, A.8.26, A.8.27", col3Ar: "A.8.25, A.8.26, A.8.27", col4En: "Secure development lifecycle", col4Ar: "دورة التطوير الآمن", coverage: "full", sortOrder: 25 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-6-4", col1Ar: "1-6-4", col2En: "Periodically review security requirements in projects", col2Ar: "مراجعة متطلبات الأمن في المشاريع دورياً", col3En: "A.5.8", col3Ar: "A.5.8", col4En: "Information security in project management", col4Ar: "الأمن في إدارة المشاريع", coverage: "full", sortOrder: 26 },
    { sectionId: sEcc.id, rowType: "group", col1En: "1-7 Compliance with Legislation and Regulations", col1Ar: "١-٧ الالتزام بالتشريعات والتنظيمات", sortOrder: 27 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-7-1", col1Ar: "1-7-1", col2En: "Identify and comply with international cybersecurity requirements", col2Ar: "حصر والالتزام بالمتطلبات الدولية للأمن السيبراني", col3En: "A.5.31", col3Ar: "A.5.31", col4En: "Legal, statutory, regulatory and contractual requirements", col4Ar: "المتطلبات القانونية والتنظيمية", coverage: "full", sortOrder: 28 },
    { sectionId: sEcc.id, rowType: "group", col1En: "1-8 Periodic Review and Audit", col1Ar: "١-٨ المراجعة والتدقيق الدوري", sortOrder: 29 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-8-1", col1Ar: "1-8-1", col2En: "Periodically review controls implementation", col2Ar: "مراجعة تطبيق الضوابط دورياً", col3En: "A.5.35", col3Ar: "A.5.35", col4En: "Independent review of information security", col4Ar: "المراجعة المستقلة للأمن", coverage: "full", sortOrder: 30 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-8-2", col1Ar: "1-8-2", col2En: "Independent review by independent parties", col2Ar: "مراجعة مستقلة من أطراف مستقلة", col3En: "A.5.35", col3Ar: "A.5.35", col4En: "Independent review of information security", col4Ar: "المراجعة المستقلة للأمن", coverage: "full", sortOrder: 31 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-8-3", col1Ar: "1-8-3", col2En: "Document review findings and recommendations", col2Ar: "توثيق نتائج المراجعة والتوصيات", col3En: "A.5.35, 9.2", col3Ar: "A.5.35, 9.2", col4En: "Independent review + Internal audit", col4Ar: "المراجعة المستقلة + التدقيق الداخلي", coverage: "full", sortOrder: 32 },
    { sectionId: sEcc.id, rowType: "group", col1En: "1-9 Human Resources Cybersecurity", col1Ar: "١-٩ الأمن السيبراني المتعلق بالموارد البشرية", sortOrder: 33 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-9-1", col1Ar: "1-9-1", col2En: "Verify employee backgrounds before hiring", col2Ar: "التحقق من خلفيات العاملين قبل التوظيف", col3En: "A.6.1", col3Ar: "A.6.1", col4En: "Screening", col4Ar: "الفحص والتحقق", coverage: "full", sortOrder: 34 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-9-2", col1Ar: "1-9-2", col2En: "Sign non-disclosure and commitment agreements", col2Ar: "توقيع اتفاقيات عدم الإفصاح والالتزام", col3En: "A.6.2, A.6.6", col3Ar: "A.6.2, A.6.6", col4En: "Terms of employment + Confidentiality agreements", col4Ar: "شروط التوظيف + اتفاقيات السرية", coverage: "full", sortOrder: 35 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-9-3", col1Ar: "1-9-3", col2En: "Procedures upon termination or change of employment", col2Ar: "إجراءات عند انتهاء/إنهاء العمل", col3En: "A.6.5", col3Ar: "A.6.5", col4En: "Responsibilities after termination", col4Ar: "المسؤوليات بعد انتهاء الخدمة", coverage: "full", sortOrder: 36 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-9-4", col1Ar: "1-9-4", col2En: "Disciplinary procedures for policy violations", col2Ar: "إجراءات تأديبية عند مخالفة السياسات", col3En: "A.6.4", col3Ar: "A.6.4", col4En: "Disciplinary process", col4Ar: "الإجراءات التأديبية", coverage: "full", sortOrder: 37 },
    { sectionId: sEcc.id, rowType: "group", col1En: "1-10 Awareness and Training Programme", col1Ar: "١-١٠ برنامج التوعية والتدريب", sortOrder: 38 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-10-1", col1Ar: "1-10-1", col2En: "Cybersecurity awareness and training programme", col2Ar: "برنامج توعية وتدريب بالأمن السيبراني", col3En: "A.6.3", col3Ar: "A.6.3", col4En: "Information security awareness, education and training", col4Ar: "التوعية والتعليم والتدريب", coverage: "full", sortOrder: 39 },
    { sectionId: sEcc.id, rowType: "data", col1En: "1-10-2", col1Ar: "1-10-2", col2En: "Specialised training for cybersecurity personnel", col2Ar: "تدريب متخصص للعاملين في الأمن السيبراني", col3En: "A.6.3", col3Ar: "A.6.3", col4En: "Information security awareness, education and training", col4Ar: "التوعية والتعليم والتدريب", coverage: "partial", sortOrder: 40 },
    // Component 2
    { sectionId: sEcc.id, rowType: "mini_heading", col1En: "Component 2: Cybersecurity Defence", col1Ar: "المكون الثاني: تعزيز الأمن السيبراني (Cybersecurity Defence)", sortOrder: 41 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-1 Asset Management", col1Ar: "٢-١ إدارة الأصول (Asset Management)", sortOrder: 42 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-1-1", col1Ar: "2-1-1", col2En: "Identify and document an inventory of information and technology assets", col2Ar: "تحديد وتوثيق جرد الأصول المعلوماتية والتقنية", col3En: "A.5.9", col3Ar: "A.5.9", col4En: "Inventory of information and other associated assets", col4Ar: "جرد المعلومات والأصول المرتبطة", coverage: "full", sortOrder: 43 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-1-2", col1Ar: "2-1-2", col2En: "Classify assets and assign owners", col2Ar: "تصنيف الأصول وتحديد مالكيها", col3En: "A.5.9, A.5.10, A.5.12", col3Ar: "A.5.9, A.5.10, A.5.12", col4En: "Inventory + Acceptable use + Classification", col4Ar: "الجرد + الاستخدام المقبول + التصنيف", coverage: "full", sortOrder: 44 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-1-3", col1Ar: "2-1-3", col2En: "Periodically review the asset inventory", col2Ar: "مراجعة جرد الأصول دورياً", col3En: "A.5.9", col3Ar: "A.5.9", col4En: "Inventory of information and other associated assets", col4Ar: "جرد المعلومات والأصول المرتبطة", coverage: "full", sortOrder: 45 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-2 Identity and Access Management (IAM)", col1Ar: "٢-٢ إدارة هويات الدخول والصلاحيات (IAM)", sortOrder: 46 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-2-1", col1Ar: "2-2-1", col2En: "Identity and access management policy", col2Ar: "سياسة إدارة الهويات والصلاحيات", col3En: "A.5.15", col3Ar: "A.5.15", col4En: "Access control", col4Ar: "التحكم في الوصول", coverage: "full", sortOrder: 47 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-2-2", col1Ar: "2-2-2", col2En: "Define access rights based on need-to-know principle", col2Ar: "تحديد الصلاحيات بناءً على مبدأ الحاجة للمعرفة", col3En: "A.5.15, A.5.16", col3Ar: "A.5.15, A.5.16", col4En: "Access control + Identity management", col4Ar: "التحكم في الوصول + إدارة الهوية", coverage: "full", sortOrder: 48 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-2-3", col1Ar: "2-2-3", col2En: "Manage privileged access accounts", col2Ar: "إدارة الحسابات المميزة (Privileged Access)", col3En: "A.8.2", col3Ar: "A.8.2", col4En: "Privileged access rights", col4Ar: "حقوق الوصول المميز", coverage: "full", sortOrder: 49 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-2-4", col1Ar: "2-2-4", col2En: "Multi-factor authentication (MFA)", col2Ar: "المصادقة متعددة العوامل (MFA)", col3En: "A.8.5", col3Ar: "A.8.5", col4En: "Secure authentication", col4Ar: "المصادقة الآمنة", coverage: "partial", sortOrder: 50 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-2-5", col1Ar: "2-2-5", col2En: "Periodically review access rights", col2Ar: "مراجعة الصلاحيات دورياً", col3En: "A.5.18", col3Ar: "A.5.18", col4En: "Access rights", col4Ar: "حقوق الوصول", coverage: "full", sortOrder: 51 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-3 System and Information Processing Device Protection", col1Ar: "٢-٣ حماية الأنظمة وأجهزة معالجة المعلومات", sortOrder: 52 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-3-1", col1Ar: "2-3-1", col2En: "System hardening", col2Ar: "التحصين الأمني للأنظمة (Hardening)", col3En: "A.8.9", col3Ar: "A.8.9", col4En: "Configuration management", col4Ar: "إدارة التكوين", coverage: "full", sortOrder: 53 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-3-2", col1Ar: "2-3-2", col2En: "Manage security updates and patches", col2Ar: "إدارة التحديثات والتصحيحات الأمنية", col3En: "A.8.8", col3Ar: "A.8.8", col4En: "Management of technical vulnerabilities", col4Ar: "إدارة الثغرات التقنية", coverage: "full", sortOrder: 54 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-3-3", col1Ar: "2-3-3", col2En: "Malware protection", col2Ar: "حماية من البرامج الضارة (Antimalware)", col3En: "A.8.7", col3Ar: "A.8.7", col4En: "Protection against malware", col4Ar: "الحماية من البرامج الضارة", coverage: "full", sortOrder: 55 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-3-4", col1Ar: "2-3-4", col2En: "System change management", col2Ar: "إدارة التغييرات على الأنظمة", col3En: "A.8.32", col3Ar: "A.8.32", col4En: "Change management", col4Ar: "إدارة التغييرات", coverage: "full", sortOrder: 56 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-4 Email Security", col1Ar: "٢-٤ حماية البريد الإلكتروني", sortOrder: 57 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-4-1", col1Ar: "2-4-1", col2En: "Email security (SPF, DKIM, DMARC)", col2Ar: "حماية البريد الإلكتروني (SPF, DKIM, DMARC)", col3En: "A.8.7", col3Ar: "A.8.7", col4En: "Protection against malware (partial)", col4Ar: "الحماية من البرامج الضارة (جزئي)", coverage: "partial", sortOrder: 58 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-5 Network Security Management", col1Ar: "٢-٥ إدارة أمن الشبكات", sortOrder: 59 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-5-1", col1Ar: "2-5-1", col2En: "Network protection and segmentation", col2Ar: "حماية الشبكات وتجزئتها", col3En: "A.8.20, A.8.22", col3Ar: "A.8.20, A.8.22", col4En: "Networks security + Segregation of networks", col4Ar: "أمن الشبكات + فصل الشبكات", coverage: "full", sortOrder: 60 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-5-2", col1Ar: "2-5-2", col2En: "Monitor network traffic", col2Ar: "مراقبة حركة الشبكات", col3En: "A.8.16", col3Ar: "A.8.16", col4En: "Monitoring activities", col4Ar: "أنشطة المراقبة", coverage: "full", sortOrder: 61 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-5-3", col1Ar: "2-5-3", col2En: "Wireless network security", col2Ar: "حماية الشبكات اللاسلكية", col3En: "A.8.20", col3Ar: "A.8.20", col4En: "Networks security", col4Ar: "أمن الشبكات", coverage: "partial", sortOrder: 62 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-6 Mobile Device Security", col1Ar: "٢-٦ أمن الأجهزة المحمولة", sortOrder: 63 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-6-1", col1Ar: "2-6-1", col2En: "Mobile device security policy", col2Ar: "سياسة أمن الأجهزة المحمولة", col3En: "A.8.1", col3Ar: "A.8.1", col4En: "User endpoint devices", col4Ar: "أجهزة المستخدمين النهائيين", coverage: "full", sortOrder: 64 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-7 Data and Information Protection", col1Ar: "٢-٧ حماية البيانات والمعلومات", sortOrder: 65 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-7-1", col1Ar: "2-7-1", col2En: "Classify and protect data", col2Ar: "تصنيف البيانات وحمايتها", col3En: "A.5.12, A.5.13", col3Ar: "A.5.12, A.5.13", col4En: "Classification + Labelling", col4Ar: "التصنيف + الوسم", coverage: "full", sortOrder: 66 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-7-2", col1Ar: "2-7-2", col2En: "Data leakage prevention (DLP)", col2Ar: "حماية البيانات من التسرب (DLP)", col3En: "A.8.12", col3Ar: "A.8.12", col4En: "Data leakage prevention", col4Ar: "منع تسرب البيانات", coverage: "full", sortOrder: 67 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-7-3", col1Ar: "2-7-3", col2En: "Secure data disposal", col2Ar: "إتلاف البيانات بشكل آمن", col3En: "A.8.10", col3Ar: "A.8.10", col4En: "Information deletion", col4Ar: "حذف المعلومات", coverage: "full", sortOrder: 68 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-8 Cryptography", col1Ar: "٢-٨ التشفير (Cryptography)", sortOrder: 69 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-8-1", col1Ar: "2-8-1", col2En: "Cryptography usage and key management policy", col2Ar: "سياسة استخدام التشفير وإدارة المفاتيح", col3En: "A.8.24", col3Ar: "A.8.24", col4En: "Use of cryptography", col4Ar: "استخدام التشفير", coverage: "full", sortOrder: 70 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-9 Backup Management", col1Ar: "٢-٩ إدارة النسخ الاحتياطية", sortOrder: 71 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-9-1", col1Ar: "2-9-1", col2En: "Backup and recovery policy", col2Ar: "سياسة النسخ الاحتياطي والاسترجاع", col3En: "A.8.13", col3Ar: "A.8.13", col4En: "Information backup", col4Ar: "النسخ الاحتياطي للمعلومات", coverage: "full", sortOrder: 72 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-10 Vulnerability Management", col1Ar: "٢-١٠ إدارة الثغرات", sortOrder: 73 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-10-1", col1Ar: "2-10-1", col2En: "Discover and remediate vulnerabilities", col2Ar: "اكتشاف الثغرات ومعالجتها", col3En: "A.8.8", col3Ar: "A.8.8", col4En: "Management of technical vulnerabilities", col4Ar: "إدارة الثغرات التقنية", coverage: "full", sortOrder: 74 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-11 Penetration Testing", col1Ar: "٢-١١ اختبار الاختراق", sortOrder: 75 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-11-1", col1Ar: "2-11-1", col2En: "Conduct periodic penetration tests", col2Ar: "إجراء اختبارات اختراق دورية", col3En: "A.8.34 (+ A.8.8)", col3Ar: "A.8.34 (+ A.8.8)", col4En: "Protection of info systems during audit testing", col4Ar: "حماية أنظمة المعلومات خلال اختبارات التدقيق", coverage: "partial", sortOrder: 76 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-12 Event Logging and Security Monitoring", col1Ar: "٢-١٢ إدارة سجلات الأحداث ومراقبة الأمن السيبراني", sortOrder: 77 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-12-1", col1Ar: "2-12-1", col2En: "Enable and protect event logs", col2Ar: "تفعيل وحماية سجلات الأحداث", col3En: "A.8.15", col3Ar: "A.8.15", col4En: "Logging", col4Ar: "التسجيل", coverage: "full", sortOrder: 78 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-12-2", col1Ar: "2-12-2", col2En: "Monitor security events (SOC)", col2Ar: "مراقبة الأحداث الأمنية (SOC)", col3En: "A.8.16", col3Ar: "A.8.16", col4En: "Monitoring activities", col4Ar: "أنشطة المراقبة", coverage: "partial", sortOrder: 79 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-12-3", col1Ar: "2-12-3", col2En: "Correlate and analyse events (SIEM)", col2Ar: "ربط وتحليل الأحداث (SIEM)", col3En: "A.8.16", col3Ar: "A.8.16", col4En: "Monitoring activities", col4Ar: "أنشطة المراقبة", coverage: "partial", sortOrder: 80 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-13 Cybersecurity Incident and Threat Management", col1Ar: "٢-١٣ إدارة حوادث وتهديدات الأمن السيبراني", sortOrder: 81 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-13-1", col1Ar: "2-13-1", col2En: "Incident response plan", col2Ar: "خطة الاستجابة للحوادث", col3En: "A.5.24, A.5.25, A.5.26", col3Ar: "A.5.24, A.5.25, A.5.26", col4En: "Incident management planning + Assessment + Response", col4Ar: "تخطيط + تقييم + استجابة للحوادث", coverage: "full", sortOrder: 82 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-13-2", col1Ar: "2-13-2", col2En: "Report incidents to NCA", col2Ar: "الإبلاغ عن الحوادث للهيئة", col3En: "-", col3Ar: "-", col4En: "No equivalent (national regulatory requirement)", col4Ar: "لا يوجد مقابل (متطلب تنظيمي وطني)", coverage: "gap", sortOrder: 83 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-13-3", col1Ar: "2-13-3", col2En: "Threat intelligence", col2Ar: "الاستخبارات السيبرانية (Threat Intelligence)", col3En: "A.5.7", col3Ar: "A.5.7", col4En: "Threat intelligence", col4Ar: "استخبارات التهديدات", coverage: "full", sortOrder: 84 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-14 Physical Security", col1Ar: "٢-١٤ الأمن المادي", sortOrder: 85 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-14-1", col1Ar: "2-14-1", col2En: "Physical protection of information processing facilities", col2Ar: "حماية مادية لمرافق معالجة المعلومات", col3En: "A.7.1-A.7.14", col3Ar: "A.7.1-A.7.14", col4En: "Physical security controls", col4Ar: "ضوابط الأمن المادي", coverage: "full", sortOrder: 86 },
    { sectionId: sEcc.id, rowType: "group", col1En: "2-15 Web Application Security", col1Ar: "٢-١٥ حماية تطبيقات الويب", sortOrder: 87 },
    { sectionId: sEcc.id, rowType: "data", col1En: "2-15-1", col1Ar: "2-15-1", col2En: "Web application security (WAF, OWASP)", col2Ar: "حماية تطبيقات الويب (WAF, OWASP)", col3En: "A.8.26", col3Ar: "A.8.26", col4En: "Application security requirements", col4Ar: "متطلبات أمن التطبيقات", coverage: "partial", sortOrder: 88 },
    // Component 3
    { sectionId: sEcc.id, rowType: "mini_heading", col1En: "Component 3: Cybersecurity Resilience", col1Ar: "المكون الثالث: صمود الأمن السيبراني (Cybersecurity Resilience)", sortOrder: 89 },
    { sectionId: sEcc.id, rowType: "group", col1En: "3-1 Cybersecurity Resilience in Business Continuity", col1Ar: "٣-١ صمود الأمن السيبراني في إدارة استمرارية الأعمال", sortOrder: 90 },
    { sectionId: sEcc.id, rowType: "data", col1En: "3-1-1", col1Ar: "3-1-1", col2En: "Business continuity and disaster recovery plan", col2Ar: "خطة استمرارية الأعمال والتعافي من الكوارث", col3En: "A.5.29, A.5.30", col3Ar: "A.5.29, A.5.30", col4En: "ICT readiness for business continuity + BC planning", col4Ar: "جاهزية تكنولوجيا المعلومات لاستمرارية الأعمال", coverage: "full", sortOrder: 91 },
    { sectionId: sEcc.id, rowType: "data", col1En: "3-1-2", col1Ar: "3-1-2", col2En: "Periodically test continuity plans", col2Ar: "اختبار خطط الاستمرارية دورياً", col3En: "A.5.29", col3Ar: "A.5.29", col4En: "ICT readiness for business continuity", col4Ar: "جاهزية تكنولوجيا المعلومات لاستمرارية الأعمال", coverage: "full", sortOrder: 92 },
    { sectionId: sEcc.id, rowType: "data", col1En: "3-1-3", col1Ar: "3-1-3", col2En: "Identify critical IT services", col2Ar: "تحديد خدمات تقنية المعلومات الحرجة", col3En: "A.8.14", col3Ar: "A.8.14", col4En: "Redundancy of information processing facilities", col4Ar: "التكرارية في مرافق معالجة المعلومات", coverage: "partial", sortOrder: 93 },
    // Component 4
    { sectionId: sEcc.id, rowType: "mini_heading", col1En: "Component 4: Third-Party & Cloud Security", col1Ar: "المكون الرابع: الأمن السيبراني المتعلق بالأطراف الخارجية والحوسبة السحابية", sortOrder: 94 },
    { sectionId: sEcc.id, rowType: "group", col1En: "4-1 Third-Party Cybersecurity", col1Ar: "٤-١ الأمن السيبراني المتعلق بالأطراف الخارجية", sortOrder: 95 },
    { sectionId: sEcc.id, rowType: "data", col1En: "4-1-1", col1Ar: "4-1-1", col2En: "Third-party security policy", col2Ar: "سياسة أمن الأطراف الخارجية", col3En: "A.5.19, A.5.20, A.5.21", col3Ar: "A.5.19, A.5.20, A.5.21", col4En: "Supplier relationships security", col4Ar: "أمن علاقات الموردين", coverage: "full", sortOrder: 96 },
    { sectionId: sEcc.id, rowType: "data", col1En: "4-1-2", col1Ar: "4-1-2", col2En: "Embed security requirements in contracts", col2Ar: "تضمين متطلبات الأمن في العقود", col3En: "A.5.20", col3Ar: "A.5.20", col4En: "Addressing security within supplier agreements", col4Ar: "معالجة الأمن ضمن اتفاقيات الموردين", coverage: "full", sortOrder: 97 },
    { sectionId: sEcc.id, rowType: "data", col1En: "4-1-3", col1Ar: "4-1-3", col2En: "Monitor and review third-party performance", col2Ar: "مراقبة ومراجعة أداء الأطراف الخارجية", col3En: "A.5.22", col3Ar: "A.5.22", col4En: "Monitoring, review and change management of supplier services", col4Ar: "مراقبة ومراجعة خدمات الموردين", coverage: "full", sortOrder: 98 },
    { sectionId: sEcc.id, rowType: "group", col1En: "4-2 Cloud and Hosting Security", col1Ar: "٤-٢ الأمن السيبراني للحوسبة السحابية والاستضافة", sortOrder: 99 },
    { sectionId: sEcc.id, rowType: "data", col1En: "4-2-1", col1Ar: "4-2-1", col2En: "Cloud security policy", col2Ar: "سياسة الحوسبة السحابية الأمنية", col3En: "A.5.23", col3Ar: "A.5.23", col4En: "Information security for use of cloud services", col4Ar: "أمن استخدام الخدمات السحابية", coverage: "partial", sortOrder: 100 },
    { sectionId: sEcc.id, rowType: "data", col1En: "4-2-2", col1Ar: "4-2-2", col2En: "Classify data before migration to cloud", col2Ar: "تصنيف البيانات قبل النقل للسحابة", col3En: "A.5.12, A.5.23", col3Ar: "A.5.12, A.5.23", col4En: "Classification + Cloud services", col4Ar: "التصنيف + الخدمات السحابية", coverage: "partial", sortOrder: 101 },
    { sectionId: sEcc.id, rowType: "data", col1En: "4-2-3", col1Ar: "4-2-3", col2En: "Host data within the Kingdom (Data Residency)", col2Ar: "استضافة البيانات داخل المملكة (Data Residency)", col3En: "-", col3Ar: "-", col4En: "No equivalent (sovereign requirement)", col4Ar: "لا يوجد مقابل (متطلب سيادي)", coverage: "gap", sortOrder: 102 },
  ];
  await db.insert(faMappingRowsTable).values(eccRows);

  // CCC rows
  const cccData: [string, string, string, string, string, string, string][] = [
    ["CCC 1-1", "Cloud cybersecurity strategy", "إستراتيجية الأمن السيبراني للحوسبة السحابية", "A.5.1, A.5.23", "Policies + Cloud services", "السياسات + الخدمات السحابية", "partial"],
    ["CCC 1-2", "Cybersecurity management of cloud service providers", "إدارة الأمن السيبراني لمقدمي خدمات السحابة", "A.5.19-A.5.22", "Supplier security management", "إدارة أمن الموردين", "partial"],
    ["CCC 1-3", "Cloud security policies and procedures", "سياسات وإجراءات أمن السحابة", "A.5.1", "Policies for information security", "السياسات الأمنية", "partial"],
    ["CCC 2-1", "Cloud asset management", "إدارة أصول الحوسبة السحابية", "A.5.9", "Inventory of assets", "جرد الأصول", "partial"],
    ["CCC 2-2", "Cloud identity and access management (IAM)", "إدارة الهويات والصلاحيات (Cloud IAM)", "A.5.15, A.8.2, A.8.5", "Access control + Privileged access + Authentication", "التحكم في الوصول + الوصول المميز + المصادقة", "partial"],
    ["CCC 2-3", "Cloud system hardening and protection", "حماية الأنظمة السحابية وتحصينها", "A.8.9", "Configuration management", "إدارة التكوين", "partial"],
    ["CCC 2-4", "Cloud virtual network security", "حماية الشبكات السحابية (Virtual Networks)", "A.8.20, A.8.22", "Network security + Segregation", "أمن الشبكات + الفصل", "partial"],
    ["CCC 2-5", "Cloud data protection and encryption", "حماية البيانات في السحابة والتشفير", "A.8.24, A.8.12", "Cryptography + DLP", "التشفير + منع تسرب البيانات", "partial"],
    ["CCC 2-6", "Containers and serverless security", "حماية الحاويات (Containers) وServerless", "-", "No direct equivalent", "لا يوجد مقابل مباشر", "gap"],
    ["CCC 2-7", "Cloud event logging and monitoring", "سجلات أحداث السحابة ومراقبتها", "A.8.15, A.8.16", "Logging + Monitoring", "التسجيل + المراقبة", "partial"],
    ["CCC 3-1", "Cloud incident management and recovery", "إدارة حوادث السحابة والتعافي", "A.5.24-A.5.26, A.5.29", "Incident management + BC", "إدارة الحوادث + استمرارية الأعمال", "partial"],
    ["CCC 4-1", "Cloud API security", "أمن واجهات التطبيقات السحابية (APIs)", "A.8.26", "Application security requirements", "متطلبات أمن التطبيقات", "partial"],
    ["CCC 4-2", "Data localisation requirements", "متطلبات توطين البيانات (Data Localization)", "-", "No equivalent (sovereign requirement)", "لا يوجد مقابل (متطلب سيادي)", "gap"],
    ["CCC 4-3", "Compliance and audit of cloud service providers", "الامتثال والتدقيق لمقدمي الخدمات السحابية", "A.5.22", "Monitoring of supplier services", "مراقبة خدمات الموردين", "partial"],
  ];
  await db.insert(faMappingRowsTable).values(cccData.map(([c1, c2En, c2Ar, c3, c4En, c4Ar, cov], i) => ({
    sectionId: sCcc.id, rowType: "data" as const,
    col1En: c1, col1Ar: c1, col2En: c2En, col2Ar: c2Ar, col3En: c3, col3Ar: c3, col4En: c4En, col4Ar: c4Ar,
    coverage: cov, sortOrder: i,
  })));

  // DCC rows
  const dccData: [string, string, string, string, string, string, string][] = [
    ["DCC 1-1", "Data governance and classification policy", "حوكمة البيانات وسياسة تصنيفها", "A.5.12, A.5.13", "Classification + Labelling", "التصنيف + الوسم", "full"],
    ["DCC 1-2", "Data protection roles and responsibilities", "أدوار ومسؤوليات حماية البيانات", "A.5.2", "Roles and responsibilities", "الأدوار والمسؤوليات", "full"],
    ["DCC 2-1", "Protect data during creation and collection", "حماية البيانات أثناء الإنشاء والجمع", "A.5.14", "Information transfer", "نقل المعلومات", "partial"],
    ["DCC 2-2", "Protect data at rest", "حماية البيانات أثناء التخزين", "A.8.24, A.8.10", "Cryptography + Information deletion", "التشفير + حذف المعلومات", "partial"],
    ["DCC 2-3", "Protect data during processing", "حماية البيانات أثناء المعالجة", "A.8.11", "Data masking", "إخفاء البيانات", "partial"],
    ["DCC 2-4", "Protect data in transit and sharing", "حماية البيانات أثناء النقل والمشاركة", "A.5.14, A.8.24", "Information transfer + Cryptography", "نقل المعلومات + التشفير", "full"],
    ["DCC 2-5", "Protect data during disposal", "حماية البيانات أثناء الإتلاف", "A.8.10", "Information deletion", "حذف المعلومات", "full"],
    ["DCC 2-6", "Data leakage prevention (DLP)", "منع تسرب البيانات (DLP)", "A.8.12", "Data leakage prevention", "منع تسرب البيانات", "full"],
    ["DCC 2-7", "Data anonymisation/pseudonymisation", "إخفاء هوية البيانات (Anonymization/Pseudonymization)", "A.8.11", "Data masking", "إخفاء البيانات", "partial"],
    ["DCC 3-1", "National data localisation requirements", "متطلبات توطين البيانات الوطنية", "-", "No equivalent", "لا يوجد مقابل", "gap"],
    ["DCC 3-2", "Cross-border data transfer controls", "ضوابط نقل البيانات عبر الحدود", "-", "No equivalent (implicitly covered by A.5.31)", "لا يوجد مقابل (قد يُفهم ضمنياً من A.5.31)", "gap"],
    ["DCC 3-3", "Requirements specific to sensitive government data", "متطلبات خاصة بالبيانات الحكومية الحساسة", "-", "No equivalent (national requirement)", "لا يوجد مقابل (متطلب وطني)", "gap"],
  ];
  await db.insert(faMappingRowsTable).values(dccData.map(([c1, c2En, c2Ar, c3, c4En, c4Ar, cov], i) => ({
    sectionId: sDcc.id, rowType: "data" as const,
    col1En: c1, col1Ar: c1, col2En: c2En, col2Ar: c2Ar, col3En: c3, col3Ar: c3, col4En: c4En, col4Ar: c4Ar,
    coverage: cov, sortOrder: i,
  })));

  // Other documents rows (4-col: domain, req, iso, coverage)
  type R4 = [string, string, string, string, string, string];
  const otherRows: { heading?: [string, string]; rows: R4[] }[] = [
    {
      heading: ["Critical Systems Cybersecurity Controls (CSCC)", "ضوابط الأنظمة الحساسة (CSCC)"],
      rows: [
        ["CSCC - Governance", "CSCC - الحوكمة", "Cybersecurity governance for critical systems", "حوكمة الأمن السيبراني للأنظمة الحساسة", "A.5.1, A.5.2", "partial"],
        ["CSCC - Classification", "CSCC - التصنيف", "Classify systems by sensitivity and criticality", "تصنيف الأنظمة حسب الحساسية والأهمية", "A.5.12", "partial"],
        ["CSCC - Isolation", "CSCC - العزل", "Isolate critical systems (Air-gap / Isolation)", "عزل الأنظمة الحساسة (Air-gap / Isolation)", "A.8.22", "partial"],
        ["CSCC - Access", "CSCC - الوصول", "Strict access controls for critical systems", "ضوابط وصول مشددة للأنظمة الحساسة", "A.8.2, A.8.5", "partial"],
        ["CSCC - Monitoring", "CSCC - المراقبة", "Continuous 24/7 monitoring of critical systems", "مراقبة مستمرة ٢٤/٧ للأنظمة الحساسة", "A.8.16", "partial"],
        ["CSCC - Response", "CSCC - الاستجابة", "Rapid response and immediate NCA notification", "استجابة سريعة وإبلاغ فوري للهيئة", "A.5.24-A.5.26", "partial"],
      ],
    },
    {
      heading: ["Operational Technology Cybersecurity Controls (OTCC)", "ضوابط التقنيات التشغيلية (OTCC)"],
      rows: [
        ["OTCC - Governance", "OTCC - الحوكمة", "OT/ICS security governance separate from IT", "حوكمة أمن OT/ICS منفصلة عن IT", "A.5.1, A.5.2", "partial"],
        ["OTCC - Inventory", "OTCC - الجرد", "OT asset inventory (SCADA, PLC, etc.)", "جرد أصول التقنيات التشغيلية (SCADA, PLC, etc.)", "A.5.9", "partial"],
        ["OTCC - Isolation", "OTCC - العزل", "Isolate OT networks from IT (Industrial DMZ)", "عزل شبكات OT عن IT (DMZ صناعي)", "A.8.22", "partial"],
        ["OTCC - Remote Access", "OTCC - الوصول عن بعد", "Remote access controls for OT systems", "ضوابط الوصول عن بعد لأنظمة OT", "A.8.5", "partial"],
        ["OTCC - Protocols", "OTCC - البروتوكولات", "OT protocol security (Modbus, DNP3, etc.)", "حماية بروتوكولات OT (Modbus, DNP3, etc.)", "-", "gap"],
        ["OTCC - Safety", "OTCC - السلامة", "Functional safety systems (SIS) and protection", "أنظمة السلامة الوظيفية (SIS) والحماية", "-", "gap"],
        ["OTCC - Continuity", "OTCC - الاستمرارية", "Operational and industrial continuity", "استمرارية العمليات التشغيلية والصناعية", "A.5.29", "partial"],
      ],
    },
    {
      heading: ["Telework Cybersecurity Controls (TCC)", "ضوابط العمل عن بعد (TCC)"],
      rows: [
        ["TCC - Policy", "TCC - السياسة", "Remote work security policy", "سياسة العمل عن بعد الأمنية", "A.6.7", "full"],
        ["TCC - VPN", "TCC - VPN", "Use of encrypted VPN", "استخدام VPN مشفر", "A.8.24, A.6.7", "full"],
        ["TCC - Devices", "TCC - الأجهزة", "Protect remote work devices", "حماية أجهزة العمل عن بعد", "A.8.1", "full"],
        ["TCC - MFA", "TCC - MFA", "MFA for remote access", "المصادقة متعددة العوامل للوصول عن بعد", "A.8.5", "full"],
        ["TCC - Storage", "TCC - التخزين", "Prevent local storage on personal devices", "منع تخزين البيانات محلياً على الأجهزة الشخصية", "A.8.1", "partial"],
      ],
    },
    {
      heading: ["Managed Security Operations Centres Controls (OSMACC)", "ضوابط مراكز عمليات الأمن السيبراني المُدارة (OSMACC)"],
      rows: [
        ["OSMACC - Licensing", "OSMACC - الترخيص", "NCA licensing for managed SOC centres", "ترخيص مراكز SOC المُدارة من الهيئة", "-", "gap"],
        ["OSMACC - Personnel", "OSMACC - الكوادر", "Qualified national personnel requirements", "متطلبات الكوادر الوطنية المؤهلة", "-", "gap"],
        ["OSMACC - Monitoring", "OSMACC - المراقبة", "Monitoring, detection and response capabilities", "قدرات المراقبة والرصد والاستجابة", "A.8.16, A.5.24", "partial"],
        ["OSMACC - Reporting", "OSMACC - الإبلاغ", "Report incidents to NCA within a defined timeframe", "الإبلاغ عن الحوادث للهيئة خلال مدة محددة", "-", "gap"],
        ["OSMACC - Confidentiality", "OSMACC - السرية", "Client data and confidentiality protection", "حماية بيانات العملاء والسرية", "A.5.34, A.6.6", "partial"],
      ],
    },
    {
      heading: ["National Critical Infrastructure Controls (NCNICC)", "ضوابط البنى التحتية الوطنية الحرجة (NCNICC)"],
      rows: [
        ["NCNICC - Governance", "NCNICC - الحوكمة", "Critical infrastructure security governance", "حوكمة أمن البنى التحتية الحرجة", "A.5.1, A.5.2", "partial"],
        ["NCNICC - Coordination", "NCNICC - التنسيق", "Coordination with NCA and national agencies", "التنسيق مع الهيئة والجهات الوطنية", "-", "gap"],
        ["NCNICC - Resilience", "NCNICC - المرونة", "High resilience and robustness requirements", "متطلبات المرونة والصمود العالية", "A.5.29, A.5.30", "partial"],
        ["NCNICC - Reporting", "NCNICC - الإبلاغ", "Immediate incident reporting (within one hour)", "الإبلاغ الفوري عن الحوادث (ساعة واحدة)", "-", "gap"],
        ["NCNICC - Exercises", "NCNICC - التمارين", "Participate in national cyber exercises", "المشاركة في التمارين السيبرانية الوطنية", "-", "gap"],
        ["NCNICC - Assessment", "NCNICC - التقييم", "Periodic NCA assessment and audit", "تقييم دوري من الهيئة والتدقيق", "A.5.35", "partial"],
      ],
    },
  ];

  let otherSortOrder = 0;
  const otherInserts: R[] = [];
  for (const group of otherRows) {
    if (group.heading) {
      otherInserts.push({ sectionId: sOther.id, rowType: "mini_heading", col1En: group.heading[0], col1Ar: group.heading[1], sortOrder: otherSortOrder++ });
    }
    for (const [c1En, c1Ar, c2En, c2Ar, c3, cov] of group.rows) {
      otherInserts.push({ sectionId: sOther.id, rowType: "data", col1En: c1En, col1Ar: c1Ar, col2En: c2En, col2Ar: c2Ar, col3En: c3, col3Ar: c3, coverage: cov, sortOrder: otherSortOrder++ });
    }
  }
  await db.insert(faMappingRowsTable).values(otherInserts);

  // NCA gaps – sub-sections A (3-col with document)
  const gapARows: [string, string, string, string, string, string][] = [
    ["ECC 1-2-2", "ECC 1-2-2", "Staff cybersecurity roles with full-time Saudi nationals", "شغل وظائف الأمن السيبراني من مواطنين سعوديين متفرغين", "A sovereign requirement with no ISO equivalent. Requires a nationalisation plan and qualification of national personnel.", "متطلب سيادي لا نظير له في ISO. يتطلب خطة توطين وتأهيل كوادر وطنية."],
    ["ECC 4-2-3", "ECC 4-2-3", "Host data within the Kingdom (Data Residency)", "استضافة البيانات داخل المملكة (Data Residency)", "Requires ensuring data is stored and processed within Saudi borders.", "يتطلب ضمان تخزين ومعالجة البيانات داخل الحدود السعودية."],
    ["CCC 4-2", "CCC 4-2", "Cloud data localisation (Data Localization)", "توطين البيانات في السحابة (Data Localization)", "Includes specific requirements for cloud providers regarding data centre locations.", "يشمل متطلبات محددة لمقدمي خدمات السحابة بشأن مواقع مراكز البيانات."],
    ["DCC 3-1/3-2", "DCC 3-1/3-2", "National data localisation and cross-border transfer", "توطين البيانات الوطنية ونقلها عبر الحدود", "Strict restrictions on transferring government and sensitive data outside the Kingdom.", "قيود صارمة على نقل البيانات الحكومية والحساسة خارج المملكة."],
    ["DCC 3-3", "DCC 3-3", "Requirements for sensitive government data", "متطلبات البيانات الحكومية الحساسة", "Additional classification and protection of government data beyond ISO.", "تصنيف وحماية إضافية للبيانات الحكومية تتجاوز ISO."],
    ["OSMACC", "OSMACC", "National personnel requirements in SOC centres", "متطلبات الكوادر الوطنية في مراكز SOC", "Specific nationalisation quotas for technical and managerial positions.", "نسب محددة للتوطين في المناصب الفنية والإدارية."],
  ];
  await db.insert(faMappingRowsTable).values(gapARows.map(([c1En, c1Ar, c2En, c2Ar, c3En, c3Ar], i) => ({
    sectionId: sGapA.id, rowType: "data" as const, col1En: c1En, col1Ar: c1Ar, col2En: c2En, col2Ar: c2Ar, col3En: c3En, col3Ar: c3Ar, sortOrder: i,
  })));

  const gapBRows: [string, string, string, string, string, string][] = [
    ["ECC 2-13-2", "ECC 2-13-2", "Report incidents to the National Authority", "الإبلاغ عن الحوادث للهيئة الوطنية", "Mandatory reporting within defined timeframes (1–72 hours depending on severity).", "إبلاغ إلزامي خلال مدد محددة (1-72 ساعة حسب الخطورة)."],
    ["NCNICC", "NCNICC", "Immediate reporting of critical infrastructure incidents", "الإبلاغ الفوري عن حوادث البنى الحرجة", "Report within one hour for critical incidents.", "إبلاغ خلال ساعة واحدة للحوادث الحرجة."],
    ["NCNICC", "NCNICC", "Participate in national cyber exercises", "المشاركة في التمارين السيبرانية الوطنية", "Mandatory participation in NCA exercises.", "المشاركة الإلزامية في تمارين الهيئة."],
    ["NCNICC", "NCNICC", "Coordination with national agencies", "التنسيق مع الجهات الوطنية", "Coordination mechanisms with NCA and the national CERT.", "آليات تنسيق مع الهيئة وCERT الوطني."],
    ["OSMACC", "OSMACC", "NCA licensing for SOC centres", "ترخيص مراكز SOC من الهيئة", "Obtain official licence to operate managed SOC centres.", "الحصول على ترخيص رسمي لتشغيل مراكز SOC المُدارة."],
    ["OSMACC", "OSMACC", "Report discovered incidents", "الإبلاغ عن الحوادث المكتشفة", "Notify NCA of discovered incidents within a defined timeframe.", "إبلاغ الهيئة عن الحوادث المكتشفة خلال مدة محددة."],
  ];
  await db.insert(faMappingRowsTable).values(gapBRows.map(([c1En, c1Ar, c2En, c2Ar, c3En, c3Ar], i) => ({
    sectionId: sGapB.id, rowType: "data" as const, col1En: c1En, col1Ar: c1Ar, col2En: c2En, col2Ar: c2Ar, col3En: c3En, col3Ar: c3Ar, sortOrder: i,
  })));

  const gapCRows: [string, string, string, string][] = [
    ["OT Protocol Security", "حماية بروتوكولات OT", "Requirements specific to securing protocols such as Modbus, DNP3, OPC UA, BACnet — entirely outside ISO scope.", "متطلبات خاصة بحماية بروتوكولات مثل Modbus, DNP3, OPC UA, BACnet وهي خارج نطاق ISO تماماً."],
    ["Functional Safety Systems (SIS)", "أنظمة السلامة الوظيفية (SIS)", "Secure and segregate Safety Instrumented Systems from control systems.", "حماية أنظمة Safety Instrumented Systems وفصلها عن أنظمة التحكم."],
    ["SCADA/DCS Security", "أمن SCADA/DCS", "Specialised requirements for SCADA and DCS systems not covered by ISO 27001.", "متطلبات متخصصة لأنظمة SCADA وDCS لا تغطيها ISO 27001."],
    ["Industrial DMZ", "DMZ صناعي", "Establish a demilitarised zone between IT and OT networks with defined specifications.", "إنشاء منطقة عازلة بين شبكات IT وOT بمواصفات محددة."],
    ["OT Patch Management", "إدارة التصحيحات لأنظمة OT", "Special patch process for OT systems, differing from IT due to availability requirements.", "عملية خاصة لتصحيحات أنظمة OT تختلف عن IT بسبب متطلبات التوافر."],
    ["Field Device Security", "أمن الأجهزة الميدانية", "Protect field devices such as RTU, PLC, HMI from tampering.", "حماية أجهزة مثل RTU, PLC, HMI من التلاعب."],
  ];
  await db.insert(faMappingRowsTable).values(gapCRows.map(([c1En, c1Ar, c2En, c2Ar], i) => ({
    sectionId: sGapC.id, rowType: "data" as const, col1En: c1En, col1Ar: c1Ar, col2En: c2En, col2Ar: c2Ar, sortOrder: i,
  })));

  const gapDRows: [string, string, string, string][] = [
    ["Container Security", "أمن الحاويات (Containers)", "Requirements specific to Docker, Kubernetes and containerised environment security.", "متطلبات خاصة بأمن Docker, Kubernetes وبيئات containerized."],
    ["Serverless Security", "أمن Serverless", "Defined controls for serverless computing environments.", "ضوابط محددة لبيئات serverless computing."],
    ["Service Provider Levels", "مستويات مقدمي الخدمات", "Classify cloud service providers into levels (Level 1–4) with tiered requirements.", "تصنيف مقدمي خدمات السحابة وفق مستويات (Level 1-4) بمتطلبات متدرجة."],
    ["Multi-tenancy Security", "Multi-tenancy Security", "Specific isolation requirements between tenants in shared cloud environments.", "متطلبات عزل محددة بين المستأجرين في بيئات السحابة المشتركة."],
    ["Cloud Security Posture Management", "Cloud Security Posture Management", "CSPM requirements for continuous cloud security posture monitoring.", "متطلبات CSPM لمراقبة الوضع الأمني المستمر للسحابة."],
  ];
  await db.insert(faMappingRowsTable).values(gapDRows.map(([c1En, c1Ar, c2En, c2Ar], i) => ({
    sectionId: sGapD.id, rowType: "data" as const, col1En: c1En, col1Ar: c1Ar, col2En: c2En, col2Ar: c2Ar, sortOrder: i,
  })));

  const gapERows: [string, string, string, string][] = [
    ["System Sensitivity Classification", "تصنيف حساسية الأنظمة", "NCA-specific classification methodology that exceeds ISO classification.", "منهجية تصنيف خاصة بـ NCA تتجاوز تصنيف ISO."],
    ["Air-gap for High-Sensitivity Systems", "Air-gap للأنظمة عالية الحساسية", "Full physical isolation requirements for specific systems.", "متطلبات فصل فيزيائي كامل لأنظمة محددة."],
    ["NCA Assessment", "تقييم من الهيئة", "Critical systems must undergo direct assessment by NCA.", "خضوع الأنظمة الحساسة لتقييم مباشر من الهيئة."],
  ];
  await db.insert(faMappingRowsTable).values(gapERows.map(([c1En, c1Ar, c2En, c2Ar], i) => ({
    sectionId: sGapE.id, rowType: "data" as const, col1En: c1En, col1Ar: c1Ar, col2En: c2En, col2Ar: c2Ar, sortOrder: i,
  })));

  // ISO gaps rows (3-col)
  const isoGapRows: [string, string, string, string][] = [
    ["A.5.3",  "Segregation of duties", "Implicitly embedded in NCA but not as a standalone control", "مُضمّن ضمنياً في NCA لكن ليس كضابط مستقل بذاته"],
    ["A.5.4",  "Management responsibilities", "Implicitly covered in NCA governance but without a dedicated control", "مغطى ضمنياً في حوكمة NCA لكن بدون ضابط مخصص"],
    ["A.5.5",  "Contact with authorities", "NCA focuses on NCA reporting only; does not cover contact with other authorities", "NCA يركز على الإبلاغ للهيئة فقط، لا يغطي التواصل مع جهات أخرى"],
    ["A.5.6",  "Contact with special interest groups", "Not explicitly mentioned in NCA documents", "غير مذكور صراحة في وثائق NCA"],
    ["A.5.10", "Acceptable use of information and other associated assets", "Implicitly covered but not as a standalone control", "مغطى ضمنياً لكن ليس كضابط مستقل"],
    ["A.5.11", "Return of assets", "Not explicitly mentioned – partially covered in HR", "غير مذكور صراحة - مغطى جزئياً في HR"],
    ["A.5.27", "Learning from information security incidents", "Implicitly referenced in incident management but not as a standalone control", "مُشار إليه ضمنياً في إدارة الحوادث لكن ليس كضابط مستقل"],
    ["A.5.28", "Collection of evidence", "Not explicitly mentioned in NCA as a standalone control", "غير مذكور صراحة في NCA كضابط مستقل"],
    ["A.5.33", "Protection of records", "Partially covered in DCC but not to the ISO standard", "مغطى جزئياً في DCC لكن ليس بالتحديد ISO"],
    ["A.7.5",  "Protecting against physical and environmental threats", "Mentioned implicitly but not with the detail ISO provides", "مذكور ضمنياً لكن ليس بالتفصيل الذي يقدمه ISO"],
    ["A.8.17", "Clock synchronization", "Not explicitly mentioned as a standalone control in NCA", "غير مذكور صراحة كضابط مستقل في NCA"],
    ["A.8.23", "Web filtering", "Implicitly covered in network security but not as a dedicated control", "مغطى ضمنياً في أمن الشبكات لكن ليس كضابط مخصص"],
  ];
  await db.insert(faMappingRowsTable).values(isoGapRows.map(([c1, c2En, c3En, c3Ar], i) => ({
    sectionId: s5.id, rowType: "data" as const,
    col1En: c1, col1Ar: c1, col2En: c2En, col2Ar: c2En, col3En: c3En, col3Ar: c3Ar, sortOrder: i,
  })));

  // Appendix A.5 rows
  const appA5: [string, string, string, string][] = [
    ["A.5.1",  "Policies for information security",                                  "ECC 1-1, 1-3 | CCC 1-3 | DCC 1-1 | OTCC | CSCC | TCC", "full"],
    ["A.5.2",  "Information security roles and responsibilities",                    "ECC 1-2, 1-4 | CCC 1-2 | DCC 1-2", "full"],
    ["A.5.3",  "Segregation of duties",                                             "ECC 1-2-1 (implicitly)", "implicit"],
    ["A.5.4",  "Management responsibilities",                                       "ECC 1-2-3 (oversight committee)", "implicit"],
    ["A.5.5",  "Contact with authorities",                                          "ECC 2-13-2, NCNICC (NCA reporting)", "partial"],
    ["A.5.6",  "Contact with special interest groups",                              "-", "gap"],
    ["A.5.7",  "Threat intelligence",                                               "ECC 2-13-3", "full"],
    ["A.5.8",  "Information security in project management",                        "ECC 1-6", "full"],
    ["A.5.9",  "Inventory of information and other associated assets",              "ECC 2-1 | CCC 2-1 | OTCC", "full"],
    ["A.5.10", "Acceptable use of information and associated assets",               "ECC 1-3 (implicitly)", "implicit"],
    ["A.5.11", "Return of assets",                                                  "ECC 1-9-3 (implicitly)", "implicit"],
    ["A.5.12", "Classification of information",                                     "ECC 2-7-1 | DCC 1-1, 2-1 | CSCC", "full"],
    ["A.5.13", "Labelling of information",                                          "DCC 1-1", "full"],
    ["A.5.14", "Information transfer",                                              "DCC 2-4 | ECC 2-8", "full"],
    ["A.5.15", "Access control",                                                    "ECC 2-2 | CCC 2-2 | OTCC | CSCC", "full"],
    ["A.5.16", "Identity management",                                               "ECC 2-2-2", "full"],
    ["A.5.17", "Authentication information",                                        "ECC 2-2-4 (MFA)", "full"],
    ["A.5.18", "Access rights",                                                     "ECC 2-2-5", "full"],
    ["A.5.19", "Information security in supplier relationships",                    "ECC 4-1 | CCC 4-3", "full"],
    ["A.5.20", "Addressing information security within supplier agreements",         "ECC 4-1-2", "full"],
    ["A.5.21", "Managing information security in the ICT supply chain",             "ECC 4-1", "full"],
    ["A.5.22", "Monitoring, review and change management of supplier services",     "ECC 4-1-3 | CCC 4-3", "full"],
    ["A.5.23", "Information security for use of cloud services",                   "ECC 4-2 | CCC (full)", "full"],
    ["A.5.24", "Information security incident management planning and preparation","ECC 2-13-1 | OSMACC", "full"],
    ["A.5.25", "Assessment and decision on information security events",            "ECC 2-13-1", "full"],
    ["A.5.26", "Response to information security incidents",                       "ECC 2-13-1 | NCNICC", "full"],
    ["A.5.27", "Learning from information security incidents",                     "-", "gap"],
    ["A.5.28", "Collection of evidence",                                           "-", "gap"],
    ["A.5.29", "Information security during disruption",                           "ECC 3-1 | NCNICC", "full"],
    ["A.5.30", "ICT readiness for business continuity",                            "ECC 3-1", "full"],
    ["A.5.31", "Legal, statutory, regulatory and contractual requirements",        "ECC 1-7", "full"],
    ["A.5.32", "Intellectual property rights",                                     "ECC 1-7 (implicitly)", "implicit"],
    ["A.5.33", "Protection of records",                                            "DCC (implicitly)", "implicit"],
    ["A.5.34", "Privacy and protection of PII",                                    "DCC 2-7 | PDPL compliance", "partial"],
    ["A.5.35", "Independent review of information security",                       "ECC 1-8", "full"],
    ["A.5.36", "Compliance with policies, rules and standards for info security",  "ECC 1-3-2, 1-7", "full"],
    ["A.5.37", "Documented operating procedures",                                  "ECC 1-3", "full"],
  ];
  await db.insert(faMappingRowsTable).values(appA5.map(([c1, c2En, c3, cov], i) => ({
    sectionId: sAppA5.id, rowType: "data" as const,
    col1En: c1, col1Ar: c1, col2En: c2En, col2Ar: c2En, col3En: c3, col3Ar: c3,
    coverage: cov, sortOrder: i,
  })));

  const appA6: [string, string, string, string][] = [
    ["A.6.1", "Screening", "ECC 1-9-1", "full"],
    ["A.6.2", "Terms and conditions of employment", "ECC 1-9-2", "full"],
    ["A.6.3", "Information security awareness, education and training", "ECC 1-10", "full"],
    ["A.6.4", "Disciplinary process", "ECC 1-9-4", "full"],
    ["A.6.5", "Responsibilities after termination or change of employment", "ECC 1-9-3", "full"],
    ["A.6.6", "Confidentiality or non-disclosure agreements", "ECC 1-9-2", "full"],
    ["A.6.7", "Remote working", "TCC (full)", "full"],
    ["A.6.8", "Information security event reporting", "ECC 2-13 | OSMACC", "full"],
  ];
  await db.insert(faMappingRowsTable).values(appA6.map(([c1, c2En, c3, cov], i) => ({
    sectionId: sAppA6.id, rowType: "data" as const,
    col1En: c1, col1Ar: c1, col2En: c2En, col2Ar: c2En, col3En: c3, col3Ar: c3,
    coverage: cov, sortOrder: i,
  })));

  const appA7: [string, string, string, string][] = [
    ["A.7.1",  "Physical security perimeters", "ECC 2-14", "full"],
    ["A.7.2",  "Physical entry", "ECC 2-14", "full"],
    ["A.7.3",  "Securing offices, rooms and facilities", "ECC 2-14", "full"],
    ["A.7.4",  "Physical security monitoring", "ECC 2-14", "full"],
    ["A.7.5",  "Protecting against physical and environmental threats", "ECC 2-14 (implicitly)", "implicit"],
    ["A.7.6",  "Working in secure areas", "ECC 2-14 | CSCC", "full"],
    ["A.7.7",  "Clear desk and clear screen", "ECC 1-3 (implicitly)", "implicit"],
    ["A.7.8",  "Equipment siting and protection", "ECC 2-14", "full"],
    ["A.7.9",  "Security of assets off-premises", "ECC 2-6 | TCC", "full"],
    ["A.7.10", "Storage media", "ECC 2-7, DCC 2-5", "full"],
    ["A.7.11", "Supporting utilities", "ECC 2-14", "implicit"],
    ["A.7.12", "Cabling security", "ECC 2-14", "implicit"],
    ["A.7.13", "Equipment maintenance", "ECC 2-14 | OTCC", "full"],
    ["A.7.14", "Secure disposal or re-use of equipment", "ECC 2-7-3 | DCC 2-5", "full"],
  ];
  await db.insert(faMappingRowsTable).values(appA7.map(([c1, c2En, c3, cov], i) => ({
    sectionId: sAppA7.id, rowType: "data" as const,
    col1En: c1, col1Ar: c1, col2En: c2En, col2Ar: c2En, col3En: c3, col3Ar: c3,
    coverage: cov, sortOrder: i,
  })));

  const appA8: [string, string, string, string][] = [
    ["A.8.1",  "User endpoint devices", "ECC 2-6 | TCC", "full"],
    ["A.8.2",  "Privileged access rights", "ECC 2-2-3", "full"],
    ["A.8.3",  "Information access restriction", "ECC 2-2 | DCC", "full"],
    ["A.8.4",  "Access to source code", "ECC 1-6-3 (implicitly)", "implicit"],
    ["A.8.5",  "Secure authentication", "ECC 2-2-4 | CCC 2-2 | TCC", "full"],
    ["A.8.6",  "Capacity management", "ECC 3-1 (implicitly)", "implicit"],
    ["A.8.7",  "Protection against malware", "ECC 2-3-3", "full"],
    ["A.8.8",  "Management of technical vulnerabilities", "ECC 2-10", "full"],
    ["A.8.9",  "Configuration management", "ECC 2-3-1", "full"],
    ["A.8.10", "Information deletion", "ECC 2-7-3 | DCC 2-5", "full"],
    ["A.8.11", "Data masking", "DCC 2-3, 2-7", "full"],
    ["A.8.12", "Data leakage prevention", "ECC 2-7-2 | DCC 2-6", "full"],
    ["A.8.13", "Information backup", "ECC 2-9", "full"],
    ["A.8.14", "Redundancy of information processing facilities", "ECC 3-1", "full"],
    ["A.8.15", "Logging", "ECC 2-12-1 | CCC 2-7 | OSMACC", "full"],
    ["A.8.16", "Monitoring activities", "ECC 2-12-2 | OSMACC", "full"],
    ["A.8.17", "Clock synchronization", "-", "gap"],
    ["A.8.18", "Use of privileged utility programs", "ECC 2-2-3 (implicitly)", "implicit"],
    ["A.8.19", "Installation of software on operational systems", "ECC 2-3-4", "full"],
    ["A.8.20", "Networks security", "ECC 2-5 | CCC 2-4 | OTCC", "full"],
    ["A.8.21", "Security of network services", "ECC 2-5", "full"],
    ["A.8.22", "Segregation of networks", "ECC 2-5-1 | CCC 2-4 | OTCC", "full"],
    ["A.8.23", "Web filtering", "ECC 2-5 (implicitly)", "implicit"],
    ["A.8.24", "Use of cryptography", "ECC 2-8 | CCC 2-5 | DCC 2-2", "full"],
    ["A.8.25", "Secure development life cycle", "ECC 1-6-3", "full"],
    ["A.8.26", "Application security requirements", "ECC 1-6-3, 2-15 | CCC 4-1", "full"],
    ["A.8.27", "Secure system architecture and engineering principles", "ECC 1-6, 2-3", "full"],
    ["A.8.28", "Secure coding", "ECC 1-6-3-1", "full"],
    ["A.8.29", "Security testing in development and acceptance", "ECC 1-6-3-3", "full"],
    ["A.8.30", "Outsourced development", "ECC 4-1", "full"],
    ["A.8.31", "Separation of development, test and production environments", "ECC 1-6 (implicitly)", "implicit"],
    ["A.8.32", "Change management", "ECC 2-3-4", "full"],
    ["A.8.33", "Test information", "DCC 2-3 (implicitly)", "implicit"],
    ["A.8.34", "Protection of information systems during audit testing", "ECC 2-11", "full"],
  ];
  await db.insert(faMappingRowsTable).values(appA8.map(([c1, c2En, c3, cov], i) => ({
    sectionId: sAppA8.id, rowType: "data" as const,
    col1En: c1, col1Ar: c1, col2En: c2En, col2Ar: c2En, col3En: c3, col3Ar: c3,
    coverage: cov, sortOrder: i,
  })));

  // Roadmap steps
  const steps = [
    {
      numEn: "1", numAr: "١",
      titleEn: "Detailed Gap Analysis (Months 1–2)",
      titleAr: "تحليل الفجوات التفصيلي (شهر ١-٢)",
      bulletsEn: ["Identify NCA documents applicable to the organisation (ECC is mandatory; others depend on sector)", "Compare currently implemented controls against detailed NCA requirements", "Identify gaps and assess the level of effort required for each", "Produce a gap analysis report and present it to senior management"],
      bulletsAr: ["تحديد وثائق NCA المطبقة على المنظمة (ECC إلزامي، والباقي حسب القطاع)", "مقارنة الضوابط المطبقة حالياً مع متطلبات NCA التفصيلية", "تحديد الفجوات وتقييم مستوى الجهد المطلوب لكل فجوة", "إعداد تقرير تحليل الفجوات ورفعه للإدارة العليا"],
    },
    {
      numEn: "2", numAr: "٢",
      titleEn: "Governance and Regulatory Requirements (Months 2–4)",
      titleAr: "الحوكمة والمتطلبات التنظيمية (شهر ٢-٤)",
      bulletsEn: ["**Establish an independent cybersecurity department** (separate from IT) if not already in place", "Appoint a cybersecurity oversight committee linked to senior management", "Develop a dedicated cybersecurity strategy (not merely an information security policy)", "Review roles and responsibilities to align with the NCA structure"],
      bulletsAr: ["**إنشاء إدارة مستقلة للأمن السيبراني** (منفصلة عن IT) إذا لم تكن موجودة", "تعيين لجنة إشرافية للأمن السيبراني مرتبطة بالإدارة العليا", "إعداد إستراتيجية أمن سيبراني مستقلة (ليس فقط سياسة أمن معلومات)", "مراجعة الأدوار والمسؤوليات لتتوافق مع هيكلية NCA"],
    },
    {
      numEn: "3", numAr: "٣",
      titleEn: "Nationalisation and National Personnel (Months 3–8)",
      titleAr: "التوطين والكوادر الوطنية (شهر ٣-٨)",
      bulletsEn: ["Develop a plan to staff cybersecurity roles with Saudi nationals", "Attract and develop national talent", "Deliver specialist training programmes (GIAC, OSCP, CISSP, etc.)", "Comply with nationalisation quotas required by each document"],
      bulletsAr: ["وضع خطة لتوطين وظائف الأمن السيبراني بكوادر سعودية", "استقطاب وتأهيل الكفاءات الوطنية", "برامج تدريب متخصصة (GIAC, OSCP, CISSP, etc.)", "الالتزام بنسب التوطين المطلوبة حسب كل وثيقة"],
    },
    {
      numEn: "4", numAr: "٤",
      titleEn: "Additional Policies and Procedures (Months 4–6)",
      titleAr: "السياسات والإجراءات الإضافية (شهر ٤-٦)",
      bulletsEn: ["Develop an incident reporting policy to NCA (with defined SLAs)", "Data localisation and in-Kingdom hosting policy", "Cloud security policy in accordance with CCC requirements", "Data security policy in accordance with DCC requirements", "Update third-party policies to incorporate NCA requirements"],
      bulletsAr: ["إعداد سياسة الإبلاغ عن الحوادث للهيئة (مع SLAs محددة)", "سياسة توطين البيانات واستضافتها داخل المملكة", "سياسة الحوسبة السحابية وفق متطلبات CCC", "سياسة أمن البيانات وفق متطلبات DCC", "تحديث سياسات الأطراف الخارجية لتشمل متطلبات NCA"],
    },
    {
      numEn: "5", numAr: "٥",
      titleEn: "Technical Implementation (Months 5–10)",
      titleAr: "التنفيذ التقني (شهر ٥-١٠)",
      bulletsEn: ["Implement email security controls (SPF, DKIM, DMARC) if not already in place", "Enhance SOC capabilities (if existing) or contract a licensed SOC centre", "Deploy advanced DLP controls per DCC", "Ensure data is hosted within the Kingdom", "Apply cloud security controls if cloud services are used", "Apply OT/ICS controls where applicable (OTCC)"],
      bulletsAr: ["تطبيق ضوابط حماية البريد الإلكتروني (SPF, DKIM, DMARC) إن لم تكن مطبقة", "تعزيز قدرات SOC (إن وُجد) أو التعاقد مع مركز SOC مرخص", "تطبيق ضوابط DLP متقدمة وفق DCC", "ضمان استضافة البيانات داخل المملكة", "تطبيق ضوابط أمن الحوسبة السحابية إن كانت تُستخدم", "تطبيق ضوابط OT/ICS إن كانت منطبقة (OTCC)"],
    },
    {
      numEn: "6", numAr: "٦",
      titleEn: "Reporting and Coordination Mechanisms (Months 6–8)",
      titleAr: "آليات الإبلاغ والتنسيق (شهر ٦-٨)",
      bulletsEn: ["Establish an immediate incident reporting mechanism to NCA", "Register on the NCA's incident reporting platform", "Identify the coordination team with NCA and the national CERT", "Prepare reporting templates and procedures"],
      bulletsAr: ["إنشاء آلية إبلاغ فوري عن الحوادث للهيئة", "التسجيل في منصة الهيئة للإبلاغ عن الحوادث", "تحديد فريق التنسيق مع الهيئة وCERT الوطني", "إعداد قوالب وإجراءات الإبلاغ"],
    },
    {
      numEn: "7", numAr: "٧",
      titleEn: "Assessment and Testing (Months 9–11)",
      titleAr: "التقييم والاختبار (شهر ٩-١١)",
      bulletsEn: ["Conduct a self-assessment using the NCA tool (ECC Assessment Tool)", "Comprehensive penetration testing", "Independent internal compliance review", "Address remaining observations and gaps"],
      bulletsAr: ["إجراء تقييم ذاتي باستخدام أداة الهيئة (ECC Assessment Tool)", "اختبارات اختراق شاملة", "مراجعة داخلية مستقلة للامتثال", "معالجة الملاحظات والفجوات المتبقية"],
    },
    {
      numEn: "8", numAr: "٨",
      titleEn: "Readiness for NCA Assessment (Months 11–12)",
      titleAr: "الاستعداد لتقييم الهيئة (شهر ١١-١٢)",
      bulletsEn: ["Comprehensive final review of all controls", "Prepare documentation and evidence for the NCA field assessment", "Prepare to participate in national cyber exercises", "Establish a continuous and periodic compliance programme"],
      bulletsAr: ["مراجعة نهائية شاملة لجميع الضوابط", "إعداد الوثائق والأدلة لتقييم الهيئة الميداني", "الاستعداد للمشاركة في التمارين السيبرانية الوطنية", "إنشاء برنامج امتثال مستمر ودوري"],
    },
  ];

  await db.insert(faRoadmapStepsTable).values(steps.map((s, i) => ({
    sectionId: s6.id,
    stepNumEn: s.numEn, stepNumAr: s.numAr,
    titleEn: s.titleEn, titleAr: s.titleAr,
    bulletsEn: s.bulletsEn, bulletsAr: s.bulletsAr,
    sortOrder: i,
  })));
}

export default router;
