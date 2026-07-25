function addMonths(date, months) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
}

export function getNextBillingDate({ startDate, billingCycle }) {
    const cycleToMonths = {
        Monthly: 1,
        Quarterly: 3,
        'Half Yearly': 6,
        Yearly: 12,
    };

    const months = cycleToMonths[billingCycle] || 1;
    return addMonths(startDate || new Date(), months);
}

export function getNextReminderAt({ nextBillingDate, reminderDays, reminderTime, timezone }) {
    const nextReminderAt = new Date(nextBillingDate);
    const daysBeforeReminder = reminderDays || 0;
    const [hours, minutes] = reminderTime.split(':').map(Number);

    // TODO: Convert from the subscription timezone into UTC using Luxon or date-fns-tz.
    // For now this preserves the existing local Date behavior.
    void timezone;

    nextReminderAt.setDate(nextReminderAt.getDate() - daysBeforeReminder);
    nextReminderAt.setHours(hours, minutes, 0, 0);

    return nextReminderAt;
}

export function advanceToNextBillingCycle(subscription) {
    const nextBillingDate = getNextBillingDate({
        startDate: subscription.nextBillingDate || subscription.startDate,
        billingCycle: subscription.billingCycle,
    });
    const nextReminderAt = getNextReminderAt({
        nextBillingDate,
        reminderDays: subscription.reminderDays,
        reminderTime: subscription.reminderTime,
        timezone: subscription.timezone,
    });

    return {
        nextBillingDate,
        nextReminderAt,
    };
}
