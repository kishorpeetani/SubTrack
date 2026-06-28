import express from "express";
import cookieParser from "cookie-parser";

import { PORT } from "./config/env.js";
import apiRouter from "./routes/index.js";
import connectToDB from "./database/mongodb.js";
import errorMiddleware from "./middleware/error.middleware.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use('/api/v1/auth', apiRouter.authRouter);
app.use('/api/v1/users', apiRouter.userRouter);
app.use('/api/v1/subscriptions', apiRouter.subscriptionRouter);

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to SubTrack API',
    });
});

app.use(errorMiddleware);

const startServer = async () => {
    await connectToDB();
    app.listen(PORT, () => {
        console.log(`Server is running on ${PORT}`);
    });
};

startServer();