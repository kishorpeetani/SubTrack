import mongoose from 'mongoose';

const otpSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        otpHash: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            enum: ['password_reset', 'email_verification'],
            default: 'password_reset',
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        verified: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const OtpToken = mongoose.model('OtpToken', otpSchema);

export default OtpToken;
