import Notification from "../models/notification.model.js";
import Subscription from "../models/subscription.model.js";

const ensureNotification = async (userId, subscription, type, title, message, dueDate) => {
    const match = {
        user: userId,
        subscription: subscription._id,
        type,
        dueDate: new Date(dueDate),
    };
    const existing = await Notification.findOne(match);
    if (!existing) {
        await Notification.create({
            user: userId,
            subscription: subscription._id,
            type,
            title,
            message,
            dueDate,
        });
    }
};

export const generateNotificationsForUser = async (userId) => {
    const now = new Date();
    const soon = new Date(now);
    soon.setDate(now.getDate() + 3);

    const subs = await Subscription.find({ user: userId }).lean();
    for (const sub of subs) {
        if (sub.status === 'active' && sub.nextBillingDate) {
            const nextDate = new Date(sub.nextBillingDate);
            if (nextDate >= now && nextDate <= soon) {
                await ensureNotification(
                    userId,
                    sub,
                    'renewal',
                    `${sub.name} renews soon`,
                    `${sub.name} renews on ${nextDate.toLocaleDateString()}`,
                    nextDate
                );
            }
        }

        if (sub.status === 'expired') {
            const expiredDate = sub.nextBillingDate ? new Date(sub.nextBillingDate) : new Date(sub.startDate);
            await ensureNotification(
                userId,
                sub,
                'expired',
                `${sub.name} has expired`,
                `${sub.name} expired on ${expiredDate.toLocaleDateString()}`,
                expiredDate
            );
        }
    }
};

export const getNotifications = async (req, res, next) => {
    try {
        await generateNotificationsForUser(req.user._id);
        const notifications = await Notification.find({ user: req.user._id }).sort({ read: 1, createdAt: -1 });
        const unreadCount = await Notification.countDocuments({ user: req.user._id, read: false });
        res.status(200).json({ success: true, data: notifications, meta: { unreadCount } });
    } catch (error) {
        next(error);
    }
};

export const markNotificationRead = async (req, res, next) => {
    try {
        const notification = await Notification.findOne({ _id: req.params.id, user: req.user._id });
        if (!notification) {
            const error = new Error('Notification not found');
            error.status = 404;
            throw error;
        }
        notification.read = true;
        await notification.save();
        res.status(200).json({ success: true, data: notification });
    } catch (error) {
        next(error);
    }
};

export const markAllNotificationsRead = async (req, res, next) => {
    try {
        await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
        res.status(200).json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
        next(error);
    }
};

export const refreshNotifications = async (req, res, next) => {
    try {
        await generateNotificationsForUser(req.user._id);
        const notifications = await Notification.find({ user: req.user._id }).sort({ read: 1, createdAt: -1 });
        res.status(200).json({ success: true, data: notifications });
    } catch (error) {
        next(error);
    }
};
