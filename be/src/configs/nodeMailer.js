import nodemailer from 'nodemailer';

const hasSmtpConfig = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: hasSmtpConfig()
    ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      }
    : undefined,
});

export const sendMail = async ({ to, subject, html, text }) => {
  if (!hasSmtpConfig()) {
    console.warn(`[Mailer] Chưa cấu hình SMTP — bỏ qua gửi mail tới ${to}`.yellow);
    return { skipped: true };
  }

  return transporter.sendMail({
    from: process.env.SMTP_FROM || `"CashBack" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  });
};

export default transporter;
