import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { PORT, APP_URL } from "./config/env.js";
import apiRouter from "./routes/index.js";
import connectToDB from "./database/mongodb.js";
import errorMiddleware from "./middleware/error.middleware.js";
import { startDailySubscriptionJobs } from "./services/cron.service.js";
import { recoverReminderJobs } from "./src/services/recovery.service.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(
    cors({
        origin: APP_URL,
        credentials: true,
    })
);

app.use('/api/v1/auth', apiRouter.authRouter);
app.use('/api/v1/users', apiRouter.userRouter);
app.use('/api/v1/subscriptions', apiRouter.subscriptionRouter);
app.use('/api/v1/analytics', apiRouter.analyticsRouter);
app.use('/api/v1/notifications', apiRouter.notificationRouter);

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to SubTrack API',
    });
});

app.use(errorMiddleware);

const startServer = async () => {
    await connectToDB();
    await recoverReminderJobs();
    startDailySubscriptionJobs();
    app.listen(PORT, () => {
        console.log(`Server is running on ${PORT}`);
    });
};

startServer();
