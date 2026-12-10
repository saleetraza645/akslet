import { DEFAULT_POLICY_CONTENT, type PolicyContent } from './policyContent';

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
    name: 'AKSLET',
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
    points: ['Web & mobile apps', 'Cloud & AI integration', 'Customized projects'],
  },
  technology: {
    label: 'Technologies we build with',
    items: [...FEATURED_TECHNOLOGIES],
  },
  howWeWork: {
    label: 'How we work',
    items: ['Discovery', 'Plan', 'Design', 'Build', 'Test', 'Launch & support'],
  },
  services: {
    eyebrow: 'Services / 01',
    title: 'From idea to uptime.',
    description: 'Design, engineering, operations. One team.',
    items: [
      { label: 'WEB', title: 'All Websites', description: 'Clear, responsive websites and web applications built around the way your business works.', points: ['Business and e-commerce websites', 'Web apps and client portals', 'Responsive, accessible design'], icon: 'Code2', buttonLabel: 'Start a Project', contactType: 'All Website' },
      { label: 'APP', title: 'Mobile Apps', description: 'Easy-to-use iOS and Android apps designed for real people and built to grow with your business.', points: ['iOS and Android apps', 'Cross-platform development', 'Launch and ongoing updates'], icon: 'Smartphone', buttonLabel: 'Start a Project', contactType: 'Mobile App' },
      { label: 'MARKETING', title: 'Digital Marketing', description: 'Practical online marketing to help the right people discover your business and take action.', points: ['Search and social campaigns', 'Content and campaign planning', 'Performance tracking and insights'], icon: 'Globe', buttonLabel: 'Start a Project', contactType: 'Digital Marketing' },
    ],
    customCard: {
      label: 'CUSTOM',
      title: 'Custom Solutions',
      description: 'Have a goal that does not fit these services? We will shape the right solution around your business.',
      points: ['A plan built around your needs', 'One team from discovery to launch', 'Clear next steps and support'],
      icon: 'ArrowUpRight',
      buttonLabel: 'Start a Project',
      contactType: 'Custom Solutions',
    },
  },
  projects: {
    eyebrow: 'Selected work / 02',
    title: 'Products shaped around real operations.',
    description: 'Explore the software products and digital experiences akslet can help your business build.',
    homeTitle: 'Selected Projects',
    homeDescription: 'A focused look at the digital products and experiences we help bring to life.',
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
  industries: {
    eyebrow: 'Who we work with',
    items: ['SaaS & technology', 'Healthcare', 'Financial services', 'E-commerce & retail', 'Education', 'Logistics & supply chain', 'Professional services'],
  },
  about: {
    eyebrow: 'About AKSLET / 06',
    title: 'A small senior team that treats your product like its own.',
    paragraphs: [
      'AKSLET is a software studio focused on building dependable products for growing companies. We keep teams small, communication direct and scope honest, so you always know what is being built and why.',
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
  callToAction: {
    eyebrow: 'A good place to begin',
    title: "Have a product in mind? Let's scope it together.",
    description: 'Tell us what you want to build. We reply with practical next steps, not a sales deck.',
    button: 'Start a conversation',
  },
  contact: {
    eyebrow: 'Contact',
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
    projectOptions: ['All Website', 'Mobile App', 'Digital Marketing', 'Custom Solutions', 'Suggestions', 'Hiring'],
    extraQuestions: [],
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
  howWeWork: { label: string; items: string[] };
  services: {
    eyebrow: string;
    title: string;
    description: string;
    items: { label: string; title: string; description: string; points: string[]; icon: string; buttonLabel: string; contactType: string }[];
    customCard: { label: string; title: string; description: string; points: string[]; icon: string; buttonLabel: string; contactType: string };
  };
  projects: { eyebrow: string; title: string; description: string; homeTitle: string; homeDescription: string; sampleNote: string; items: { category: string; title: string; description: string; tags: string[]; kind: string; imageUrl: string; liveUrl: string }[] };
  industries: { eyebrow: string; items: string[] };
  about: { eyebrow: string; title: string; paragraphs: string[]; linkText: string; principles: { number: string; title: string; description: string }[] };
  callToAction: { eyebrow: string; title: string; description: string; button: string };
  contact: { eyebrow: string; title: string; description: string; steps: string[]; nameLabel: string; namePlaceholder: string; emailLabel: string; emailPlaceholder: string; projectTypeLabel: string; projectTypePlaceholder: string; formTitle: string; messagePlaceholder: string; submitLabel: string; projectOptions: string[]; extraQuestions: { label: string; type: string; options: string[]; required: boolean }[] };
  footer: { description: string; navigationTitle: string; companyTitle: string; socialLinks: { label: string; url: string; icon: string; iconImageUrl: string }[]; legalText: string };
  policies: PolicyContent;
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
  const content = mergeDefaults(DEFAULT_SITE_CONTENT, savedValue) as SiteContent & {
    process?: unknown;
    whyakslet?: unknown;
    suggestions?: unknown;
    questions?: unknown;
  };
  if (content.brand.name.toLowerCase() === 'akslet') content.brand.name = 'AKSLET';
  const saved = savedValue && typeof savedValue === 'object' && !Array.isArray(savedValue)
    ? savedValue as Record<string, unknown>
    : {};
  const hasSavedHowWeWork = Object.prototype.hasOwnProperty.call(saved, 'howWeWork');
  const legacyProcess = saved.process && typeof saved.process === 'object' && !Array.isArray(saved.process)
    ? saved.process as { steps?: unknown }
    : undefined;
  if (!hasSavedHowWeWork && Array.isArray(legacyProcess?.steps)) {
    const titles = legacyProcess.steps.flatMap((step) => {
      if (!step || typeof step !== 'object' || Array.isArray(step)) return [];
      const title = (step as { title?: unknown }).title;
      return typeof title === 'string' ? [title] : [];
    });
    if (titles.length) content.howWeWork.items = titles;
  } else if (!hasSavedHowWeWork && content.technology.label === 'How we work') {
    content.howWeWork.items = content.technology.items;
  }
  const workflowItems = content.howWeWork.items
    .map((item) => item.replace(/^\s*\d+\s*[.)-]?\s*/, '').trim())
    .filter(Boolean);
  content.howWeWork.items = Array.from(
    { length: DEFAULT_SITE_CONTENT.howWeWork.items.length },
    (_, index) => workflowItems[index] || DEFAULT_SITE_CONTENT.howWeWork.items[index],
  );
  if (content.technology.label === 'How we work') {
    content.technology.label = DEFAULT_SITE_CONTENT.technology.label;
    content.technology.items = [...FEATURED_TECHNOLOGIES];
  }
  content.technology.items = [...new Set([...content.technology.items, ...FEATURED_TECHNOLOGIES])].slice(0, 50);
  delete content.process;
  delete content.whyakslet;
  delete content.suggestions;
  delete content.questions;
  content.brand.navigation = content.brand.navigation.filter((item) => {
    const target = item.target.replace(/^#/, '').replace(/^\/+/, '');
    return !['process', 'why-akslet', 'suggestions', 'faq'].includes(target);
  });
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