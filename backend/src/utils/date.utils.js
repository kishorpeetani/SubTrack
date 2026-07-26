import { DateTime } from 'luxon';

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

export function getReminderDates({ nextBillingDate, reminderDaysBefore, reminderTime, timezone }) {
    const requestedZone = timezone || 'UTC';
    const zone = DateTime.local().setZone(requestedZone).isValid ? requestedZone : 'UTC';
    const reminderOffsets = Array.isArray(reminderDaysBefore) && reminderDaysBefore.length
        ? reminderDaysBefore
        : [3];
    const [hours, minutes] = (reminderTime || '09:00').split(':').map(Number);

    if (zone === 'UTC' && requestedZone !== 'UTC') {
        console.warn('[date-utils] Invalid timezone provided for reminder calculation; falling back to UTC.', {
            timezone: requestedZone,
        });
    }

    const billingDate = DateTime.fromJSDate(new Date(nextBillingDate), { zone: 'UTC' });
    const billingCalendarDate = DateTime.fromObject(
        {
            year: billingDate.year,
            month: billingDate.month,
            day: billingDate.day,
        },
        { zone }
    );

    return [...reminderOffsets]
        .sort((left, right) => right - left)
        .map((daysBeforeReminder) => {
            return billingCalendarDate
                .minus({ days: daysBeforeReminder })
                .set({
                    hour: hours,
                    minute: minutes,
                    second: 0,
                    millisecond: 0,
                })
                .toUTC()
                .toJSDate();
        });
}

export function getReminderAtForBillingDate({ nextBillingDate, reminderAt, previousBillingDate }) {
    if (!reminderAt) {
        return null;
    }

    const parsedReminderAt = new Date(reminderAt);
    if (Number.isNaN(parsedReminderAt.getTime())) {
        return null;
    }

    const baseReminderDate = DateTime.fromJSDate(parsedReminderAt, { zone: 'UTC' });
    const baseBillingDate = previousBillingDate ? new Date(previousBillingDate) : new Date(nextBillingDate);
    const offsetDays = Math.round(
        DateTime.fromJSDate(baseBillingDate, { zone: 'UTC' })
            .startOf('day')
            .diff(baseReminderDate.startOf('day'), 'days').days
    );

    return DateTime.fromJSDate(new Date(nextBillingDate), { zone: 'UTC' })
        .plus({ days: offsetDays })
        .set({
            hour: baseReminderDate.hour,
            minute: baseReminderDate.minute,
            second: 0,
            millisecond: 0,
        })
        .toJSDate();
}

export function getNextReminderAt({ nextBillingDate, reminderDays, reminderDaysBefore, reminderTime, timezone }) {
    const reminderDates = getReminderDates({
        nextBillingDate,
        reminderDaysBefore: reminderDaysBefore || [reminderDays ?? 3],
        reminderTime,
        timezone,
    });

    return reminderDates[0];
}

export function advanceToNextBillingCycle(subscription) {
    const currentBillingDate = subscription.nextBillingDate || subscription.startDate;
    const nextBillingDate = getNextBillingDate({
        startDate: currentBillingDate,
        billingCycle: subscription.billingCycle,
    });
    const nextReminderAt = getReminderAtForBillingDate({
        nextBillingDate,
        reminderAt: subscription.reminderAt || subscription.nextReminderAt,
        previousBillingDate: currentBillingDate,
    });

    return {
        nextBillingDate,
        nextReminderAt,
    };
}
