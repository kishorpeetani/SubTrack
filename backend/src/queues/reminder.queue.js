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

const getReminderJobId = (subscriptionId, reminderDate) => {
    if (!reminderDate) {
        return String(subscriptionId);
    }

    return `${subscriptionId}:${new Date(reminderDate).toISOString()}`;
};

export const jobExists = async (subscriptionId, reminderDate) => {
    const job = await reminderQueue.getJob(getReminderJobId(subscriptionId, reminderDate));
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
    const jobId = getReminderJobId(subscriptionId, nextReminderAt);
    const scheduledAt = new Date(nextReminderAt);
    const delay = Math.max(scheduledAt.getTime() - Date.now(), 0);

    if (await jobExists(subscriptionId, nextReminderAt)) {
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
        { subscriptionId, reminderDate: scheduledAt },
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
