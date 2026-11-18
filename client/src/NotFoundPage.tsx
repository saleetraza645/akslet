import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page not found | akslet';
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.append(robots);
    }
    robots.content = 'noindex,follow';
  }, []);

  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="eyebrow-label">404 / Not found</p>
        <h1 className="mt-4 font-display text-4xl font-semibold">This page is off the map.</h1>
        <Link className="button button-primary mt-8" to="/">Return home</Link>
      </div>
    </main>
  );
}