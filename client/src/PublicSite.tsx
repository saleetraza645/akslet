import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode, type RefObject } from 'react';
import { ArrowRight, ArrowUpRight, BadgeCheck, Building2, Check, Cloud, Code2, Facebook, Github, Globe, Instagram, Layers3, Linkedin, Menu, MessageSquareText, Smartphone, Workflow, X, Youtube, Zap } from 'lucide-react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { LucideIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { DEFAULT_SITE_CONTENT, normalizeSiteContent, type SiteContent } from './content/defaultSiteContent';
import { compressContactImage, formatAttachmentSize } from './lib/contactAttachment';
import { apiAssetUrl, apiUrl, CONTACT_ATTACHMENT_MIME_TYPES, MAX_CONTACT_ATTACHMENT_SIZE_BYTES, SITE_URL, contactSchema, sendContactRequest } from './lib/api';

const serviceIcons: Record<string, LucideIcon> = { Code2, Smartphone, Zap, Cloud, Layers3, ArrowUpRight, Building2, Workflow, BadgeCheck, Globe };
const socialIcons: Record<string, LucideIcon> = { Facebook, Github, Globe, Instagram, Linkedin, Youtube };
const siteUrl = SITE_URL;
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

function getNavigationPath(target: string): string {
  const section = target.replace(/^#/, '').replace(/^\/+/, '');
  if (section === 'home') return '/';
  if (section === 'work') return '/work';
  if (section === 'about') return '/about';
  return `/${section}`;
}

function Logo({ name, logoUrl }: { name: string; logoUrl: string }) {
  const imageUrl = getBrandImageUrl(name, logoUrl);
  return <Link className="logo" to="/" aria-label={`${name} home`}>{imageUrl ? <img className="site-logo-image" src={imageUrl} alt="" /> : <BrandMark />}<span>{name}</span></Link>;
}

function Header({ content }: { content: SiteContent }) {
  const [menuOpen, setMenuOpen] = useState(false);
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
      if (event.key === 'Escape') setMenuOpen(false);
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
      <ul className="nav-links">{content.brand.navigation.map((item, index) => <li key={`${item.target}-${index}`}><Link to={getNavigationPath(item.target)} onClick={() => setMenuOpen(false)}>{item.label}</Link></li>)}</ul>
      <Link ref={ctaRef} className="button button-primary button-small nav-cta" to="/contact" onClick={() => setMenuOpen(false)} onPointerEnter={() => animateCta(1.04)} onPointerLeave={() => animateCta(1)} onPointerDown={() => animateCta(0.98)} onPointerUp={() => animateCta(1.04)}>{content.hero.primaryCta}<ArrowUpRight size={15} /></Link>
    </nav>
  </div></header>;
}

function HeroArtwork({ brand }: { brand: SiteContent['brand'] }) {
  const imageUrl = getBrandImageUrl(brand.name, brand.logoUrl);
  return <div className="hero-art" aria-hidden="true"><div className="hero-cyan-glow" /><div className="hero-core-orbit" /><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
    <div className="stack-card stack-bottom"><span>DATA LAYER</span><div className="stack-lines"><i /><i /><i /></div><b>MongoDB · Redis</b></div>
    <div className="stack-card stack-mid"><span>APPLICATION</span><div className="stack-mid-content"><Code2 size={26} /><div><i /><i /></div></div><b>React · Node.js</b></div>
    <div className="stack-card stack-top"><span>PRODUCT SYSTEM</span><div className="stack-top-mark">{imageUrl ? <img className="site-logo-image" src={imageUrl} alt="" /> : <BrandMark />}</div><b>Built to scale</b></div>
    <div className="art-caption"><span className="status-dot" /> DEPENDABLE BY DESIGN</div>
  </div>;
}

type ServiceCardContent = SiteContent['services']['items'][number] | SiteContent['services']['customCard'];

function ServiceCard({ service }: { service: ServiceCardContent }) {
  const Icon = serviceIcons[service.icon] ?? ArrowUpRight;

  return <article className="service-card service-reveal">
    <span className="service-hover-logo" aria-hidden="true" />
    <div className="service-top"><span className="service-icon"><Icon size={20} strokeWidth={1.7} /></span><span className="service-label">{service.label}</span></div>
    <h3>{service.title}</h3>
    <p>{service.description}</p>
    <ul>{service.points.map((point, index) => <li key={`${point}-${index}`}><Check size={14} />{point}</li>)}</ul>
    <Link className="button button-primary service-card-action" to={`/contact?type=${encodeURIComponent(service.contactType)}`}>{service.buttonLabel}<ArrowRight size={16} /></Link>
  </article>;
}

function TechMarquee({ items, label }: { items: string[]; label: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLUListElement>(null);
  const [copyCount, setCopyCount] = useState(2);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const marquee = marqueeRef.current;
    const group = groupRef.current;
    if (!track || !marquee || !group) return;

    let active = true;
    const updateDuration = () => {
      const width = group.scrollWidth;
      if (width > 0) {
        track.style.setProperty('--marquee-offset', `${-width}px`);
        track.style.setProperty('--marquee-duration', `${width / 72}s`);
        const nextCopyCount = Math.max(2, Math.ceil(marquee.clientWidth / width) + 2);
        setCopyCount((current) => current === nextCopyCount ? current : nextCopyCount);
      }
    };
    updateDuration();
    const observer = new ResizeObserver(updateDuration);
    observer.observe(group);
    observer.observe(marquee);
    void document.fonts.ready.then(() => {
      if (active) updateDuration();
    });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [items]);

  return <div ref={marqueeRef} className="tech-marquee" aria-label={label}>
    <div ref={trackRef} className="tech-track">
      {Array.from({ length: copyCount }, (_, copyIndex) => <ul
        ref={copyIndex === 0 ? groupRef : undefined}
        className="tech-group"
        aria-hidden={copyIndex > 0 ? true : undefined}
        key={`group-${copyIndex}`}
      >{items.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>)}
    </div>
  </div>;
}

function IndustriesSection({ industries }: { industries: SiteContent['industries'] }) {
  return <div className="tech-strip industries-strip">
    <div className="page-wrap tech-row">
      <span className="eyebrow-label">{industries.eyebrow}</span>
      <TechMarquee items={industries.items} label="Industries we work with" />
    </div>
  </div>;
}

function ServicesSection({ services }: { services: SiteContent['services'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingLines = services.title === 'One team, from idea to uptime.'
    ? ['From idea to uptime.']
    : [services.title];

  useGSAP(() => {
    const section = sectionRef.current;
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
          onComplete: () => gsap.set(batch, { clearProps: 'transform' }),
        }),
      });
    }
  }, {
    scope: sectionRef,
    dependencies: [services],
    revertOnUpdate: true,
  });

  return <section ref={sectionRef} className="section services-section" id="services"><div className="page-wrap">
    <div className="section-title services-intro">
      <span className="eyebrow-label services-eyebrow">{services.eyebrow}</span>
      <h2 className="services-heading">{headingLines.map((line, index) => <span className="services-heading-line" key={`${line}-${index}`}><span className="services-heading-line-inner">{line}</span></span>)}</h2>
      <p className="services-description">{services.description}</p>
    </div>
    <div className="service-grid">
      {services.items.map((service, index) => <ServiceCard service={service} key={`${service.title}-${index}`} />)}
      <ServiceCard service={services.customCard} />
    </div>
  </div></section>;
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
  skipReveal = false,
) {
  useGSAP(() => {
    const section = sectionRef.current;
    if (!section || skipReveal || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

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

function ContactForm({ content }: { content: SiteContent }) {
  const [status, setStatus] = useState<{ kind: 'idle' | 'error' | 'success'; message: string }>({ kind: 'idle', message: '' });
  const [sending, setSending] = useState(false);
  const [compressingImage, setCompressingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [attachmentLabel, setAttachmentLabel] = useState('');
  const location = useLocation();
  const [selectedProjectType, setSelectedProjectType] = useState(content.contact.projectOptions[0] ?? '');

  useEffect(() => {
    const requestedType = new URLSearchParams(location.search).get('type');
    const nextType = requestedType && content.contact.projectOptions.includes(requestedType)
      ? requestedType
      : content.contact.projectOptions[0] ?? '';
    setSelectedProjectType(nextType);
  }, [content.contact.projectOptions, location.search]);

  function handleAttachmentChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) {
      setAttachmentLabel('');
      return;
    }
    if (file.size > MAX_CONTACT_ATTACHMENT_SIZE_BYTES) {
      event.currentTarget.value = '';
      setAttachmentLabel('');
      setStatus({ kind: 'error', message: 'Choose an attachment that is 10 MB or smaller.' });
      return;
    }
    if (!CONTACT_ATTACHMENT_MIME_TYPES.some((type) => type === file.type)) {
      event.currentTarget.value = '';
      setAttachmentLabel('');
      setStatus({ kind: 'error', message: 'Choose a JPG, PNG, WebP, GIF, or PDF file.' });
      return;
    }
    setAttachmentLabel(`${file.name} (${formatAttachmentSize(file.size)})`);
    setStatus({ kind: 'idle', message: '' });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const selectedFile = formData.get('attachment');
    const attachment = selectedFile instanceof File && selectedFile.size > 0 ? selectedFile : undefined;
    const compressibleImage = attachment?.type.startsWith('image/') && attachment.type !== 'image/gif';
    const answers: Record<string, string> = {};
    content.contact.extraQuestions.forEach((question, index) => { answers[question.label] = String(formData.get(`extra-${index}`) ?? ''); });
    const parsed = contactSchema.safeParse({
      name: formData.get('name'), email: formData.get('email'), type: formData.get('type'),
      phone: formData.get('phone'), message: formData.get('message'), answers,
    });
    if (!parsed.success) {
      setStatus({ kind: 'error', message: parsed.error.issues[0]?.message ?? 'Check your details and try again.' });
      return;
    }
    setSending(true);
    setCompressingImage(Boolean(compressibleImage));
    setUploadProgress(attachment ? 0 : null);
    setStatus({ kind: 'idle', message: compressibleImage ? 'Optimizing image before upload…' : '' });
    try {
      let attachmentToSend = attachment;
      if (attachment && compressibleImage) {
        const result = await compressContactImage(attachment);
        attachmentToSend = result.file;
        setAttachmentLabel(`${attachment.name} (${formatAttachmentSize(attachment.size)}) → ${formatAttachmentSize(result.file.size)}`);
        setStatus({ kind: 'idle', message: result.message });
      }
      setCompressingImage(false);
      await sendContactRequest(parsed.data, attachmentToSend, attachmentToSend ? setUploadProgress : undefined);
      form.reset();
      setAttachmentLabel('');
      setStatus({ kind: 'success', message: 'Thanks. Your project note has been sent.' });
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : 'Your message could not be sent. Please try again.' });
    } finally {
      setSending(false);
      setCompressingImage(false);
      setUploadProgress(null);
    }
  }

  return <form className="contact-form contact-reveal" onSubmit={handleSubmit}>
    <div className="form-row"><div className="field"><label htmlFor="contact-name">{content.contact.nameLabel}</label><input id="contact-name" name="name" autoComplete="name" placeholder={content.contact.namePlaceholder} required maxLength={100} /></div><div className="field"><label htmlFor="contact-email">{content.contact.emailLabel}</label><input id="contact-email" name="email" type="email" autoComplete="email" placeholder={content.contact.emailPlaceholder} required maxLength={254} /></div></div>
    <div className="form-row"><div className="field"><label htmlFor="contact-type">{content.contact.projectTypeLabel}</label><select id="contact-type" name="type" value={selectedProjectType} onChange={(event) => setSelectedProjectType(event.target.value)} required>{content.contact.projectOptions.map((option, index) => <option key={`${option}-${index}`}>{option}</option>)}</select></div><div className="field"><label htmlFor="contact-phone">Phone number (optional)</label><input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} /></div></div>
    {content.contact.extraQuestions.map((question, index) => <div className="field" key={`${question.label}-${index}`}><label htmlFor={`extra-${index}`}>{question.label}{question.required ? ' *' : ''}</label>{question.type === 'select' ? <select id={`extra-${index}`} name={`extra-${index}`} required={question.required} defaultValue=""><option value="" disabled>Select an option</option>{question.options.map((option, optionIndex) => <option key={`${option}-${optionIndex}`}>{option}</option>)}</select> : question.type === 'textarea' ? <textarea id={`extra-${index}`} name={`extra-${index}`} required={question.required} maxLength={2000} rows={3} /> : <input id={`extra-${index}`} name={`extra-${index}`} type={question.type === 'email' || question.type === 'number' ? question.type : 'text'} required={question.required} maxLength={2000} />}</div>)}
    <div className="field"><label htmlFor="contact-message">{content.contact.formTitle}</label><textarea id="contact-message" name="message" placeholder={content.contact.messagePlaceholder} required minLength={10} maxLength={5000} rows={5} /></div>
    <div className="field"><label htmlFor="contact-attachment">Image or PDF attachment (optional; JPG, PNG, WebP, GIF or PDF, max 10 MB)</label><input id="contact-attachment" name="attachment" type="file" accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,.pdf" disabled={sending} onChange={handleAttachmentChange} /><p className="upload-note">JPG, PNG and static WebP images are optimized before upload. PDFs and animated images stay unchanged.</p>{attachmentLabel && <p className="upload-note">{attachmentLabel}</p>}</div>
    <div className="form-footer"><button className="button button-primary" type="submit" disabled={sending}>{sending ? compressingImage ? 'Compressing image…' : uploadProgress !== null && uploadProgress < 100 ? `Uploading attachment ${uploadProgress}%…` : 'Sending…' : content.contact.submitLabel}<ArrowRight size={16} /></button><p className={`form-status ${status.kind}`} role="status" aria-live="polite">{status.message}</p></div>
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

function ProjectSection({ projects, skipReveal = false }: { projects: SiteContent['projects']; skipReveal?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleLines = projects.title === 'Products shaped around real operations.'
    ? ['Products shaped around real', 'operations.']
    : [projects.title];
  useSectionReveal(sectionRef, '.project-reveal', [projects], {
    eyebrow: '.work-eyebrow',
    heading: '.section-title-line-inner',
    description: '.work-description',
  }, 0, skipReveal);

  return <section ref={sectionRef} className="section work-section" id="work">
    <div className="page-wrap">
      <AnimatedSectionTitle label={projects.eyebrow} title={projects.title} text={projects.description} prefix="work" lines={titleLines} />
      <Link className="button button-primary work-start-project" to="/contact">Start a Project<ArrowUpRight size={16} /></Link>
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
      {projects.sampleNote && <p className="sample-note">{projects.sampleNote}</p>}
    </div>
  </section>;
}

function compactAboutPrinciples(principles: SiteContent['about']['principles']) {
  if (principles.length <= 3) return principles;

  const groups = [
    [principles[0], principles[4]].filter((principle): principle is SiteContent['about']['principles'][number] => Boolean(principle)),
    [principles[1], principles[3]].filter((principle): principle is SiteContent['about']['principles'][number] => Boolean(principle)),
    [...principles.slice(2, 3), ...principles.slice(5)],
  ];
  return groups.map((group, index) => ({
    number: String(index + 1).padStart(2, '0'),
    title: group[0].title,
    description: group.map((principle) => principle.description).join(' '),
  }));
}

function AboutSection({ about }: { about: SiteContent['about'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef, '.principle-reveal', [about.principles]);
  const principles = compactAboutPrinciples(about.principles);

  return <section ref={sectionRef} className="section about-section about-page-section" id="about">
    <div className="page-wrap about-layout">
      <div className="about-copy">
        <span className="eyebrow-label">{about.eyebrow}</span>
        <h2>{about.title}</h2>
        {about.paragraphs.length > 0 && <p>{about.paragraphs.join(' ')}</p>}
        <Link className="text-link" to="/contact">{about.linkText}<ArrowUpRight size={16} /></Link>
      </div>
      <div className="principles">
        {principles.map((principle) => <article className="principle principle-reveal" key={`${principle.number}-${principle.title}`}>
          <span className="principle-number">{principle.number}</span>
          <div><h3>{principle.title}</h3><p>{principle.description}</p></div>
        </article>)}
      </div>
    </div>
  </section>;
}

function ContactSection({ content }: { content: SiteContent }) {
  const sectionRef = useRef<HTMLElement>(null);
  const titleLines = content.contact.title === 'Start the conversation.'
    ? ['Start the', 'conversation.']
    : [content.contact.title];
  useSectionReveal(sectionRef, '.contact-reveal', [content.contact, content.brand.email], {
    eyebrow: '.contact-eyebrow',
    heading: '.section-title-line-inner',
    description: '.contact-description',
  }, 0.1);

  return <section ref={sectionRef} className="section contact-section contact-page-section" id="contact">
    <div className="page-wrap contact-layout">
      <div className="contact-copy">
        <span className="eyebrow-label contact-eyebrow">{content.contact.eyebrow}</span>
        <h2 className="contact-heading" aria-label={content.contact.title}>{titleLines.map((line, index) => <span className="section-heading-line" key={`${line}-${index}`} aria-hidden="true"><span className="section-title-line-inner">{line}</span></span>)}</h2>
        <p className="contact-description">{content.contact.description}</p>
        <a className="contact-email contact-reveal" href={`mailto:${content.brand.email}`}>{content.brand.email}</a>
        <ul className="contact-reveal">{content.contact.steps.map((step, index) => <li key={`${step}-${index}`}>{step}</li>)}</ul>
      </div>
      <ContactForm content={content} />
    </div>
  </section>;
}

function useSiteContent(): SiteContent {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT as unknown as SiteContent);

  useEffect(() => {
    let mounted = true;
    fetch(apiUrl('/api/site-content')).then(async (response) => {
      if (!response.ok) throw new Error(`Could not load website content (HTTP ${response.status}).`);
      const result = await response.json() as { content?: SiteContent | null };
      if (mounted && result.content) setContent(normalizeSiteContent(result.content));
    }).catch((error: unknown) => {
      console.error('Could not load website content; using the built-in content instead.', error);
    });
    return () => { mounted = false; };
  }, []);

  return content;
}

function SiteFooter({ content }: { content: SiteContent }) {
  const footerRef = useRef<HTMLElement>(null);
  useSectionReveal(footerRef, '.footer-reveal', [content.footer, content.brand], undefined, 0.05);

  return <footer ref={footerRef} className="site-footer">
    <div className="page-wrap">
      <div className="footer-grid">
        <div className="footer-reveal">
          <Logo name={content.brand.name} logoUrl={content.brand.logoUrl} />
          <p>{content.footer.description}</p>
          <a className="footer-email" href={`mailto:${content.brand.email}`}>{content.brand.email}</a>
        </div>
        <div className="footer-reveal">
          <h2>{content.footer.navigationTitle}</h2>
          <ul>{content.brand.navigation.slice(0, 4).map((item, index) => <li key={`${item.target}-${index}`}><Link to={getNavigationPath(item.target)}>{item.label}</Link></li>)}</ul>
        </div>
        <div className="footer-reveal">
          <h2>{content.footer.companyTitle}</h2>
          <ul>
            <li><Link to="/services">Services</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            {content.footer.socialLinks.map((social, index) => {
              const url = safeProjectUrl(social.url);
              if (!url) return null;
              const Icon = socialIcons[social.icon] ?? Globe;
              return <li key={`${social.label}-${index}`}><a className="footer-social-link" href={url} target="_blank" rel="noopener noreferrer">{social.iconImageUrl ? <img className="footer-social-image" src={apiAssetUrl(social.iconImageUrl)} alt="" /> : <Icon size={15} aria-hidden="true" />}{social.label}</a></li>;
            })}
            <li><Link to="/">Back to home</Link></li>
          </ul>
        </div>
        <div className="footer-reveal">
          <h2>Policies</h2>
          <ul>
            <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            <li><Link to="/terms-of-service">Terms of Service</Link></li>
          </ul>
        </div>
      </div>
      <div className="legal-row footer-reveal">
        <span>© {new Date().getFullYear()} {content.brand.name}. All rights reserved.</span>
        <span>{content.footer.legalText}</span>
      </div>
    </div>
  </footer>;
}

function SiteLayout({ content, children }: { content: SiteContent; children: ReactNode }) {
  const location = useLocation();

  useLayoutEffect(() => {
    if (location.hash) {
      window.requestAnimationFrame(() => {
        document.querySelector(location.hash)?.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    } else if (!['/services', '/contact'].includes(location.pathname)) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location.key, location.hash, location.pathname]);

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header content={content} />
    <main id="main">{children}</main>
    <SiteFooter content={content} />
  </>;
}

function usePageMetadata(content: SiteContent, title: string, description: string, path: string) {
  useEffect(() => {
    const fullTitle = `${title} | ${content.brand.name}`;
    document.title = fullTitle;
    updateMeta('meta[name="description"]', 'description', description, 'name');
    updateMeta('meta[name="robots"]', 'robots', 'index,follow,max-image-preview:large', 'name');
    updateMeta('meta[property="og:title"]', 'og:title', fullTitle, 'property');
    updateMeta('meta[property="og:description"]', 'og:description', description, 'property');
    updateMeta('meta[property="og:url"]', 'og:url', `${siteUrl}${path}`, 'property');

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = `${siteUrl}${path}`;
  }, [content.brand.name, description, path, title]);
}

export function HomePage() {
  const content = useSiteContent();
  const location = useLocation();
  const [heroVideoIndex, setHeroVideoIndex] = useState<0 | 1>(0);
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const heroRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReduceMotion(preference.matches);
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    const directSection = location.pathname === '/services'
      ? 'services'
      : location.pathname === '/contact'
        ? 'contact'
        : null;
    if (!directSection) return;

    let attempts = 0;
    let frame = 0;
    let timeout = 0;
    const scrollToSection = () => {
      frame = window.requestAnimationFrame(() => {
        const target = document.getElementById(directSection);
        if (target) {
          const top = target.getBoundingClientRect().top;
          if (top < 40 || top > 105) {
            target.scrollIntoView({ block: 'start', behavior: 'instant' });
          } else {
            return;
          }
        }
        attempts += 1;
        if (attempts < 10) timeout = window.setTimeout(scrollToSection, 80);
      });
    };
    timeout = window.setTimeout(scrollToSection, 0);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };
  }, [location.pathname, location.key]);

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
          }, 0.58);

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

  function animateHeroButton(event: React.PointerEvent<HTMLAnchorElement>, active: boolean) {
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
      x: active ? 4 : 0,
      duration: 0.24,
      ease: 'power2.out',
      overwrite: true,
    });
  }

  return <SiteLayout content={content}>
    <section ref={heroRef} className="hero-section" id="home">{!reduceMotion && <video key={heroVideoIndex} className="hero-video-bg" src={heroBackgroundVideos[heroVideoIndex]} autoPlay muted playsInline preload="metadata" onEnded={() => setHeroVideoIndex((index) => index === 0 ? 1 : 0)} aria-hidden="true" tabIndex={-1} />}<div className="hero-video-overlay" aria-hidden="true" /><div className="hero-grid-bg" aria-hidden="true" /><div className="page-wrap hero-layout"><div className="hero-copy">
      <div className="availability hero-badge"><span className="status-dot" />{content.hero.eyebrow}</div>
      <h1 className="hero-heading"><span className="hero-heading-line"><span className="hero-heading-line-inner">{content.hero.title}</span></span><span className="hero-heading-line"><span className="hero-heading-line-inner gradient-text">{content.hero.highlight}</span></span><span className="hero-heading-line"><span className="hero-heading-line-inner">{content.hero.tail}</span></span></h1>
      <p className="hero-description">{content.hero.description}</p>
      <div className="hero-actions"><Link className="button button-primary" to="/contact" onPointerEnter={(event) => animateHeroButton(event, true)} onPointerLeave={(event) => animateHeroButton(event, false)} onPointerDown={(event) => animateHeroButton(event, false)} onPointerUp={(event) => animateHeroButton(event, true)}>{content.hero.primaryCta}<ArrowRight size={17} /></Link><Link className="button button-quiet" to="/work" onPointerEnter={(event) => animateHeroButton(event, true)} onPointerLeave={(event) => animateHeroButton(event, false)} onPointerDown={(event) => animateHeroButton(event, false)} onPointerUp={(event) => animateHeroButton(event, true)}>{content.hero.secondaryCta}<ArrowUpRight size={16} /></Link></div>
      <ul className="hero-points">{content.hero.points.map((point, index) => <li key={`${point}-${index}`}>{point}</li>)}</ul>
    </div><HeroArtwork brand={content.brand} /></div><div className="hero-base" /></section>

    <div className="tech-strip"><div className="page-wrap tech-row"><span className="eyebrow-label">{content.technology.label}</span><TechMarquee items={content.technology.items} label={content.technology.label} /></div></div>

    <ServicesSection services={content.services} />
    <IndustriesSection industries={content.industries} />

    <section className="section home-work-link" aria-label="Selected Projects">
      <div className="page-wrap">
        <div className="work-link-panel">
          <div>
            <span className="eyebrow-label">{content.projects.eyebrow}</span>
            <h2>{content.projects.homeTitle}</h2>
            <p>{content.projects.homeDescription}</p>
          </div>
          <Link className="button button-primary" to="/work">Explore All Projects<ArrowUpRight size={16} /></Link>
        </div>
      </div>
    </section>

    <ContactSection content={content} />
  </SiteLayout>;
}

export function WorkPage() {
  const content = useSiteContent();
  usePageMetadata(content, 'Selected work', content.projects.description, '/work');
  return <SiteLayout content={content}><ProjectSection projects={content.projects} skipReveal /></SiteLayout>;
}

export function ServicesPage() {
  const content = useSiteContent();
  usePageMetadata(content, 'Services', content.services.description, '/services');
  return <SiteLayout content={content}><ServicesSection services={content.services} /></SiteLayout>;
}

export function AboutPage() {
  const content = useSiteContent();
  usePageMetadata(content, 'About', content.about.paragraphs.join(' '), '/about');
  return <SiteLayout content={content}><AboutSection about={content.about} /></SiteLayout>;
}

export function ContactPage() {
  const content = useSiteContent();
  usePageMetadata(content, 'Contact', content.contact.description, '/contact');
  return <SiteLayout content={content}><ContactSection content={content} /></SiteLayout>;
}
