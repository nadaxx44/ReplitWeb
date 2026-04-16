import { Router } from "express";
import { requireAdmin } from "../middlewares/requireAdmin";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

// ── Types ─────────────────────────────────────────────────────────────────────
interface TranslateFields {
  nameEn?: string;
  nameAr?: string;
  fullNameEn?: string;
  fullNameAr?: string;
  shortDescEn?: string;
  shortDescAr?: string;
  descEn?: string;
  descAr?: string;
  learnEn?: string[];
  learnAr?: string[];
  // Generic field pairs for future use
  [key: string]: unknown;
}

// Detect language direction: returns "en_to_ar" | "ar_to_en" | "mixed" | "none"
function detectMissingPairs(fields: TranslateFields): Array<{ key: string; dir: "en_to_ar" | "ar_to_en"; source: string }> {
  const PAIRS: Array<[string, string]> = [
    ["nameEn", "nameAr"],
    ["fullNameEn", "fullNameAr"],
    ["shortDescEn", "shortDescAr"],
    ["descEn", "descAr"],
  ];

  const tasks: Array<{ key: string; dir: "en_to_ar" | "ar_to_en"; source: string }> = [];

  for (const [enKey, arKey] of PAIRS) {
    const enVal = (fields[enKey] as string | undefined)?.trim() ?? "";
    const arVal = (fields[arKey] as string | undefined)?.trim() ?? "";
    if (enVal && !arVal) tasks.push({ key: arKey, dir: "en_to_ar", source: enVal });
    if (arVal && !enVal) tasks.push({ key: enKey, dir: "ar_to_en", source: arVal });
  }

  // Learning outcomes arrays
  const learnEnArr = (fields.learnEn ?? []) as string[];
  const learnArArr = (fields.learnAr ?? []) as string[];
  const learnEnText = learnEnArr.filter(s => s.trim()).join("\n");
  const learnArText = learnArArr.filter(s => s.trim()).join("\n");

  if (learnEnText && !learnArText) tasks.push({ key: "learnAr", dir: "en_to_ar", source: learnEnText });
  if (learnArText && !learnEnText) tasks.push({ key: "learnEn", dir: "ar_to_en", source: learnArText });

  return tasks;
}

// ── POST /content/translate ────────────────────────────────────────────────────
// Admin-only — translates missing bilingual fields using OpenAI GPT
router.post("/content/translate", requireAdmin, async (req, res) => {
  const fields: TranslateFields = req.body?.fields ?? {};

  if (!fields || typeof fields !== "object") {
    return res.status(400).json({ error: "fields object required" });
  }

  const tasks = detectMissingPairs(fields);

  if (tasks.length === 0) {
    return res.json({ translated: {}, message: "All fields already bilingual — nothing to translate." });
  }

  try {
    // Build a single structured prompt covering all missing translations at once
    const taskDescriptions = tasks
      .map((t, i) => {
        const langLabel = t.dir === "en_to_ar" ? "English to Arabic" : "Arabic to English";
        return `Task ${i + 1} (${langLabel}) — field: "${t.key}":\n${t.source}`;
      })
      .join("\n\n---\n\n");

    const systemPrompt = `You are a professional bilingual translator specializing in cybersecurity, GRC (Governance, Risk & Compliance), ISO standards, and professional training content. You translate with precision, preserving technical terminology, tone, and structure.

Rules:
- Preserve all technical terms (e.g., ISO 27001, NCA ECC, SAMA CSF, SDAIA PDPL, GRC, ISMS, IAM, zero-trust, phishing, etc.)
- Match the tone and formality of the source text
- Do NOT summarize or shorten
- Arabic output must be right-to-left professional Arabic, not colloquial
- For learning outcomes (bullet-point lists), translate each point on its own line
- Return ONLY valid JSON with no extra explanation

Return a JSON object with field names as keys and translated strings as values. For array fields like "learnEn" or "learnAr", return an array of strings.

Example: { "nameAr": "الأمن السيبراني", "descEn": "Cybersecurity awareness..." }`;

    const userPrompt = `Translate the following fields and return a single JSON object:\n\n${taskDescriptions}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
    });

    const rawContent = response.choices[0]?.message?.content ?? "{}";

    let translated: Record<string, unknown>;
    try {
      translated = JSON.parse(rawContent);
    } catch {
      console.error("OpenAI returned non-JSON:", rawContent);
      return res.status(500).json({ error: "AI returned invalid JSON. Please try again." });
    }

    // Convert learnEn/learnAr string results to arrays if returned as string
    for (const key of ["learnEn", "learnAr"]) {
      if (typeof translated[key] === "string") {
        translated[key] = (translated[key] as string).split("\n").map((s: string) => s.trim()).filter(Boolean);
      }
    }

    console.log(`[translate] Translated ${tasks.length} field(s):`, Object.keys(translated));
    res.json({ translated, tasks: tasks.map(t => ({ key: t.key, dir: t.dir })) });
  } catch (err) {
    console.error("Translation error:", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Translation failed" });
  }
});

export default router;
