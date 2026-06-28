import Subscription from "../models/subscription.model.js";
import { generateNotificationsForUser } from "./notifications.controller.js";

export const createSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.create({
            ...req.body,
            user: req.user._id
        });

        await generateNotificationsForUser(req.user._id);

        res.status(201).json({ success: true, data: subscription });

    } catch (error) {
        next(error);
    }
}

export const getUserSubscriptions = async (req, res, next) => {
    try {
        if (req.user.id !== req.params.id) {
            const error = new Error('You are not owner');
            error.status = 401;
            throw error;
        }

        const subcriptions = await Subscription.find({ user: req.params.id });

        res.status(200).json({ success: true, data: subcriptions });

    } catch (error) {
        next(error);
    }
}

export const getSubscriptions = async (req, res, next) => {
    try {
        // list for authenticated user with filters, search, sort, pagination
        const userId = req.user._id;
        const {
            q,
            category,
            billingCycle,
            status,
            archived,
            sort = 'createdAt_desc',
            page = 1,
            limit = 100,
        } = req.query;

        const query = { user: userId };
        if (archived === 'true') {
            query.archived = true;
        } else if (archived !== 'all') {
            query.archived = { $ne: true };
        }

        if (q) {
            query.$or = [
                { name: { $regex: q, $options: 'i' } },
                { website: { $regex: q, $options: 'i' } },
            ];
        }

        if (category) query.category = category;
        if (billingCycle) query.billingCycle = billingCycle;
        if (status) query.status = status;

        const sortMap = {
            price_asc: { price: 1 },
            price_desc: { price: -1 },
            renewal_asc: { nextBillingDate: 1 },
            renewal_desc: { nextBillingDate: -1 },
            createdAt_asc: { createdAt: 1 },
            createdAt_desc: { createdAt: -1 },
        };
        const sortOption = sortMap[sort] || sortMap.createdAt_desc;

        const skip = (Number(page) - 1) * Number(limit);

        const [items, total] = await Promise.all([
            Subscription.find(query)
                .sort(sortOption)
                .skip(skip)
                .limit(Number(limit)),
            Subscription.countDocuments(query),
        ]);

        res.status(200).json({ success: true, data: items, meta: { total, page: Number(page), limit: Number(limit) } });
    } catch (error) {
        next(error);
    }
};

export const getSubscriptionById = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);
        if (!subscription) {
            const error = new Error('Subscription not found');
            error.status = 404;
            throw error;
        }
        if (subscription.user.toString() !== req.user._id.toString()) {
            const error = new Error('You are not owner');
            error.status = 401;
            throw error;
        }

        res.status(200).json({ success: true, data: subscription });
    } catch (error) {
        next(error);
    }
};

export const updateSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);
        if (!subscription) {
            const error = new Error("Subscription not found");
            error.status = 404;
            throw error;
        }

        if (subscription.user.toString() !== req.user._id.toString()) {
            const error = new Error("You are not owner");
            error.status = 401;
            throw error;
        }

        Object.assign(subscription, req.body);
        if (req.body.startDate || req.body.billingCycle) {
            subscription.nextBillingDate = req.body.nextBillingDate || undefined;
        }
        const updatedSubscription = await subscription.save();

        await generateNotificationsForUser(req.user._id);

        res.status(200).json({ success: true, data: updatedSubscription });
    }
    catch (error) {
        next(error);
    }
};

export const deleteSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            const error = new Error("Subscription not found");
            error.status = 404;
            throw error;
        }

        if (subscription.user.toString() !== req.user.id) {
            const error = new Error("You are not owner");
            error.status = 401;
            throw error;
        }

        await subscription.deleteOne();

        res.status(200).json({ success: true, message: "Subscription deleted " });
    }
    catch (error) {
        next(error);
    }
};

export const renewSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            const error = new Error("Subscription not found");
            error.status = 404;
            throw error;
        }

        if (subscription.user.toString() !== req.user._id.toString()) {
            const error = new Error("You are not owner");
            error.status = 401;
            throw error;
        }

        const cycleToMonths = {
            Monthly: 1,
            Quarterly: 3,
            'Half Yearly': 6,
            Yearly: 12,
        };
        const nextBillingDate = new Date(subscription.nextBillingDate || new Date());
        nextBillingDate.setMonth(nextBillingDate.getMonth() + (cycleToMonths[subscription.billingCycle] || 1));

        subscription.nextBillingDate = nextBillingDate;
        subscription.status = 'active';
        await subscription.save();

        await generateNotificationsForUser(req.user._id);

        res.status(200).json({ success: true, data: subscription });
    } catch (error) {
        next(error);
    }
};

export const cancelSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            const error = new Error("Subscription not found");
            error.status = 404;
            throw error;
        }

        if (subscription.user.toString() !== req.user._id.toString()) {
            const error = new Error("You are not owner");
            error.status = 401;
            throw error;
        }

        if (subscription.status !== "active") {
            const error = new Error("Only active subscriptions can be cancelled");
            error.status = 400;
            throw error;
        }

        subscription.status = "cancelled";

        await subscription.save();

        res.status(200).json({ success: true, data: subscription });
    }
    catch (error) {
        next(error);
    }
};

export const archiveSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            const error = new Error("Subscription not found");
            error.status = 404;
            throw error;
        }

        if (subscription.user.toString() !== req.user._id.toString()) {
            const error = new Error("You are not owner");
            error.status = 401;
            throw error;
        }

        if (subscription.status !== "cancelled") {
            const error = new Error("Only cancelled subscriptions can be archived");
            error.status = 400;
            throw error;
        }

        subscription.archived = true;
        await subscription.save();

        res.status(200).json({ success: true, data: subscription });
    } catch (error) {
        next(error);
    }
};

export const getUpcomingRenewals = async (req, res, next) => {
    try {
        const today = new Date();
        const nextWeek = new Date();

        nextWeek.setDate(today.getDate() + 7);

        const subscriptions = await Subscription.find({
            user: req.user._id,
            status: 'active',
            archived: { $ne: true },
            nextBillingDate: {
                $gte: today,
                $lte: nextWeek
            }
        });

        if (subscriptions.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No upcoming renewals",
                data: subscriptions
            });
        }

        res.status(200).json({ success: true, data: subscriptions });
    }
    catch (error) {
        next(error);
    }
};
