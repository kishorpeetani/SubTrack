import Subscription from "../models/subscription.model.js";
import { advanceToNextBillingCycle, getNextBillingDate, getReminderDates } from "../src/utils/date.utils.js";

const reminderScheduleFields = [
    'startDate',
    'billingCycle',
    'reminderAt',
    'reminderDays',
    'reminderDaysBefore',
    'reminderTime',
    'timezone',
    'nextBillingDate',
];

const defaultReminderDaysBefore = [3];
const defaultReminderTime = '09:00';
const defaultTimezone = 'Asia/Kolkata';

const hasReminderScheduleChanges = (updates) => {
    return reminderScheduleFields.some((field) => Object.prototype.hasOwnProperty.call(updates, field));
};

const parseReminderAt = (value) => {
    if (!value) return null;

    const parsedValue = new Date(value);
    if (Number.isNaN(parsedValue.getTime())) {
        throw new Error('reminderAt must be a valid date');
    }

    return parsedValue;
};

const normalizeReminderDaysBefore = (source = {}) => {
    if (Array.isArray(source.reminderDaysBefore) && source.reminderDaysBefore.length) {
        return source.reminderDaysBefore;
    }

    if (Object.prototype.hasOwnProperty.call(source, 'reminderDays')) {
        return [source.reminderDays];
    }

    return defaultReminderDaysBefore;
};

const normalizeReminderPayload = (payload) => {
    const normalized = { ...payload };

    if (Object.prototype.hasOwnProperty.call(normalized, 'reminderDays')) {
        normalized.reminderDaysBefore = [normalized.reminderDays];
        delete normalized.reminderDays;
    }

    return normalized;
};

const validateReminderAt = ({ reminderAt, nextBillingDate, subscription }) => {
    const parsedReminderAt = parseReminderAt(reminderAt);

    if (!parsedReminderAt) {
        return null;
    }

    if (nextBillingDate && parsedReminderAt.getTime() > new Date(nextBillingDate).getTime()) {
        throw new Error('reminderAt cannot be after the renewal date');
    }

    if (!subscription && parsedReminderAt.getTime() < Date.now() - 60_000) {
        throw new Error('reminderAt must be in the future');
    }

    return parsedReminderAt;
};

export function prepareReminderData(subscription, updates = {}) {
    const nextBillingDate = updates.nextBillingDate || subscription.nextBillingDate || getNextBillingDate({
        startDate: updates.startDate || subscription.startDate,
        billingCycle: updates.billingCycle || subscription.billingCycle,
    });

    const explicitReminderAt = Object.prototype.hasOwnProperty.call(updates, 'reminderAt')
        ? updates.reminderAt
        : subscription.reminderAt;
    const isNewSubscription = !(subscription && subscription._id);

    const reminderAt = validateReminderAt({
        reminderAt: explicitReminderAt,
        nextBillingDate,
        subscription: isNewSubscription,
    });

    if (reminderAt) {
        return {
            nextBillingDate,
            nextReminderAt: reminderAt,
            reminderAt,
            queued: false,
        };
    }

    const reminderDates = getReminderDates({
        nextBillingDate,
        reminderDaysBefore: Object.prototype.hasOwnProperty.call(updates, 'reminderDaysBefore') || Object.prototype.hasOwnProperty.call(updates, 'reminderDays')
            ? normalizeReminderDaysBefore(updates)
            : normalizeReminderDaysBefore(subscription),
        reminderTime: updates.reminderTime || subscription.reminderTime || defaultReminderTime,
        timezone: updates.timezone || subscription.timezone || defaultTimezone,
    });

    return {
        nextBillingDate,
        nextReminderAt: reminderDates[0],
        reminderAt: null,
        queued: false,
    };
}

export const createSubscriptionWithReminderData = async (payload) => {
    const normalizedPayload = normalizeReminderPayload(payload);
    const reminderData = prepareReminderData(normalizedPayload, normalizedPayload);

    return Subscription.create({
        ...normalizedPayload,
        ...reminderData,
    });
};

export const updateSubscriptionWithReminderData = async (subscription, updates) => {
    const normalizedUpdates = normalizeReminderPayload(updates);
    const { queued, nextReminderAt, ...safeUpdates } = normalizedUpdates;
    const scheduleChanged = hasReminderScheduleChanges(safeUpdates);

    void queued;
    void nextReminderAt;

    Object.assign(subscription, safeUpdates);

    if (scheduleChanged) {
        if ((safeUpdates.startDate || safeUpdates.billingCycle) && !safeUpdates.nextBillingDate) {
            subscription.nextBillingDate = undefined;
        }

        Object.assign(subscription, prepareReminderData(subscription, safeUpdates));
    }

    return subscription.save();
};

export const renewSubscriptionBillingCycle = async (subscription) => {
    Object.assign(subscription, {
        ...advanceToNextBillingCycle(subscription),
        queued: false,
        status: 'active',
    });

    return subscription.save();
};
