import { Resend } from 'resend';
import { passwordResetTemplate, verificationTemplate, renewalReminderTemplate, expiredSubscriptionTemplate } from './emailTemplates.js';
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

export const sendRenewalReminderEmail = async ({ to, name, subscriptionName, nextBillingDate, price }) => {
    const html = renewalReminderTemplate({
        name,
        subscriptionName,
        nextBillingDate,
        price,
        appName: APP_NAME || 'SubTrack',
        appUrl: APP_URL || 'http://localhost:4173',
    });
    await sendEmail({
        to,
        subject: `${APP_NAME || 'SubTrack'} renewal reminder: ${subscriptionName}`,
        html,
    });
};

export const sendExpiredSubscriptionEmail = async ({ to, name, subscriptionName, nextBillingDate }) => {
    const html = expiredSubscriptionTemplate({
        name,
        subscriptionName,
        nextBillingDate,
        appName: APP_NAME || 'SubTrack',
        appUrl: APP_URL || 'http://localhost:4173',
    });
    await sendEmail({
        to,
        subject: `${APP_NAME || 'SubTrack'} subscription expired: ${subscriptionName}`,
        html,
    });
};
