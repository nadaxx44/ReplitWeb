import { Router } from "express";
import { db } from "@workspace/db";
import { footerLinks } from "@workspace/db/schema";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

const DEFAULT_LINKS = [
  // quick_links
  { section: "quick_links", titleEn: "Explore",           titleAr: "استكشف",                url: "/#explore",       openNewTab: false, isVisible: true, orderIndex: 1 },
  { section: "quick_links", titleEn: "Services",          titleAr: "الخدمات",               url: "/#services",      openNewTab: false, isVisible: true, orderIndex: 2 },
  { section: "quick_links", titleEn: "Cyber Knowledge Hub", titleAr: "مركز المعرفة السيبرانية", url: "/knowledge-hub", openNewTab: false, isVisible: true, orderIndex: 3 },
  { section: "quick_links", titleEn: "Cyber Library Hub", titleAr: "مكتبة الأمن السيبراني", url: "/library-hub",    openNewTab: false, isVisible: true, orderIndex: 4 },
  { section: "quick_links", titleEn: "About",             titleAr: "من نحن",                url: "/#about",         openNewTab: false, isVisible: true, orderIndex: 5 },
  { section: "quick_links", titleEn: "Contact",           titleAr: "تواصل معنا",            url: "/#contact",       openNewTab: false, isVisible: true, orderIndex: 6 },
  // legal_links
  { section: "legal_links", titleEn: "Privacy Policy",   titleAr: "سياسة الخصوصية",        url: "/privacy",        openNewTab: false, isVisible: true, orderIndex: 1 },
  { section: "legal_links", titleEn: "Terms of Use",     titleAr: "شروط الاستخدام",        url: "/terms",          openNewTab: false, isVisible: true, orderIndex: 2 },
  { section: "legal_links", titleEn: "Cookies",          titleAr: "ملفات تعريف الارتباط",  url: "/cookies",        openNewTab: false, isVisible: true, orderIndex: 3 },
  { section: "legal_links", titleEn: "FAQ",              titleAr: "الأسئلة الشائعة",       url: "/faq",            openNewTab: false, isVisible: true, orderIndex: 4 },
  { section: "legal_links", titleEn: "Site Map",         titleAr: "خريطة الموقع",          url: "/sitemap",        openNewTab: false, isVisible: true, orderIndex: 5 },
  // related_links
  { section: "related_links", titleEn: "NCA",              titleAr: "الهيئة الوطنية للأمن السيبراني", url: "https://nca.gov.sa",          openNewTab: true, isVisible: true, orderIndex: 1 },
  { section: "related_links", titleEn: "SAMA",             titleAr: "البنك المركزي السعودي",           url: "https://www.sama.gov.sa",     openNewTab: true, isVisible: true, orderIndex: 2 },
  { section: "related_links", titleEn: "SDAIA",            titleAr: "هيئة البيانات والذكاء الاصطناعي", url: "https://sdaia.gov.sa",        openNewTab: true, isVisible: true, orderIndex: 3 },
  { section: "related_links", titleEn: "Saudi Vision 2030", titleAr: "رؤية السعودية 2030",            url: "https://www.vision2030.gov.sa", openNewTab: true, isVisible: true, orderIndex: 4 },
  { section: "related_links", titleEn: "NCA Academy",     titleAr: "أكاديمية الهيئة الوطنية",        url: "https://academy.nca.gov.sa",  openNewTab: true, isVisible: true, orderIndex: 5 },
];

let seeded = false;

async function ensureSeeded() {
  if (seeded) return;
  const existing = await db.select({ id: footerLinks.id }).from(footerLinks).limit(1);
  if (existing.length === 0) {
    await db.insert(footerLinks).values(DEFAULT_LINKS);
  }
  seeded = true;
}

router.get("/footer-links", async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(footerLinks).orderBy(asc(footerLinks.section), asc(footerLinks.orderIndex));
    res.json(rows);
  } catch (err) {
    console.error("GET /footer-links", err);
    res.status(500).json({ error: "Failed to fetch footer links" });
  }
});

router.post("/footer-links", requireAdmin, async (req, res) => {
  try {
    const { section, titleEn, titleAr, url, openNewTab, isVisible, orderIndex } = req.body ?? {};
    if (!section || !titleEn || !url) {
      return res.status(400).json({ error: "section, titleEn, and url are required" });
    }
    const [row] = await db.insert(footerLinks).values({
      section, titleEn, titleAr: titleAr ?? "", url,
      openNewTab: !!openNewTab, isVisible: isVisible !== false,
      orderIndex: orderIndex ?? 0,
    }).returning();
    res.status(201).json(row);
  } catch (err) {
    console.error("POST /footer-links", err);
    res.status(500).json({ error: "Failed to create footer link" });
  }
});

router.put("/footer-links/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const { titleEn, titleAr, url, openNewTab, isVisible, orderIndex, section } = req.body ?? {};
    const [row] = await db.update(footerLinks)
      .set({ titleEn, titleAr, url, openNewTab, isVisible, orderIndex, section })
      .where(eq(footerLinks.id, id))
      .returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (err) {
    console.error("PUT /footer-links/:id", err);
    res.status(500).json({ error: "Failed to update footer link" });
  }
});

router.delete("/footer-links/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await db.delete(footerLinks).where(eq(footerLinks.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /footer-links/:id", err);
    res.status(500).json({ error: "Failed to delete footer link" });
  }
});

export default router;
