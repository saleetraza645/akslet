import nodemailer, { type Transporter } from 'nodemailer';
import type { ContactInput } from '../routes/contact.js';

const contactInbox = process.env.CONTACT_EMAIL || 'info@akslet.com';
const suggestionInbox = 'info@akslet.com';

function createTransporter(): { transporter: Transporter; fromAddress: string } {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const username = process.env.SMTP_USER;
  const password = process.env.SMTP_PASS;

  if (!host || !username || !password || !Number.isInteger(port) || port < 1) {
    throw new Error('SMTP_HOST, SMTP_USER, SMTP_PASS and a valid SMTP_PORT are required.');
  }

  return {
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: process.env.SMTP_SECURE === 'true' || port === 465,
      auth: { user: username, pass: password },
      connectionTimeout: 15_000,
      greetingTimeout: 10_000,
      socketTimeout: 30_000,
    }),
    fromAddress: process.env.SMTP_FROM || username,
  };
}

export async function sendContactEmail(contact: ContactInput, recipient = contactInbox): Promise<void> {
  const { transporter, fromAddress } = createTransporter();
  await transporter.sendMail({
    from: { name: 'akslet Website', address: fromAddress },
    to: recipient,
    replyTo: contact.email,
    subject: `New ${contact.type} inquiry from the akslet website`,
    text: [
      'A new project inquiry was submitted on akslet.com.',
      '',
      `Name: ${contact.name}`,
      `Email: ${contact.email}`,
      `Project type: ${contact.type}`,
      ...Object.entries(contact.answers ?? {}).flatMap(([question, answer]) => [`${question}: ${answer}`]),
      '',
      'Project details:',
      contact.message,
    ].join('\n'),
  });
}

export async function sendSuggestionEmail(suggestion: { name: string; email: string; message: string }): Promise<void> {
  const { transporter, fromAddress } = createTransporter();
  await transporter.sendMail({
    from: { name: 'akslet Website', address: fromAddress },
    to: suggestionInbox,
    ...(suggestion.email ? { replyTo: suggestion.email } : {}),
    subject: 'New website suggestion for akslet',
    text: [
      'A visitor shared a suggestion on akslet.com.',
      '',
      `Name: ${suggestion.name || 'Not provided'}`,
      `Email: ${suggestion.email || 'Not provided'}`,
      '',
      'Suggestion:',
      suggestion.message,
    ].join('\n'),
  });
}