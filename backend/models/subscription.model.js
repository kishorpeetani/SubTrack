import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        name: {
            type: String,
            required: [true, 'Subscription name required'],
            trim: true,
            minLength: 2,
            maxLength: 100,
        },
        category: {
            type: String,
            enum: [
                'Entertainment',
                'Music',
                'Productivity',
                'Cloud Services',
                'Education',
                'Shopping',
                'Gaming',
                'Finance',
                'Others',
            ],
            default: 'Others',
        },
        price: {
            type: Number,
            required: [true, 'price required'],
            min: [0, 'price must be >= 0'],
        },
        billingCycle: {
            type: String,
            enum: ['Monthly', 'Quarterly', 'Half Yearly', 'Yearly'],
            default: 'Monthly',
        },
        startDate: {
            type: Date,
            required: true,
        },
        nextBillingDate: {
            type: Date,
        },
        paymentMethod: {
            type: String,
            trim: true,
        },
        website: {
            type: String,
        },
        notes: {
            type: String,
        },
        logo: {
            type: String,
        },
        status: {
            type: String,
            enum: ['active', 'paused', 'cancelled', 'expired'],
            default: 'active',
        },
        reminderDays: {
            type: Number,
            default: 3,
            min: 0,
        },
        archived: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    { timestamps: true }
);

function addMonths(date, months) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
}

subscriptionSchema.pre('save', function () {
    if (!this.nextBillingDate) {
        const cycleToMonths = {
            Monthly: 1,
            Quarterly: 3,
            'Half Yearly': 6,
            Yearly: 12,
        };

        const months = cycleToMonths[this.billingCycle] || 1;
        this.nextBillingDate = addMonths(this.startDate || new Date(), months);
    }

    if (this.nextBillingDate && this.nextBillingDate < new Date()) {
        this.status = 'expired';
    }
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);

export default Subscription;
