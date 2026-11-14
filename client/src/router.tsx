import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { HomePage } from './PublicSite';
import { NotFoundPage } from './NotFoundPage';
import { PolicyPage } from './PolicyPage';

const AdminPage = lazy(() => import('./AdminPage').then(({ AdminPage: page }) => ({ default: page })));
const homeSectionRoutes = ['home', 'services', 'process', 'why-akslet', 'work', 'about', 'faq', 'contact', 'suggestions'].map((section) => ({
  path: `/${section}`,
  element: <HomePage />,
}));

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  ...homeSectionRoutes,
  { path: '/privacy-policy', element: <PolicyPage slug="privacy-policy" /> },
  { path: '/terms-of-service', element: <PolicyPage slug="terms-of-service" /> },
  { path: '/cookie-policy', element: <PolicyPage slug="cookie-policy" /> },
  { path: '/acceptable-use-policy', element: <PolicyPage slug="acceptable-use-policy" /> },
  { path: '/razaadmin', element: <Suspense fallback={<main className="admin-loading">Loading content editor…</main>}><AdminPage /></Suspense> },
  { path: '*', element: <NotFoundPage /> },
]);