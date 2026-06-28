import Subscription from "../models/subscription.model.js";

const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const billingCycleMonths = {
    Monthly: 1,
    Quarterly: 3,
    "Half Yearly": 6,
    Yearly: 12,
};

const buildTrendData = (months, monthlyMap) =>
    months.map((month) => ({
        name: month.label,
        value: monthlyMap[month.key] || 0,
    }));

export const getAnalytics = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const today = new Date();
        const upcomingWindow = new Date();
        upcomingWindow.setDate(today.getDate() + 7);

        const visibleActiveQuery = { user: userId, status: 'active', archived: { $ne: true } };

        const activeCount = await Subscription.countDocuments(visibleActiveQuery);

        const subscriptions = await Subscription.find(visibleActiveQuery).lean();

        const monthlySpend = subscriptions.reduce((sum, sub) => {
            const months = billingCycleMonths[sub.billingCycle] || 1;
            return sum + (sub.price || 0) / months;
        }, 0);
        const yearlySpend = monthlySpend * 12;

        const upcomingRenewalsCount = await Subscription.countDocuments({
            user: userId,
            status: 'active',
            archived: { $ne: true },
            nextBillingDate: { $gte: today, $lte: upcomingWindow },
        });

        const categoryAgg = await Subscription.aggregate([
            { $match: visibleActiveQuery },
            { $group: { _id: '$category', total: { $sum: '$price' }, count: { $sum: 1 } } },
            { $sort: { total: -1 } },
        ]);

        const monthlyDataAgg = await Subscription.aggregate([
            {
                $match: {
                    user: userId,
                    status: 'active',
                    archived: { $ne: true },
                    nextBillingDate: { $gte: new Date(today.getFullYear(), today.getMonth() - 5, 1), $lte: today },
                },
            },
            {
                $group: {
                    _id: {
                        year: { $year: '$nextBillingDate' },
                        month: { $month: '$nextBillingDate' },
                    },
                    total: { $sum: '$price' },
                },
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]);

        const trendMonths = [];
        const monthKeys = [];
        for (let i = 5; i >= 0; i -= 1) {
            const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const label = `${monthNames[date.getMonth()]}`;
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            trendMonths.push({ label, key });
        }

        const monthlyMap = monthlyDataAgg.reduce((acc, row) => {
            const key = `${row._id.year}-${String(row._id.month).padStart(2, '0')}`;
            acc[key] = row.total;
            return acc;
        }, {});

        const trend = buildTrendData(trendMonths, monthlyMap);

        const topCategory = categoryAgg[0]?._id || null;
        const highestExpense = await Subscription.findOne(visibleActiveQuery).sort({ price: -1 }).lean();

        res.status(200).json({
            success: true,
            data: {
                summary: {
                    monthlySpend: Number(monthlySpend.toFixed(2)),
                    yearlySpend: Number(yearlySpend.toFixed(2)),
                    activeCount,
                    upcomingRenewalsCount,
                },
                trend,
                categoryBreakdown: categoryAgg.map((item) => ({ name: item._id, value: item.total })),
                categoryBar: categoryAgg.map((item) => ({ category: item._id, amount: item.total })),
                topCategory,
                highestExpense,
            },
        });
    } catch (error) {
        next(error);
    }
};
