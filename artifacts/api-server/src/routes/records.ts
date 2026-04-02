import { Router } from "express";
import { db } from "@workspace/db";
import {
  assessmentResultsTable,
  quizResultsTable,
  bookingsTable,
  surveyResponsesTable,
} from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { eq } from "drizzle-orm";

const router = Router();

router.post("/assessment-results", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { userName, difficulty, score, total, percentage, categoryBreakdown } = req.body;
    const [result] = await db.insert(assessmentResultsTable).values({
      userId,
      userName,
      difficulty,
      score,
      total,
      percentage,
      categoryBreakdown,
    }).returning();
    res.json(result);
  } catch (err) {
    console.error("assessment-results error", err);
    res.status(500).json({ error: "Failed to save result" });
  }
});

router.get("/assessment-results", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const results = await db.select().from(assessmentResultsTable)
      .where(eq(assessmentResultsTable.userId, userId))
      .orderBy(assessmentResultsTable.completedAt);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch results" });
  }
});

router.post("/quiz-results", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { userName, score, total, percentage } = req.body;
    const [result] = await db.insert(quizResultsTable).values({
      userId,
      userName,
      score,
      total,
      percentage,
    }).returning();
    res.json(result);
  } catch (err) {
    console.error("quiz-results error", err);
    res.status(500).json({ error: "Failed to save quiz result" });
  }
});

router.get("/quiz-results", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const results = await db.select().from(quizResultsTable)
      .where(eq(quizResultsTable.userId, userId))
      .orderBy(quizResultsTable.completedAt);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch quiz results" });
  }
});

router.post("/bookings", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { name, email, phone, service, date, time, notes } = req.body;
    const [booking] = await db.insert(bookingsTable).values({
      userId,
      name,
      email,
      phone,
      service,
      date,
      time,
      notes,
    }).returning();
    res.json(booking);
  } catch (err) {
    console.error("bookings error", err);
    res.status(500).json({ error: "Failed to save booking" });
  }
});

router.get("/bookings", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const results = await db.select().from(bookingsTable)
      .where(eq(bookingsTable.userId, userId))
      .orderBy(bookingsTable.createdAt);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

router.post("/survey-responses", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const { answers, overallScore, domainScores } = req.body;
    const [response] = await db.insert(surveyResponsesTable).values({
      userId,
      answers,
      overallScore,
      domainScores,
    }).returning();
    res.json(response);
  } catch (err) {
    console.error("survey-responses error", err);
    res.status(500).json({ error: "Failed to save survey response" });
  }
});

router.get("/survey-responses", requireAuth, async (req, res) => {
  try {
    const userId = (req as any).userId;
    const results = await db.select().from(surveyResponsesTable)
      .where(eq(surveyResponsesTable.userId, userId))
      .orderBy(surveyResponsesTable.completedAt);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch survey responses" });
  }
});

export default router;
