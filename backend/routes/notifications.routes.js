import { Router } from "express";
import { authorize } from "../middleware/auth.middleware.js";
import {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    refreshNotifications,
} from "../controllers/notifications.controller.js";

const notificationRouter = Router();

notificationRouter.get('/', authorize, getNotifications);
notificationRouter.post('/refresh', authorize, refreshNotifications);
notificationRouter.put('/:id/read', authorize, markNotificationRead);
notificationRouter.put('/mark-all-read', authorize, markAllNotificationsRead);

export default notificationRouter;
