import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/user.model.js";
import OtpToken from "../models/otp.model.js";
import {
    JWT_SECRET,
    JWT_EXPIRES_IN,
    APP_NAME,
    APP_URL,
    OTP_EXPIRES_IN_MINUTES,
} from "../config/env.js";
import { successResponse } from "../utils/apiResponse.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendPasswordResetEmail } from "../utils/email.service.js";

const createToken = (userId) => jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

const buildOtp = async () => {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + (Number(OTP_EXPIRES_IN_MINUTES) || 10) * 60 * 1000);
    const otpHash = await bcrypt.hash(otp, 10);
    return { otp, otpHash, expiresAt };
};

export const signUp = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new AppError('User already exists', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({ name, email, password: hashedPassword });
    const token = createToken(newUser._id);

    successResponse({
        res,
        statusCode: 201,
        message: 'User created successfully',
        data: {
            token,
            user: newUser,
        },
    });
});

export const signIn = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        throw new AppError('User not found', 404);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new AppError('Invalid password', 401);
    }

    const token = createToken(user._id);
    user.password = undefined;

    successResponse({
        res,
        message: 'User signed in successfully',
        data: {
            token,
            user,
        },
    });
});

export const signOut = asyncHandler(async (req, res) => {
    successResponse({
        res,
        message: 'User signed out successfully',
        data: null,
    });
});

export const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    await OtpToken.deleteMany({ user: user._id, type: 'password_reset' });
    const { otp, otpHash, expiresAt } = await buildOtp();

    await OtpToken.create({
        user: user._id,
        otpHash,
        type: 'password_reset',
        expiresAt,
    });

    await sendPasswordResetEmail({ to: user.email, name: user.name, otp });

    successResponse({
        res,
        message: 'OTP sent to your email address',
    });
});

export const resendOtp = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    await OtpToken.deleteMany({ user: user._id, type: 'password_reset' });
    const { otp, otpHash, expiresAt } = await buildOtp();

    await OtpToken.create({
        user: user._id,
        otpHash,
        type: 'password_reset',
        expiresAt,
    });

    await sendPasswordResetEmail({ to: user.email, name: user.name, otp });

    successResponse({
        res,
        message: 'OTP resent to your email address',
    });
});

export const verifyOtp = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    const otpToken = await OtpToken.findOne({
        user: user._id,
        type: 'password_reset',
        verified: false,
        expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!otpToken || !(await bcrypt.compare(otp, otpToken.otpHash))) {
        throw new AppError('Invalid or expired OTP', 400);
    }

    otpToken.verified = true;
    await otpToken.save();

    successResponse({
        res,
        message: 'OTP verified successfully',
    });
});

export const resetPassword = asyncHandler(async (req, res) => {
    const { email, otp, password, confirmPassword } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    if (password !== confirmPassword) {
        throw new AppError('Passwords do not match', 400);
    }

    const otpToken = await OtpToken.findOne({
        user: user._id,
        type: 'password_reset',
        verified: true,
        expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    if (!otpToken || !(await bcrypt.compare(otp, otpToken.otpHash))) {
        throw new AppError('Invalid or expired OTP', 400);
    }

    user.password = await bcrypt.hash(password, 10);
    await user.save();

    otpToken.verified = true;
    await otpToken.save();

    successResponse({
        res,
        message: 'Password reset successfully',
    });
});

export const getMe = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        throw new AppError('User not found', 404);
    }

    successResponse({
        res,
        data: user,
    });
});

export const updateProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (!user) {
        throw new AppError('User not found', 404);
    }

    const { name, email, avatar } = req.body;

    if (email && email !== user.email) {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw new AppError('Email already in use', 409);
        }
        user.email = email;
    }

    if (name) {
        user.name = name;
    }

    if (avatar !== undefined) {
        user.avatar = avatar;
    }

    await user.save();

    successResponse({
        res,
        message: 'Profile updated successfully',
        data: user,
    });
});

export const changePassword = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('+password');

    if (!user) {
        throw new AppError('User not found', 404);
    }

    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!(await bcrypt.compare(currentPassword, user.password))) {
        throw new AppError('Current password is incorrect', 401);
    }

    if (newPassword !== confirmPassword) {
        throw new AppError('Passwords do not match', 400);
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    successResponse({
        res,
        message: 'Password changed successfully',
    });
});