import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Building2, Check, ChevronDown, Cloud, Code2, Facebook, Github, Globe, Instagram, Layers3, Linkedin, Menu, MessageSquareText, Smartphone, Workflow, X, Youtube, Zap } from 'lucide-react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { LucideIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { DEFAULT_SITE_CONTENT, FEATURED_TECHNOLOGIES, normalizeSiteContent, type SiteContent } from './content/defaultSiteContent';
import { apiAssetUrl, apiUrl, contactSchema, sendContactRequest, sendSuggestion, suggestionSchema, type ContactInput } from './lib/api';

const serviceIcons: Record<string, LucideIcon> = { Code2, Smartphone, Zap, Cloud, Layers3, ArrowUpRight, Building2, Workflow, BadgeCheck };
const socialIcons: Record<string, LucideIcon> = { Facebook, Github, Globe, Instagram, Linkedin, Youtube };
const siteUrl = 'https://aksletfrontend.netlify.app';
const heroBackgroundVideos = ['/hero-background-2.mp4', '/hero-background.mp4'] as const;
gsap.registerPlugin(ScrollTrigger, useGSAP);

function updateMeta(selector: string, key: string, value: string, attribute: 'name' | 'property'): void {
  let element = document.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.content = value;
}

function updateHomeSeo(content: SiteContent): void {
  const title = `${content.brand.name} | Custom Software Development Studio`;
  const descriptionText = content.hero.description.replace(/\s+/g, ' ').trim();
  const description = descriptionText.length > 160 ? `${descriptionText.slice(0, 157).trimEnd()}...` : descriptionText;

  document.title = title;
  updateMeta('meta[name="description"]', 'description', description, 'name');
  updateMeta('meta[name="robots"]', 'robots', 'index,follow,max-image-preview:large', 'name');
  updateMeta('meta[property="og:title"]', 'og:title', title, 'property');
  updateMeta('meta[property="og:description"]', 'og:description', description, 'property');
  updateMeta('meta[property="og:url"]', 'og:url', `${siteUrl}/`, 'property');
  updateMeta('meta[name="twitter:title"]', 'twitter:title', title, 'name');
  updateMeta('meta[name="twitter:description"]', 'twitter:description', description, 'name');

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.href = `${siteUrl}/`;

  const structuredData = document.querySelector<HTMLScriptElement>('#site-structured-data');
  if (structuredData) {
    structuredData.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${siteUrl}/#organization`,
          name: content.brand.name,
          url: `${siteUrl}/`,
          email: content.brand.email,
          logo: `${siteUrl}/akslet-brand-logo.png`,
          description,
          knowsAbout: content.services.items.map((service) => service.title),
        },
        {
          '@type': 'WebSite',
          '@id': `${siteUrl}/#website`,
          url: `${siteUrl}/`,
          name: content.brand.name,
          publisher: { '@id': `${siteUrl}/#organization` },
          inLanguage: 'en',
        },
      ],
    });
  }
}

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M16 2 28 9v14L16 30 4 23V9L16 2Z" stroke="url(#mark)" strokeWidth="2" /><path d="m10 21 6-12 6 12m-9.6-4h7.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><defs><linearGradient id="mark" x1="4" y1="2" x2="28" y2="30"><stop stopColor="#22d3ee" /><stop offset="1" stopColor="#2f6bff" /></linearGradient></defs></svg></span>;
}

function getBrandImageUrl(name: string, logoUrl: string): string {
  return apiAssetUrl(logoUrl) || (name.toLowerCase() === 'akslet' ? '/akslet-brand-logo.png' : '');
}

function Logo({ name, logoUrl }: { name: string; logoUrl: string }) {
  const imageUrl = getBrandImageUrl(name, logoUrl);
  return <Link className="logo" to="/home" aria-label={`${name} home`}>{imageUrl ? <img className="site-logo-image" src={imageUrl} alt="" /> : <BrandMark />}<span>{name}</span></Link>;
}

function useAnimateHeroPointsOnUpdate(heroRef: RefObject<HTMLElement | null>, points: string[]) {
  const previousPoints = useRef(points);

  useLayoutEffect(() => {
    if (previousPoints.current === points) return;
    previousPoints.current = points;
    const hero = heroRef.current;
    if (!hero) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = gsap.utils.toArray<HTMLElement>('.hero-points li', hero);
    if (!items.length) return;

    const animation = gsap.fromTo(items, { autoAlpha: 0, y: 8 }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.3,
      stagger: 0,
      ease: 'power2.out',
      overwrite: true,
    });
    return () => { animation.kill(); };
  }, [heroRef, points]);
}

function Header({ content }: { content: SiteContent }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        const navItems = gsap.utils.toArray<HTMLElement>('.nav-links > li');
        const timeline = gsap.timeline();

        timeline.fromTo('.nav-row', { autoAlpha: 0, y: -35, filter: 'blur(6px)' }, {
          autoAlpha: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.8,
          ease: 'power3.out',
        }).fromTo('.logo', { autoAlpha: 0, y: -8 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          ease: 'power2.out',
        }, '-=0.48').fromTo(navItems, { autoAlpha: 0, y: -8 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.38,
          stagger: 0.065,
          ease: 'power2.out',
        }, '-=0.32').fromTo('.nav-cta', { autoAlpha: 0, y: -8 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.38,
          ease: 'power2.out',
        }, '-=0.2');
      }, headerRef);

      return () => context.revert();
    });

    return () => media.revert();
  }, []);

  function animateCta(scale: number) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cta = ctaRef.current;
    const arrow = cta?.querySelector('svg');
    if (!cta) return;
    gsap.to(cta, { scale, duration: 0.22, ease: 'power2.out', overwrite: true });
    if (arrow) gsap.to(arrow, { x: scale > 1 ? 4 : 0, duration: 0.22, ease: 'power2.out', overwrite: true });
  }

  useEffect(() => {
    let frame = 0;
    const updateHeader = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        headerRef.current?.classList.toggle('site-header-solid', window.scrollY > 50);
        frame = 0;
      });
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setMoreOpen(false);
      }
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateHeader);
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  return <header ref={headerRef} className="site-header"><div className="page-wrap nav-row">
    <Logo name={content.brand.name} logoUrl={content.brand.logoUrl} />
    <button className="menu-button" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
    <nav id="primary-navigation" className={`nav-panel ${menuOpen ? 'nav-panel-open' : ''}`} aria-label="Primary navigation">
      <ul className="nav-links">{content.brand.navigation.map((item, index) => <li key={`${item.target}-${index}`}><Link to={`/${item.target.replace(/^#/, '')}`} onClick={() => { setMenuOpen(false); setMoreOpen(false); }}>{item.label}</Link></li>)}
        <li className={`nav-more ${moreOpen ? 'nav-more-open' : ''}`} onPointerEnter={(event) => { if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 801px)').matches) setMoreOpen(true); }} onPointerLeave={(event) => { if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 801px)').matches && !event.currentTarget.contains(document.activeElement)) setMoreOpen(false); }} onFocus={(event) => { if (event.target instanceof HTMLElement && event.target.matches(':focus-visible')) setMoreOpen(true); }} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setMoreOpen(false); }}>
          <button className="nav-more-trigger" type="button" aria-haspopup="true" aria-expanded={moreOpen} aria-controls="more-navigation" onClick={() => setMoreOpen(window.matchMedia('(max-width: 800px)').matches ? !moreOpen : true)}>More <ChevronDown size={14} aria-hidden="true" /></button>
          <ul className="nav-more-menu" id="more-navigation">
            <li><Link to="/process" onClick={() => { setMenuOpen(false); setMoreOpen(false); }}>Our process</Link></li>
            <li><Link to="/why-akslet" onClick={() => { setMenuOpen(false); setMoreOpen(false); }}>Why akslet</Link></li>
          </ul>
        </li>
      </ul>
      <Link ref={ctaRef} className="button button-primary button-small nav-cta" to="/contact" onClick={() => setMenuOpen(false)} onPointerEnter={() => animateCta(1.04)} onPointerLeave={() => animateCta(1)} onPointerDown={() => animateCta(0.98)} onPointerUp={() => animateCta(1.04)}>{content.hero.primaryCta}<ArrowUpRight size={15} /></Link>
    </nav>
  </div></header>;
}

function HeroArtwork({ brand }: { brand: SiteContent['brand'] }) {
  const imageUrl = getBrandImageUrl(brand.name, brand.logoUrl);
  return <div className="hero-art" aria-hidden="true"><div className="hero-cyan-glow" /><div className="hero-core-orbit" /><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
    <div className="stack-card stack-bottom"><span>DATA LAYER</span><div className="stack-lines"><i /><i /><i /></div><b>MongoDB · Redis</b></div>
    <div className="stack-card stack-mid"><span>APPLICATION</span><div className="stack-mid-content"><Code2 size={26} /><div><i /><i /></div></div><b>React · Node.js</b></div>
    <div className="stack-card stack-top"><span>PRODUCT SYSTEM</span><div className="stack-top-mark">{imageUrl ? <img className="site-logo-image" src={imageUrl} alt="" /> : <BrandMark />}</div><b>Built to scale</b></div><div className="art-caption"><span className="status-dot" /> DEPENDABLE BY DESIGN</div>
  </div>;
}

function CustomServiceCard({ service, finalRowLayout }: { service: SiteContent['services']['customCard']; finalRowLayout: 0 | 1 | 2 }) {
  const Icon = serviceIcons[service.icon] ?? ArrowUpRight;
  const target = service.buttonTarget.trim().replace(/^\/+|^#/, '');

  return <article className={`service-card service-custom-card service-custom-span-${finalRowLayout} service-reveal`}>
    <div className="service-custom-copy">
      <div className="service-top"><span className="service-icon"><Icon size={20} strokeWidth={1.7} /></span><span className="service-label">{service.label}</span></div>
      <h3>{service.title}</h3>
      <p>{service.description}</p>
    </div>
    <ul className="service-custom-points">{service.points.map((point, index) => <li key={`${point}-${index}`}><Check size={14} />{point}</li>)}</ul>
    <Link className="button button-primary service-custom-action" to={`/${target || 'contact'}`}>{service.buttonLabel}<ArrowUpRight size={16} /></Link>
  </article>;
}

function ProcessSection({ process }: { process: SiteContent['process'] }) {
  const processRef = useRef<HTMLElement>(null);
  const titleLines = process.title === 'A clear path from first conversation to launch.'
    ? ['A clear path from first', 'conversation to launch.']
    : [process.title];

  useGSAP(() => {
    const section = processRef.current;
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cards = gsap.utils.toArray<HTMLElement>('.process-reveal');
    if (cards.length) gsap.set(cards, { autoAlpha: 0, y: 30 });
    const revealCards = (batch: Element[]) => gsap.to(batch, {
      autoAlpha: 1,
      y: 0,
      duration: 0.7,
      stagger: 0.12,
      ease: 'power3.out',
      overwrite: true,
    });
    const pendingCards = cards.filter((card) => card.getBoundingClientRect().top >= window.innerHeight * 0.9);
    const alreadyVisibleCards = cards.filter((card) => !pendingCards.includes(card));
    if (alreadyVisibleCards.length) revealCards(alreadyVisibleCards);

    const intro = gsap.timeline({
      paused: true,
      defaults: { ease: 'power3.out' },
    });
    intro.fromTo('.process-eyebrow', { autoAlpha: 0, y: -8 }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.4,
    }).fromTo('.process-title-line-inner', { autoAlpha: 0, yPercent: 105 }, {
      autoAlpha: 1,
      yPercent: 0,
      duration: 0.65,
      stagger: 0.1,
    }, '-=0.16').fromTo('.process-description', { autoAlpha: 0, y: 16 }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.55,
    }, '-=0.2');

    ScrollTrigger.create({
      trigger: section,
      start: 'top 78%',
      once: true,
      onEnter: () => intro.play(0),
    });

    if (pendingCards.length) {
      ScrollTrigger.batch(pendingCards, {
        start: 'top 90%',
        once: true,
        interval: 0.1,
        onEnter: revealCards,
      });
    }
  }, {
    scope: processRef,
    dependencies: [process],
    revertOnUpdate: true,
  });

  return <section ref={processRef} className="section process-section" id="process">
    <div className="page-wrap">
      <div className="section-title process-intro">
        <span className="eyebrow-label process-eyebrow">{process.eyebrow}</span>
        <h2 className="process-heading" aria-label={process.title}>{titleLines.map((line, index) => <span className="process-heading-line" key={`${line}-${index}`} aria-hidden="true"><span className="process-title-line-inner">{line}</span></span>)}</h2>
        <p className="process-description">{process.description}</p>
      </div>
      <ol className="process-grid">
        {process.steps.map((step) => <li className="process-card process-reveal" key={`${step.number}-${step.title}`}>
          <span className="process-number">{step.number}</span>
          <div><h3>{step.title}</h3><p>{step.description}</p></div>
        </li>)}
      </ol>
    </div>
  </section>;
}

function IndustriesSection({ industries }: { industries: SiteContent['industries'] }) {
  const items = industries.items;
  return <div className="tech-strip industries-strip">
    <div className="page-wrap tech-row">
      <span className="eyebrow-label">{industries.eyebrow}</span>
      <div className="tech-marquee" aria-label="Industries we work with">
        <div className="tech-track">
          <ul className="tech-group">{items.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
          <ul className="tech-group" aria-hidden="true">{items.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
        </div>
      </div>
    </div>
  </div>;
}

type SectionRevealIntro = {
  eyebrow: string;
  heading: string;
  description?: string;
};

function useSectionReveal(
  sectionRef: RefObject<HTMLElement | null>,
  cardSelector: string,
  dependencies: unknown[],
  introSelectors?: SectionRevealIntro,
  cardDelay = 0,
) {
  useGSAP(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cards = gsap.utils.toArray<HTMLElement>(cardSelector, section);
    if (cards.length) gsap.set(cards, { autoAlpha: 0, y: 30 });
    const revealCards = (batch: Element[]) => gsap.to(batch, {
      autoAlpha: 1,
      y: 0,
      duration: 0.7,
      delay: cardDelay,
      stagger: 0.12,
      ease: 'power3.out',
      overwrite: true,
    });
    const pendingCards = cards.filter((card) => card.getBoundingClientRect().top >= window.innerHeight * 0.9);
    const alreadyVisibleCards = cards.filter((card) => !pendingCards.includes(card));
    if (alreadyVisibleCards.length) revealCards(alreadyVisibleCards);

    if (introSelectors) {
      const intro = gsap.timeline({
        paused: true,
        defaults: { ease: 'power3.out' },
      });
      intro.fromTo(introSelectors.eyebrow, { autoAlpha: 0, y: -8 }, {
        autoAlpha: 1,
        y: 0,
        duration: 0.4,
      }).fromTo(introSelectors.heading, { autoAlpha: 0, yPercent: 105 }, {
        autoAlpha: 1,
        yPercent: 0,
        duration: 0.65,
        stagger: 0.1,
      }, '-=0.16');
      if (introSelectors.description) {
        intro.fromTo(introSelectors.description, { autoAlpha: 0, y: 16 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.55,
        }, '-=0.2');
      }

      ScrollTrigger.create({
        trigger: section,
        start: 'top 78%',
        once: true,
        onEnter: () => intro.play(0),
      });
    }

    if (pendingCards.length) {
      ScrollTrigger.batch(pendingCards, {
        start: 'top 90%',
        once: true,
        interval: 0.1,
        onEnter: revealCards,
      });
    }
  }, {
    scope: sectionRef,
    dependencies,
    revertOnUpdate: true,
  });
}

function AnimatedSectionTitle({ label, title, text, prefix, lines }: {
  label: string;
  title: string;
  text?: string;
  prefix: string;
  lines: string[];
}) {
  return <div className={`section-title ${prefix}-intro`}>
    <span className={`eyebrow-label ${prefix}-eyebrow`}>{label}</span>
    <h2 className={`${prefix}-heading`} aria-label={title}>{lines.map((line, index) => <span className="section-heading-line" key={`${line}-${index}`} aria-hidden="true"><span className="section-title-line-inner">{line}</span></span>)}</h2>
    {text && <p className={`${prefix}-description`}>{text}</p>}
  </div>;
}

function WhyaksletSection({ whyakslet }: { whyakslet: SiteContent['whyakslet'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleLines = whyakslet.title === 'A dependable engineering partner, not just a vendor.'
    ? ['A dependable engineering partner,', 'not just a vendor.']
    : [whyakslet.title];
  useSectionReveal(sectionRef, '.why-reveal', [whyakslet], {
    eyebrow: '.why-eyebrow',
    heading: '.section-title-line-inner',
    description: '.why-description',
  });

  return <section ref={sectionRef} className="section why-section" id="why-akslet">
    <div className="page-wrap">
      <AnimatedSectionTitle label={whyakslet.eyebrow} title={whyakslet.title} text={whyakslet.description} prefix="why" lines={titleLines} />
      <div className="why-grid">
        {whyakslet.reasons.map((reason, index) => <article className="why-card why-reveal" key={`${reason.title}-${index}`}>
          <span className="why-card-number">{String(index + 1).padStart(2, '0')}</span>
          <h3>{reason.title}</h3>
          <p>{reason.description}</p>
        </article>)}
      </div>
    </div>
  </section>;
}

function ContactForm({ content }: { content: SiteContent }) {
  const [status, setStatus] = useState<{ kind: 'idle' | 'error' | 'success'; message: string }>({ kind: 'idle', message: '' });
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const answers: Record<string, string> = {};
    content.contact.extraQuestions.forEach((question, index) => { answers[question.label] = String(formData.get(`extra-${index}`) ?? ''); });
    const parsed = contactSchema.safeParse({
      name: formData.get('name'), email: formData.get('email'), type: formData.get('type'),
      message: formData.get('message'), answers,
    });
    if (!parsed.success) {
      setStatus({ kind: 'error', message: parsed.error.issues[0]?.message ?? 'Check your details and try again.' });
      return;
    }
    setSending(true);
    setStatus({ kind: 'idle', message: '' });
    try {
      await sendContactRequest(parsed.data as ContactInput);
      form.reset();
      setStatus({ kind: 'success', message: 'Thanks. Your project note has been sent.' });
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : 'Your message could not be sent. Please try again.' });
    } finally {
      setSending(false);
    }
  }

  return <form className="contact-form contact-reveal" onSubmit={handleSubmit}>
    <div className="form-row"><div className="field"><label htmlFor="contact-name">{content.contact.nameLabel}</label><input id="contact-name" name="name" autoComplete="name" placeholder={content.contact.namePlaceholder} required maxLength={100} /></div><div className="field"><label htmlFor="contact-email">{content.contact.emailLabel}</label><input id="contact-email" name="email" type="email" autoComplete="email" placeholder={content.contact.emailPlaceholder} required maxLength={254} /></div></div>
    <div className="field"><label htmlFor="contact-type">{content.contact.projectTypeLabel}</label><select id="contact-type" name="type" defaultValue={content.contact.projectOptions[0] ?? ''} required>{content.contact.projectOptions.map((option, index) => <option key={`${option}-${index}`}>{option}</option>)}</select></div>
    {content.contact.extraQuestions.map((question, index) => <div className="field" key={`${question.label}-${index}`}><label htmlFor={`extra-${index}`}>{question.label}{question.required ? ' *' : ''}</label>{question.type === 'select' ? <select id={`extra-${index}`} name={`extra-${index}`} required={question.required} defaultValue=""><option value="" disabled>Select an option</option>{question.options.map((option, optionIndex) => <option key={`${option}-${optionIndex}`}>{option}</option>)}</select> : question.type === 'textarea' ? <textarea id={`extra-${index}`} name={`extra-${index}`} required={question.required} maxLength={2000} rows={3} /> : <input id={`extra-${index}`} name={`extra-${index}`} type={question.type === 'email' || question.type === 'number' ? question.type : 'text'} required={question.required} maxLength={2000} />}</div>)}
    <div className="field"><label htmlFor="contact-message">{content.contact.formTitle}</label><textarea id="contact-message" name="message" placeholder={content.contact.messagePlaceholder} required minLength={10} maxLength={5000} rows={5} /></div>
    <div className="form-footer"><button className="button button-primary" type="submit" disabled={sending}>{sending ? 'Sending…' : content.contact.submitLabel}<ArrowRight size={16} /></button><p className={`form-status ${status.kind}`} role="status" aria-live="polite">{status.message}</p></div>
  </form>;
}

function SuggestionForm({ content }: { content: SiteContent }) {
  const [status, setStatus] = useState<{ kind: 'idle' | 'error' | 'success'; message: string }>({ kind: 'idle', message: '' });
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const parsed = suggestionSchema.safeParse({
      name: formData.get('suggestion-name'),
      email: formData.get('suggestion-email'),
      message: formData.get('suggestion-message'),
    });
    if (!parsed.success) {
      setStatus({ kind: 'error', message: parsed.error.issues[0]?.message ?? 'Check your details and try again.' });
      return;
    }

    setSending(true);
    setStatus({ kind: 'idle', message: '' });
    try {
      await sendSuggestion(parsed.data);
      form.reset();
      setStatus({ kind: 'success', message: content.suggestions.successMessage });
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : 'Your suggestion could not be sent. Please try again.' });
    } finally {
      setSending(false);
    }
  }

  return <form className="contact-form suggestion-reveal" onSubmit={handleSubmit}>
    <div className="form-row">
      <div className="field"><label htmlFor="suggestion-name">{content.suggestions.nameLabel}</label><input id="suggestion-name" name="suggestion-name" autoComplete="name" placeholder={content.suggestions.namePlaceholder} maxLength={100} /></div>
      <div className="field"><label htmlFor="suggestion-email">{content.suggestions.emailLabel.replace(/\s*\(optional\)/i, '')} *</label><input id="suggestion-email" name="suggestion-email" type="email" autoComplete="email" placeholder={content.suggestions.emailPlaceholder} required maxLength={254} /></div>
    </div>
    <div className="field"><label htmlFor="suggestion-message">{content.suggestions.messageLabel}</label><textarea id="suggestion-message" name="suggestion-message" placeholder={content.suggestions.messagePlaceholder} required minLength={10} maxLength={5000} rows={5} /></div>
    <div className="form-footer"><button className="button button-primary" type="submit" disabled={sending}>{sending ? 'Sending…' : content.suggestions.submitLabel}<ArrowRight size={16} /></button><p className={`form-status ${status.kind}`} role="status" aria-live="polite">{status.message}</p></div>
  </form>;
}

function ProjectArtwork({ project }: { project: SiteContent['projects']['items'][number] }) {
  const [imageUnavailable, setImageUnavailable] = useState(false);
  useEffect(() => setImageUnavailable(false), [project.imageUrl]);
  if (project.imageUrl && !imageUnavailable) return <img className="project-image" src={apiAssetUrl(project.imageUrl)} alt={project.title} loading="lazy" onError={() => setImageUnavailable(true)} />;
  if (project.kind === 'mobile') return <div className="mock-phone"><div className="phone-notch" /><div className="phone-title" /><div className="phone-row" /><div className="phone-row short" /><div className="phone-row" /><div className="phone-action" /></div>;
  if (project.kind === 'network') return <div className="mock-network"><span /><span /><span /><span /><span /><b><MessageSquareText size={22} /></b></div>;
  return <div className="mock-dashboard"><div className="mock-sidebar"><i /><i /><i /><i /></div><div className="mock-content"><div className="mock-bars"><i /><i /><i /></div><div className="mock-chart"><span /><span /><span /><span /><span /><span /></div></div></div>;
}

function safeProjectUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

function ProjectSection({ projects }: { projects: SiteContent['projects'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleLines = projects.title === 'Products shaped around real operations.'
    ? ['Products shaped around real', 'operations.']
    : [projects.title];
  useSectionReveal(sectionRef, '.project-reveal', [projects], {
    eyebrow: '.work-eyebrow',
    heading: '.section-title-line-inner',
    description: '.work-description',
  });

  return <section ref={sectionRef} className="section work-section" id="work">
    <div className="page-wrap">
      <AnimatedSectionTitle label={projects.eyebrow} title={projects.title} text={projects.description} prefix="work" lines={titleLines} />
      <div className="project-grid">
        {projects.items.map((project, index) => {
          const liveUrl = safeProjectUrl(project.liveUrl ?? '');
          return <article className="project-card project-reveal" key={`${project.title}-${index}`}>
            <div className={`project-visual visual-${project.kind}`}><ProjectArtwork project={project} /></div>
            <div className="project-content">
              <span className="service-label">{project.category}</span>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <div className="project-tags">{project.tags.map((tag, tagIndex) => <span key={`${tag}-${tagIndex}`}>{tag}</span>)}</div>
              {liveUrl && <a className="text-link project-visit-link" href={liveUrl} target="_blank" rel="noopener noreferrer">Visit project <ArrowUpRight size={16} /></a>}
            </div>
          </article>;
        })}
      </div>
      {projects.sampleNote && <p className="sample-note reveal">{projects.sampleNote}</p>}
    </div>
  </section>;
}

function AboutSection({ about }: { about: SiteContent['about'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef, '.principle-reveal', [about.principles]);

  return <section ref={sectionRef} className="section about-section" id="about">
    <div className="page-wrap about-layout">
      <div className="about-copy reveal">
        <span className="eyebrow-label">{about.eyebrow}</span>
        <h2>{about.title}</h2>
        {about.paragraphs.map((paragraph, index) => <p key={`${index}-${paragraph.slice(0, 16)}`}>{paragraph}</p>)}
        <Link className="text-link" to="/contact">{about.linkText}<ArrowUpRight size={16} /></Link>
      </div>
      <div className="principles">
        {about.principles.map((principle) => <article className="principle principle-reveal" key={`${principle.number}-${principle.title}`}>
          <span className="principle-number">{principle.number}</span>
          <div><h3>{principle.title}</h3><p>{principle.description}</p></div>
        </article>)}
      </div>
    </div>
  </section>;
}

function FAQSection({ questions }: { questions: SiteContent['questions'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const titleLines = questions.title === 'Questions before we start.'
    ? ['Questions before', 'we start.']
    : [questions.title];

  useSectionReveal(sectionRef, '.faq-reveal', [questions.items], {
    eyebrow: '.faq-eyebrow',
    heading: '.section-title-line-inner',
  }, 0.6);

  return <section ref={sectionRef} className="section faq-section" id="faq">
    <div className="page-wrap faq-layout">
      <AnimatedSectionTitle label={questions.eyebrow} title={questions.title} prefix="faq" lines={titleLines} />
      <div className="faq-list">
        {questions.items.map(({ question, answer }, index) => <FAQItem
          key={`${question}-${index}`}
          question={question}
          answer={answer}
          index={index}
          open={openIndex === index}
          onToggle={() => setOpenIndex((current) => current === index ? null : index)}
        />)}
      </div>
    </div>
  </section>;
}

function FAQItem({ question, answer, index, open, onToggle }: {
  question: string;
  answer: string;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const answerId = `faq-answer-${index}`;
  const initializedRef = useRef(false);

  useGSAP(() => {
    const panel = panelRef.current;
    if (!panel) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(panel, { height: open ? 'auto' : 0, autoAlpha: open ? 1 : 0, y: 0 });
      initializedRef.current = true;
      return;
    }

    if (!initializedRef.current) {
      gsap.set(panel, { height: 0, autoAlpha: 0, y: 0 });
      initializedRef.current = true;
      return;
    }

    if (open) {
      const height = panel.scrollHeight;
      gsap.fromTo(panel, { height: 0, autoAlpha: 0, y: -7 }, {
        height,
        autoAlpha: 1,
        y: 0,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto',
        onComplete: () => gsap.set(panel, { height: 'auto' }),
      });
      return;
    }

    const height = panel.getBoundingClientRect().height || panel.scrollHeight;
    gsap.fromTo(panel, { height, autoAlpha: 1, y: 0 }, {
      height: 0,
      autoAlpha: 0,
      y: -5,
      duration: 0.3,
      ease: 'power2.inOut',
      overwrite: 'auto',
    });
  }, {
    scope: panelRef,
    dependencies: [open],
  });

  return <article className={`faq-item faq-reveal ${open ? 'faq-open' : ''}`}>
    <h3><button className="faq-question" id={`faq-question-${index}`} type="button" aria-expanded={open} aria-controls={answerId} onClick={onToggle}>{question}<span className="faq-toggle" aria-hidden="true" /></button></h3>
    <div ref={panelRef} className="faq-answer" id={answerId} role="region" aria-labelledby={`faq-question-${index}`} aria-hidden={!open}>
      <div><p>{answer}</p></div>
    </div>
  </article>;
}

export function HomePage() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT as unknown as SiteContent);
  const [heroVideoIndex, setHeroVideoIndex] = useState<0 | 1>(0);
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const location = useLocation();
  const { pathname } = location;
  const currentPathRef = useRef(pathname);
  const heroRef = useRef<HTMLElement>(null);
  const servicesRef = useRef<HTMLElement>(null);
  const ctaPanelRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const suggestionRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  useAnimateHeroPointsOnUpdate(heroRef, content.hero.points);
  const technologies = [...new Set([...content.technology.items, ...FEATURED_TECHNOLOGIES])].slice(0, 50);
  const serviceFinalRowLayout = (content.services.items.length % 3) as 0 | 1 | 2;
  const serviceHeadingLines = content.services.title === 'One team for the whole product, from idea to uptime.'
    ? ['One team for the', 'whole product,', 'from idea to uptime.']
    : [content.services.title];
  const contactTitleLines = content.contact.title === 'Start the conversation.'
    ? ['Start the', 'conversation.']
    : [content.contact.title];
  const suggestionTitleLines = content.suggestions.title === 'Have a suggestion for us?'
    ? ['Have a suggestion', 'for us?']
    : [content.suggestions.title];

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReduceMotion(preference.matches);
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useGSAP(() => {
    const section = servicesRef.current;
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cards = gsap.utils.toArray<HTMLElement>('.service-reveal', section);
    if (cards.length) gsap.set(cards, { autoAlpha: 0, y: 25 });

    const intro = gsap.timeline({
      paused: true,
      defaults: { ease: 'power3.out' },
    });
    intro.fromTo('.services-eyebrow', { autoAlpha: 0, y: 8 }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.4,
    }).fromTo('.services-heading-line-inner', { autoAlpha: 0, yPercent: 105 }, {
      autoAlpha: 1,
      yPercent: 0,
      duration: 0.65,
      stagger: 0.1,
    }, '-=0.16').fromTo('.services-description', { autoAlpha: 0, y: 16 }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.55,
    }, '-=0.2');

    ScrollTrigger.create({
      trigger: section,
      start: 'top 78%',
      once: true,
      onEnter: () => intro.play(0),
    });

    if (cards.length) {
      ScrollTrigger.batch(cards, {
        start: 'top 90%',
        once: true,
        interval: 0.1,
        onEnter: (batch) => gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: 'power3.out',
          overwrite: true,
        }),
      });
    }
  }, {
    scope: servicesRef,
    dependencies: [content.services],
    revertOnUpdate: true,
  });

  useGSAP(() => {
    const panel = ctaPanelRef.current;
    const ambient = panel?.querySelector<HTMLElement>('.cta-panel-ambient');
    if (!panel || !ambient || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.to(panel, {
      y: -3,
      borderColor: 'rgba(34,211,238,.58)',
      boxShadow: '0 24px 60px -42px rgba(34,211,238,.72)',
      duration: 3.4,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
    gsap.to(ambient, {
      x: 26,
      y: -16,
      scale: 1.12,
      opacity: 0.92,
      duration: 4.6,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
  }, { scope: ctaPanelRef });

  useSectionReveal(contactRef, '.contact-reveal', [content.contact, content.brand.email], {
    eyebrow: '.contact-eyebrow',
    heading: '.section-title-line-inner',
    description: '.contact-description',
  }, 0.1);
  useSectionReveal(suggestionRef, '.suggestion-reveal', [content.suggestions], {
    eyebrow: '.suggestion-eyebrow',
    heading: '.section-title-line-inner',
    description: '.suggestion-description',
  }, 0.1);
  useSectionReveal(footerRef, '.footer-reveal', [content.footer, content.brand], undefined, 0.05);

  useEffect(() => updateHomeSeo(content), [content]);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    let media: gsap.MatchMedia | undefined;
    const setupFrame = window.requestAnimationFrame(() => {
      media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        let cleanupParallax = () => { };
        const context = gsap.context(() => {
          const timeline = gsap.timeline();

          timeline.fromTo('.hero-art', { autoAlpha: 0, y: 18, scale: 0.97 }, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
            ease: 'power3.out',
          }, 0).fromTo('.hero-core-orbit, .art-orbit', { autoAlpha: 0, scale: 0.88 }, {
            autoAlpha: 1,
            scale: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power2.out',
          }, 0.1).fromTo('.stack-card', { autoAlpha: 0, y: 24, scale: 0.94 }, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: 'power3.out',
          }, 0.18).fromTo('.art-caption', { autoAlpha: 0, y: 8 }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.35,
            ease: 'power2.out',
          }, 0.55).fromTo('.hero-badge', { autoAlpha: 0, y: 12 }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.35,
            ease: 'power3.out',
          }, 0.05).fromTo('.hero-heading-line-inner', { autoAlpha: 0, yPercent: 105 }, {
            autoAlpha: 1,
            yPercent: 0,
            duration: 0.55,
            stagger: 0.07,
            ease: 'power3.out',
          }, 0.08).fromTo('.hero-description', { autoAlpha: 0, y: 20 }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.45,
            ease: 'power3.out',
          }, 0.42).fromTo('.hero-actions .button', { autoAlpha: 0, y: 12 }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.35,
            stagger: 0.08,
            ease: 'power2.out',
          }, 0.58).fromTo('.hero-points li', { autoAlpha: 0, y: 8 }, {
            autoAlpha: 1,
            y: 0,
            duration: 0.3,
            stagger: 0,
            ease: 'power2.out',
          }, 0.74);

          const idleAnimations = [
            gsap.to('.hero-core-orbit', { rotation: 360, duration: 48, repeat: -1, ease: 'none', paused: true }),
            gsap.to('.orbit-one', { rotation: 360, duration: 36, repeat: -1, ease: 'none', paused: true }),
            gsap.to('.orbit-two', { rotation: -360, duration: 44, repeat: -1, ease: 'none', paused: true }),
            gsap.to('.stack-top', { y: -15, duration: 4.8, delay: 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true }),
            gsap.to('.stack-bottom', { y: 13, duration: 4.4, delay: 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true }),
            gsap.to('.stack-mid', { y: -12, duration: 5.2, delay: 1.8, repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true }),
            gsap.fromTo('.hero-cyan-glow', { opacity: 0.48, scale: 0.96 }, {
            x: 18,
            y: -12,
            scale: 1.12,
            opacity: 0.82,
            duration: 6,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            paused: true,
            }),
          ];
          const idleObserver = new IntersectionObserver(([entry]) => {
            idleAnimations.forEach((animation) => {
              if (entry.isIntersecting) animation.play();
              else animation.pause();
            });
          });
          idleObserver.observe(hero);

          const grid = hero.querySelector<HTMLElement>('.hero-grid-bg');
          const glow = hero.querySelector<HTMLElement>('.hero-cyan-glow');
          const moveBackground = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') return;
            const bounds = hero.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            if (grid) gsap.to(grid, { x: x * 8, y: y * 8, duration: 0.8, ease: 'power2.out', overwrite: true });
            if (glow) gsap.to(glow, { x: 18 - x * 10, y: -12 - y * 10, duration: 0.9, ease: 'power2.out', overwrite: true });
          };
          const resetBackground = () => {
            if (grid) gsap.to(grid, { x: 0, y: 0, duration: 0.8, ease: 'power2.out', overwrite: true });
            if (glow) gsap.to(glow, { x: 0, y: 0, duration: 0.9, ease: 'power2.out', overwrite: true });
          };

          hero.addEventListener('pointermove', moveBackground);
          hero.addEventListener('pointerleave', resetBackground);
          cleanupParallax = () => {
            idleObserver.disconnect();
            hero.removeEventListener('pointermove', moveBackground);
            hero.removeEventListener('pointerleave', resetBackground);
          };
        }, hero);

        return () => {
          cleanupParallax();
          context.revert();
        };
      });
    });

    return () => {
      window.cancelAnimationFrame(setupFrame);
      media?.revert();
    };
  }, []);

  function animateHeroButton(event: React.PointerEvent<HTMLAnchorElement>, active: boolean, direction: 'right' | 'down') {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const button = event.currentTarget;
    const arrow = button.querySelector('svg');
    gsap.to(button, {
      scale: active ? 1.03 : 1,
      boxShadow: button.classList.contains('button-primary') && active
        ? '0 12px 32px -10px rgba(34,211,238,.82)'
        : button.classList.contains('button-primary') ? '0 8px 26px -13px rgba(34,211,238,.8)' : 'none',
      borderColor: button.classList.contains('button-quiet') && active ? 'rgba(34,211,238,.5)' : 'rgba(143,174,232,.16)',
      backgroundColor: button.classList.contains('button-quiet') && active ? 'rgba(34,211,238,.06)' : 'rgba(255,255,255,.025)',
      duration: 0.24,
      ease: 'power2.out',
      overwrite: true,
    });
    if (arrow) gsap.to(arrow, {
      x: active && direction === 'right' ? 4 : 0,
      y: active && direction === 'down' ? 3 : 0,
      duration: 0.24,
      ease: 'power2.out',
      overwrite: true,
    });
  }

  useLayoutEffect(() => {
    currentPathRef.current = pathname;
    const sectionId = pathname === '/' ? 'home' : pathname.slice(1);
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.key, pathname]);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const elements = document.querySelectorAll<HTMLElement>('.reveal');
    if (reduceMotion) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }
    document.documentElement.classList.add('motion-ready');
    const revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    elements.forEach((element) => {
      if (element.getBoundingClientRect().top > window.innerHeight * 0.92) revealObserver.observe(element);
      else element.classList.add('is-visible');
    });

    return () => {
      revealObserver.disconnect();
      document.documentElement.classList.remove('motion-ready');
    };
  }, []);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('#main section[id]'));
    if (!sections.length) return;

    let frame = 0;
    const syncRoute = () => {
      frame = 0;
      const activeLine = window.innerHeight * 0.32;
      let activeSection = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > activeLine) break;
        activeSection = section;
      }

      const nextPath = activeSection.id === 'home' ? '/' : `/${activeSection.id}`;
      if (nextPath !== currentPathRef.current) {
        window.history.replaceState(window.history.state, '', nextPath);
        currentPathRef.current = nextPath;
      }
    };
    const scheduleRouteSync = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(syncRoute);
    };

    window.addEventListener('scroll', scheduleRouteSync, { passive: true });
    window.addEventListener('resize', scheduleRouteSync);
    return () => {
      window.removeEventListener('scroll', scheduleRouteSync);
      window.removeEventListener('resize', scheduleRouteSync);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    fetch(apiUrl('/api/site-content')).then(async (response) => {
      if (!response.ok) throw new Error(`Could not load website content (HTTP ${response.status}).`);
      const result = await response.json() as { content?: SiteContent | null };
      if (mounted && result.content) {
        const nextContent = normalizeSiteContent(result.content);
        nextContent.hero.points = [...DEFAULT_SITE_CONTENT.hero.points];
        setContent(nextContent);
      }
    }).catch((error: unknown) => {
      console.error('Could not load website content; using the built-in content instead.', error);
    });
    return () => { mounted = false; };
  }, []);

  return <><Link className="skip-link" to="/home">Skip to content</Link><Header content={content} /><main id="main">
    <section ref={heroRef} className="hero-section" id="home">{!reduceMotion && <video key={heroVideoIndex} className="hero-video-bg" src={heroBackgroundVideos[heroVideoIndex]} autoPlay muted playsInline preload="metadata" onEnded={() => setHeroVideoIndex((index) => index === 0 ? 1 : 0)} aria-hidden="true" tabIndex={-1} />}<div className="hero-video-overlay" aria-hidden="true" /><div className="hero-grid-bg" aria-hidden="true" /><div className="page-wrap hero-layout"><div className="hero-copy">
      <div className="availability hero-badge"><span className="status-dot" />{content.hero.eyebrow}</div>
      <h1 className="hero-heading"><span className="hero-heading-line"><span className="hero-heading-line-inner">{content.hero.title}</span></span><span className="hero-heading-line"><span className="hero-heading-line-inner gradient-text">{content.hero.highlight}</span></span><span className="hero-heading-line"><span className="hero-heading-line-inner">{content.hero.tail}</span></span></h1>
      <p className="hero-description">{content.hero.description}</p>
      <div className="hero-actions"><Link className="button button-primary" to="/contact" onPointerEnter={(event) => animateHeroButton(event, true, 'right')} onPointerLeave={(event) => animateHeroButton(event, false, 'right')} onPointerDown={(event) => animateHeroButton(event, false, 'right')} onPointerUp={(event) => animateHeroButton(event, true, 'right')}>{content.hero.primaryCta}<ArrowRight size={17} /></Link><Link className="button button-quiet" to="/work" onPointerEnter={(event) => animateHeroButton(event, true, 'down')} onPointerLeave={(event) => animateHeroButton(event, false, 'down')} onPointerDown={(event) => animateHeroButton(event, false, 'down')} onPointerUp={(event) => animateHeroButton(event, true, 'down')}>{content.hero.secondaryCta}<ArrowDown size={16} /></Link></div>
      <ul className="hero-points">{content.hero.points.map((point, index) => <li key={`${point}-${index}`}>{point}</li>)}</ul>
    </div><HeroArtwork brand={content.brand} /></div><div className="hero-base" /></section>

    <div className="tech-strip"><div className="page-wrap tech-row"><span className="eyebrow-label">{content.technology.label}</span><div className="tech-marquee"><div className="tech-track"><ul className="tech-group">{technologies.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul><ul className="tech-group" aria-hidden="true">{technologies.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul></div></div></div></div>

    <section ref={servicesRef} className="section services-section" id="services"><div className="page-wrap">
      <div className="section-title services-intro">
        <span className="eyebrow-label services-eyebrow">{content.services.eyebrow}</span>
        <h2 className="services-heading">{serviceHeadingLines.map((line, index) => <span className="services-heading-line" key={`${line}-${index}`}><span className="services-heading-line-inner">{line}</span></span>)}</h2>
        <p className="services-description">{content.services.description}</p>
      </div>
      <div className="service-grid">
        {content.services.items.map((service, index) => {
          const Icon = serviceIcons[service.icon] ?? Code2;
          return <article className="service-card service-reveal" key={`${service.title}-${index}`}>
            <div className="service-top"><span className="service-icon"><Icon size={20} strokeWidth={1.7} /></span><span className="service-label">{service.label}</span></div>
            <h3>{service.title}</h3><p>{service.description}</p>
            <ul>{service.points.map((point, pointIndex) => <li key={`${point}-${pointIndex}`}><Check size={14} />{point}</li>)}</ul>
          </article>;
        })}
        <CustomServiceCard service={content.services.customCard} finalRowLayout={serviceFinalRowLayout} />
      </div>
    </div></section>

    <ProcessSection process={content.process} />
    <IndustriesSection industries={content.industries} />
    <WhyaksletSection whyakslet={content.whyakslet} />

    <ProjectSection projects={content.projects} />
    <AboutSection about={content.about} />

    <FAQSection questions={content.questions} />

    <section className="cta-section"><div className="page-wrap"><div ref={ctaPanelRef} className="cta-panel"><div className="cta-panel-ambient" aria-hidden="true" /><div><span className="eyebrow-label">{content.callToAction.eyebrow}</span><h2>{content.callToAction.title}</h2><p>{content.callToAction.description}</p></div><Link className="button button-primary" to="/contact">{content.callToAction.button}<ArrowRight size={17} /></Link></div></div></section>

    <section ref={contactRef} className="section contact-section" id="contact">
      <div className="page-wrap contact-layout">
        <div className="contact-copy">
          <span className="eyebrow-label contact-eyebrow">{content.contact.eyebrow}</span>
          <h2 className="contact-heading" aria-label={content.contact.title}>{contactTitleLines.map((line, index) => <span className="section-heading-line" key={`${line}-${index}`} aria-hidden="true"><span className="section-title-line-inner">{line}</span></span>)}</h2>
          <p className="contact-description">{content.contact.description}</p>
          <a className="contact-email contact-reveal" href={`mailto:${content.brand.email}`}>{content.brand.email}</a>
          <ul className="contact-reveal">{content.contact.steps.map((step, index) => <li key={`${step}-${index}`}>{step}</li>)}</ul>
        </div>
        <ContactForm content={content} />
      </div>
    </section>
    <section ref={suggestionRef} className="section suggestion-section" id="suggestions">
      <div className="page-wrap contact-layout">
        <div className="contact-copy">
          <span className="eyebrow-label suggestion-eyebrow">{content.suggestions.eyebrow}</span>
          <h2 className="suggestion-heading" aria-label={content.suggestions.title}>{suggestionTitleLines.map((line, index) => <span className="section-heading-line" key={`${line}-${index}`} aria-hidden="true"><span className="section-title-line-inner">{line}</span></span>)}</h2>
          <p className="suggestion-description">{content.suggestions.description}</p>
        </div>
        <SuggestionForm content={content} />
      </div>
    </section>
  </main>
  <footer ref={footerRef} className="site-footer">
    <div className="page-wrap">
      <div className="footer-grid">
        <div className="footer-reveal">
          <Logo name={content.brand.name} logoUrl={content.brand.logoUrl} />
          <p>{content.footer.description}</p>
          <a className="footer-email" href={`mailto:${content.brand.email}`}>{content.brand.email}</a>
        </div>
        <div className="footer-reveal">
          <h2>{content.footer.navigationTitle}</h2>
          <ul>{content.brand.navigation.slice(0, 4).map((item, index) => <li key={`${item.target}-${index}`}><Link to={`/${item.target.replace(/^#/, '')}`}>{item.label}</Link></li>)}</ul>
        </div>
        <div className="footer-reveal">
          <h2>{content.footer.companyTitle}</h2>
          <ul>
            <li><Link to="/services">Services</Link></li>
            <li><Link to="/process">Our process</Link></li>
            <li><Link to="/why-akslet">Why akslet</Link></li>
            <li><Link to="/faq">FAQ</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/suggestions">Share a suggestion</Link></li>
            {content.footer.socialLinks.map((social, index) => {
              const url = safeProjectUrl(social.url);
              if (!url) return null;
              const Icon = socialIcons[social.icon] ?? Globe;
              return <li key={`${social.label}-${index}`}><a className="footer-social-link" href={url} target="_blank" rel="noopener noreferrer">{social.iconImageUrl ? <img className="footer-social-image" src={apiAssetUrl(social.iconImageUrl)} alt="" /> : <Icon size={15} aria-hidden="true" />}{social.label}</a></li>;
            })}
            <li><Link to="/home">Back to top</Link></li>
          </ul>
        </div>
        <div className="footer-reveal">
          <h2>Policies</h2>
          <ul>
            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            <li><Link to="/terms-of-service">Terms of Service</Link></li>
            <li><Link to="/cookie-policy">Cookie Policy</Link></li>
            <li><Link to="/acceptable-use-policy">Acceptable Use</Link></li>
          </ul>
        </div>
      </div>
      <div className="legal-row footer-reveal">
        <span>© {new Date().getFullYear()} {content.brand.name}. All rights reserved.</span>
        <span>{content.footer.legalText}</span>
      </div>
    </div>
  </footer></>;
}
