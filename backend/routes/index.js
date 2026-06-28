import authRouter from './auth.routes.js';
import userRouter from './user.routes.js';
import subscriptionRouter from './subscription.routes.js';
import analyticsRouter from './analytics.routes.js';
import notificationRouter from './notifications.routes.js';

const apiRouter = {
    authRouter,
    userRouter,
    subscriptionRouter,
    analyticsRouter,
    notificationRouter,
};

export default apiRouter;
