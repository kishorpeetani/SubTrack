import ReminderLog from '../models/reminderLog.model.js';

const serializeError = (error) => {
    if (!error) {
        return undefined;
    }

    return {
        name: error.name,
        message: error.message,
        stack: error.stack,
    };
};

const createReminderLog = async ({
    subscriptionId,
    userId,
    jobId,
    event,
    status,
    message,
    error,
    attempt,
    scheduledFor,
    processedAt = new Date(),
    metadata,
}) => {
    if (!subscriptionId || !userId) {
        console.warn('[reminder-log] Reminder log skipped because required ids are missing.', {
            subscriptionId,
            userId,
            event,
        });
        return null;
    }

    try {
        return await ReminderLog.create({
            subscription: subscriptionId,
            user: userId,
            jobId,
            event,
            status,
            message,
            error: serializeError(error),
            attempt,
            scheduledFor,
            processedAt,
            metadata,
        });
    } catch (logError) {
        console.error('[reminder-log] Failed to create reminder log.', {
            subscriptionId,
            userId,
            jobId,
            event,
            error: logError.message,
        });
        return null;
    }
};

export const logScheduled = (payload) => {
    return createReminderLog({
        ...payload,
        event: 'scheduled',
        status: 'success',
        message: payload.message || 'Reminder job scheduled.',
    });
};

export const logProcessing = (payload) => {
    return createReminderLog({
        ...payload,
        event: 'processing',
        status: 'success',
        message: payload.message || 'Reminder job processing started.',
    });
};

export const logSent = (payload) => {
    return createReminderLog({
        ...payload,
        event: 'sent',
        status: 'success',
        message: payload.message || 'Reminder email sent.',
    });
};

export const logFailed = (payload) => {
    return createReminderLog({
        ...payload,
        event: 'failed',
        status: 'failure',
        message: payload.message || 'Reminder job failed.',
    });
};

export const logSkipped = (payload) => {
    return createReminderLog({
        ...payload,
        event: 'skipped',
        status: 'warning',
        message: payload.message || 'Reminder job skipped.',
    });
};

export const logRetry = (payload) => {
    return createReminderLog({
        ...payload,
        event: 'retried',
        status: 'warning',
        message: payload.message || 'Reminder job retry scheduled.',
    });
};
