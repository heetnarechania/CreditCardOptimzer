import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const appName = "Credit Card Optimizer";
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const fromAddress = process.env.EMAIL_FROM ?? "Credit Card Optimizer <no-reply@example.com>";

async function sendEmail(params: { to: string; subject: string; html: string }) {
  if (!resend) {
    console.info("[email-disabled]", params.subject, "to", params.to);
    return;
  }

  await resend.emails.send({
    from: fromAddress,
    to: params.to,
    subject: params.subject,
    html: params.html,
  });
}

export async function sendVerificationEmail(to: string, token: string) {
  const link = `${appUrl}/verify-email?token=${token}`;
  await sendEmail({
    to,
    subject: `Verify your ${appName} account`,
    html: `<p>Welcome to ${appName}.</p><p>Please verify your email by clicking <a href="${link}">this link</a>.</p><p>This link expires in 24 hours.</p>`,
  });
}

export async function sendResetPasswordEmail(to: string, token: string) {
  const link = `${appUrl}/reset-password?token=${token}`;
  await sendEmail({
    to,
    subject: `Reset your ${appName} password`,
    html: `<p>We received a password reset request.</p><p>Reset your password using <a href="${link}">this link</a>.</p><p>This link expires in 1 hour.</p>`,
  });
}

export async function sendPasswordChangedEmail(to: string) {
  await sendEmail({
    to,
    subject: `${appName} password updated`,
    html: "<p>Your password was changed successfully. If this was not you, contact support immediately.</p>",
  });
}
