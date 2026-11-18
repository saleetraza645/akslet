import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AboutPage, HomePage, WorkPage } from './PublicSite';
import { NotFoundPage } from './NotFoundPage';
import { PolicyPage } from './PolicyPage';

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/home', element: <Navigate to="/" replace /> },
  { path: '/services', element: <Navigate to="/#services" replace /> },
  { path: '/work', element: <WorkPage /> },
  { path: '/about', element: <AboutPage /> },
  { path: '/contact', element: <Navigate to="/#contact" replace /> },
  { path: '/privacy-policy', element: <PolicyPage slug="privacy-policy" /> },
  { path: '/terms-of-service', element: <PolicyPage slug="terms-of-service" /> },
  { path: '/cookie-policy', element: <PolicyPage slug="cookie-policy" /> },
  { path: '/acceptable-use-policy', element: <PolicyPage slug="acceptable-use-policy" /> },
  { path: '*', element: <NotFoundPage /> },
]);