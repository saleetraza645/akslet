import { SiteContent } from '../models/SiteContent.js';

const FACEBOOK_FOOTER_MIGRATION = 'facebook-footer-link-v1';
const facebookFooterLink = {
  label: 'Facebook',
  url: 'https://www.facebook.com/profile.php?id=61596218657900',
  icon: 'Facebook',
  iconImageUrl: '',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export async function loadSiteContent() {
  const saved = await SiteContent.findById('main').lean();
  if (!saved) return null;
  if (saved.migrations?.includes(FACEBOOK_FOOTER_MIGRATION)) return saved.content;

  const content = isRecord(saved.content) ? saved.content : null;
  const footer = content && isRecord(content.footer) ? content.footer : null;
  const socialLinks = footer && Array.isArray(footer.socialLinks) ? footer.socialLinks : null;
  const hasFacebook = socialLinks?.some((link) => isRecord(link) && (
    link.icon === 'Facebook' || link.url === facebookFooterLink.url
  )) ?? false;
  const nextContent = content && footer && socialLinks && !hasFacebook
    ? { ...content, footer: { ...footer, socialLinks: [...socialLinks, facebookFooterLink] } }
    : saved.content;

  const result = await SiteContent.updateOne(
    { _id: 'main', migrations: { $ne: FACEBOOK_FOOTER_MIGRATION } },
    { $set: { content: nextContent }, $addToSet: { migrations: FACEBOOK_FOOTER_MIGRATION } },
  );
  if (result.modifiedCount === 1) return nextContent;

  return (await SiteContent.findById('main').lean())?.content ?? null;
}
