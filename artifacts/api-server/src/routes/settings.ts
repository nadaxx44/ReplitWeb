import { Router } from "express";
import { db } from "@workspace/db";
import { siteSettings } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

const DEFAULT_SETTINGS = [
  { key: "hero_headline_en",      value: "", labelEn: "Hero Headline (English)",         labelAr: "عنوان الصفحة الرئيسية (إنجليزي)" },
  { key: "hero_headline_ar",      value: "", labelEn: "Hero Headline (Arabic)",           labelAr: "عنوان الصفحة الرئيسية (عربي)"    },
  { key: "hero_subtext_en",       value: "", labelEn: "Hero Subtitle (English)",          labelAr: "النص الفرعي (إنجليزي)"           },
  { key: "hero_subtext_ar",       value: "", labelEn: "Hero Subtitle (Arabic)",           labelAr: "النص الفرعي (عربي)"              },
  { key: "hero_cta_primary_en",   value: "", labelEn: "Primary CTA Button (English)",    labelAr: "زر الدعوة الأساسي (إنجليزي)"     },
  { key: "hero_cta_primary_ar",   value: "", labelEn: "Primary CTA Button (Arabic)",     labelAr: "زر الدعوة الأساسي (عربي)"        },
  { key: "hero_cta_secondary_en", value: "", labelEn: "Secondary CTA Button (English)",  labelAr: "زر الدعوة الثانوي (إنجليزي)"     },
  { key: "hero_cta_secondary_ar", value: "", labelEn: "Secondary CTA Button (Arabic)",   labelAr: "زر الدعوة الثانوي (عربي)"        },
  { key: "contact_email",         value: "mohmmadqahtani@hotmail.com", labelEn: "Business Contact Email", labelAr: "البريد الإلكتروني للأعمال" },
  { key: "section_org_visibility",          value: "hidden",    labelEn: "For Organizations Section",              labelAr: "قسم 'للمؤسسات'"              },
  { key: "section_social_proof_visibility", value: "published", labelEn: "Social Proof Section (Client Achievements)", labelAr: "قسم ما حققه عملاؤنا"          },
  { key: "showAskNabehButton",              value: "published", labelEn: "Ask Nabeh Button",                          labelAr: "زر أسئل نبيه"                 },
  { key: "showLearningPortalCard",          value: "published", labelEn: "Learning Portal Card (For Everyone section)", labelAr: "بطاقة بوابة التعلم (قسم للجميع)" },
  { key: "askNabehLabelEn",                 value: "Ask Nabeh", labelEn: "Ask Nabeh Button Label (English)",          labelAr: "تسمية زر أسئل نبيه (إنجليزي)" },
  { key: "askNabehLabelAr",                 value: "أسئل نبيه", labelEn: "Ask Nabeh Button Label (Arabic)",           labelAr: "تسمية زر أسئل نبيه (عربي)"    },
];

async function seedSettings() {
  for (const s of DEFAULT_SETTINGS) {
    await db
      .insert(siteSettings)
      .values(s)
      .onConflictDoNothing();
  }
}

let seeded = false;

async function ensureSeeded() {
  if (!seeded) { await seedSettings(); seeded = true; }
}

router.get("/settings", async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(siteSettings);
    res.json(rows);
  } catch (err) {
    console.error("GET /settings error", err);
    res.status(500).json({ error: "Failed to fetch settings" });
  }
});

router.put("/settings/:key", requireAdmin, async (req, res) => {
  try {
    const { key } = req.params;
    const { value } = req.body;
    if (typeof value !== "string") {
      return res.status(400).json({ error: "value must be a string" });
    }
    const [updated] = await db
      .update(siteSettings)
      .set({ value, updatedAt: new Date() })
      .where(eq(siteSettings.key, key))
      .returning();
    if (!updated) return res.status(404).json({ error: "Setting not found" });
    res.json(updated);
  } catch (err) {
    console.error("PUT /settings/:key error", err);
    res.status(500).json({ error: "Failed to update setting" });
  }
});

export default router;
