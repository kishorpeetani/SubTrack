import Subscription from '../../models/subscription.model.js';
import { jobExists, scheduleReminderJob } from '../queues/reminder.queue.js';
import { getReminderDates } from '../utils/date.utils.js';
import { logScheduled } from './reminderLog.service.js';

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
            $lte: oneHourFromNow,
        },
    })
        .select('_id user nextBillingDate reminderDaysBefore reminderTime timezone nextReminderAt lastReminderSentAt')
        .lean();

    logReminderScheduler('Number of subscriptions found', {
        extra: { count: subscriptions.length },
    });

    for (const subscription of subscriptions) {
        const subscriptionId = subscription._id.toString();
        const reminderDates = getReminderDates({
            nextBillingDate: subscription.nextBillingDate,
            reminderDaysBefore: subscription.reminderDaysBefore,
            reminderTime: subscription.reminderTime,
            timezone: subscription.timezone,
        });
        const reminderDatesInWindow = reminderDates.filter((reminderDate) => {
            const reminderTime = reminderDate.getTime();
            return reminderTime >= now.getTime()
                && reminderTime <= oneHourFromNow.getTime()
                && reminderTime !== new Date(subscription.lastReminderSentAt || 0).getTime();
        });

        try {
            let scheduledCount = 0;

            for (const reminderDate of reminderDatesInWindow) {
                if (await jobExists(subscriptionId, reminderDate)) {
                    logReminderScheduler('Duplicate detected', {
                        subscriptionId,
                        jobId: `${subscriptionId}:${reminderDate.toISOString()}`,
                        nextReminderAt: reminderDate,
                    });
                    continue;
                }

                const job = await scheduleReminderJob(subscriptionId, reminderDate);

                if (!job) {
                    logReminderScheduler('Skipped subscription', {
                        subscriptionId,
                        nextReminderAt: reminderDate,
                        extra: { reason: 'queue_did_not_accept_job' },
                    });
                    continue;
                }

                await logScheduled({
                    subscriptionId,
                    userId: subscription.user,
                    jobId: job.id,
                    attempt: 1,
                    scheduledFor: reminderDate,
                    metadata: {
                        source: 'reminder_scheduler',
                        reminderDate,
                    },
                });

                scheduledCount += 1;

                logReminderScheduler('Scheduled subscription', {
                    subscriptionId,
                    jobId: job.id,
                    nextReminderAt: reminderDate,
                });
            }

            if (scheduledCount > 0) {
                await Subscription.updateOne(
                    { _id: subscriptionId, queued: false },
                    { $set: { queued: true } }
                );
            }
        } catch (error) {
            logReminderScheduler('Skipped subscription', {
                subscriptionId,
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
