const API_BASE_URL = (import.meta.env.DEV ? '' : import.meta.env.VITE_API_URL || 'https://akslet.onrender.com')
  .replace(/\/+$/, '');

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function apiAssetUrl(url: string): string {
  return url.startsWith('/api/') ? apiUrl(url) : url;
}
