import { Router } from "express";
import { db } from "@workspace/db";
import { bookingsTable, assessmentResultsTable, surveyResponsesTable } from "@workspace/db/schema";
import { requireAuth } from "../middlewares/requireAuth";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/profile/activity", requireAuth, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const [bookings, assessments, surveys] = await Promise.all([
      db
        .select()
        .from(bookingsTable)
        .where(eq(bookingsTable.userId, userId))
        .orderBy(desc(bookingsTable.createdAt))
        .limit(20),
      db
        .select()
        .from(assessmentResultsTable)
        .where(eq(assessmentResultsTable.userId, userId))
        .orderBy(desc(assessmentResultsTable.completedAt))
        .limit(20),
      db
        .select({
          id: surveyResponsesTable.id,
          overallScore: surveyResponsesTable.overallScore,
          domainScores: surveyResponsesTable.domainScores,
          completedAt: surveyResponsesTable.completedAt,
        })
        .from(surveyResponsesTable)
        .where(eq(surveyResponsesTable.userId, userId))
        .orderBy(desc(surveyResponsesTable.completedAt))
        .limit(20),
    ]);
    res.json({ bookings, assessments, surveys });
  } catch (err) {
    console.error("Profile activity error:", err);
    res.status(500).json({ error: "Failed to load profile activity" });
  }
});

export default router;
