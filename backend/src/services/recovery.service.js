import Subscription from '../../models/subscription.model.js';
import { jobExists, scheduleReminderJob } from '../queues/reminder.queue.js';

const logRecovery = (message, { subscriptionId, jobId, extra = {} } = {}) => {
    console.log(`[recovery] ${message}`, {
        subscriptionId,
        jobId,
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

export const recoverReminderJobs = async () => {
    const now = new Date();
    let checked = 0;
    let recreated = 0;
    let alreadyPresent = 0;
    let overdueRecovered = 0;

    logRecovery('Recovery started');

    const subscriptions = await Subscription.find({
        status: 'active',
        archived: false,
        queued: true,
        nextReminderAt: { $ne: null },
    })
        .select('_id nextReminderAt lastReminderSentAt')
        .lean();

    for (const subscription of subscriptions) {
        const subscriptionId = subscription._id.toString();
        const nextReminderAt = subscription.nextReminderAt;
        const jobContext = {
            subscriptionId,
            jobId: subscriptionId,
            extra: { nextReminderAt },
        };

        checked += 1;

        try {
            if (await jobExists(subscriptionId, nextReminderAt)) {
                alreadyPresent += 1;
                logRecovery('Jobs already present', jobContext);
                continue;
            }

            const isOverdue = new Date(nextReminderAt).getTime() < now.getTime();

            if (isOverdue && datesAreEqual(subscription.lastReminderSentAt, nextReminderAt)) {
                logRecovery('Jobs checked', {
                    ...jobContext,
                    extra: {
                        nextReminderAt,
                        reason: 'overdue_reminder_already_sent',
                    },
                });
                continue;
            }

            const job = await scheduleReminderJob(subscriptionId, nextReminderAt);

            if (!job) {
                logRecovery('Jobs checked', {
                    ...jobContext,
                    extra: {
                        nextReminderAt,
                        reason: 'recreate_failed',
                    },
                });
                continue;
            }

            recreated += 1;
            if (isOverdue) {
                overdueRecovered += 1;
                logRecovery('Overdue reminders recovered', {
                    subscriptionId,
                    jobId: job.id,
                    extra: { nextReminderAt },
                });
            }

            logRecovery('Jobs recreated', {
                subscriptionId,
                jobId: job.id,
                extra: { nextReminderAt },
            });
        } catch (error) {
            logRecovery('Jobs checked', {
                ...jobContext,
                extra: {
                    nextReminderAt,
                    reason: 'recovery_failed',
                    error: error.message,
                },
            });
        }
    }

    logRecovery('Recovery completed', {
        extra: {
            checked,
            recreated,
            alreadyPresent,
            overdueRecovered,
        },
    });
};
