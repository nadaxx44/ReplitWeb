import { Router, type IRouter } from "express";
import healthRouter from "./health";
import recordsRouter from "./records";
import contactRouter from "./contact";
import metricsRouter from "./metrics";
import analyticsRouter from "./analytics";
import contentRouter from "./content";
import hubRouter from "./hub";
import settingsRouter from "./settings";
import submissionsRouter from "./submissions";
import profileRouter from "./profile";
import statsRouter from "./stats";
import sessionsRouter from "./sessions";
import lmsRouter from "./lms";
import roadmapRouter from "./roadmap";
import approvalsRouter from "./approvals";
import { rolesRouter } from "./roles";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/records", recordsRouter);
router.use(contactRouter);
router.use(metricsRouter);
router.use("/analytics", analyticsRouter);
router.use(contentRouter);
router.use(hubRouter);
router.use(settingsRouter);
router.use(submissionsRouter);
router.use(profileRouter);
router.use(statsRouter);
router.use(sessionsRouter);
router.use(lmsRouter);
router.use(roadmapRouter);
router.use(approvalsRouter);
router.use(rolesRouter);

export default router;
