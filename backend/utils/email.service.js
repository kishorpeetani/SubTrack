import { Resend } from 'resend';
import { passwordResetTemplate, verificationTemplate } from './emailTemplates.js';
import { RESEND_API_KEY, EMAIL_FROM, APP_NAME, APP_URL } from '../config/env.js';

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

const sendEmail = async ({ to, subject, html }) => {
    if (!RESEND_API_KEY || !EMAIL_FROM || !resend) {
        console.warn('Email service skipped because credentials are not configured.', { to, subject });
        return;
    }

    await resend.emails.send({
        from: EMAIL_FROM,
        to,
        subject,
        html,
    });
};

export const sendPasswordResetEmail = async ({ to, name, otp }) => {
    const html = passwordResetTemplate({ name, otp, appName: APP_NAME || 'SubTrack', appUrl: APP_URL || 'http://localhost:4173' });
    await sendEmail({
        to,
        subject: `${APP_NAME || 'SubTrack'} password reset code`,
        html,
    });
};

export const sendVerificationEmail = async ({ to, name, otp }) => {
    const html = verificationTemplate({ name, otp, appName: APP_NAME || 'SubTrack', appUrl: APP_URL || 'http://localhost:4173' });
    await sendEmail({
        to,
        subject: `${APP_NAME || 'SubTrack'} verification code`,
        html,
    });
};
