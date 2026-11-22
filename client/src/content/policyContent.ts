import privacyPolicyMarkdown from './policies/privacy-policy.md?raw';
import termsOfServiceMarkdown from './policies/terms-of-service.md?raw';
import acceptableUsePolicyMarkdown from './policies/acceptable-use-policy.md?raw';

export const POLICY_SLUGS = [
  'privacy-policy',
  'terms-of-service',
  'cookie-policy',
  'acceptable-use-policy',
] as const;

export type PolicySlug = typeof POLICY_SLUGS[number];

export type PolicySection = {
  heading: string;
  level?: 2 | 3;
  paragraphs: string[];
  items?: string[];
  blocks?: PolicyBlock[];
};

export type PolicyBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] };

export type PolicyDocument = {
  title: string;
  description: string;
  updatedAt: string;
  legalNotice?: string;
  sections: PolicySection[];
};

export type PolicyContent = {
  legalNotice: string;
} & Record<PolicySlug, PolicyDocument>;

const updatedAt = 'November 13, 2026';
const legalNotice = 'These policies are a general baseline for the website, not jurisdiction-specific legal advice. Before launch, confirm that they match your company’s legal entity, actual data practices, and the laws that apply to your customers.';

const BASE_POLICY_CONTENT: Record<PolicySlug, PolicyDocument> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    description: 'How akslet collects, uses, stores, protects, and shares personal information through its website.',
    updatedAt,
    sections: [
      {
        heading: '1. Introduction',
        paragraphs: [
          'akslet ("we", "us", or "our") respects your privacy and is committed to handling personal information responsibly.',
          'This Privacy Policy explains how we collect, use, store, protect, and share information when you visit our website, submit an inquiry, send us a suggestion, or communicate with us.',
          'This policy applies to the akslet website and its associated contact and suggestion forms. Specific software products and client projects may have separate privacy notices and agreements.',
        ],
      },
      {
        heading: '2. Information We Collect — Information You Provide',
        paragraphs: [
          'When you contact us through our website, we may collect:',
          'When you submit a website suggestion, we may collect:',
          'You should not submit passwords, payment card details, government identification numbers, or sensitive personal information through our general contact forms.',
        ],
        items: [
          'Your name.',
          'Your email address.',
          'Your selected project or service type.',
          'Project descriptions, requirements, and messages.',
          'Any additional information you voluntarily provide.',
          'Your name, if provided, with a suggestion.',
          'Your required email address and the suggestion or feedback you submit.',
        ],
      },
      {
        heading: '2. Information We Collect — Technical Information',
        paragraphs: [
          'When you visit our website, our hosting, infrastructure, and security providers may automatically process limited technical information. This information may be processed to maintain website functionality, troubleshoot technical issues, and protect against misuse or unauthorized access.',
        ],
        items: [
          'IP address.',
          'Browser and device information.',
          'Requested pages and URLs.',
          'Request timestamps.',
          'Basic server and security logs.',
        ],
      },
      {
        heading: '3. How We Use Your Information',
        paragraphs: [
          'We use collected information for legitimate business and operational purposes, including:',
          'We do not sell personal information to third parties.',
          'We do not use general website inquiry information for unrelated purposes without an appropriate legal basis.',
        ],
        items: [
          'Responding to project inquiries and questions.',
          'Understanding your software development requirements.',
          'Preparing project proposals and estimates.',
          'Communicating about potential or existing projects.',
          'Reviewing suggestions and improving our website.',
          'Maintaining website security and functionality.',
          'Preventing spam, abuse, and unauthorized access.',
          'Meeting applicable legal and regulatory obligations.',
        ],
      },
      {
        heading: '4. Legal Basis for Processing',
        paragraphs: [
          'Where applicable data protection laws require a legal basis, we may process information based on:',
          'Where consent is the legal basis, you may withdraw it at any time. Withdrawal does not affect processing that occurred before withdrawal.',
        ],
        items: [
          'Consent: When you voluntarily provide information or consent to a particular use.',
          'Pre-contractual steps: When processing is necessary to respond to a project inquiry or prepare a proposal at your request.',
          'Legitimate interests: To operate, secure, maintain, and improve our website and business communications, where permitted by law.',
          'Legal obligations: When processing is required to comply with applicable laws.',
        ],
      },
      {
        heading: '5. Email, Hosting, and Third-Party Providers',
        paragraphs: [
          'Contact form submissions are sent to info@akslet.com. If the website database is enabled for contact inquiries, a copy of the submitted information may also be stored there for inquiry management.',
          'Website suggestions are sent to info@akslet.com. They are not stored in the website database under the current implementation.',
          'We may rely on third-party providers for the services listed below. These providers may process information on our behalf only as necessary to provide their services, subject to applicable contractual and legal requirements.',
          'We do not authorize service providers to use inquiry information for their own unrelated marketing purposes.',
        ],
        items: [
          'Website hosting and infrastructure.',
          'Business email delivery.',
          'Database storage, where enabled.',
          'Website security and protection.',
          'Technical maintenance and performance.',
        ],
      },
      {
        heading: '6. International Data Processing',
        paragraphs: [
          'akslet may work with clients and service providers in different countries. As a result, personal information may be processed or stored outside your country of residence.',
          'Where applicable laws require safeguards for international transfers, we will use an appropriate transfer mechanism or other legally recognized safeguards.',
        ],
      },
      {
        heading: '7. Data Retention',
        paragraphs: [
          'We retain personal information only for as long as reasonably necessary for the purposes described in this policy.',
          'When information is no longer required, we take reasonable steps to delete or anonymize it, subject to applicable legal obligations and legitimate recordkeeping requirements.',
        ],
        items: [
          'Project inquiries are retained while we review, respond to, and follow up on the request.',
          'Client-related records may be retained for the duration of the business relationship and any additional period required for legal, contractual, or accounting purposes.',
          'Website suggestion emails may be retained for as long as reasonably necessary to review and address the feedback.',
          'Technical logs are retained according to the retention practices of our hosting and security providers.',
        ],
      },
      {
        heading: '8. Data Security',
        paragraphs: [
          'We use reasonable technical and organizational measures designed to protect personal information against unauthorized access, alteration, disclosure, loss, or misuse. These measures may include:',
          'No website, electronic communication, or storage system can be guaranteed to be completely secure.',
        ],
        items: [
          'HTTPS encryption for website communications.',
          'Restricted access to administrative systems.',
          'Authentication and access controls.',
          'Security updates and maintenance.',
          'Appropriate hosting and database protections.',
          'Monitoring for suspicious activity where supported.',
        ],
      },
      {
        heading: '9. Your Privacy Rights',
        paragraphs: [
          'Depending on your location and applicable law, you may have the right to:',
          'To submit a privacy request, contact info@akslet.com. We may request reasonable information to verify your identity before responding.',
          'We will respond within the timeframes required by applicable law. Certain legal exceptions may apply.',
        ],
        items: [
          'Request access to your personal information.',
          'Request correction of inaccurate information.',
          'Request deletion of personal information.',
          'Request restriction of certain processing.',
          'Object to certain processing activities.',
          'Request a copy of information in a portable format, where applicable.',
          'Withdraw consent where processing is based on consent.',
          'Lodge a complaint with the relevant data protection authority.',
        ],
      },
      {
        heading: '10. Third-Party Websites',
        paragraphs: [
          'Our website may contain links to external websites, platforms, and services. We do not control the privacy practices, content, or security of those third-party websites. We encourage visitors to review the privacy policies of external services before sharing personal information with them.',
        ],
      },
      {
        heading: "11. Children's Privacy",
        paragraphs: [
          'Our website and business services are intended for business and professional audiences and are not directed toward children. We do not knowingly collect personal information from children through our website.',
          'If you believe a child has submitted personal information to us, please contact us so that we can review the matter and take appropriate action.',
        ],
      },
      {
        heading: '12. Changes to This Privacy Policy',
        paragraphs: [
          'We may update this Privacy Policy from time to time to reflect changes in our website, business operations, service providers, or applicable legal requirements. Any updates will be published on this page with a revised last-updated date.',
        ],
      },
      {
        heading: '13. Contact Us',
        paragraphs: [
          'For privacy-related questions, requests, or concerns, contact akslet at info@akslet.com or visit https://aksletfrontend.netlify.app.',
        ],
      },
    ],
  },
  'terms-of-service': {
    title: 'Terms of Service',
    description: 'Terms governing access to and use of the akslet website.',
    updatedAt,
    sections: [
      {
        heading: '1. Introduction',
        paragraphs: [
          'Welcome to akslet. These Terms of Service ("Terms") govern your access to and use of the akslet website, including its pages, content, contact forms, and related website features.',
          'By accessing or using this website, you agree to these Terms. If you do not agree, please discontinue using the website.',
        ],
      },
      {
        heading: '2. About akslet',
        paragraphs: [
          'akslet is a software engineering and technology services brand focused on designing, developing, integrating, and maintaining digital products and software solutions.',
          'Our website provides general information about our capabilities, services, projects, and ways to contact our team. Information published on this website does not constitute a binding project offer unless expressly confirmed in a separate written agreement.',
        ],
      },
      {
        heading: '3. Website Eligibility and Acceptable Access',
        paragraphs: [
          'You may use this website for lawful informational, professional, and business purposes. You agree not to:',
        ],
        items: [
          'Use the website for unlawful activities.',
          'Attempt unauthorized access to website systems or administrative areas.',
          'Interfere with website functionality or security.',
          'Submit misleading, fraudulent, or malicious information.',
          'Use automated methods to overload or disrupt the website.',
          'Violate the rights of akslet or other parties.',
        ],
      },
      {
        heading: '4. Services and Project Engagements',
        paragraphs: [
          'akslet may provide the services listed below. The availability, scope, pricing, and delivery of these services depend on project requirements and mutual agreement.',
          'Submitting a contact form, requesting a quotation, or scheduling a discussion does not create a contractual relationship or guarantee that akslet will accept the project. All actual project engagements must be governed by a separate written agreement, proposal, or statement of work.',
        ],
        items: [
          'Web application development.',
          'Mobile application development.',
          'Custom software engineering.',
          'AI integration and automation.',
          'Cloud infrastructure and DevOps.',
          'UI/UX and product design.',
          'Software maintenance and technical support.',
          'API development and systems integration.',
        ],
      },
      {
        heading: '5. Project Agreements',
        paragraphs: [
          'A separate written agreement may define the project matters listed below. If a signed project agreement conflicts with these website Terms, the signed agreement will govern the relevant project to the extent of the conflict.',
        ],
        items: [
          'Project scope and deliverables.',
          'Pricing and payment schedules.',
          'Estimated timelines and milestones.',
          'Revision and change-request procedures.',
          'Testing and acceptance criteria.',
          'Intellectual property ownership.',
          'Confidentiality obligations.',
          'Maintenance and support arrangements.',
          'Cancellation and termination conditions.',
          'Other project-specific responsibilities.',
        ],
      },
      {
        heading: '6. Intellectual Property',
        paragraphs: [
          'Unless otherwise stated, website content is owned by akslet or used under appropriate permission or license. You may view and access website content for personal and business reference.',
          'You must not reproduce, redistribute, modify, commercially exploit, or republish protected website content without prior written permission from the relevant rights holder, except where permitted by applicable law.',
          'Ownership of software, designs, and deliverables created for clients is determined by the applicable project agreement.',
        ],
        items: [
          'akslet branding and logos.',
          'Website designs and layouts.',
          'Original graphics and visual materials.',
          'Text, descriptions, and illustrations.',
          'Website source code and original components.',
        ],
      },
      {
        heading: '7. Accuracy and Website Availability',
        paragraphs: [
          'We make reasonable efforts to maintain accurate and current website information. However, we do not guarantee that:',
          'We may modify, suspend, or discontinue website features or content at any time where reasonably necessary.',
        ],
        items: [
          'Every description is always complete or up to date.',
          'The website will remain available without interruption.',
          'All website features will operate without errors.',
          'Website content will be compatible with every device or browser.',
        ],
      },
      {
        heading: '8. Third-Party Services and Links',
        paragraphs: [
          'Our website may reference or link to third-party websites, software, platforms, and services. These services are independently operated and are subject to their own terms, privacy policies, and availability. akslet is not responsible for third-party content, services, policies, or systems that we do not control.',
        ],
      },
      {
        heading: '9. Disclaimers',
        paragraphs: [
          'Website content is provided for general informational purposes. Nothing on this website constitutes legal, financial, investment, or other professional advice.',
          'To the extent permitted by applicable law, the website and its content are provided on an "as available" and "as presented" basis without warranties beyond those that cannot legally be excluded. Any warranties relating to contracted software services must be established in the applicable project agreement.',
        ],
      },
      {
        heading: '10. Limitation of Liability',
        paragraphs: [
          'To the maximum extent permitted by applicable law, akslet will not be responsible for indirect, incidental, special, or consequential losses arising from the use of, or inability to use, this website.',
          'Nothing in these Terms excludes or limits liability where such exclusion or limitation is prohibited by applicable law. These website Terms do not replace the liability provisions of a separately signed client agreement.',
        ],
      },
      {
        heading: '11. Suspension and Restriction of Access',
        paragraphs: [
          'We reserve the right to restrict, suspend, or block access to the website where reasonably necessary to:',
        ],
        items: [
          'Protect website security.',
          'Prevent misuse or abusive activity.',
          'Investigate suspected violations of these Terms.',
          'Comply with legal obligations.',
          'Maintain normal website operations.',
        ],
      },
      {
        heading: '12. Privacy',
        paragraphs: [
          'Your use of the website is also subject to our Privacy Policy, which explains how personal information is collected and handled. Please review the Privacy Policy before submitting personal information.',
        ],
      },
      {
        heading: '13. Changes to These Terms',
        paragraphs: [
          'We may update these Terms to reflect changes in our website, business operations, services, or applicable legal requirements. Updated Terms will be published on this page with a revised last-updated date.',
          'Your continued use of the website after changes take effect constitutes acceptance of the revised Terms to the extent permitted by applicable law.',
        ],
      },
      {
        heading: '14. Governing Law',
        paragraphs: [
          'These Terms are subject to applicable laws. Any governing law, jurisdiction, and dispute-resolution arrangements for a particular client engagement will be specified in the relevant written agreement. Nothing in this section removes any mandatory legal rights or protections that apply to visitors under their local laws.',
        ],
      },
      {
        heading: '15. Contact',
        paragraphs: [
          'For questions regarding these Terms, contact akslet at info@akslet.com or visit https://aksletfrontend.netlify.app.',
        ],
      },
    ],
  },
  'cookie-policy': {
    title: 'Cookie Policy',
    description: 'How akslet uses cookies and similar technologies on its website.',
    updatedAt,
    legalNotice,
    sections: [
      {
        heading: '1. Introduction',
        paragraphs: [
          'This Cookie Policy explains how akslet uses cookies and similar technologies when you visit our website.',
          'We believe in transparency and aim to use only the technologies necessary to operate, secure, and maintain our website.',
        ],
      },
      {
        heading: '2. What Are Cookies?',
        paragraphs: [
          'Cookies are small text files stored on your device when you visit a website. They help websites remember certain information, maintain sessions, and support essential functionality. Similar technologies may also store or access information through your browser or device.',
        ],
      },
      {
        heading: '3. Cookies We Use',
        paragraphs: [
          'Our public website is designed not to use advertising or analytics cookies under its current configuration. However, the private website administration area may use a strictly necessary authentication cookie when an authorized administrator signs in.',
          'This cookie is used to maintain an authenticated administrative session, support secure access to administrative functions, and help prevent unauthorized access to the administration area.',
          'The administration authentication cookie is configured as described below. It is necessary for administration functionality and is not used to track ordinary public website visitors for advertising purposes.',
        ],
        items: [
          'HttpOnly, where supported.',
          'Restricted to the relevant administrative API path.',
          'Configured with SameSite protection.',
          'Set with an expiration period of up to eight hours.',
        ],
      },
      {
        heading: '4. Third-Party Resources',
        paragraphs: [
          'Our website may load certain resources from external providers. For example, Google Fonts may be requested from Google-operated servers to display website typography.',
          'When your browser requests an external resource, the provider may receive technical information such as your IP address, browser details, and request information. This external resource request is not itself an advertising or analytics cookie set by akslet.',
          'Third-party providers operate under their own privacy policies and terms.',
        ],
      },
      {
        heading: '5. Analytics and Advertising',
        paragraphs: [
          'At present, our public website does not intentionally use advertising or analytics cookies. If we introduce any of the services listed below, we will update this Cookie Policy and implement any consent or preference controls required by applicable law before activating those technologies where consent is required.',
        ],
        items: [
          'Google Analytics.',
          'Advertising pixels.',
          'Marketing and remarketing tools.',
          'Session recording or behavioral analytics.',
          'Other non-essential tracking technologies.',
        ],
      },
      {
        heading: '6. Managing Cookies',
        paragraphs: [
          'You can manage, restrict, or delete cookies through your browser settings. Please note that disabling strictly necessary cookies may prevent certain administrative functions from working correctly. Blocking the administration authentication cookie does not affect normal browsing of the public website.',
        ],
      },
      {
        heading: '7. Changes to This Cookie Policy',
        paragraphs: [
          'We may update this policy when our website technologies, cookie practices, or legal requirements change. The latest revision date will be displayed at the top of this page.',
        ],
      },
      {
        heading: '8. Contact Us',
        paragraphs: [
          'If you have questions about our cookie practices, contact akslet at info@akslet.com or visit https://aksletfrontend.netlify.app.',
        ],
      },
    ],
  },
  'acceptable-use-policy': {
    title: 'Acceptable Use Policy',
    description: 'Permitted and prohibited uses of the akslet website and its forms.',
    updatedAt,
    sections: [
      {
        heading: '1. Introduction',
        paragraphs: [
          'This Acceptable Use Policy ("Policy") explains the activities permitted and prohibited when accessing or using the akslet website.',
          'Our objective is to maintain a secure, reliable, and professional online environment for visitors, prospective clients, and business partners.',
          'This Policy applies to the public akslet website, including its contact forms, suggestion forms, and related website functionality. Separate agreements and acceptable-use requirements may apply to individual software products, hosted services, or client projects.',
        ],
      },
      {
        heading: '2. Permitted Use',
        paragraphs: [
          'You may use the akslet website for lawful purposes, including the activities listed below. You are responsible for ensuring that your use of the website complies with applicable laws and these requirements.',
        ],
        items: [
          'Learning about our company and services.',
          'Reviewing our website content and portfolio.',
          'Requesting information about software development services.',
          'Submitting legitimate business inquiries.',
          'Providing constructive feedback and suggestions.',
          'Communicating with our team regarding potential projects.',
        ],
      },
      {
        heading: '3. Prohibited Activities — Unauthorized Access',
        paragraphs: ['You must not:'],
        items: [
          'Attempt to access restricted areas, administrative accounts, systems, or databases without authorization.',
          'Bypass authentication, security controls, or access restrictions.',
          'Probe or test website vulnerabilities without prior written authorization.',
          'Attempt to obtain information that you are not permitted to access.',
        ],
      },
      {
        heading: '3. Prohibited Activities — Malicious or Disruptive Activity',
        paragraphs: ['You must not:'],
        items: [
          'Upload, transmit, or distribute malware, viruses, or harmful code.',
          'Conduct denial-of-service attacks or other disruptive activities.',
          'Interfere with website infrastructure, availability, or normal operation.',
          'Attempt to compromise the security of other visitors or systems.',
        ],
      },
      {
        heading: '3. Prohibited Activities — Spam and Misuse of Forms',
        paragraphs: ['You must not:'],
        items: [
          'Submit unsolicited bulk messages or repeated spam.',
          'Use contact forms to distribute malicious links or deceptive content.',
          'Submit false identities or misleading business information.',
          'Abuse forms through automated or excessive submissions.',
        ],
      },
      {
        heading: '3. Prohibited Activities — Intellectual Property Violations',
        paragraphs: ['You must not:'],
        items: [
          'Copy, redistribute, or commercially exploit protected website content without authorization.',
          'Use akslet branding, logos, or materials in a misleading manner.',
          'Infringe copyright, trademark, or other intellectual property rights.',
        ],
      },
      {
        heading: '3. Prohibited Activities — Illegal or Harmful Conduct',
        paragraphs: ['You must not:'],
        items: [
          'Use the website to threaten, harass, defraud, or deceive others.',
          'Submit unlawful, defamatory, or unauthorized content.',
          "Violate another person's privacy or legal rights.",
          'Use the website to facilitate activities prohibited by applicable law.',
        ],
      },
      {
        heading: '4. User-Submitted Information',
        paragraphs: [
          'When submitting information through our website forms, you agree that:',
          'You remain responsible for the information and materials you submit.',
        ],
        items: [
          'The information you provide is accurate to the best of your knowledge.',
          'You have the right and authority to share the information.',
          "Your submission does not knowingly violate another person's rights.",
          'You will not include passwords, payment card details, or unnecessary sensitive information.',
          'Your submission will not contain malicious software, harmful links, or unlawful material.',
        ],
      },
      {
        heading: '5. Security and Responsible Reporting',
        paragraphs: [
          'If you identify a potential security vulnerability, suspicious activity, or technical issue affecting our website, we encourage you to report it responsibly. Please contact info@akslet.com.',
          'Do not attempt to exploit, access, modify, download, or disclose information or systems without authorization. Any security testing must have prior written authorization from the relevant system owner.',
        ],
      },
      {
        heading: '6. Monitoring and Enforcement',
        paragraphs: [
          'We reserve the right to take reasonable measures to protect the website and its users. Depending on the circumstances, these measures may include:',
          'We may take action without prior notice where necessary to protect website security or comply with legal obligations.',
        ],
        items: [
          'Reviewing suspicious website activity.',
          'Restricting or blocking abusive submissions.',
          'Temporarily suspending access.',
          'Removing unauthorized or harmful content where applicable.',
          'Investigating suspected security incidents.',
          'Reporting unlawful activity to relevant authorities where required.',
        ],
      },
      {
        heading: '7. Third-Party Services',
        paragraphs: [
          'Our website may link to or reference external platforms and services. This Policy does not replace the terms or acceptable-use requirements of those independent services. Visitors are responsible for complying with the applicable rules of third-party platforms.',
        ],
      },
      {
        heading: '8. Relationship With Other Policies',
        paragraphs: [
          'This Policy should be read together with the policies listed below. If a separate written agreement applies to a specific product or project, that agreement may establish additional usage requirements.',
        ],
        items: ['Privacy Policy.', 'Terms of Service.', 'Cookie Policy.'],
      },
      {
        heading: '9. Changes to This Policy',
        paragraphs: [
          'We may revise this Acceptable Use Policy to reflect changes in our website, technology, security requirements, or applicable laws. Updated versions will be published on this page with a revised last-updated date.',
        ],
      },
      {
        heading: '10. Contact Us',
        paragraphs: [
          'For questions, concerns, or reports regarding this Policy, contact akslet at info@akslet.com or visit https://aksletfrontend.netlify.app.',
        ],
      },
    ],
  },
};

function parsePolicyMarkdown(markdown: string, description: string): PolicyDocument {
  const lines = markdown.split(/\r?\n/);
  const titleLine = lines.find((line) => line.startsWith('# ')) ?? '';
  const title = titleLine.split('—').at(-1)?.trim() ?? titleLine.slice(2).trim();
  const updatedAt = lines.find((line) => line.startsWith('**Last Updated:'))
    ?.match(/^\*\*Last Updated:\s*(.*?)\*\*$/)?.[1] ?? '';
  const sections: PolicySection[] = [];
  let currentSection: PolicySection | undefined;
  let paragraphLines: string[] = [];
  let listItems: string[] = [];

  function flushParagraph() {
    if (!currentSection || paragraphLines.length === 0) return;
    currentSection.blocks?.push({ type: 'paragraph', text: paragraphLines.join(' ') });
    paragraphLines = [];
  }

  function flushList() {
    if (!currentSection || listItems.length === 0) return;
    currentSection.blocks?.push({ type: 'list', items: listItems });
    listItems = [];
  }

  for (const line of lines) {
    if (line.startsWith('## ') || line.startsWith('### ')) {
      flushParagraph();
      flushList();
      const level = line.startsWith('### ') ? 3 : 2;
      currentSection = { heading: line.replace(/^#{2,3}\s+/, ''), level, paragraphs: [], blocks: [] };
      sections.push(currentSection);
    } else if (line.startsWith('- ')) {
      flushParagraph();
      listItems.push(line.slice(2).trim());
    } else if (!line.trim() || line.startsWith('# ') || line.startsWith('**Last Updated:')) {
      flushParagraph();
      flushList();
    } else if (currentSection) {
      flushList();
      paragraphLines.push(line.trim());
    }
  }
  flushParagraph();
  flushList();

  return { title, description, updatedAt, legalNotice, sections };
}

export const DEFAULT_POLICY_CONTENT: PolicyContent = {
  legalNotice: 'These policies are a general baseline for the website, not jurisdiction-specific legal advice. Before launch, confirm that they match your company’s legal entity, actual data practices, and the laws that apply to your customers.',
  ...BASE_POLICY_CONTENT,
  'privacy-policy': parsePolicyMarkdown(
    privacyPolicyMarkdown,
    'How AKSLET collects, uses, stores, protects, and shares personal information through its website.',
  ),
  'terms-of-service': parsePolicyMarkdown(
    termsOfServiceMarkdown,
    'Terms governing access to and use of the AKSLET website.',
  ),
  'acceptable-use-policy': parsePolicyMarkdown(
    acceptableUsePolicyMarkdown,
    'Permitted and prohibited uses of the AKSLET website and its forms.',
  ),
};
