import { scheduleUpcomingReminders } from '../services/reminderScheduler.service.js';

export const runReminderSchedulerJob = () => {
    return scheduleUpcomingReminders();
};
