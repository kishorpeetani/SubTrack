import Subscription from '../../models/subscription.model.js';
import { jobExists, scheduleReminderJob } from '../queues/reminder.queue.js';

const logReminderScheduler = (message, { subscriptionId, jobId, nextReminderAt, extra = {} } = {}) => {
    console.log(`[reminder-scheduler] ${message}`, {
        subscriptionId,
        jobId,
        nextReminderAt,
        timestamp: new Date().toISOString(),
        ...extra,
    });
};

export const scheduleUpcomingReminders = async () => {
    const now = new Date();
    const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

    logReminderScheduler('Scheduler started', {
        extra: {
            windowStart: now,
            windowEnd: oneHourFromNow,
        },
    });

    const subscriptions = await Subscription.find({
        status: 'active',
        archived: false,
        queued: false,
        nextReminderAt: {
            $ne: null,
            $gte: now,
            $lte: oneHourFromNow,
        },
    })
        .select('_id nextReminderAt')
        .lean();

    logReminderScheduler('Number of subscriptions found', {
        extra: { count: subscriptions.length },
    });

    for (const subscription of subscriptions) {
        const subscriptionId = subscription._id.toString();
        const nextReminderAt = subscription.nextReminderAt;

        try {
            if (await jobExists(subscriptionId)) {
                logReminderScheduler('Duplicate detected', {
                    subscriptionId,
                    jobId: subscriptionId,
                    nextReminderAt,
                });
                continue;
            }

            const job = await scheduleReminderJob(subscriptionId, nextReminderAt);

            if (!job) {
                logReminderScheduler('Skipped subscription', {
                    subscriptionId,
                    nextReminderAt,
                    extra: { reason: 'queue_did_not_accept_job' },
                });
                continue;
            }

            await Subscription.updateOne(
                { _id: subscriptionId, queued: false },
                { $set: { queued: true } }
            );

            logReminderScheduler('Scheduled subscription', {
                subscriptionId,
                jobId: job.id,
                nextReminderAt,
            });
        } catch (error) {
            logReminderScheduler('Skipped subscription', {
                subscriptionId,
                nextReminderAt,
                extra: {
                    reason: 'scheduling_failed',
                    error: error.message,
                },
            });
        }
    }

    logReminderScheduler('Scheduler finished', {
        extra: { count: subscriptions.length },
    });
};
