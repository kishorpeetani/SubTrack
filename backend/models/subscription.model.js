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
        // TODO: Keep reminderDays until frontend and API payloads are migrated to reminderDaysBefore.
        reminderDays: {
            type: Number,
            default: 3,
            min: 0,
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
            required: true,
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

const Subscription = mongoose.model('Subscription', subscriptionSchema);

export default Subscription;
