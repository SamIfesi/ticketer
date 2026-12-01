import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

// Must match SITE_URL on the backend and the Search Console property.
const SITE_URL = 'https://ticketer.com.ng';

const PUBLIC_PATHS = new Set([
  '/home',
  '/events',
  '/about',
  '/how-it-works',
  '/contact',
  '/legal',
  '/terms',
  '/privacy',
  '/refund-policy',
]);

function canonicalPath(pathname) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  if (path === '/') return '/home';
  if (PUBLIC_PATHS.has(path)) return path;
  if (/^\/events\/[^/]+$/.test(path)) return path;
  return null; // auth, dashboards, etc: no canonical
}

/** Emits <link rel="canonical"> for the public, indexable pages only. */
export default function Canonical() {
  const { pathname } = useLocation();
  const path = canonicalPath(pathname);

  if (!path) return null;

  return (
    <Helmet>
      <link rel="canonical" href={`${SITE_URL}${path}`} />
    </Helmet>
  );
}
