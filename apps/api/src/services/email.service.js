const nodemailer = require('nodemailer');
const env = require('../config/env.config');
const logger = require('../config/logger.config');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASSWORD,
    },
  });

  return transporter;
};

const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const transport = getTransporter();
    const result = await transport.sendMail({
      from: env.EMAIL_FROM,
      to,
      subject,
      html,
      text,
    });
    logger.info(`Email sent to ${to}: ${result.messageId}`);
    return result;
  } catch (err) {
    logger.error(`Failed to send email to ${to}: ${err.message}`);
    throw err;
  }
};

const sendWelcomeEmail = async (user) => {
  await sendEmail({
    to: user.email,
    subject: 'Selamat datang di COMBAT',
    html: `<h1>Selamat datang, ${user.nama}!</h1><p>Akun Anda telah berhasil dibuat di sistem COMBAT.</p>`,
    text: `Selamat datang, ${user.nama}! Akun Anda telah berhasil dibuat di sistem COMBAT.`,
  });
};

const sendPasswordResetEmail = async (user, resetToken) => {
  const baseUrl = user.role === 'ADMIN' ? env.WEB_ADMIN_URL : env.WEB_USER_URL;
  const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Reset Password COMBAT',
    html: `<h1>Reset Password</h1><p>Klik link berikut untuk reset password: <a href="${resetUrl}">${resetUrl}</a></p><p>Link berlaku selama 1 jam.</p>`,
    text: `Reset password: ${resetUrl}`,
  });
};

module.exports = { sendEmail, sendWelcomeEmail, sendPasswordResetEmail };
