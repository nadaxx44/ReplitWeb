import { Router } from "express";
import { db } from "@workspace/db";
import {
  homepageVideosTable, type InsertHomepageVideo,
  hubContentTable, type InsertHubContent,
} from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { eq, asc, ilike, and, or } from "drizzle-orm";

const router = Router();

// ── Seed: Homepage Videos ─────────────────────────────────────────────────────
const SEED_HOMEPAGE_VIDEOS: Omit<InsertHomepageVideo, "sortOrder" | "isPublished">[] = [
  {
    titleEn: "Introduction to Cybersecurity Awareness",
    titleAr: "مقدمة في التوعية بالأمن السيبراني",
    descEn: "A beginner-friendly overview of why cybersecurity awareness matters and what every employee should know to stay protected.",
    descAr: "نظرة عامة للمبتدئين حول أهمية التوعية بالأمن السيبراني وما يجب على كل موظف معرفته للبقاء محميًا.",
    img: "video-thumb-1.png",
    sourceType: "upload",
    videoUrl: "",
    duration: "3:24",
    tags: ["Beginner", "Awareness"],
    tagsAr: ["للمبتدئين", "توعية"],
    language: "both",
  },
  {
    titleEn: "How Phishing Attacks Work",
    titleAr: "كيف تعمل هجمات التصيّد الاحتيالي",
    descEn: "A visual walkthrough of a real phishing attack — from the attacker's perspective. Understand how they craft convincing lures and how you can spot them.",
    descAr: "جولة مرئية في هجوم تصيّد احتيالي حقيقي — من منظور المهاجم. افهم كيف يصنعون الطُّعم المقنع وكيف يمكنك اكتشافه.",
    img: "video-thumb-2.png",
    sourceType: "upload",
    videoUrl: "",
    duration: "4:10",
    tags: ["Phishing", "Email Threats"],
    tagsAr: ["تصيّد احتيالي", "تهديدات البريد"],
    language: "both",
  },
  {
    titleEn: "Password Security & MFA",
    titleAr: "أمن كلمات المرور والمصادقة متعددة العوامل",
    descEn: "Everything you need to know about creating strong passwords and enabling multi-factor authentication on your most critical accounts.",
    descAr: "كل ما تحتاج معرفته حول إنشاء كلمات مرور قوية وتفعيل المصادقة متعددة العوامل على أهم حساباتك.",
    img: "poster-password.png",
    sourceType: "upload",
    videoUrl: "",
    duration: "5:05",
    tags: ["Passwords", "MFA"],
    tagsAr: ["كلمات المرور", "المصادقة"],
    language: "both",
  },
  {
    titleEn: "Secure Remote Work Practices",
    titleAr: "ممارسات العمل عن بُعد الآمن",
    descEn: "Practical guidance for maintaining security while working from home — covering VPN usage, secure Wi-Fi, and protecting sensitive data outside the office.",
    descAr: "إرشادات عملية للحفاظ على الأمن أثناء العمل من المنزل — تشمل استخدام VPN وتأمين Wi-Fi وحماية البيانات الحساسة.",
    img: "poster-device.png",
    sourceType: "upload",
    videoUrl: "",
    duration: "6:20",
    tags: ["Remote Work", "Best Practices"],
    tagsAr: ["العمل عن بُعد", "أفضل الممارسات"],
    language: "both",
  },
];

// ── Seed: Knowledge Hub Content ───────────────────────────────────────────────
const SEED_HUB_CONTENT: Omit<InsertHubContent, "sortOrder" | "isPublished">[] = [
  {
    titleEn: "NCA ECC: Understanding Saudi Arabia's Core Cybersecurity Framework",
    titleAr: "ضوابط ECC: فهم الإطار الأساسي للأمن السيبراني في المملكة",
    descEn: "A deep dive into the NCA Essential Cybersecurity Controls — who they apply to, what they cover, and how to achieve compliance.",
    descAr: "تعمق في الضوابط الأساسية للأمن السيبراني — من ينطبق عليها، وما تشمله، وكيفية تحقيق الامتثال.",
    contentType: "article",
    sourceType: "internal",
    url: "",
    img: "article-1.png",
    bodyEn: "The Essential Cybersecurity Controls (ECC-1:2018) issued by the National Cybersecurity Authority (NCA) are the primary cybersecurity regulatory framework for government entities and critical national infrastructure in Saudi Arabia.\n\nScope & Applicability:\nECC applies to all government entities, semi-government entities, and organizations forming part of the critical national infrastructure operating in Saudi Arabia.\n\nFive Control Domains:\n1. Cybersecurity Governance — policies, roles, responsibilities, and oversight\n2. Cybersecurity Defense — technical and procedural controls for protecting systems\n3. Cybersecurity Resilience — business continuity and disaster recovery capabilities\n4. Third-Party Cybersecurity — vendor and partner risk management\n5. Industrial Control Systems — protecting OT and SCADA environments\n\nCompliance Approach:\n• Conduct a gap assessment against the 114 main controls\n• Prioritize controls based on risk level and operational impact\n• Document policies, procedures, and implementation evidence\n• Prepare for NCA audits with comprehensive compliance records",
    bodyAr: "الضوابط الأساسية للأمن السيبراني (ECC-1:2018) الصادرة عن هيئة الأمن السيبراني الوطنية هي الإطار التنظيمي الأساسي للأمن السيبراني للجهات الحكومية والبنية التحتية الحيوية في المملكة العربية السعودية.",
    category: "compliance",
    tags: ["NCA", "ECC", "Compliance", "Framework"],
    tagsAr: ["هيئة الأمن السيبراني", "ECC", "الامتثال"],
    audience: "grc",
    language: "both",
    isFeatured: true,
    readTime: "8",
    duration: "",
  },
  {
    titleEn: "Building a Cybersecurity Culture: From Policy to Practice",
    titleAr: "بناء ثقافة الأمن السيبراني: من السياسة إلى التطبيق",
    descEn: "Practical strategies for embedding cybersecurity awareness into your organization's DNA — beyond compliance checklists.",
    descAr: "استراتيجيات عملية لترسيخ ثقافة الأمن السيبراني في مؤسستك — تتجاوز قوائم الامتثال إلى التطبيق الفعلي.",
    contentType: "article",
    sourceType: "internal",
    url: "",
    img: "article-2.png",
    bodyEn: "Cybersecurity culture is not a one-time training exercise — it is an ongoing organizational commitment that permeates hiring, onboarding, daily operations, and leadership behavior.\n\nKey Pillars of Security Culture:\n1. Leadership Commitment — security must be visible from the top\n2. Continuous Awareness — regular training, phishing simulations, and updates\n3. Clear Policies — simple, accessible, and enforced security policies\n4. Incident Learning — treat near-misses as learning opportunities, not failures\n5. Positive Reinforcement — reward secure behaviors, not just penalize violations",
    bodyAr: "ثقافة الأمن السيبراني ليست تدريبًا لمرة واحدة — بل هي التزام تنظيمي مستمر يتخلل التوظيف والتأهيل والعمليات اليومية وسلوك القيادة.",
    category: "awareness",
    tags: ["Awareness", "Culture", "Training", "Employees"],
    tagsAr: ["التوعية", "الثقافة", "التدريب", "الموظفين"],
    audience: "management",
    language: "both",
    isFeatured: true,
    readTime: "6",
    duration: "",
  },
  {
    titleEn: "Introduction to Cybersecurity Awareness",
    titleAr: "مقدمة في التوعية بالأمن السيبراني",
    descEn: "A beginner-friendly overview of why cybersecurity awareness matters for every employee.",
    descAr: "نظرة عامة للمبتدئين حول أهمية التوعية بالأمن السيبراني لكل موظف.",
    contentType: "video",
    sourceType: "upload",
    url: "",
    img: "video-thumb-1.png",
    bodyEn: "",
    bodyAr: "",
    category: "awareness",
    tags: ["Beginner", "Awareness", "Video"],
    tagsAr: ["للمبتدئين", "توعية", "فيديو"],
    audience: "general",
    language: "both",
    isFeatured: false,
    readTime: "",
    duration: "3:24",
  },
  {
    titleEn: "How Phishing Attacks Work",
    titleAr: "كيف تعمل هجمات التصيّد الاحتيالي",
    descEn: "A visual walkthrough of a real phishing attack — from the attacker's perspective.",
    descAr: "جولة مرئية في هجوم تصيّد احتيالي حقيقي — من منظور المهاجم.",
    contentType: "video",
    sourceType: "upload",
    url: "",
    img: "video-thumb-2.png",
    bodyEn: "",
    bodyAr: "",
    category: "phishing",
    tags: ["Phishing", "Email Threats", "Video"],
    tagsAr: ["تصيّد احتيالي", "تهديدات البريد", "فيديو"],
    audience: "employees",
    language: "both",
    isFeatured: false,
    readTime: "",
    duration: "4:10",
  },
  {
    titleEn: "NCA ECC Compliance Guide (PDF)",
    titleAr: "دليل الامتثال لـ ECC (PDF)",
    descEn: "An overview of Saudi Arabia's NCA ECC framework — what it covers, who it applies to, and how to achieve compliance.",
    descAr: "نظرة عامة على إطار ECC للهيئة الوطنية — ما الذي يشمله، ومن ينطبق عليه، وكيفية تحقيق الامتثال.",
    contentType: "pdf",
    sourceType: "upload",
    url: "",
    img: "compliance-nca.png",
    bodyEn: "",
    bodyAr: "",
    category: "compliance",
    tags: ["NCA", "ECC", "PDF", "Framework"],
    tagsAr: ["هيئة الأمن السيبراني", "ECC", "PDF"],
    audience: "grc",
    language: "both",
    isFeatured: false,
    readTime: "",
    duration: "",
  },
  {
    titleEn: "ISO 27001 ISMS Guide (PDF)",
    titleAr: "دليل نظام إدارة أمن المعلومات ISO 27001 (PDF)",
    descEn: "ISO 27001 is the global gold standard for Information Security Management Systems. Understand the basics and what certification means for your organization.",
    descAr: "إيزو 27001 هو المعيار الدولي الذهبي لأنظمة إدارة أمن المعلومات. تعرّف على الأساسيات وما تعنيه الشهادة.",
    contentType: "pdf",
    sourceType: "upload",
    url: "",
    img: "compliance-iso.png",
    bodyEn: "",
    bodyAr: "",
    category: "iso 27001",
    tags: ["ISO 27001", "ISMS", "PDF", "International"],
    tagsAr: ["إيزو 27001", "ISMS", "PDF"],
    audience: "grc",
    language: "both",
    isFeatured: false,
    readTime: "",
    duration: "",
  },
  {
    titleEn: "Password Security & MFA",
    titleAr: "أمن كلمات المرور والمصادقة متعددة العوامل",
    descEn: "Everything you need to know about creating strong passwords and enabling multi-factor authentication.",
    descAr: "كل ما تحتاج معرفته حول إنشاء كلمات مرور قوية وتفعيل المصادقة متعددة العوامل.",
    contentType: "guide",
    sourceType: "internal",
    url: "",
    img: "poster-password.png",
    bodyEn: "Strong passwords and multi-factor authentication (MFA) are your first and most important lines of defense.\n\nPassword Best Practices:\n• Use at least 12 characters\n• Mix uppercase, lowercase, numbers, and symbols\n• Never reuse passwords across sites\n• Use a password manager\n• Change passwords immediately if a breach is suspected\n\nMFA Setup:\n• Enable MFA on all critical accounts (email, banking, work tools)\n• Prefer authenticator apps over SMS for higher security\n• Backup codes should be stored securely offline",
    bodyAr: "كلمات المرور القوية والمصادقة متعددة العوامل هي خطوط دفاعك الأولى والأهم.",
    category: "password security",
    tags: ["Passwords", "MFA", "Best Practices", "Guide"],
    tagsAr: ["كلمات المرور", "المصادقة", "أفضل الممارسات"],
    audience: "general",
    language: "both",
    isFeatured: false,
    readTime: "4",
    duration: "",
  },
  {
    titleEn: "Cybersecurity Risk Assessment Fundamentals",
    titleAr: "أساسيات تقييم مخاطر الأمن السيبراني",
    descEn: "A practical guide to conducting your first cybersecurity risk assessment — identifying assets, threats, and vulnerabilities.",
    descAr: "دليل عملي لإجراء أول تقييم للمخاطر السيبرانية — تحديد الأصول والتهديدات والثغرات.",
    contentType: "guide",
    sourceType: "internal",
    url: "",
    img: "compliance-nca.png",
    bodyEn: "A cybersecurity risk assessment helps organizations identify what could go wrong, how likely it is, and what the impact would be — enabling informed decisions about where to invest in security controls.\n\nFive Steps:\n1. Asset Inventory — list all systems, data, and processes\n2. Threat Identification — what could harm your assets?\n3. Vulnerability Assessment — what weaknesses exist?\n4. Risk Analysis — likelihood × impact for each threat-vulnerability pair\n5. Risk Treatment — accept, mitigate, transfer, or avoid each risk",
    bodyAr: "يساعد تقييم مخاطر الأمن السيبراني المنظمات على تحديد ما قد يحدث خطأ، ومدى احتماليته، وما سيكون تأثيره.",
    category: "compliance",
    tags: ["Risk Assessment", "GRC", "Guide", "Compliance"],
    tagsAr: ["تقييم المخاطر", "الحوكمة", "دليل", "الامتثال"],
    audience: "grc",
    language: "both",
    isFeatured: false,
    readTime: "5",
    duration: "",
  },
];

// ── Seed helper ───────────────────────────────────────────────────────────────
async function seedHomepageVideos() {
  const existing = await db.select().from(homepageVideosTable);
  if (existing.length > 0) return;
  for (let i = 0; i < SEED_HOMEPAGE_VIDEOS.length; i++) {
    await db.insert(homepageVideosTable).values({
      ...SEED_HOMEPAGE_VIDEOS[i],
      sortOrder: i,
      isPublished: true,
    });
  }
}

async function seedHubContent() {
  const existing = await db.select().from(hubContentTable);
  if (existing.length > 0) return;
  for (let i = 0; i < SEED_HUB_CONTENT.length; i++) {
    await db.insert(hubContentTable).values({
      ...SEED_HUB_CONTENT[i],
      sortOrder: i,
      isPublished: true,
    });
  }
}

// ══════════════════════════════════════════════════════════════════════════════
// Homepage Videos — Public
// ══════════════════════════════════════════════════════════════════════════════

router.get("/hub/videos", async (_req, res) => {
  try {
    await seedHomepageVideos();
    const rows = await db
      .select()
      .from(homepageVideosTable)
      .where(eq(homepageVideosTable.isPublished, true))
      .orderBy(asc(homepageVideosTable.sortOrder));
    res.json(rows);
  } catch (err) {
    console.error("GET /hub/videos error", err);
    res.status(500).json({ error: "Failed to fetch homepage videos" });
  }
});

// ── Admin: Homepage Videos CRUD ───────────────────────────────────────────────

router.get("/hub/admin/videos", requireAdmin, async (_req, res) => {
  try {
    await seedHomepageVideos();
    const rows = await db.select().from(homepageVideosTable).orderBy(asc(homepageVideosTable.sortOrder));
    res.json(rows);
  } catch (err) {
    console.error("GET /hub/admin/videos error", err);
    res.status(500).json({ error: "Failed to fetch homepage videos" });
  }
});

router.post("/hub/admin/videos", requireAdmin, async (req, res) => {
  try {
    const count = await db.$count(homepageVideosTable);
    const [created] = await db.insert(homepageVideosTable).values({
      ...req.body,
      sortOrder: req.body.sortOrder ?? count,
    }).returning();
    res.json(created);
  } catch (err) {
    console.error("POST /hub/admin/videos error", err);
    res.status(500).json({ error: "Failed to create video" });
  }
});

router.put("/hub/admin/videos/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [updated] = await db
      .update(homepageVideosTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(homepageVideosTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Video not found" });
    res.json(updated);
  } catch (err) {
    console.error("PUT /hub/admin/videos/:id error", err);
    res.status(500).json({ error: "Failed to update video" });
  }
});

router.delete("/hub/admin/videos/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(homepageVideosTable).where(eq(homepageVideosTable.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /hub/admin/videos/:id error", err);
    res.status(500).json({ error: "Failed to delete video" });
  }
});

router.patch("/hub/admin/videos/:id/reorder", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { sortOrder } = req.body as { sortOrder: number };
    const [updated] = await db
      .update(homepageVideosTable)
      .set({ sortOrder, updatedAt: new Date() })
      .where(eq(homepageVideosTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    console.error("PATCH /hub/admin/videos/:id/reorder error", err);
    res.status(500).json({ error: "Failed to reorder video" });
  }
});

router.patch("/hub/admin/videos/:id/publish", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { isPublished } = req.body as { isPublished: boolean };
    const [updated] = await db
      .update(homepageVideosTable)
      .set({ isPublished, updatedAt: new Date() })
      .where(eq(homepageVideosTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    console.error("PATCH /hub/admin/videos/:id/publish error", err);
    res.status(500).json({ error: "Failed to update publish status" });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// Knowledge Hub Content — Public (with filters)
// ══════════════════════════════════════════════════════════════════════════════

router.get("/hub/content", async (req, res) => {
  try {
    await seedHubContent();
    const { type, category, search, audience, featured } = req.query as Record<string, string>;

    const conditions = [eq(hubContentTable.isPublished, true)];
    if (type) conditions.push(eq(hubContentTable.contentType, type));
    if (category) conditions.push(eq(hubContentTable.category, category));
    if (audience) conditions.push(eq(hubContentTable.audience, audience));
    if (featured === "true") conditions.push(eq(hubContentTable.isFeatured, true));
    if (search) {
      conditions.push(
        or(
          ilike(hubContentTable.titleEn, `%${search}%`),
          ilike(hubContentTable.titleAr, `%${search}%`),
          ilike(hubContentTable.descEn, `%${search}%`),
        )!
      );
    }

    const rows = await db
      .select()
      .from(hubContentTable)
      .where(and(...conditions))
      .orderBy(asc(hubContentTable.sortOrder));
    res.json(rows);
  } catch (err) {
    console.error("GET /hub/content error", err);
    res.status(500).json({ error: "Failed to fetch hub content" });
  }
});

// ── Admin: Hub Content CRUD ───────────────────────────────────────────────────

router.get("/hub/admin/content", requireAdmin, async (_req, res) => {
  try {
    await seedHubContent();
    const rows = await db.select().from(hubContentTable).orderBy(asc(hubContentTable.sortOrder));
    res.json(rows);
  } catch (err) {
    console.error("GET /hub/admin/content error", err);
    res.status(500).json({ error: "Failed to fetch hub content" });
  }
});

router.post("/hub/admin/content", requireAdmin, async (req, res) => {
  try {
    const count = await db.$count(hubContentTable);
    const [created] = await db.insert(hubContentTable).values({
      ...req.body,
      sortOrder: req.body.sortOrder ?? count,
    }).returning();
    res.json(created);
  } catch (err) {
    console.error("POST /hub/admin/content error", err);
    res.status(500).json({ error: "Failed to create hub content" });
  }
});

router.put("/hub/admin/content/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [updated] = await db
      .update(hubContentTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(hubContentTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Content not found" });
    res.json(updated);
  } catch (err) {
    console.error("PUT /hub/admin/content/:id error", err);
    res.status(500).json({ error: "Failed to update hub content" });
  }
});

router.delete("/hub/admin/content/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(hubContentTable).where(eq(hubContentTable.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /hub/admin/content/:id error", err);
    res.status(500).json({ error: "Failed to delete hub content" });
  }
});

router.patch("/hub/admin/content/:id/publish", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { isPublished } = req.body as { isPublished: boolean };
    const [updated] = await db
      .update(hubContentTable)
      .set({ isPublished, updatedAt: new Date() })
      .where(eq(hubContentTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    console.error("PATCH /hub/admin/content/:id/publish error", err);
    res.status(500).json({ error: "Failed to update publish status" });
  }
});

router.patch("/hub/admin/content/:id/featured", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { isFeatured } = req.body as { isFeatured: boolean };
    const [updated] = await db
      .update(hubContentTable)
      .set({ isFeatured, updatedAt: new Date() })
      .where(eq(hubContentTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    console.error("PATCH /hub/admin/content/:id/featured error", err);
    res.status(500).json({ error: "Failed to update featured status" });
  }
});

export default router;
