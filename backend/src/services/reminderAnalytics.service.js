import mongoose from 'mongoose';

import ReminderLog from '../models/reminderLog.model.js';

export const getReminderStats = async ({ from, to, subscriptionId, userId } = {}) => {
    const match = {};

    if (from || to) {
        match.processedAt = {};
        if (from) {
            match.processedAt.$gte = new Date(from);
        }
        if (to) {
            match.processedAt.$lte = new Date(to);
        }
    }

    if (subscriptionId) {
        match.subscription = new mongoose.Types.ObjectId(subscriptionId);
    }

    if (userId) {
        match.user = new mongoose.Types.ObjectId(userId);
    }

    const [stats = {}] = await ReminderLog.aggregate([
        { $match: match },
        {
            $group: {
                _id: null,
                totalReminders: {
                    $sum: {
                        $cond: [{ $in: ['$event', ['sent', 'failed', 'skipped']] }, 1, 0],
                    },
                },
                sentReminders: {
                    $sum: { $cond: [{ $eq: ['$event', 'sent'] }, 1, 0] },
                },
                failedReminders: {
                    $sum: { $cond: [{ $eq: ['$event', 'failed'] }, 1, 0] },
                },
                skippedReminders: {
                    $sum: { $cond: [{ $eq: ['$event', 'skipped'] }, 1, 0] },
                },
                retryCount: {
                    $sum: { $cond: [{ $eq: ['$event', 'retried'] }, 1, 0] },
                },
                averageProcessingTime: {
                    $avg: {
                        $cond: [
                            {
                                $and: [
                                    { $ne: ['$metadata.processingStartedAt', null] },
                                    { $ne: ['$processedAt', null] },
                                ],
                            },
                            {
                                $subtract: [
                                    '$processedAt',
                                    { $toDate: '$metadata.processingStartedAt' },
                                ],
                            },
                            null,
                        ],
                    },
                },
            },
        },
        {
            $project: {
                _id: 0,
                totalReminders: 1,
                sentReminders: 1,
                failedReminders: 1,
                skippedReminders: 1,
                retryCount: 1,
                successRate: {
                    $cond: [
                        { $eq: ['$totalReminders', 0] },
                        0,
                        { $multiply: [{ $divide: ['$sentReminders', '$totalReminders'] }, 100] },
                    ],
                },
                failureRate: {
                    $cond: [
                        { $eq: ['$totalReminders', 0] },
                        0,
                        { $multiply: [{ $divide: ['$failedReminders', '$totalReminders'] }, 100] },
                    ],
                },
                averageProcessingTime: 1,
            },
        },
    ]);

    return {
        totalReminders: stats.totalReminders || 0,
        sentReminders: stats.sentReminders || 0,
        failedReminders: stats.failedReminders || 0,
        skippedReminders: stats.skippedReminders || 0,
        retryCount: stats.retryCount || 0,
        successRate: stats.successRate || 0,
        failureRate: stats.failureRate || 0,
        averageProcessingTime: stats.averageProcessingTime || null,
    };
};
