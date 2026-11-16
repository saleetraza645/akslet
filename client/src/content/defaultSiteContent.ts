import { DEFAULT_POLICY_CONTENT, type PolicySlug } from './policyContent';

export const FEATURED_TECHNOLOGIES = [
  'React', 'TypeScript', 'Node.js', 'MongoDB', 'Docker', 'AWS',
  'Next.js', 'Vue.js', 'Angular', 'Svelte', 'JavaScript', 'Python',
  'Java', 'C#', 'Go', 'PHP', 'Ruby', 'Swift', 'Kotlin', 'React Native',
  'Flutter', 'PostgreSQL', 'MySQL', 'Redis', 'GraphQL', 'REST APIs',
  '.NET', 'Spring Boot', 'Django', 'FastAPI', 'Laravel', 'Kubernetes',
  'Terraform', 'Microsoft Azure', 'Google Cloud', 'GitHub Actions',
  'Figma', 'Tailwind CSS', 'Vite', 'Elasticsearch', 'Firebase', 'Supabase',
] as const;

export const DEFAULT_SITE_CONTENT = {
  brand: {
    name: 'akslet',
    email: 'info@akslet.com',
    logoUrl: '',
    navigation: [
      { label: 'Home', target: 'home' },
      { label: 'Services', target: 'services' },
      { label: 'Work', target: 'work' },
      { label: 'About', target: 'about' },
      { label: 'Contact', target: 'contact' },
    ],
  },
  hero: {
    eyebrow: 'Software engineering studio',
    title: 'Modern software,',
    highlight: 'engineered to scale',
    tail: 'with your business.',
    description: 'akslet designs and builds web platforms, mobile apps and cloud systems for companies that need software they can rely on, from first prototype to production.',
    primaryCta: 'Discuss your project',
    secondaryCta: 'View our work',
    points: ['Web & mobile apps', 'Cloud & AI integration', 'Design-led delivery'],
  },
  technology: {
    label: 'Technologies we build with',
    items: [...FEATURED_TECHNOLOGIES],
  },
  services: {
    eyebrow: 'Services / 01',
    title: 'One team for the whole product, from idea to uptime.',
    description: 'We cover design, engineering and operations so you work with one accountable partner instead of three vendors.',
    items: [
      { label: 'Web', title: 'Web platforms', description: 'Fast, accessible applications, dashboards and customer portals built on maintainable code.', points: ['Custom web apps', 'Admin and client portals', 'API design and integration'], icon: 'Code2' },
      { label: 'Mobile', title: 'Mobile apps', description: 'iOS and Android products with polished interaction and a single codebase where it makes sense.', points: ['Cross-platform apps', 'Store release and updates', 'Offline and sync'], icon: 'Smartphone' },
      { label: 'AI', title: 'AI integration', description: 'Practical automation and language-model features added to the workflows your team already uses.', points: ['Assistants and search', 'Document processing', 'Workflow automation'], icon: 'Zap' },
      { label: 'Cloud', title: 'Cloud & DevOps', description: 'Infrastructure that deploys cleanly, scales predictably and is monitored from day one.', points: ['CI/CD pipelines', 'Cloud migration', 'Monitoring and alerts'], icon: 'Cloud' },
      { label: 'Design', title: 'UI/UX design', description: 'Interfaces designed around how your users work, tested early and handed over as a clear system.', points: ['Product design', 'Prototypes and testing', 'Design systems'], icon: 'Layers3' },
      { label: 'Support', title: 'Maintenance & growth', description: 'Ongoing engineering after launch: fixes, performance work and new features on a steady cadence.', points: ['Bug fixes and upgrades', 'Performance tuning', 'Feature roadmap delivery'], icon: 'ArrowUpRight' },
      { label: 'SaaS', title: 'SaaS development', description: 'Subscription-ready software platforms built for multiple customers, dependable billing, and sustainable growth.', points: ['Multi-tenant product architecture', 'Subscription and billing workflows', 'Scalable SaaS foundations'], icon: 'Layers3' },
      { label: 'Enterprise', title: 'Enterprise software', description: 'Business systems and internal tools that connect teams, simplify operations, and fit the way your organization works.', points: ['ERP and CRM solutions', 'Business process automation', 'Role-based internal applications'], icon: 'Building2' },
      { label: 'Integration', title: 'Systems integration', description: 'Connect the platforms your business relies on and keep data flowing reliably between them.', points: ['Third-party APIs and services', 'Payment and commerce integrations', 'Data synchronization workflows'], icon: 'Workflow' },
      { label: 'Quality', title: 'Quality engineering', description: 'Build confidence in every release with practical testing, performance checks, and reliability improvements.', points: ['Automated testing strategies', 'Performance and reliability testing', 'Release quality checks'], icon: 'BadgeCheck' },
    ],
    customCard: {
      label: 'Your next big idea',
      title: 'Need something built around your business?',
      description: 'Every business has challenges that do not fit neatly into a service list. Tell us what is slowing your team down, and we will shape a practical software solution around your goals.',
      points: ['A solution scoped to your needs', 'One senior team from discovery to launch', 'A clear plan for what comes next'],
      icon: 'ArrowUpRight',
      buttonLabel: 'Discuss a custom project',
      buttonTarget: 'contact',
    },
  },
  projects: {
    eyebrow: 'Selected work / 02',
    title: 'Products shaped around real operations.',
    description: 'Explore the software products and digital experiences akslet can help your business build.',
    sampleNote: '',
    items: [
      { category: 'Wedding photography & film', title: 'Pioneer Media', description: 'A Hudson Valley wedding photography and videography team capturing candid, cinematic celebrations across New York, New Jersey, Connecticut, and worldwide.', tags: ['Wedding Photography', 'Wedding Films', 'Hudson Valley'], kind: 'dashboard', imageUrl: 'https://pioneerpd.com/wp-content/uploads/2023/09/Pioneer-Media-Home-page-2-scaled.jpeg', liveUrl: 'https://pioneerpd.com/' },
      { category: 'Store Website', title: 'Studio Jewelers Ltd. - Jewelry Classes', description: 'Studio Jewelers Ltd. is a licensed jewelry trade school centrally located in midtown Manhattan.', tags: ['MERN'], kind: 'dashboard', imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCx_Xj2QAP39z906xdEeckiw6Q58ryDPZxH7NdU-LLHg&s=10', liveUrl: 'https://studiojewelersltd.com/' },
      { category: 'Medical Website', title: 'Juna Medical Info', description: 'Designed to simplify incision-making for safe and efficient subdermal implant procedures.', tags: ['React', 'Gsap', 'Express'], kind: 'dashboard', imageUrl: 'https://instagram.fkhi2-2.fna.fbcdn.net/v/t51.2885-19/479165935_615796181066341_8007218852524294691_n.jpg?_nc_cat=110&_nc_map=urlgen_bucketless&ig_cache_key=GO99jxxlYqA4EDACACOChU8fWx9vbkULAAAB0j-ccb7-5&ccb=7-5&_nc_sid=669407&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLnd3dy4xMDgwLkMyIn0%3D&_nc_ohc=AlwiKUmeGFMQ7kNvwHe4goq&_nc_oc=AdrQ38jZVe7CtEqELzMzWvXJsjC4v63n-RzAf3yUdfRBSx_QKc1bnxFJmmJ6TmvnxdI&_nc_zt=24&_nc_ht=instagram.fkhi2-2.fna&_nc_ss=7baaf&_nc_ct=RQgsPBUCFQIAAAA&oh=00_AQRqwD3UleyAV8jT-MjURGFnhJ2JFLfMk08ApvOMSRHrLA&oe=6AFE66A4', liveUrl: 'https://junamedical.com/' },
      { category: 'Web platform', title: 'Operations dashboard', description: 'A live reporting portal that replaces spreadsheets with role-based views and automated summaries.', tags: ['React', 'Node.js', 'MongoDB'], kind: 'dashboard', imageUrl: '', liveUrl: '' },
      { category: 'Mobile app', title: 'Field service app', description: 'An offline-first app that lets technicians log jobs, capture photos and sync when they are back online.', tags: ['React Native', 'TypeScript', 'AWS'], kind: 'mobile', imageUrl: '', liveUrl: '' },
      { category: 'AI integration', title: 'Document assistant', description: 'A search and summarization layer over internal documents so teams find answers in seconds.', tags: ['Python', 'Vector search', 'Docker'], kind: 'network', imageUrl: '', liveUrl: '' },
    ],
  },
  process: {
    eyebrow: 'How we work / 03',
    title: 'A clear path from first conversation to launch.',
    description: 'A collaborative, transparent process keeps decisions clear and progress visible at every stage.',
    steps: [
      { number: '01', title: 'Discovery', description: 'Understand your users, goals, constraints, and what success should look like.' },
      { number: '02', title: 'Plan', description: 'Agree on scope, priorities, milestones, and a practical delivery plan.' },
      { number: '03', title: 'Design', description: 'Shape user journeys and interfaces, then validate the direction early.' },
      { number: '04', title: 'Build', description: 'Develop in focused iterations with regular demos and clear communication.' },
      { number: '05', title: 'Test', description: 'Check quality, performance, accessibility, and key user workflows.' },
      { number: '06', title: 'Launch & support', description: 'Deploy carefully, hand over clearly, and keep improving after release.' },
    ],
  },
  industries: {
    eyebrow: 'Who we work with',
    items: ['SaaS & technology', 'Healthcare', 'Financial services', 'E-commerce & retail', 'Education', 'Logistics & supply chain', 'Professional services'],
  },
  whyakslet: {
    eyebrow: 'The akslet difference / 05',
    title: 'A dependable engineering partner, not just a vendor.',
    description: 'Good software comes from clear decisions, open collaboration, and care that continues after launch.',
    reasons: [
      { title: 'Clear communication', description: 'Know what is happening, what comes next, and where decisions are needed.' },
      { title: 'Transparent delivery', description: 'Focused milestones and regular demos make progress visible and expectations realistic.' },
      { title: 'Maintainable architecture', description: 'Thoughtful engineering makes it easier to evolve your product as your needs grow.' },
      { title: 'Long-term support', description: 'Stay supported after launch with a team that understands the product and its direction.' },
    ],
  },
  about: {
    eyebrow: 'About akslet / 06',
    title: 'A small senior team that treats your product like its own.',
    paragraphs: [
      'akslet is a software studio focused on building dependable products for growing companies. We keep teams small, communication direct and scope honest, so you always know what is being built and why.',
      'We work with founders and internal product teams, and we stay involved after launch because that is where software proves itself.',
    ],
    linkText: 'Meet your engineering partner',
    principles: [
      { number: '01', title: 'Engineering first', description: 'Clean architecture, automated tests and documented decisions, so the code remains easy to change.' },
      { number: '02', title: 'Design with purpose', description: 'Every screen earns its place. We design for clarity and speed before decoration.' },
      { number: '03', title: 'Plain communication', description: 'Regular demos, clear estimates and one point of contact from kickoff to support.' },
      { number: '04', title: 'Built around your goals', description: 'We start with your users and business priorities, then focus effort on the outcomes that matter most.' },
      { number: '05', title: 'Reliable after launch', description: 'Thoughtful testing, clear handover and ongoing support help your product stay dependable as it grows.' },
    ],
  },
  questions: {
    eyebrow: 'FAQ / 07',
    title: 'Questions before we start.',
    items: [
      { question: 'How do projects usually start?', answer: 'We begin with a short discovery call, then a scoped proposal covering goals, timeline and cost. Once agreed, we run a focused kickoff and ship the first working version quickly.' },
      { question: 'Can you work with our existing product or team?', answer: 'Yes. We can take over an existing codebase, extend it, or work alongside your in-house developers and designers.' },
      { question: 'How do you price your work?', answer: 'Fixed-scope projects get a fixed quote. Ongoing or evolving work is billed monthly for a dedicated team. We explain both options and recommend the one that fits.' },
      { question: 'Do you support the product after launch?', answer: 'Yes. Maintenance plans cover monitoring, updates, bug fixes and new features, so the product keeps improving after release.' },
      { question: 'Who owns the code and designs?', answer: 'You do. Source code, designs and infrastructure access are handed over to you as the project progresses.' },
    ],
  },
  callToAction: {
    eyebrow: 'A good place to begin',
    title: "Have a product in mind? Let's scope it together.",
    description: 'Tell us what you want to build. We reply with practical next steps, not a sales deck.',
    button: 'Start a conversation',
  },
  contact: {
    eyebrow: 'Contact / 08',
    title: 'Start the conversation.',
    description: 'Share a few details about your project and we will come back with questions and a proposed way forward.',
    steps: ['Describe your goals and timeline', 'We review and reply with next steps', 'Short discovery call to confirm scope'],
    nameLabel: 'Name',
    namePlaceholder: 'Your name',
    emailLabel: 'Email',
    emailPlaceholder: 'you@company.com',
    projectTypeLabel: 'What do you need?',
    projectTypePlaceholder: 'Select a project type',
    formTitle: 'Project details',
    messagePlaceholder: 'What are you building, and what does success look like?',
    submitLabel: 'Send message',
    projectOptions: ['Web platform', 'Mobile app', 'AI integration', 'Cloud & DevOps', 'UI/UX design', 'Not sure yet'],
    extraQuestions: [],
  },
  suggestions: {
    eyebrow: 'Help us improve / 09',
    title: 'Have a suggestion for us?',
    description: 'We are always looking for ways to make our website and services better. Share an idea, point out something we can improve, or simply let us know what you think.',
    nameLabel: 'Name (optional)',
    namePlaceholder: 'Your name',
    emailLabel: 'Email address (required)',
    emailPlaceholder: 'you@company.com',
    messageLabel: 'Your suggestion',
    messagePlaceholder: 'What could we do better?',
    submitLabel: 'Send suggestion',
    successMessage: 'Thanks for sharing your suggestion. We appreciate it.',
  },
  footer: {
    description: 'Software solutions for companies that want to build, launch and grow with confidence.',
    navigationTitle: 'Navigate',
    companyTitle: 'Company',
    socialLinks: [
      { label: 'Instagram', url: 'https://www.instagram.com/akslet.official', icon: 'Instagram', iconImageUrl: '' },
      { label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61596218657900', icon: 'Facebook', iconImageUrl: '' },
    ],
    legalText: 'Built for speed, clarity and scale.',
  },
  policies: DEFAULT_POLICY_CONTENT,
} as const;

export type SiteContent = {
  brand: { name: string; email: string; logoUrl: string; navigation: { label: string; target: string }[] };
  hero: { eyebrow: string; title: string; highlight: string; tail: string; description: string; primaryCta: string; secondaryCta: string; points: string[] };
  technology: { label: string; items: string[] };
  services: {
    eyebrow: string;
    title: string;
    description: string;
    items: { label: string; title: string; description: string; points: string[]; icon: string }[];
    customCard: { label: string; title: string; description: string; points: string[]; icon: string; buttonLabel: string; buttonTarget: string };
  };
  projects: { eyebrow: string; title: string; description: string; sampleNote: string; items: { category: string; title: string; description: string; tags: string[]; kind: string; imageUrl: string; liveUrl: string }[] };
  process: { eyebrow: string; title: string; description: string; steps: { number: string; title: string; description: string }[] };
  industries: { eyebrow: string; items: string[] };
  whyakslet: { eyebrow: string; title: string; description: string; reasons: { title: string; description: string }[] };
  about: { eyebrow: string; title: string; paragraphs: string[]; linkText: string; principles: { number: string; title: string; description: string }[] };
  questions: { eyebrow: string; title: string; items: { question: string; answer: string }[] };
  callToAction: { eyebrow: string; title: string; description: string; button: string };
  contact: { eyebrow: string; title: string; description: string; steps: string[]; nameLabel: string; namePlaceholder: string; emailLabel: string; emailPlaceholder: string; projectTypeLabel: string; projectTypePlaceholder: string; formTitle: string; messagePlaceholder: string; submitLabel: string; projectOptions: string[]; extraQuestions: { label: string; type: string; options: string[]; required: boolean }[] };
  suggestions: { eyebrow: string; title: string; description: string; nameLabel: string; namePlaceholder: string; emailLabel: string; emailPlaceholder: string; messageLabel: string; messagePlaceholder: string; submitLabel: string; successMessage: string };
  footer: { description: string; navigationTitle: string; companyTitle: string; socialLinks: { label: string; url: string; icon: string; iconImageUrl: string }[]; legalText: string };
  policies: Record<PolicySlug, typeof DEFAULT_POLICY_CONTENT[PolicySlug]>;
};

function mergeDefaults(defaultValue: unknown, savedValue: unknown): unknown {
  if (Array.isArray(defaultValue)) {
    if (!Array.isArray(savedValue)) return defaultValue;
    return savedValue.map((item, index) => index < defaultValue.length ? mergeDefaults(defaultValue[index], item) : item);
  }
  if (defaultValue && typeof defaultValue === 'object') {
    if (!savedValue || typeof savedValue !== 'object' || Array.isArray(savedValue)) return defaultValue;
    const saved = savedValue as Record<string, unknown>;
    return Object.fromEntries(Object.entries({ ...(defaultValue as Record<string, unknown>), ...saved }).map(([key, value]) => [
      key,
      key in (defaultValue as Record<string, unknown>) ? mergeDefaults((defaultValue as Record<string, unknown>)[key], value) : value,
    ]));
  }
  return savedValue === undefined ? defaultValue : savedValue;
}

export function normalizeSiteContent(savedValue: unknown): SiteContent {
  const content = mergeDefaults(DEFAULT_SITE_CONTENT, savedValue) as SiteContent;
  const industries = content.industries as SiteContent['industries'] & { title?: string; description?: string };
  delete industries.title;
  delete industries.description;
  const savedFooter = savedValue && typeof savedValue === 'object'
    ? (savedValue as { footer?: { instagramUrl?: unknown; socialLinks?: unknown } }).footer
    : undefined;
  if (!Array.isArray(savedFooter?.socialLinks) && typeof savedFooter?.instagramUrl === 'string') {
    content.footer.socialLinks = savedFooter.instagramUrl
      ? [{ label: 'Instagram', url: savedFooter.instagramUrl, icon: 'Instagram', iconImageUrl: '' }]
      : [];
  }
  return content;
}