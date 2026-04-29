import { Router } from "express";
import { db } from "@workspace/db";
import { siteSettings } from "@workspace/db/schema";
import { and, eq } from "drizzle-orm";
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
  { key: "contact_email",         value: "", labelEn: "Contact Email (shown in footer)", labelAr: "البريد الإلكتروني (يظهر في التذييل)" },
  { key: "section_org_visibility",          value: "hidden",    labelEn: "For Organizations Section",              labelAr: "قسم 'للمؤسسات'"              },
  { key: "section_social_proof_visibility", value: "published", labelEn: "Testimonials Section (What Our Clients Achieved)", labelAr: "قسم آراء العملاء"             },
  { key: "showAskNabehButton",              value: "published", labelEn: "Ask Nabeh Button",                          labelAr: "زر أسئل نبيه"                 },
  { key: "showLearningPortalCard",          value: "published", labelEn: "Learning Portal Card (For Everyone section)", labelAr: "بطاقة بوابة التعلم (قسم للجميع)" },
  { key: "showAwarenessVideosSection",      value: "hidden",    labelEn: "Awareness Videos Section",                  labelAr: "قسم فيديوهات التوعية"         },
  { key: "askNabehLabelEn",                 value: "Ask Nabeh", labelEn: "Ask Nabeh Button Label (English)",          labelAr: "تسمية زر أسئل نبيه (إنجليزي)" },
  { key: "askNabehLabelAr",                 value: "أسئل نبيه", labelEn: "Ask Nabeh Button Label (Arabic)",           labelAr: "تسمية زر أسئل نبيه (عربي)"    },
  // Footer
  { key: "footer_visible",          value: "published", labelEn: "Footer Visibility",             labelAr: "إظهار التذييل"                 },
  { key: "footer_newsletter_enabled", value: "hidden",  labelEn: "Newsletter Subscription Box",   labelAr: "صندوق الاشتراك بالنشرة البريدية" },
  { key: "footer_brand_en",         value: "BeAware Cybersecurity",       labelEn: "Brand Name (English)",          labelAr: "اسم العلامة (إنجليزي)"         },
  { key: "footer_brand_ar",         value: "كن نبيه للأمن السيبراني",     labelEn: "Brand Name (Arabic)",           labelAr: "اسم العلامة (عربي)"            },
  { key: "footer_desc_en",          value: "Professional cybersecurity awareness for Saudi organisations.", labelEn: "Footer Description (English)", labelAr: "وصف التذييل (إنجليزي)" },
  { key: "footer_desc_ar",          value: "توعية سيبرانية احترافية للمؤسسات السعودية.", labelEn: "Footer Description (Arabic)", labelAr: "وصف التذييل (عربي)" },
  { key: "footer_email",            value: "",                            labelEn: "Contact Email (legacy)",  labelAr: "البريد الإلكتروني (قديم)"  },
  { key: "footer_phone",            value: "",          labelEn: "Phone / WhatsApp Number",       labelAr: "رقم الهاتف / واتساب"           },
  { key: "footer_whatsapp",         value: "",          labelEn: "WhatsApp Link (full URL)",      labelAr: "رابط واتساب"                   },
  { key: "footer_social_x",         value: "",          labelEn: "X (Twitter) Profile URL",       labelAr: "رابط حساب X"                   },
  { key: "footer_social_linkedin",  value: "",          labelEn: "LinkedIn Profile URL",          labelAr: "رابط LinkedIn"                 },
  { key: "footer_social_youtube",   value: "",          labelEn: "YouTube Channel URL",           labelAr: "رابط يوتيوب"                   },
  { key: "footer_copyright_en",     value: "",          labelEn: "Copyright Text (English)",      labelAr: "نص حقوق النشر (إنجليزي)"       },
  { key: "footer_copyright_ar",     value: "",          labelEn: "Copyright Text (Arabic)",       labelAr: "نص حقوق النشر (عربي)"          },
  // Legal pages
  { key: "privacy_en",           value: "", labelEn: "Privacy Policy (English)",           labelAr: "سياسة الخصوصية (إنجليزي)"   },
  { key: "privacy_ar",           value: "", labelEn: "Privacy Policy (Arabic)",            labelAr: "سياسة الخصوصية (عربي)"      },
  { key: "privacy_last_updated", value: "", labelEn: "Privacy Policy — Last Updated Date", labelAr: "تاريخ آخر تحديث لسياسة الخصوصية" },
  { key: "terms_en",             value: "", labelEn: "Terms & Conditions (English)",       labelAr: "الشروط والأحكام (إنجليزي)"  },
  { key: "terms_ar",             value: "", labelEn: "Terms & Conditions (Arabic)",        labelAr: "الشروط والأحكام (عربي)"     },
  { key: "terms_last_updated",   value: "", labelEn: "Terms & Conditions — Last Updated Date", labelAr: "تاريخ آخر تحديث للشروط" },
];

async function seedSettings() {
  for (const s of DEFAULT_SETTINGS) {
    await db
      .insert(siteSettings)
      .values(s)
      .onConflictDoNothing();
  }
}

/**
 * One-time, idempotent upgrade: brand-name defaults were changed from the
 * short form ("BeAware" / "كن نبيه") to the full form ("BeAware Cybersecurity"
 * / "كن نبيه للأمن السيبراني"). Only rows that still match the OLD seed
 * default are upgraded — rows the admin has customised are left untouched.
 */
async function upgradeBrandDefaults() {
  await db
    .update(siteSettings)
    .set({ value: "BeAware Cybersecurity", updatedAt: new Date() })
    .where(and(eq(siteSettings.key, "footer_brand_en"), eq(siteSettings.value, "BeAware")));

  await db
    .update(siteSettings)
    .set({ value: "كن نبيه للأمن السيبراني", updatedAt: new Date() })
    .where(and(eq(siteSettings.key, "footer_brand_ar"), eq(siteSettings.value, "كن نبيه")));
}

let seeded = false;

async function ensureSeeded() {
  if (!seeded) {
    await seedSettings();
    await upgradeBrandDefaults();
    seeded = true;
  }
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
