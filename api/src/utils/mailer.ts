import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from './logger.js';

let transporter: Transporter | null | undefined;

function getTransporter(): Transporter | null {
  if (transporter !== undefined) return transporter;
  transporter = env.SMTP_HOST
    ? nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: Number(env.SMTP_PORT) || 587,
        secure: Number(env.SMTP_PORT) === 465,
        auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      })
    : null;
  return transporter;
}

/** Gửi email, không bao giờ throw (lỗi chỉ log). */
export async function sendMail(opts: { to?: string; subject: string; html: string }): Promise<boolean> {
  const t = getTransporter();
  const to = opts.to ?? env.LEAD_NOTIFY_EMAIL;
  if (!t || !to) return false;
  try {
    await t.sendMail({ from: env.SMTP_USER || to, to, subject: opts.subject, html: opts.html });
    return true;
  } catch (err) {
    logger.error('sendMail failed:', (err as Error).message);
    return false;
  }
}
