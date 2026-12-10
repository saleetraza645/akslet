import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AboutPage, ContactPage, HomePage, ServicesPage, WorkPage } from './PublicSite';
import { NotFoundPage } from './NotFoundPage';
import { PolicyPage } from './PolicyPage';

export const router = createBrowserRouter([
  { path: '/', element: <HomePage /> },
  { path: '/home', element: <Navigate to="/" replace /> },
  { path: '/services', element: <ServicesPage /> },
  { path: '/work', element: <WorkPage /> },
  { path: '/about', element: <AboutPage /> },
  { path: '/contact', element: <ContactPage /> },
  { path: '/privacy-policy', element: <PolicyPage slug="privacy-policy" /> },
  { path: '/terms-of-service', element: <PolicyPage slug="terms-of-service" /> },
  { path: '*', element: <NotFoundPage /> },
]);