export const passwordResetTemplate = ({ name, otp, appName, appUrl }) => `
  <div style="font-family: Inter, sans-serif; color: #111827;">
    <div style="max-width: 600px; margin: 0 auto; padding: 24px; background: #f8fafc; border-radius: 24px;">
      <h1 style="margin: 0 0 16px; font-size: 28px;">${appName} password reset</h1>
      <p style="margin: 0 0 24px; color: #475569; font-size: 16px;">
        Hi ${name || 'there'}, use the code below to reset your password. This code expires in 10 minutes.
      </p>
      <div style="display: inline-flex; align-items: center; justify-content: center; width: 100%; padding: 24px; background: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; font-size: 28px; letter-spacing: 0.18em; margin-bottom: 24px;">
        ${otp}
      </div>
      <p style="margin: 0 0 16px; color: #475569;">If you did not request this, you can safely ignore this email.</p>
      <p style="margin: 0; color: #64748b; font-size: 14px;">Need help? Visit <a href="${appUrl}" style="color: #2563eb;">${appUrl}</a>.</p>
    </div>
  </div>
`;

export const verificationTemplate = ({ name, otp, appName, appUrl }) => `
  <div style="font-family: Inter, sans-serif; color: #111827;">
    <div style="max-width: 600px; margin: 0 auto; padding: 24px; background: #f8fafc; border-radius: 24px;">
      <h1 style="margin: 0 0 16px; font-size: 28px;">Verify your ${appName} account</h1>
      <p style="margin: 0 0 24px; color: #475569; font-size: 16px;">
        Hi ${name || 'there'}, enter the one-time code below to verify your account.
      </p>
      <div style="display: inline-flex; align-items: center; justify-content: center; width: 100%; padding: 24px; background: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; font-size: 28px; letter-spacing: 0.18em; margin-bottom: 24px;">
        ${otp}
      </div>
      <p style="margin: 0 0 16px; color: #475569;">This code is valid for 10 minutes.</p>
      <p style="margin: 0; color: #64748b; font-size: 14px;">Need help? Visit <a href="${appUrl}" style="color: #2563eb;">${appUrl}</a>.</p>
    </div>
  </div>
`;
