import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Check, ChevronRight, Eye, EyeOff, Layers3, LoaderCircle, LogOut, Plus, Save, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { DEFAULT_SITE_CONTENT, normalizeSiteContent, type SiteContent } from '../../client/src/content/defaultSiteContent';
import type { PolicySlug } from '../../client/src/content/policyContent';
import { apiAssetUrl, apiUrl } from './lib/api';
import './admin.css';

const publicSiteUrl = import.meta.env.VITE_PUBLIC_SITE_URL || 'https://akslet.com';
const publicSiteLogoUrl = `${publicSiteUrl.replace(/\/+$/, '')}/akslet-brand-logo.png`;

type EditorValue = string | number | boolean | null | EditorValue[] | { [key: string]: EditorValue };
type PathPart = string | number;
type AdminApiResult = { message?: string; content?: SiteContent | null; url?: string };
type SearchMatch = { sectionKey: string; sectionLabel: string; path: PathPart[]; fieldLabel: string; value: string };

async function readAdminResponse(response: Response, fallbackMessage: string): Promise<AdminApiResult> {
  const body = await response.text();
  if (!body.trim()) {
    throw new Error(`The admin API returned an empty response (HTTP ${response.status}). Make sure the API server is running.`);
  }

  let result: unknown;
  try {
    result = JSON.parse(body);
  } catch {
    throw new Error(`The admin API returned an invalid response (HTTP ${response.status}). Open the panel through the development website and check that its API server is running.`);
  }

  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new Error(fallbackMessage);
  }
  return result as AdminApiResult;
}

function getAdminError(error: unknown, fallbackMessage: string): string {
  if (error instanceof TypeError && /fetch/i.test(error.message)) {
    return 'Could not reach the admin API. Check the backend URL and make sure the API server is running.';
  }
  return error instanceof Error ? error.message : fallbackMessage;
}

const sections = [
  ['brand', 'Brand & Navigation'], ['hero', 'Homepage Hero'], ['technology', 'Technologies we build with'],
  ['services', 'Services'], ['industries', 'Industries'], ['projects', 'Projects'], ['howWeWork', 'How we work'], ['about', 'About'],
  ['callToAction', 'Call to action'], ['contact', 'Contact form'], ['footer', 'Footer'],
  ['privacy-policy', 'Privacy Policy'], ['terms-of-service', 'Terms of Service'],
] as const;

const policySectionSlugs = new Set<PolicySlug>([
  'privacy-policy',
  'terms-of-service',
]);

function findSearchMatches(value: EditorValue, sectionKey: string, sectionLabel: string, query: string, path: PathPart[] = [sectionKey]): SearchMatch[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return [];
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => findSearchMatches(item, sectionKey, sectionLabel, query, [...path, index]));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => findSearchMatches(child, sectionKey, sectionLabel, query, [...path, key]));
  }
  if (typeof value !== 'string' && typeof value !== 'number') return [];

  const displayPath = path.slice(1).map((part) => typeof part === 'number' ? `Item ${part + 1}` : labelFromKey(part)).join(' / ');
  const text = String(value);
  return text.toLocaleLowerCase().includes(normalizedQuery) || displayPath.toLocaleLowerCase().includes(normalizedQuery)
    ? [{ sectionKey, sectionLabel, path, fieldLabel: displayPath || sectionLabel, value: text }]
    : [];
}

function SearchResultList({ matches, onSelect }: { matches: SearchMatch[]; onSelect: (match: SearchMatch) => void }) {
  if (matches.length === 0) return <p className="admin-search-empty">No matching content found.</p>;
  return <div className="admin-search-results" role="listbox">
    {matches.slice(0, 8).map((match) => <button
      className="admin-search-result"
      type="button"
      role="option"
      key={match.path.join('.')}
      onClick={() => onSelect(match)}
    >
      <span className="admin-search-result-heading">{match.sectionLabel}<span>{match.fieldLabel}</span></span>
      <span className="admin-search-result-value">{match.value || 'Empty value'}</span>
    </button>)}
    {matches.length > 8 && <p className="admin-search-more">Showing 8 of {matches.length} matches.</p>}
  </div>;
}

function labelFromKey(value: string): string {
  return value.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^./, (letter) => letter.toUpperCase());
}

function itemNoun(path: PathPart[]): string {
  const key = String(path.at(-1) ?? '');
  const parent = String(path.at(-2) ?? '');
  if (key === 'items' && parent === 'services') return 'service';
  if (key === 'items' && parent === 'projects') return 'project';
  if (key === 'principles') return 'principle';
  if (key === 'navigation') return 'navigation link';
  if (key === 'extraQuestions') return 'extra question';
  if (key === 'socialLinks') return 'social link';
  const names: Record<string, string> = { points: 'point', tags: 'tag', paragraphs: 'paragraph', projectOptions: 'project option', steps: 'step', items: 'item' };
  return names[key] ?? labelFromKey(key).replace(/s$/, '').toLowerCase();
}

function blankItem(path: PathPart[]): EditorValue {
  const key = String(path.at(-1) ?? '');
  const parent = String(path.at(-2) ?? '');
  if (key === 'items' && parent === 'services') return { label: '', title: '', description: '', points: [''], icon: 'Code2', buttonLabel: 'Start a Project', contactType: '' };
  if (key === 'items' && parent === 'projects') return { category: '', title: '', description: '', tags: [''], kind: 'dashboard', imageUrl: '', liveUrl: '' };
  if (key === 'sections' && path.at(-3) === 'policies') return { heading: '', paragraphs: [''], items: [] };
  if ((key === 'paragraphs' || key === 'items') && path.includes('policies')) return '';
  if (key === 'blocks' && path.includes('policies')) return { type: 'paragraph', text: '' };
  if (key === 'principles') return { number: '', title: '', description: '' };
  if (key === 'navigation') return { label: '', target: '' };
  if (key === 'socialLinks') return { label: '', url: '', icon: 'Globe', iconImageUrl: '' };
  if (key === 'extraQuestions') return { label: '', type: 'text', options: [], required: false };
  if (key === 'items' && parent === 'about') return { number: '', title: '', description: '' };
  return '';
}

function setAtPath(root: EditorValue, path: PathPart[], nextValue: EditorValue): EditorValue {
  if (path.length === 0) return nextValue;
  const [head, ...tail] = path;
  if (Array.isArray(root) && typeof head === 'number') {
    return root.map((item, index) => index === head ? setAtPath(item, tail, nextValue) : item);
  }
  if (root && typeof root === 'object' && !Array.isArray(root) && typeof head === 'string') {
    return { ...root, [head]: setAtPath(root[head] ?? '', tail, nextValue) };
  }
  return root;
}

function SiteImageEditor({ value, onChange, label, helpText, path }: { value: string; onChange: (value: string) => void; label: string; helpText: string; path: PathPart[] }) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  async function uploadImage(file: File) {
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setUploadError('Choose a JPG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image must be 5 MB or smaller.');
      return;
    }

    setUploading(true);
    setUploadError('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch(apiUrl('/api/admin/media/upload'), { method: 'POST', credentials: 'include', body: formData });
      const result = await readAdminResponse(response, 'Image upload failed.');
      if (!response.ok || !result.url) throw new Error(result.message ?? 'Image upload failed.');
      onChange(result.url);
    } catch (error) {
      setUploadError(getAdminError(error, 'Image upload failed.'));
    } finally {
      setUploading(false);
    }
  }

  return <div className="editor-image-control">
    <label className="editor-field" data-search-path={path.join('.')}><span>{label} URL</span><input type="url" value={value} placeholder={`Paste a ${label.toLowerCase()} URL or upload a file`} onChange={(event) => onChange(event.target.value)} /></label>
    <label className={`editor-upload-button ${uploading ? 'is-uploading' : ''}`}><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={uploading} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadImage(file); event.currentTarget.value = ''; }} /><span>{uploading ? 'Uploading image…' : 'Choose image from device'}</span><small>JPG, PNG, WebP, GIF · up to 5 MB</small></label>
    <p className="editor-image-help">{helpText}</p>
    {uploadError && <p className="editor-image-error" role="alert">{uploadError}</p>}
    {value && <img className="editor-image-preview" src={apiAssetUrl(value)} alt={`${label} preview`} onError={(event) => { event.currentTarget.hidden = true; }} />}
  </div>;
}

function EditorNode({ label, value, path, onChange }: { label: string; value: EditorValue; path: PathPart[]; onChange: (path: PathPart[], value: EditorValue) => void }) {
  if (Array.isArray(value)) {
    const isAboutPrinciples = path.join('.') === 'about.principles';
    return <section className={`editor-array${isAboutPrinciples ? ' editor-principles-array' : ''}`}>
      <div className="editor-array-head"><h3>{isAboutPrinciples ? 'About principles' : labelFromKey(label)}</h3><span>{value.length} {isAboutPrinciples ? 'principles' : value.length === 1 ? 'item' : 'items'}</span></div>
      {isAboutPrinciples && <p className="editor-principles-help">Each item is one card on the public About page. Edit its number, title, and description; use the arrows to reorder, then save your changes.</p>}
      <div className="editor-array-list">
        {value.map((item, index) => <div className={`editor-array-item${isAboutPrinciples ? ' editor-principle-item' : ''}`} key={`${path.join('.')}-${index}`}>
          {typeof item === 'object' && item !== null
            ? <EditorNode label={`${isAboutPrinciples ? 'Principle' : labelFromKey(label)} ${index + 1}`} value={item} path={[...path, index]} onChange={onChange} />
            : <input data-search-path={[...path, index].join('.')} aria-label={`${labelFromKey(label)} ${index + 1}`} value={String(item ?? '')} onChange={(event) => onChange([...path, index], event.target.value)} />}
          <div className="editor-item-actions">
            <button type="button" title="Move up" aria-label="Move up" disabled={index === 0} onClick={() => { const reordered = [...value]; [reordered[index - 1], reordered[index]] = [reordered[index], reordered[index - 1]]; onChange(path, reordered); }}><ArrowUp size={15} /></button>
            <button type="button" title="Move down" aria-label="Move down" disabled={index === value.length - 1} onClick={() => { const reordered = [...value]; [reordered[index], reordered[index + 1]] = [reordered[index + 1], reordered[index]]; onChange(path, reordered); }}><ArrowDown size={15} /></button>
            <button type="button" title={`Remove ${itemNoun(path)}`} aria-label={`Remove ${itemNoun(path)} ${index + 1}`} onClick={() => onChange(path, value.filter((_, itemIndex) => itemIndex !== index))}><Trash2 size={15} /></button>
          </div>
        </div>)}
      </div>
      <button className="editor-add-button" type="button" onClick={() => onChange(path, [...value, blankItem(path)])}><Plus size={15} />Add {isAboutPrinciples ? 'principle' : itemNoun(path)}</button>
    </section>;
  }

  if (value && typeof value === 'object') {
    return <fieldset className="editor-object">
      <legend>{labelFromKey(label)}</legend>
      <div className="editor-fields">{Object.entries(value).map(([key, child]) => <EditorNode key={`${path.join('.')}.${key}`} label={key} value={child} path={[...path, key]} onChange={onChange} />)}</div>
    </fieldset>;
  }

  if (typeof value === 'boolean') {
    return <label className="editor-field editor-toggle"><span>{labelFromKey(label)}</span><input type="checkbox" checked={value} onChange={(event) => onChange(path, event.target.checked)} /></label>;
  }

  if (label === 'imageUrl' && typeof value === 'string') {
    return <SiteImageEditor value={value} onChange={(nextValue) => onChange(path, nextValue)} label="Project image" helpText="Leave empty to use this project's default artwork." path={path} />;
  }

  if (label === 'logoUrl' && typeof value === 'string') {
    return <SiteImageEditor value={value} onChange={(nextValue) => onChange(path, nextValue)} label="Brand logo" helpText="Upload the logo mark; the brand name is displayed as separate text beside it." path={path} />;
  }

  if (label === 'iconImageUrl' && typeof value === 'string') {
    return <SiteImageEditor value={value} onChange={(nextValue) => onChange(path, nextValue)} label="Footer social icon" helpText="Optional image shown instead of the selected icon, constrained to the same 15 × 15 px size as the current footer icons." path={path} />;
  }

  const text = String(value ?? '');
  const longText = text.length > 100 || /description|answer|paragraph|message|title|eyebrow|text|note/i.test(label);
  return <label className="editor-field" data-search-path={path.join('.')}><span>{labelFromKey(label)}</span>
    {longText
      ? <textarea value={text} rows={Math.min(7, Math.max(3, Math.ceil(text.length / 80)))} onChange={(event) => onChange(path, event.target.value)} />
      : <input type={label.toLowerCase().includes('url') ? 'url' : 'text'} value={text} onChange={(event) => onChange(path, event.target.value)} />}
    {label === 'imageUrl' && text && <img className="editor-image-preview" src={apiAssetUrl(text)} alt="Project preview" onError={(event) => { event.currentTarget.hidden = true; }} />}
  </label>;
}

export function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState('saleetraza645@gmail.com');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT as unknown as SiteContent);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [notice, setNotice] = useState<{ kind: 'success' | 'error' | 'info'; text: string }>({ kind: 'info', text: '' });
  const [saving, setSaving] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');
  const [sectionQuery, setSectionQuery] = useState('');
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [sectionSearchOpen, setSectionSearchOpen] = useState(false);
  const [pendingFocusPath, setPendingFocusPath] = useState('');
  const globalSearchRef = useRef<HTMLInputElement>(null);

  const globalMatches = globalQuery.trim()
    ? sections.flatMap(([key, label]) => policySectionSlugs.has(key as PolicySlug)
      ? findSearchMatches(content.policies[key as PolicySlug] as unknown as EditorValue, key, label, globalQuery, ['policies', key])
      : findSearchMatches(content[key as keyof SiteContent] as unknown as EditorValue, key, label, globalQuery))
    : [];
  const sectionLabel = sections.find(([key]) => key === activeSection)?.[1] ?? activeSection;
  const sectionMatches = sectionQuery.trim()
    ? policySectionSlugs.has(activeSection as PolicySlug)
      ? findSearchMatches(content.policies[activeSection as PolicySlug] as unknown as EditorValue, activeSection, sectionLabel, sectionQuery, ['policies', activeSection])
      : findSearchMatches(content[activeSection as keyof SiteContent] as unknown as EditorValue, activeSection, sectionLabel, sectionQuery)
    : [];

  useEffect(() => {
    function handleSearchShortcut(event: KeyboardEvent) {
      if (authenticated && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setGlobalSearchOpen(true);
        globalSearchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', handleSearchShortcut);
    return () => window.removeEventListener('keydown', handleSearchShortcut);
  }, [authenticated]);

  useEffect(() => {
    if (!pendingFocusPath) return;
    const frame = window.requestAnimationFrame(() => {
      const target = Array.from(document.querySelectorAll<HTMLElement>('[data-search-path]'))
        .find((element) => element.dataset.searchPath === pendingFocusPath);
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const control = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
        ? target
        : target?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
      control?.focus({ preventScroll: true });
      setPendingFocusPath('');
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeSection, pendingFocusPath]);

  useEffect(() => {
    document.title = 'Admin Panel | akslet';
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.append(robots);
    }
    robots.content = 'noindex,nofollow';
  }, []);

  useEffect(() => {
    let mounted = true;
    fetch(apiUrl('/api/admin/session'), { credentials: 'include' })
      .then(async (response) => {
        if (response.status === 401) return;
        if (!response.ok) {
          const result = await readAdminResponse(response, 'Could not verify the admin session.');
          throw new Error(result.message ?? `Could not verify the admin session (HTTP ${response.status}).`);
        }
        if (!mounted) return;
        const contentResponse = await fetch(apiUrl('/api/admin/content'), { credentials: 'include' });
        if (!mounted) return;
        const result = await readAdminResponse(contentResponse, 'Could not load website content.');
        if (!contentResponse.ok) throw new Error(result.message ?? `Could not load website content (HTTP ${contentResponse.status}).`);
        if (result.content) setContent(normalizeSiteContent(result.content));
        setAuthenticated(true);
      })
      .catch((error: unknown) => {
        if (mounted) setNotice({ kind: 'error', text: getAdminError(error, 'Could not verify the admin session.') });
      })
      .finally(() => { if (mounted) setCheckingSession(false); });
    return () => { mounted = false; };
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice({ kind: 'info', text: '' });
    try {
      const response = await fetch(apiUrl('/api/admin/login'), {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const result = await readAdminResponse(response, 'Login failed.');
      if (!response.ok) throw new Error(result.message ?? 'Login failed.');
      const contentResponse = await fetch(apiUrl('/api/admin/content'), { credentials: 'include' });
      const saved = await readAdminResponse(contentResponse, 'Could not load website content.');
      if (!contentResponse.ok) throw new Error(saved.message ?? `Could not load website content (HTTP ${contentResponse.status}).`);
      if (saved.content) setContent(normalizeSiteContent(saved.content));
      setAuthenticated(true);
      setPassword('');
      setNotice({ kind: 'success', text: saved.content ? 'Saved website content loaded.' : 'Connected. Your edits will be saved to the site.' });
    } catch (error) {
      setNotice({ kind: 'error', text: getAdminError(error, 'Login failed.') });
    }
  }

  async function saveContent() {
    setSaving(true);
    setNotice({ kind: 'info', text: '' });
    try {
      const response = await fetch(apiUrl('/api/admin/content'), {
        method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(content),
      });
      const result = await readAdminResponse(response, 'Changes could not be saved.');
      if (!response.ok) throw new Error(result.message ?? 'Changes could not be saved.');
      setNotice({ kind: 'success', text: 'Changes saved. Refresh the public site to see them.' });
    } catch (error) {
      setNotice({ kind: 'error', text: getAdminError(error, 'Changes could not be saved.') });
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    setNotice({ kind: 'info', text: '' });
    try {
      const response = await fetch(apiUrl('/api/admin/logout'), { method: 'POST', credentials: 'include' });
      if (!response.ok) {
        const result = await readAdminResponse(response, 'Could not sign out.');
        throw new Error(result.message ?? `Could not sign out (HTTP ${response.status}).`);
      }
      setAuthenticated(false);
    } catch (error) {
      setNotice({ kind: 'error', text: getAdminError(error, 'Could not sign out.') });
    }
  }

  function selectSearchMatch(match: SearchMatch) {
    setActiveSection(match.sectionKey);
    setPendingFocusPath(match.path.join('.'));
    setGlobalSearchOpen(false);
    setSectionSearchOpen(false);
  }

  if (checkingSession) return <main className="admin-loading"><LoaderCircle className="spin" size={22} />Checking admin session</main>;

  if (!authenticated) return <main className="admin-login-page">
    <div className="admin-login-aside"><a className="admin-brand" href={publicSiteUrl}><span className="admin-brand-icon"><img src={publicSiteLogoUrl} alt="" /></span>akslet</a><div><span className="admin-kicker">SITE CONTROL / PRIVATE</span><h1>Your website,<br />under your control.</h1><p>Update copy, media and sections without editing code.</p></div><a className="admin-back-link" href={publicSiteUrl}><ArrowLeft size={16} />Back to website</a></div>
    <section className="admin-login-panel"><div className="admin-login-box"><span className="admin-login-icon"><ShieldCheck size={23} /></span><span className="admin-kicker">ADMIN ACCESS</span><h2>Sign in</h2><p>Use your configured administrator credentials.</p>
      <form onSubmit={handleLogin} className="admin-login-form"><label>Email<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label><label>Password<span className="admin-password-wrap"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>{notice.text && <p className={`admin-notice ${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>{notice.text}</p>}<button className="admin-primary-button" type="submit">Continue <ChevronRight size={17} /></button></form>
      <p className="admin-security-note"><ShieldCheck size={14} />Stay Safe , Stay Secure , Stay Confident, Stay Humble.</p>
    </div></section>
  </main>;

  const activePolicySlug = policySectionSlugs.has(activeSection as PolicySlug) ? activeSection as PolicySlug : undefined;
  const selected = activePolicySlug
    ? content.policies[activePolicySlug] as unknown as EditorValue
    : content[activeSection as keyof SiteContent] as unknown as EditorValue;
  const selectedPath: PathPart[] = activePolicySlug ? ['policies', activePolicySlug] : [activeSection];
  return <main className="admin-shell">
    <aside className="admin-sidebar"><a className="admin-brand" href={publicSiteUrl}><span className="admin-brand-icon"><img src={publicSiteLogoUrl} alt="" /></span>akslet<span className="admin-console-label">CMS</span></a><p className="admin-side-caption">WEBSITE CONTENT</p><nav aria-label="Content sections">{sections.map(([key, label]) => <button key={key} className={activeSection === key ? 'active' : ''} type="button" onClick={() => setActiveSection(key)}><Layers3 size={16} />{label}<ChevronRight size={14} /></button>)}</nav><a className="admin-view-site" href={publicSiteUrl}><ArrowLeft size={16} />View public website</a></aside>
    <section className="admin-workspace"><header className="admin-topbar"><div><span className="admin-kicker">CONTENT MANAGER</span><h1>Edit your website</h1></div>
      <div className="admin-global-search">
        <Search size={17} aria-hidden="true" />
        <input
          ref={globalSearchRef}
          type="search"
          value={globalQuery}
          placeholder="Search all website content"
          aria-label="Search all website content"
          aria-expanded={globalSearchOpen && Boolean(globalQuery.trim())}
          onFocus={() => setGlobalSearchOpen(true)}
          onChange={(event) => { setGlobalQuery(event.target.value); setGlobalSearchOpen(true); }}
          onKeyDown={(event) => { if (event.key === 'Escape') setGlobalSearchOpen(false); }}
        />
        <kbd>Ctrl K</kbd>
        {globalSearchOpen && globalQuery.trim() && <div className="admin-search-popover">
          <SearchResultList matches={globalMatches} onSelect={selectSearchMatch} />
        </div>}
      </div>
      <div className="admin-top-actions"><span className="admin-user-chip">{email}</span><button className="admin-icon-button" type="button" title="Sign out" aria-label="Sign out" onClick={logout}><LogOut size={17} /></button></div></header>
      <div className="admin-content-area"><div className="admin-editor-heading"><div><span className="admin-kicker">SECTION / {String(sections.findIndex(([key]) => key === activeSection) + 1).padStart(2, '0')}</span><h2>{sectionLabel}</h2><p>Edit the fields below, then save to publish your changes.</p></div><button className="admin-primary-button" type="button" onClick={saveContent} disabled={saving}>{saving ? <LoaderCircle className="spin" size={16} /> : <Save size={16} />}{saving ? 'Saving…' : 'Save changes'}</button></div>
        <div className="admin-section-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={sectionQuery}
            placeholder={`Search within ${sectionLabel}`}
            aria-label={`Search within ${sectionLabel}`}
            aria-expanded={sectionSearchOpen && Boolean(sectionQuery.trim())}
            onFocus={() => setSectionSearchOpen(true)}
            onChange={(event) => { setSectionQuery(event.target.value); setSectionSearchOpen(true); }}
            onKeyDown={(event) => { if (event.key === 'Escape') setSectionSearchOpen(false); }}
          />
          {sectionSearchOpen && sectionQuery.trim() && <div className="admin-section-search-results">
            <SearchResultList matches={sectionMatches} onSelect={selectSearchMatch} />
          </div>}
        </div>
        {notice.text && <p className={`admin-notice admin-work-notice ${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>{notice.kind === 'success' && <Check size={16} />}{notice.text}</p>}
        <div className="admin-editor-card"><EditorNode label={activePolicySlug ? sectionLabel : activeSection} value={selected} path={selectedPath} onChange={(path, value) => setContent((current) => setAtPath(current as unknown as EditorValue, path, value) as unknown as SiteContent)} /></div>
        <div className="admin-editor-footer"><span>Changes are stored in your MongoDB database.</span><button type="button" className="admin-save-bottom" onClick={saveContent} disabled={saving}><Save size={15} />Save changes</button></div>
      </div>
    </section>
  </main>;
}
