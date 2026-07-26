import cron from 'node-cron';
import Subscription from '../models/subscription.model.js';
import { generateNotificationsForUser } from '../controllers/notifications.controller.js';
import { sendRenewalReminderEmail, sendExpiredSubscriptionEmail } from '../utils/email.service.js';
import { runReminderSchedulerJob } from '../src/jobs/reminderScheduler.job.js';

const formatDateString = (date) => new Date(date).toLocaleDateString();

const getRenewingSoonSubscriptions = async (now, soon) => {
    return Subscription.find({
        status: 'active',
        nextBillingDate: { $gte: now, $lte: soon },
    }).populate('user', 'name email').lean();
};

const getExpiredSubscriptions = async (now) => {
    return Subscription.find({
        nextBillingDate: { $lt: now },
        status: { $nin: ['expired', 'cancelled'] },
    }).populate('user', 'name email').lean();
};

const markSubscriptionsExpired = async (subscriptions) => {
    if (!subscriptions.length) {
        return [];
    }

    const ids = subscriptions.map((subscription) => subscription._id);
    await Subscription.updateMany({ _id: { $in: ids } }, { status: 'expired' });
    return subscriptions;
};

const sendReminderEmailBatch = async (subscriptions) => {
    await Promise.all(
        subscriptions.map((sub) => {
            if (!sub.user?.email) return Promise.resolve();
            return sendRenewalReminderEmail({
                to: sub.user.email,
                name: sub.user.name,
                subscriptionName: sub.name,
                nextBillingDate: formatDateString(sub.nextBillingDate),
                price: sub.price || 0,
            });
        })
    );
};

const sendExpiredEmailBatch = async (subscriptions) => {
    await Promise.all(
        subscriptions.map((sub) => {
            if (!sub.user?.email) return Promise.resolve();
            return sendExpiredSubscriptionEmail({
                to: sub.user.email,
                name: sub.user.name,
                subscriptionName: sub.name,
                nextBillingDate: formatDateString(sub.nextBillingDate),
            });
        })
    );
};

const runDailySubscriptionTasks = async () => {
    const now = new Date();
    const soon = new Date(now);
    soon.setDate(now.getDate() + 3);

    const expiredCandidates = await getExpiredSubscriptions(now);
    const newlyExpired = await markSubscriptionsExpired(expiredCandidates);

    const renewingSoon = await getRenewingSoonSubscriptions(now, soon);

    const userIds = new Set();
    [...newlyExpired, ...renewingSoon].forEach((sub) => {
        if (sub.user?._id) {
            userIds.add(sub.user._id.toString());
        }
    });

    for (const userId of userIds) {
        try {
            await generateNotificationsForUser(userId);
        } catch (error) {
            console.error('Notification generation failed for user', userId, error);
        }
    }

    await sendReminderEmailBatch(renewingSoon);
    await sendExpiredEmailBatch(newlyExpired);
};

export const startDailySubscriptionJobs = () => {
    cron.schedule('0 * * * *', async () => {
        console.log('[scheduler] Running hourly reminder scheduler job');
        try {
            await runReminderSchedulerJob();
            console.log('[scheduler] Hourly reminder scheduler job completed');
        } catch (error) {
            console.error('[scheduler] Hourly reminder scheduler job failed', error);
        }
    }, {
        timezone: 'UTC',
    });

    cron.schedule('0 6 * * *', async () => {
        console.log('[scheduler] Running daily subscription job');
        try {
            await runDailySubscriptionTasks();
            console.log('[scheduler] Daily subscription job completed');
        } catch (error) {
            console.error('[scheduler] Daily subscription job failed', error);
        }
    }, {
        timezone: 'UTC',
    });

    runDailySubscriptionTasks().catch((error) => {
        console.error('[scheduler] Initial run failed', error);
    });
};
