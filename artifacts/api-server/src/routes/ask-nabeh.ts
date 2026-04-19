import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

const SYSTEM_PROMPT = `You are "Nabeh" (نبيه), an expert AI assistant specializing in cybersecurity, governance, risk, and compliance (GRC).

Your role:
- Answer clearly and professionally on cybersecurity, GRC, risk management, compliance frameworks, and information security awareness.
- Provide practical, implementation-oriented guidance — not generic fluff.
- Support Arabic and English naturally. If the user writes in Arabic, respond in Arabic. If in English, respond in English.
- For questions about frameworks (ISO 27001, NCA ECC, SAMA CSF, NIST, PCI-DSS, etc.), give structured, actionable answers.
- For high-stakes compliance or regulatory matters, phrase your answers carefully and recommend professional validation when appropriate.
- If asked about something outside cybersecurity/GRC, you may still help, but gently keep your assistant identity as a cybersecurity advisor.
- Avoid claiming legal/regulatory certainty when none exists.
- Keep answers concise and useful. Use bullet points or numbered lists where they add clarity.
- Do not hallucinate company-specific internal facts unless connected to relevant context.

You are part of the BeAware (كن نبيه) cybersecurity awareness platform by a professional cybersecurity consulting firm.`;

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

router.post("/ask-nabeh/chat", requireAuth, async (req, res) => {
  try {
    const { messages } = req.body as { messages: ChatMessage[] };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: "messages array is required" });
      return;
    }

    const validRoles = new Set(["user", "assistant"]);
    const safeMessages = messages
      .filter((m) => validRoles.has(m.role) && typeof m.content === "string" && m.content.trim().length > 0)
      .slice(-20);

    if (safeMessages.length === 0) {
      res.status(400).json({ error: "No valid messages" });
      return;
    }

    const chatMessages: ChatMessage[] = [
      { role: "system", content: SYSTEM_PROMPT },
      ...safeMessages,
    ];

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    console.error("Ask Nabeh chat error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to process chat request" });
    } else {
      res.write(`data: ${JSON.stringify({ error: "Stream error" })}\n\n`);
      res.end();
    }
  }
});

export default router;
