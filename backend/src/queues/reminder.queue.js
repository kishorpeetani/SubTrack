import { Connection, Queue } from '../config/bullmq.js';

export const reminderQueueName = 'subscription-reminders';

const defaultJobOptions = {
    attempts: 5,
    backoff: {
        type: 'exponential',
        delay: 60 * 1000,
    },
    removeOnComplete: true,
    removeOnFail: false,
};

export const reminderQueue = new Queue(reminderQueueName, {
    connection: Connection,
    defaultJobOptions,
});

export const jobExists = async (subscriptionId) => {
    const job = await reminderQueue.getJob(String(subscriptionId));
    return Boolean(job);
};

export const removeReminderJob = async (subscriptionId) => {
    const job = await reminderQueue.getJob(String(subscriptionId));

    if (!job) {
        return false;
    }

    await job.remove();
    return true;
};

export const scheduleReminderJob = async (subscriptionId, nextReminderAt) => {
    const jobId = String(subscriptionId);
    const scheduledAt = new Date(nextReminderAt);
    const delay = scheduledAt.getTime() - Date.now();

    if (delay <= 0) {
        return false;
    }

    if (await jobExists(jobId)) {
        console.log('[queue] Duplicate reminder job ignored', {
            subscriptionId,
            jobId,
            scheduledAt,
            delay,
        });
        return false;
    }

    const job = await reminderQueue.add(
        'send-subscription-reminder',
        { subscriptionId },
        {
            jobId,
            delay,
        }
    );

    console.log('[queue] Reminder job scheduled', {
        subscriptionId,
        jobId: job.id,
        scheduledAt,
        delay,
    });

    return job;
};
