import { Router } from "express";
import { authorize } from "../middleware/auth.middleware.js";
import { getAnalytics } from "../controllers/analytics.controller.js";

const analyticsRouter = Router();

analyticsRouter.get('/', authorize, getAnalytics);

export default analyticsRouter;
