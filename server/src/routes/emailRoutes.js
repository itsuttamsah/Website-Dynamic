import express from 'express';
import nodemailer from 'nodemailer';
import auth from '../middleware/auth.js';
import pool from '../config/database.js';
import {
  addSentEmail,
  getSentEmails,
} from '../repositories/contentRepository.js';

const router = express.Router();

async function getEmailSettings() {
  const [rows] = await pool.execute(
    `SELECT content_value FROM site_content
     WHERE content_key = 'emailSettings'`,
  );
  const value = rows.length === 0
    ? {}
    : typeof rows[0].content_value === 'string'
      ? JSON.parse(rows[0].content_value)
      : rows[0].content_value;

  return {
    ...value,
    smtp_host: value.smtp_host || process.env.SMTP_HOST,
    smtp_port: value.smtp_port || process.env.SMTP_PORT || 587,
    smtp_user: value.smtp_user || process.env.SMTP_USER,
    smtp_pass: value.smtp_pass || process.env.SMTP_PASS,
    smtp_security: value.smtp_security || process.env.SMTP_SECURITY || 'tls',
    fromName: value.fromName || process.env.SMTP_FROM_NAME,
  };
}

router.get('/sent', auth, async (req, res, next) => {
  try {
    res.json({ emails: await getSentEmails() });
  } catch (error) {
    next(error);
  }
});

router.post('/send', async (req, res, next) => {
  try {
    const { to, subject, body, type, fromName } = req.body;
    if (!to || !subject || !body) {
      return res.status(400).json({ error: 'Recipient, subject, and body are required.' });
    }

    const settings = await getEmailSettings();
    if (!settings.smtp_host || !settings.smtp_port || !settings.smtp_user || !settings.smtp_pass) {
      return res.status(503).json({ error: 'SMTP host, port, username, and password must be configured.' });
    }

    const transporter = nodemailer.createTransport({
      host: settings.smtp_host,
      port: Number(settings.smtp_port),
      secure: settings.smtp_security === 'ssl',
      auth: { user: settings.smtp_user, pass: settings.smtp_pass },
    });

    await transporter.sendMail({
      from: `"${fromName || settings.fromName || 'Hotel Admin'}" <${settings.smtp_user}>`,
      to,
      subject,
      html: body,
    });
    await addSentEmail({ to, subject, body, type, status: 'Sent' });
    res.json({ message: 'Email sent successfully.' });
  } catch (error) {
    next(error);
  }
});

export default router;
