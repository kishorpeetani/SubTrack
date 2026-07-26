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
        reminderAt: {
            type: Date,
            default: null,
        },
        reminderDaysBefore: {
            type: [Number],
            default: [3],
            validate: [
                {
                    validator(values) {
                        return Array.isArray(values) && values.length > 0 && values.length <= 10;
                    },
                    message: 'reminderDaysBefore must include between 1 and 10 reminder offsets',
                },
                {
                    validator(values) {
                        return values.every((value) => Number.isInteger(value) && value >= 0);
                    },
                    message: 'reminderDaysBefore values must be non-negative integers',
                },
                {
                    validator(values) {
                        return new Set(values).size === values.length;
                    },
                    message: 'reminderDaysBefore values must be unique',
                },
            ],
        },
        reminderTime: {
            type: String,
            required: true,
            default: '09:00',
            match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'reminderTime must be in HH:mm format'],
        },
        timezone: {
            type: String,
            default: 'Asia/Kolkata',
        },
        nextReminderAt: {
            type: Date,
        },
        queued: {
            type: Boolean,
        },
        lastReminderSentAt: {
            type: Date,
            default: null,
        },
        archived: {
            type: Boolean,
            default: false,
            index: true,
        },
    },
    { timestamps: true }
);

subscriptionSchema.index({ queued: 1, nextReminderAt: 1 });
subscriptionSchema.index({ nextBillingDate: 1 });

subscriptionSchema.pre('validate', function sortReminderDaysBefore(next) {
    if (Array.isArray(this.reminderDaysBefore)) {
        this.reminderDaysBefore.sort((left, right) => left - right);
    }

    next();
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);

export default Subscription;
