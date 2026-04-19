import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();
const DEBUG_RAW = process.env.ASK_NABEH_DEBUG === "1";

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

const SAFE_FALLBACK_EN = "I’m having trouble generating a live response right now. Please try again in a moment.";
const SAFE_FALLBACK_AR = "أواجه حالياً مشكلة في إنشاء الرد المباشر. يرجى المحاولة مرة أخرى بعد قليل.";

function normalizeMessages(messages: ChatMessage[]) {
  const validRoles = new Set(["user", "assistant"]);
  return messages
    .filter((m) => validRoles.has(m.role) && typeof m.content === "string" && m.content.trim().length > 0)
    .slice(-20);
}

async function generateFallbackReply(messages: ChatMessage[]) {
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const isArabic = /[\u0600-\u06FF]/.test(lastUser);
  return isArabic ? SAFE_FALLBACK_AR : SAFE_FALLBACK_EN;
}

async function streamOrFallback(res: any, chatMessages: ChatMessage[]) {
  const fallback = await generateFallbackReply(chatMessages);
  let streamed = false;
  let fullText = "";

  try {
    console.log("[ask-nabeh] request start", {
      mode: "stream",
      model: "gpt-5.2",
      messageCount: chatMessages.length,
      debug: DEBUG_RAW,
    });
    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: chatMessages,
      stream: true,
    });
    console.log("[ask-nabeh] provider response received", { mode: "stream", model: "gpt-5.2" });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        if (!streamed) {
          console.log("[ask-nabeh] first chunk received", { model: "gpt-5.2", firstChunkPreview: content.slice(0, 80) });
        }
        streamed = true;
        fullText += content;
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    console.log("[ask-nabeh] stream completed", {
      model: "gpt-5.2",
      streamed,
      textLength: fullText.length,
    });

    if (!streamed || !fullText.trim()) {
      console.warn("[ask-nabeh] stream ended without content; using fallback", { model: "gpt-5.2" });
      res.write(`data: ${JSON.stringify({ content: fallback, done: true, fallback: true })}\n\n`);
    } else {
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    }
    res.end();
  } catch (streamErr) {
    console.error("[ask-nabeh] streaming failed", {
      model: "gpt-5.2",
      message: streamErr instanceof Error ? streamErr.message : String(streamErr),
      error: streamErr,
    });
    if (!res.headersSent) {
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no");
    }
    res.write(`data: ${JSON.stringify({ content: fallback, done: true, fallback: true })}\n\n`);
    res.end();
  }
}

async function generateNonStreamReply(chatMessages: ChatMessage[]) {
  console.log("[ask-nabeh] request start", {
    mode: "non-stream",
    model: "gpt-5.2",
    messageCount: chatMessages.length,
    debug: DEBUG_RAW,
  });
  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: chatMessages,
  });
  const reply = response.choices[0]?.message?.content ?? "";
  console.log("[ask-nabeh] non-stream completed", {
    model: "gpt-5.2",
    textLength: reply.length,
  });
  return reply;
}

router.post("/ask-nabeh/chat", requireAuth, async (req, res) => {
  try {
    const { messages } = req.body as { messages: ChatMessage[] };

    if (!Array.isArray(messages) || messages.length === 0) {
      console.error("Ask Nabeh invalid payload: empty messages");
      res.status(400).json({ error: "messages array is required" });
      return;
    }

    const safeMessages = normalizeMessages(messages);
    if (safeMessages.length === 0) {
      console.error("Ask Nabeh invalid payload: no valid messages", { count: messages.length });
      res.status(400).json({ error: "No valid messages" });
      return;
    }

    const chatMessages: ChatMessage[] = [{ role: "system", content: SYSTEM_PROMPT }, ...safeMessages];

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    await streamOrFallback(res, chatMessages);
  } catch (err) {
    console.error("[ask-nabeh] chat fatal error", {
      message: err instanceof Error ? err.message : String(err),
      error: err,
    });
    try {
      if (!res.headersSent) {
        res.status(200).json({ reply: SAFE_FALLBACK_EN, fallback: true });
      } else {
        res.write(`data: ${JSON.stringify({ content: SAFE_FALLBACK_EN, done: true, fallback: true })}\n\n`);
        res.end();
      }
    } catch (safeErr) {
      console.error("Ask Nabeh fallback response failed:", safeErr);
      if (!res.headersSent) {
        res.status(200).json({ reply: SAFE_FALLBACK_EN, fallback: true });
      }
    }
  }
});

router.post("/ask-nabeh/debug/non-stream", requireAuth, async (req, res) => {
  try {
    const { messages } = req.body as { messages: ChatMessage[] };
    const safeMessages = normalizeMessages(Array.isArray(messages) ? messages : []);
    if (safeMessages.length === 0) {
      res.status(400).json({ error: "No valid messages" });
      return;
    }

    const chatMessages: ChatMessage[] = [{ role: "system", content: "You are a helpful cybersecurity assistant." }, ...safeMessages];
    const reply = await generateNonStreamReply(chatMessages);
    res.json({ reply });
  } catch (err) {
    console.error("[ask-nabeh] debug non-stream failed", {
      message: err instanceof Error ? err.message : String(err),
      error: err,
    });
    res.status(500).json({
      error: err instanceof Error ? err.message : "Non-stream debug failed",
    });
  }
});

export default router;
