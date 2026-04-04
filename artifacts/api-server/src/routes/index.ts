import { Router, type IRouter } from "express";
import healthRouter from "./health";
import recordsRouter from "./records";
import contactRouter from "./contact";
import metricsRouter from "./metrics";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/records", recordsRouter);
router.use(contactRouter);
router.use(metricsRouter);

export default router;
