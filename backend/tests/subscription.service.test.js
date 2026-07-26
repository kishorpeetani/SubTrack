import test from 'node:test';
import assert from 'node:assert/strict';

import { prepareReminderData } from '../services/subscription.service.js';

const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
const nextMonthIso = nextMonth.toISOString();
const reminderAtIso = new Date(nextMonth.getTime() - 24 * 60 * 60 * 1000).toISOString();

test('uses an explicit reminderAt when provided', () => {
    const result = prepareReminderData({}, {
        startDate: '2025-01-01T00:00:00.000Z',
        billingCycle: 'Monthly',
        nextBillingDate: nextMonthIso,
        reminderAt: reminderAtIso,
    });

    assert.equal(result.nextReminderAt.toISOString(), reminderAtIso);
});

test('rejects reminderAt that falls after the renewal date', () => {
    assert.throws(() => {
        prepareReminderData({}, {
            startDate: '2025-01-01T00:00:00.000Z',
            billingCycle: 'Monthly',
            nextBillingDate: nextMonthIso,
            reminderAt: new Date(nextMonth.getTime() + 24 * 60 * 60 * 1000).toISOString(),
        });
    }, /reminderAt/i);
});
