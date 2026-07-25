import Subscription from "../models/subscription.model.js";
import { advanceToNextBillingCycle, getNextBillingDate, getNextReminderAt } from "../src/utils/date.utils.js";

const reminderScheduleFields = [
    'startDate',
    'billingCycle',
    'reminderDays',
    'reminderTime',
    'timezone',
    'nextBillingDate',
];

const defaultReminderDays = 3;
const defaultReminderTime = '09:00';
const defaultTimezone = 'Asia/Kolkata';

const hasReminderScheduleChanges = (updates) => {
    return reminderScheduleFields.some((field) => Object.prototype.hasOwnProperty.call(updates, field));
};

export function prepareReminderData(subscription, updates = {}) {
    const nextBillingDate = updates.nextBillingDate || subscription.nextBillingDate || getNextBillingDate({
        startDate: updates.startDate || subscription.startDate,
        billingCycle: updates.billingCycle || subscription.billingCycle,
    });
    const nextReminderAt = getNextReminderAt({
        nextBillingDate,
        reminderDays: updates.reminderDays ?? subscription.reminderDays ?? defaultReminderDays,
        reminderTime: updates.reminderTime || subscription.reminderTime || defaultReminderTime,
        timezone: updates.timezone || subscription.timezone || defaultTimezone,
    });

    return {
        nextBillingDate,
        nextReminderAt,
        queued: false,
    };
}

export const createSubscriptionWithReminderData = async (payload) => {
    const reminderData = prepareReminderData(payload);

    return Subscription.create({
        ...payload,
        ...reminderData,
    });
};

export const updateSubscriptionWithReminderData = async (subscription, updates) => {
    const { queued, nextReminderAt, ...safeUpdates } = updates;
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
