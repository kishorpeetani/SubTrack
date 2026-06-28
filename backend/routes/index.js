import authRouter from './auth.routes.js';
import userRouter from './user.routes.js';
import subscriptionRouter from './subscription.routes.js';

const apiRouter = {
    authRouter,
    userRouter,
    subscriptionRouter,
};

export default apiRouter;
