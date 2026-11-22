import { SiteContent } from '../models/SiteContent.js';

const FACEBOOK_FOOTER_MIGRATION = 'facebook-footer-link-v1';
const POLICY_CONTENT_MIGRATION = 'updated-policy-documents-v1';
const POLICY_PAGE_SPLIT_MIGRATION = 'split-policy-pages-v1';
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
  const hasFacebookMigration = saved.migrations?.includes(FACEBOOK_FOOTER_MIGRATION) ?? false;
  const hasPolicyMigration = saved.migrations?.includes(POLICY_CONTENT_MIGRATION) ?? false;
  const hasPolicyPageSplitMigration = saved.migrations?.includes(POLICY_PAGE_SPLIT_MIGRATION) ?? false;
  if (hasFacebookMigration && hasPolicyMigration && hasPolicyPageSplitMigration) return saved.content;

  let content = isRecord(saved.content) ? saved.content : null;
  if (content && (!hasPolicyMigration || !hasPolicyPageSplitMigration)) {
    content = { ...content };
    delete content.policies;
  }
  const footer = content && isRecord(content.footer) ? content.footer : null;
  const socialLinks = footer && Array.isArray(footer.socialLinks) ? footer.socialLinks : null;
  const hasFacebook = socialLinks?.some((link) => isRecord(link) && (
    link.icon === 'Facebook' || link.url === facebookFooterLink.url
  )) ?? false;
  const nextContent = content && footer && socialLinks && !hasFacebook
    ? { ...content, footer: { ...footer, socialLinks: [...socialLinks, facebookFooterLink] } }
    : content ?? saved.content;
  const migrationsToAdd = [
    ...(!hasFacebookMigration ? [FACEBOOK_FOOTER_MIGRATION] : []),
    ...(!hasPolicyMigration ? [POLICY_CONTENT_MIGRATION] : []),
    ...(!hasPolicyPageSplitMigration ? [POLICY_PAGE_SPLIT_MIGRATION] : []),
  ];

  const result = await SiteContent.updateOne(
    { _id: 'main' },
    { $set: { content: nextContent }, $addToSet: { migrations: { $each: migrationsToAdd } } },
  );
  if (result.modifiedCount === 1) return nextContent;

  return (await SiteContent.findById('main').lean())?.content ?? null;
}
