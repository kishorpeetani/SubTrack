import { Worker } from 'bullmq';

import Subscription from '../../models/subscription.model.js';
import { sendRenewalReminderEmail } from '../../utils/email.service.js';
import { Connection } from '../config/bullmq.js';
import { reminderQueueName } from '../queues/reminder.queue.js';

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

const processReminderJob = async (job) => {
    const { subscriptionId } = job.data || {};
    const jobContext = { jobId: job.id, subscriptionId };

    logReminderWorker('Job started', jobContext);

    try {
        const subscription = await Subscription.findById(subscriptionId).populate('user', 'name email');

        if (!subscription) {
            logReminderWorker('Subscription missing; job completed without processing', {
                ...jobContext,
                extra: { reason: 'subscription_not_found' },
            });
            completeReminderJob(jobContext);
            return;
        }

        logReminderWorker('Subscription loaded', jobContext);

        if (subscription.status !== 'active') {
            logReminderWorker('Inactive skipped', {
                ...jobContext,
                extra: { status: subscription.status },
            });
            completeReminderJob(jobContext);
            return;
        }

        if (subscription.archived === true) {
            logReminderWorker('Archived skipped', jobContext);
            completeReminderJob(jobContext);
            return;
        }

        if (!subscription.nextReminderAt) {
            logReminderWorker('Reminder skipped because nextReminderAt is null', {
                ...jobContext,
                extra: { reason: 'next_reminder_at_missing' },
            });
            completeReminderJob(jobContext);
            return;
        }

        if (datesAreEqual(subscription.lastReminderSentAt, subscription.nextReminderAt)) {
            logReminderWorker('Duplicate skipped', {
                ...jobContext,
                extra: {
                    lastReminderSentAt: subscription.lastReminderSentAt,
                    nextReminderAt: subscription.nextReminderAt,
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

        subscription.lastReminderSentAt = subscription.nextReminderAt;
        subscription.queued = false;
        await subscription.save();

        completeReminderJob(jobContext);
    } catch (error) {
        logReminderWorker('Job failed', {
            ...jobContext,
            extra: { error: error.message },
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
