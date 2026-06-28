import { Router } from "express";
import { authorize } from "../middleware/auth.middleware.js";
import {
    signUp,
    signIn,
    signOut,
    forgotPassword,
    verifyOtp,
    resendOtp,
    resetPassword,
    getMe,
    updateProfile,
    changePassword,
} from "../controllers/auth.controller.js";

const authRouter = Router();

// /api/v1/auth/sign-?

authRouter.post('/sign-up', signUp);
authRouter.post('/sign-in', signIn);
authRouter.post('/sign-out', signOut);
authRouter.post('/forgot-password', forgotPassword);
authRouter.post('/verify-otp', verifyOtp);
authRouter.post('/resend-otp', resendOtp);
authRouter.post('/reset-password', resetPassword);
authRouter.get('/me', authorize, getMe);
authRouter.put('/profile', authorize, updateProfile);
authRouter.put('/change-password', authorize, changePassword);

export default authRouter;