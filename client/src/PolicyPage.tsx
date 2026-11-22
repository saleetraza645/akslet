import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { DEFAULT_SITE_CONTENT, normalizeSiteContent, type SiteContent } from './content/defaultSiteContent';
import { POLICY_SLUGS, type PolicyBlock, type PolicySlug } from './content/policyContent';
import { apiAssetUrl, apiUrl, SITE_URL } from './lib/api';

const siteUrl = SITE_URL;

function updateMeta(selector: string, key: string, value: string, attribute: 'name' | 'property'): void {
  let element = document.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = value;
}

function renderPolicyText(value: string): ReactNode {
  const tokens = value.split(/(\[[^\]]+\]\((?:mailto:|https?:\/\/)[^)]+\)|\*\*[^*]+\*\*)/g);
  return tokens.map((token, index) => {
    const link = token.match(/^\[([^\]]+)\]\((mailto:[^)]+|https?:\/\/[^)]+)\)$/);
    if (link) {
      return <a key={index} href={link[2]}>{link[1].replace(/\*\*(.*?)\*\*/g, '$1')}</a>;
    }
    if (token.startsWith('**') && token.endsWith('**')) {
      return <strong key={index}>{token.slice(2, -2)}</strong>;
    }
    return token;
  });
}

export function PolicyPage({ slug }: { slug: string }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT as unknown as SiteContent);
  const isPolicySlug = POLICY_SLUGS.includes(slug as PolicySlug);
  const policy = isPolicySlug ? content.policies[slug as PolicySlug] : undefined;

  useEffect(() => {
    let mounted = true;
    fetch(apiUrl('/api/site-content')).then(async (response) => {
      if (!response.ok) throw new Error(`Could not load website content (HTTP ${response.status}).`);
      const result = await response.json() as { content?: unknown };
      if (mounted && result.content) setContent(normalizeSiteContent(result.content));
    }).catch((error: unknown) => {
      console.error('Could not load policy content; using the built-in content instead.', error);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!policy) return;

    document.title = `${policy.title} | ${content.brand.name}`;
    updateMeta('meta[name="description"]', 'description', policy.description, 'name');
    updateMeta('meta[property="og:title"]', 'og:title', `${policy.title} | ${content.brand.name}`, 'property');
    updateMeta('meta[property="og:description"]', 'og:description', policy.description, 'property');
    updateMeta('meta[property="og:url"]', 'og:url', `${siteUrl}/${slug}`, 'property');
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }
    canonical.href = `${siteUrl}/${slug}`;
  }, [content.brand.name, policy, slug]);

  const logoImageUrl = apiAssetUrl(content.brand.logoUrl)
    || (content.brand.name.toLowerCase() === 'akslet' ? '/akslet-brand-logo.png' : '');
  const logo = <Link className="logo" to="/home" aria-label={`${content.brand.name} home`}>
    {logoImageUrl && <img className="site-logo-image" src={logoImageUrl} alt="" />}
    <span>{content.brand.name}</span>
  </Link>;

  if (!policy) {
    return <main className="policy-page"><div className="page-wrap policy-wrap">{logo}<h1>Policy not found</h1><Link className="button button-primary" to="/home">Return to {content.brand.name}</Link></div></main>;
  }

  const contactEmail = content.brand.email;
  const withContactEmail = (value: string) => value.split('info@akslet.com').join(contactEmail);

  return <main className="policy-page">
    <div className="page-wrap policy-wrap">
      <header className="policy-header">
        {logo}
        <Link className="policy-back-link" to="/home">Back to website</Link>
      </header>
      <article className="policy-content">
        <span className="eyebrow-label">{content.brand.name} / Policies</span>
        <h1>{policy.title}</h1>
        <p className="policy-updated">Last updated: {policy.updatedAt}</p>
        {(policy.legalNotice || content.policies.legalNotice) && <p className="policy-notice">{policy.legalNotice || content.policies.legalNotice}</p>}
        {policy.sections.map((section, index) => {
          const blocks: PolicyBlock[] = section.blocks ?? [
            ...section.paragraphs.map((text) => ({ type: 'paragraph' as const, text })),
            ...(section.items?.length ? [{ type: 'list' as const, items: section.items }] : []),
          ];
          return <section key={`${section.heading}-${index}`}>
            {section.level === 3 ? <h3>{section.heading}</h3> : <h2>{section.heading}</h2>}
            {blocks.map((block, blockIndex) => block.type === 'list'
              ? <ul key={`${blockIndex}-list`}>{block.items.map((item, itemIndex) => <li key={`${itemIndex}-${item.slice(0, 24)}`}>{renderPolicyText(withContactEmail(item))}</li>)}</ul>
              : <p key={`${blockIndex}-${block.text.slice(0, 24)}`}>{renderPolicyText(withContactEmail(block.text))}</p>)}
          </section>;
        })}
        <p className="policy-contact">Contact: <a href={`mailto:${contactEmail}`}>{contactEmail}</a></p>
      </article>
      <nav className="policy-nav" aria-label="Other policies">
        <Link to="/privacy-policy">Privacy</Link>
        <Link to="/terms-of-service">Terms</Link>
        <Link to="/cookie-policy">Cookies</Link>
        <Link to="/acceptable-use-policy">Acceptable Use</Link>
      </nav>
    </div>
  </main>;
}
