const nodemailer = require('nodemailer');

const createTransporter = () => {
  const port = Number(process.env.SMTP_PORT) || 587;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();

  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  });
};

const getVerificationEmailTemplate = (name, verifyUrl) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
    <h2 style="color: #2563eb;">Welcome to Online Course Platform, ${name}!</h2>
    <p>Thank you for registering. Please verify your email address by clicking the button below:</p>
    <p style="margin: 24px 0;">
      <a href="${verifyUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
        Verify Email
      </a>
    </p>
    <p>Or copy and paste this link into your browser:</p>
    <p style="word-break: break-all; color: #2563eb;">${verifyUrl}</p>
    <p style="font-size: 12px; color: #666; margin-top: 24px;">This link will expire in 24 hours. If you did not create an account, you can safely ignore this email.</p>
  </div>
`;

const getResetPasswordEmailTemplate = (name, resetUrl) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
    <h2 style="color: #2563eb;">Password Reset Request</h2>
    <p>Hi ${name},</p>
    <p>We received a request to reset your password. Click the button below to choose a new password:</p>
    <p style="margin: 24px 0;">
      <a href="${resetUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
        Reset Password
      </a>
    </p>
    <p>Or copy and paste this link into your browser:</p>
    <p style="word-break: break-all; color: #2563eb;">${resetUrl}</p>
    <p style="font-size: 12px; color: #666; margin-top: 24px;">This link will expire in 1 hour. If you did not request a password reset, you can safely ignore this email.</p>
  </div>
`;

const getEnrollmentConfirmationEmailTemplate = ({
  name,
  courseTitle,
  amount,
  paymentId,
}) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
    <h2 style="color: #16a34a;">Enrollment Confirmed!</h2>
    <p>Hi ${name},</p>
    <p>You are now enrolled in <strong>${courseTitle}</strong>.</p>
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 16px; margin: 20px 0;">
      <p style="margin: 4px 0;"><strong>Course:</strong> ${courseTitle}</p>
      <p style="margin: 4px 0;"><strong>Amount Paid:</strong> ₹${amount}</p>
      <p style="margin: 4px 0;"><strong>Payment ID:</strong> ${paymentId}</p>
    </div>
    <p>You can start learning right away from your dashboard.</p>
  </div>
`;

module.exports = {
  sendEmail,
  getVerificationEmailTemplate,
  getResetPasswordEmailTemplate,
  getEnrollmentConfirmationEmailTemplate,
};
