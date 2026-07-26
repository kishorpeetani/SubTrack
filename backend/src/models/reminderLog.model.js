import mongoose from 'mongoose';

const reminderLogSchema = new mongoose.Schema(
    {
        subscription: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Subscription',
            required: true,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        jobId: {
            type: String,
        },
        event: {
            type: String,
            enum: ['scheduled', 'processing', 'sent', 'failed', 'retried', 'skipped', 'cancelled'],
            required: true,
        },
        status: {
            type: String,
            enum: ['success', 'failure', 'warning'],
            required: true,
        },
        message: {
            type: String,
        },
        error: {
            type: mongoose.Schema.Types.Mixed,
        },
        attempt: {
            type: Number,
        },
        scheduledFor: {
            type: Date,
        },
        processedAt: {
            type: Date,
        },
        emailProvider: {
            type: String,
            default: 'Resend',
        },
        metadata: {
            type: mongoose.Schema.Types.Mixed,
        },
    },
    { timestamps: true }
);

reminderLogSchema.index({ subscription: 1 });
reminderLogSchema.index({ processedAt: 1 });
reminderLogSchema.index({ event: 1 });
reminderLogSchema.index({ status: 1 });

const ReminderLog = mongoose.model('ReminderLog', reminderLogSchema);

export default ReminderLog;
