import { Router, type IRouter } from "express";
import healthRouter from "./health";
import recordsRouter from "./records";
import contactRouter from "./contact";
import metricsRouter from "./metrics";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/records", recordsRouter);
router.use(contactRouter);
router.use(metricsRouter);
router.use("/analytics", analyticsRouter);

export default router;
