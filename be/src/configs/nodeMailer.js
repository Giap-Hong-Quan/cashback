import nodemailer from 'nodemailer';

let cachedTransporter = null;

const hasSmtpConfig = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = () => {
  if (cachedTransporter) return cachedTransporter;

  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return cachedTransporter;
};

export const sendMail = async ({ to, subject, html, text }) => {
  if (!hasSmtpConfig()) {
    console.warn(`[Mailer] Chưa cấu hình SMTP_USER / SMTP_PASS — bỏ qua gửi mail tới ${to}`);
    return { skipped: true };
  }

  const transporter = getTransporter();
  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || `"HoanTienS" <${process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  });

  console.log(`[Mailer] Đã gửi mail "${subject}" tới ${to} (messageId: ${info.messageId})`);
  return info;
};

export default { sendMail };
