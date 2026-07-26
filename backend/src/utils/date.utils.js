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

    /*
     * MongoDB stores Date values as UTC instants, so reminders must be converted
     * before persistence instead of storing a wall-clock time.
     *
     * The user's timezone is required because "09:30" means 09:30 where that
     * user lives, not 09:30 in the server's timezone.
     *
     * Luxon resolves the zone offset for the exact reminder date, so daylight
     * saving changes are handled by the IANA timezone database without
     * hardcoded offsets.
     */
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
    const nextBillingDate = getNextBillingDate({
        startDate: subscription.nextBillingDate || subscription.startDate,
        billingCycle: subscription.billingCycle,
    });
    const reminderDates = getReminderDates({
        nextBillingDate,
        reminderDaysBefore: subscription.reminderDaysBefore,
        reminderTime: subscription.reminderTime,
        timezone: subscription.timezone,
    });

    return {
        nextBillingDate,
        nextReminderAt: reminderDates[0],
    };
}
