// Subdomain routing pieces. All of them do nothing when CURRENT_SITE is null
// (local dev / unknown hosts), so the app behaves as a single-origin SPA there.

import { lazy, Suspense, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Spinner from '../loaders/Spinner';
import { useAuthStore } from '../../store/authStore';
import {
  CURRENT_SITE,
  siteForPath,
  siteUrl,
  siteAllowsRole,
  homeTargetForRole,
  isAppPublicPath,
} from '../../utils/siteGuard';
import { SITES } from '../../config/constants';

const UnauthorizedPage = lazy(() => import('../../pages/public/UnauthorizedPage'));
const NotFoundPage = lazy(() => import('../../pages/public/NotFoundPage'));

// Full page navigation to another host. `replace` keeps the Back button from
// bouncing the user straight back into the redirect.
export function ExternalRedirect({ url }) {
  useEffect(() => {
    window.location.replace(url);
  }, [url]);

  return (
    <div data-redirect={url} className="min-h-screen flex items-center justify-center">
      <Spinner size={35} className="text-accent" />
    </div>
  );
}

// Send a signed-in user to their home for their role (may be another host).
export function HomeRedirect({ role }) {
  const target = homeTargetForRole(role);
  return target.external ? (
    <ExternalRedirect url={target.url} />
  ) : (
    <Navigate to={target.path} replace />
  );
}

// Every <Link to="/contact"> / <Link to="/login"> / <Link to="/admin/..."> in
// the app renders a plain <a href>. Catch those clicks before React Router
// does and, when the path belongs to another site, do a real browser
// navigation (window.location.href) instead of an in-app route change.
export function CrossSiteLinkInterceptor() {
  useEffect(() => {
    if (!CURRENT_SITE) return undefined;

    function onClick(e) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const anchor =
        e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!anchor || anchor.target === '_blank') return;
      if (anchor.hasAttribute('download')) return;

      let url;
      try {
        url = new URL(anchor.getAttribute('href'), window.location.href);
      } catch {
        return;
      }
      // mailto:, tel:, wa.me, other hosts: leave to the browser.
      if (url.origin !== window.location.origin) return;

      const owner = siteForPath(url.pathname);
      if (!owner || owner === CURRENT_SITE) return;

      e.preventDefault();
      e.stopPropagation();
      window.location.href = siteUrl(
        owner,
        url.pathname + url.search + url.hash
      );
    }

    // Capture phase on document runs before React's root listener.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}

// Shown on admin.* / dev.* to a signed-in user whose role isn't allowed there:
// a 403 page on admin.*, and a plain 404 on dev.* so it stays hidden.
function SiteDenied() {
  const Page = CURRENT_SITE === SITES.DEV ? NotFoundPage : UnauthorizedPage;
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Page />
    </Suspense>
  );
}

// Wraps <Routes>. Runs on every location change and decides, before any page
// renders, whether this host may serve this path to this user:
//   1. Path belongs to another site  -> full redirect to that site.
//   2. Signed-in user on the root landing -> their role's home.
//   3. admin.* / dev.* -> must be signed in, verified and have the role.
export function HostGate({ children }) {
  const { pathname, search, hash } = useLocation();
  const hydrated = useAuthStore((s) => s._hasHydrated);
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const isVerified = useAuthStore((s) => s.isVerified);
  const isLoggingOut = useAuthStore((s) => s.isLoggingOut);

  if (!CURRENT_SITE) return children;
  if (!hydrated || isLoggingOut) return null;

  // 1. Wrong host for this path
  const owner = siteForPath(pathname);
  if (owner && owner !== CURRENT_SITE) {
    return <ExternalRedirect url={siteUrl(owner, pathname + search + hash)} />;
  }

  // 1b. app.* is a workspace, not a public site: signed-out visitors only get
  //     the auth pages (+ guest tickets / payment callback / legal pages).
  if (CURRENT_SITE === SITES.APP && !token && !isAppPublicPath(pathname)) {
    return <Navigate to="/login" replace />;
  }

  // 2. Signed-in visitors don't sit on the marketing landing
  if (
    CURRENT_SITE === SITES.ROOT &&
    token &&
    isVerified &&
    (pathname === '/' || pathname === '/home')
  ) {
    return <HomeRedirect role={user?.role} />;
  }

  // 3. Restricted sites
  if (CURRENT_SITE === SITES.ADMIN || CURRENT_SITE === SITES.DEV) {
    if (!token) {
      return <ExternalRedirect url={siteUrl(SITES.APP, '/login')} />;
    }
    if (!isVerified) {
      return <ExternalRedirect url={siteUrl(SITES.APP, '/verify-email')} />;
    }
    // Signed in but not allowed here: show a denied page, don't redirect.
    if (!siteAllowsRole(CURRENT_SITE, user?.role)) {
      return <SiteDenied />;
    }
  }

  return children;
}
