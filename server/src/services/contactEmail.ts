import type { ContactInput } from '../routes/contact.js';

const contactInbox = process.env.CONTACT_EMAIL || 'info@akslet.com';
const suggestionInbox = 'info@akslet.com';
const resendApiUrl = 'https://api.resend.com/emails';
const fromAddress = process.env.RESEND_FROM || 'akslet Website <info@akslet.com>';
const verifiedFromAddress = fromAddress.match(/<([^<>]+)>/)?.[1] ?? fromAddress;

async function sendEmail(email: {
  to: string;
  from?: string;
  replyTo?: string;
  subject: string;
  text: string;
  attachment?: Express.Multer.File;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) throw new Error('RESEND_API_KEY is required to send email.');

  const response = await fetch(resendApiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: email.from ?? fromAddress,
      to: [email.to],
      ...(email.replyTo ? { reply_to: email.replyTo } : {}),
      subject: email.subject,
      text: email.text,
      ...(email.attachment ? {
        attachments: [{
          filename: `contact-attachment.${email.attachment.mimetype.split('/')[1]?.replace('jpeg', 'jpg') ?? 'file'}`,
          content: email.attachment.buffer.toString('base64'),
          content_type: email.attachment.mimetype,
        }],
      } : {}),
    }),
    signal: AbortSignal.timeout(email.attachment ? 90_000 : 20_000),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Resend email request failed with status ${response.status}: ${details}`);
  }
}

export async function sendContactEmail(
  contact: ContactInput,
  recipient = contactInbox,
  attachment?: Express.Multer.File,
): Promise<void> {
  const senderName = contact.name.replace(/[\r\n<>",]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
  await sendEmail({
    to: recipient,
    from: `${senderName || 'Website visitor'} <${verifiedFromAddress}>`,
    replyTo: contact.email,
    subject: `New ${contact.type} inquiry from the akslet website`,
    attachment,
    text: [
      'A new project inquiry was submitted on akslet.com.',
      '',
      `Name: ${contact.name}`,
      `Email: ${contact.email}`,
      `Phone: ${contact.phone || 'Not provided'}`,
      `Project type: ${contact.type}`,
      ...Object.entries(contact.answers ?? {}).flatMap(([question, answer]) => [`${question}: ${answer}`]),
      '',
      'Project details:',
      contact.message,
    ].join('\n'),
  });
}

export async function sendSuggestionEmail(suggestion: { name: string; email: string; message: string }): Promise<void> {
  await sendEmail({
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
