import { config } from "dotenv";

config({ path: `.env.${process.env.NODE_ENV || 'development'}.local` });

export const {
    PORT,
    NODE_ENV,
    DB_URI,
    JWT_SECRET,
    JWT_EXPIRES_IN,
    RESEND_API_KEY,
    EMAIL_FROM,
    APP_NAME,
    APP_URL,
    OTP_EXPIRES_IN_MINUTES,
} = process.env;