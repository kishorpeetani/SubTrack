import { Worker } from 'bullmq';

import Subscription from '../../models/subscription.model.js';
import { sendRenewalReminderEmail } from '../../utils/email.service.js';
import { Connection } from '../config/bullmq.js';
import { reminderQueueName } from '../queues/reminder.queue.js';
import { logFailed, logProcessing, logRetry, logSent, logSkipped } from '../services/reminderLog.service.js';
import { getReminderDates } from '../utils/date.utils.js';

const logReminderWorker = (message, { jobId, subscriptionId, extra = {} } = {}) => {
    console.log(`[reminder-worker] ${message}`, {
        jobId,
        subscriptionId,
        timestamp: new Date().toISOString(),
        ...extra,
    });
};

const datesAreEqual = (left, right) => {
    if (!left || !right) {
        return false;
    }

    return new Date(left).getTime() === new Date(right).getTime();
};

const completeReminderJob = (jobContext) => {
    logReminderWorker('Job completed', jobContext);
};

const getUserId = (subscription) => {
    return subscription?.user?._id || subscription?.user;
};

const processReminderJob = async (job) => {
    const { subscriptionId, reminderDate } = job.data || {};
    const jobContext = { jobId: job.id, subscriptionId };
    const attempt = job.attemptsMade + 1;
    const processingStartedAt = new Date();
    const jobReminderAt = reminderDate ? new Date(reminderDate) : null;
    let subscription;

    logReminderWorker('Job started', jobContext);

    try {
        subscription = await Subscription.findById(subscriptionId).populate('user', 'name email');

        if (!subscription) {
            logReminderWorker('Subscription missing; job completed without processing', {
                ...jobContext,
                extra: { reason: 'subscription_not_found' },
            });
            completeReminderJob(jobContext);
            return;
        }

        logReminderWorker('Subscription loaded', jobContext);
        const scheduledReminderAt = jobReminderAt || subscription.nextReminderAt;

        await logProcessing({
            subscriptionId,
            userId: getUserId(subscription),
            jobId: job.id,
            attempt,
            scheduledFor: scheduledReminderAt,
            processedAt: processingStartedAt,
            metadata: {
                processingStartedAt,
                reminderDate: scheduledReminderAt,
            },
        });

        if (subscription.status !== 'active') {
            logReminderWorker('Inactive skipped', {
                ...jobContext,
                extra: { status: subscription.status },
            });
            await logSkipped({
                subscriptionId,
                userId: getUserId(subscription),
                jobId: job.id,
                attempt,
                scheduledFor: scheduledReminderAt,
                message: 'Reminder skipped because subscription is not active.',
                metadata: {
                    reason: 'inactive_subscription',
                    status: subscription.status,
                    processingStartedAt,
                    reminderDate: scheduledReminderAt,
                },
            });
            completeReminderJob(jobContext);
            return;
        }

        if (subscription.archived === true) {
            logReminderWorker('Archived skipped', jobContext);
            await logSkipped({
                subscriptionId,
                userId: getUserId(subscription),
                jobId: job.id,
                attempt,
                scheduledFor: scheduledReminderAt,
                message: 'Reminder skipped because subscription is archived.',
                metadata: {
                    reason: 'archived_subscription',
                    processingStartedAt,
                    reminderDate: scheduledReminderAt,
                },
            });
            completeReminderJob(jobContext);
            return;
        }

        if (!scheduledReminderAt) {
            logReminderWorker('Reminder skipped because nextReminderAt is null', {
                ...jobContext,
                extra: { reason: 'next_reminder_at_missing' },
            });
            await logSkipped({
                subscriptionId,
                userId: getUserId(subscription),
                jobId: job.id,
                attempt,
                message: 'Reminder skipped because nextReminderAt is missing.',
                metadata: {
                    reason: 'next_reminder_at_missing',
                    processingStartedAt,
                },
            });
            completeReminderJob(jobContext);
            return;
        }

        if (datesAreEqual(subscription.lastReminderSentAt, scheduledReminderAt)) {
            logReminderWorker('Duplicate skipped', {
                ...jobContext,
                extra: {
                    lastReminderSentAt: subscription.lastReminderSentAt,
                    nextReminderAt: scheduledReminderAt,
                },
            });
            await logSkipped({
                subscriptionId,
                userId: getUserId(subscription),
                jobId: job.id,
                attempt,
                scheduledFor: scheduledReminderAt,
                message: 'Reminder skipped because this reminder was already sent.',
                metadata: {
                    reason: 'duplicate_reminder',
                    lastReminderSentAt: subscription.lastReminderSentAt,
                    processingStartedAt,
                    reminderDate: scheduledReminderAt,
                },
            });
            completeReminderJob(jobContext);
            return;
        }

        if (!subscription.user?.email) {
            logReminderWorker('Reminder skipped because subscription user email is missing', {
                ...jobContext,
                extra: { reason: 'recipient_email_missing' },
            });
            await logSkipped({
                subscriptionId,
                userId: getUserId(subscription),
                jobId: job.id,
                attempt,
                scheduledFor: scheduledReminderAt,
                message: 'Reminder skipped because recipient email is missing.',
                metadata: {
                    reason: 'recipient_email_missing',
                    processingStartedAt,
                    reminderDate: scheduledReminderAt,
                },
            });
            completeReminderJob(jobContext);
            return;
        }

        await sendRenewalReminderEmail({
            to: subscription.user.email,
            name: subscription.user.name,
            subscriptionName: subscription.name,
            nextBillingDate: subscription.nextBillingDate,
            price: subscription.price,
        });

        logReminderWorker('Email sent', jobContext);
        await logSent({
            subscriptionId,
            userId: getUserId(subscription),
            jobId: job.id,
            attempt,
            scheduledFor: scheduledReminderAt,
            metadata: {
                emailProvider: 'Resend',
                processingStartedAt,
                reminderDate: scheduledReminderAt,
            },
        });

        const reminderDates = getReminderDates({
            nextBillingDate: subscription.nextBillingDate,
            reminderDaysBefore: subscription.reminderDaysBefore,
            reminderTime: subscription.reminderTime,
            timezone: subscription.timezone,
        });
        const nextPendingReminderAt = reminderDates.find((date) => date.getTime() > new Date(scheduledReminderAt).getTime());

        subscription.lastReminderSentAt = scheduledReminderAt;
        subscription.nextReminderAt = nextPendingReminderAt || null;
        subscription.queued = false;
        await subscription.save();

        completeReminderJob(jobContext);
    } catch (error) {
        logReminderWorker('Job failed', {
            ...jobContext,
            extra: { error: error.message },
        });
        await logFailed({
            subscriptionId,
            userId: getUserId(subscription),
            jobId: job.id,
            attempt,
            scheduledFor: jobReminderAt || subscription?.nextReminderAt,
            error,
            metadata: {
                processingStartedAt,
                reminderDate: jobReminderAt || subscription?.nextReminderAt,
            },
        });
        throw error;
    }
};

export const reminderWorker = new Worker(reminderQueueName, processReminderJob, {
    connection: Connection,
});

reminderWorker.on('error', (error) => {
    logReminderWorker('Worker error', {
        extra: { error: error.message },
    });
});

reminderWorker.on('failed', async (job, error) => {
    if (!job || job.attemptsMade >= (job.opts.attempts || 1)) {
        return;
    }

    try {
        const subscription = await Subscription.findById(job.data?.subscriptionId)
            .select('_id user nextReminderAt')
            .lean();

        if (!subscription) {
            return;
        }

        await logRetry({
            subscriptionId: subscription._id,
            userId: subscription.user,
            jobId: job.id,
            attempt: job.attemptsMade + 1,
            scheduledFor: job.data?.reminderDate || subscription.nextReminderAt,
            error,
            metadata: {
                failedAttempt: job.attemptsMade,
                reminderDate: job.data?.reminderDate || subscription.nextReminderAt,
            },
        });
    } catch (retryLogError) {
        logReminderWorker('Retry log failed', {
            jobId: job.id,
            subscriptionId: job.data?.subscriptionId,
            extra: { error: retryLogError.message },
        });
    }
});
