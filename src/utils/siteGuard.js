// Subdomain awareness for the Ticketer SPA.
//
// The same build is served on every host:
//   ticketer.com.ng          root     public landing, marketing, event browsing
//   app.ticketer.com.ng      app      attendees + organizers (login/signup live here)
//   support.ticketer.com.ng  support  help centre / contact
//   admin.ticketer.com.ng    admins 
//
// On any other host (localhost, *.workers.dev previews, unknown subdomains)
// CURRENT_SITE is null and NOTHING here is enforced, so local dev keeps
// working exactly as before with one origin and plain React Router paths.
//
// This is UX routing only. The PHP API is what actually enforces roles.

import { ROLES, SITES, SUBDOMAIN } from '../config/constants';
import { getDefaultPath } from './roleGuard';

const ENV_BASE = String(import.meta.env.VITE_ROOT_URL || '')
  .trim()
  .toLowerCase()
  .replace(/^https?:\/\//, '')
  .replace(/\/.*$/, '');
const BASE_DOMAINS = [
  ...new Set([ENV_BASE, 'ticketer.com.ng', 'ticketer.website'].filter(Boolean)),
];
const DEFAULT_BASE = ENV_BASE || 'ticketer.com.ng';

function parseHost(hostname) {
  const host = (hostname || '').toLowerCase();

  for (const base of BASE_DOMAINS) {
    if (host === base) return { base, site: SITES.ROOT };

    if (host.endsWith(`.${base}`)) {
      const sub = host.slice(0, -(base.length + 1));
      if (sub === 'www') return { base, site: SITES.ROOT };
      const site = Object.keys(SUBDOMAIN).find((s) => SUBDOMAIN[s] === sub);
      return { base, site: site ?? null };
    }
  }

  return { base: null, site: null };
}

const detected =
  typeof window !== 'undefined'
    ? parseHost(window.location.hostname)
    : { base: null, site: null };

/** One of SITES, or null when running somewhere we don't enforce (local dev). */
export const CURRENT_SITE = detected.site;
const BASE_DOMAIN = detected.base ?? DEFAULT_BASE;

/** Absolute URL of a path on another site. Support always lands on its home. */
export function siteUrl(site, path = '/') {
  const sub = SUBDOMAIN[site];
  const host = sub ? `${sub}.${BASE_DOMAIN}` : BASE_DOMAIN;
  const finalPath = site === SITES.SUPPORT ? '/' : path;
  return `https://${host}${finalPath}`;
}

// ── Which site owns which path ────────────────────────────────────────────────
// Anything not listed here is a "public" page (home, events, legal, ...).
// Public pages are served on root and on app; on any other site they hand
// the visitor over to root.
const SUPPORT_PATHS = /^\/(contact|support)(\/|$)/;
const ADMIN_PATHS = /^\/admin(\/|$)/;
const DEV_PATHS = /^\/dev(\/|$)/;
const APP_PATHS =
  /^\/(login|register|forgot-password|verify-otp|reset-password|verify-email|dashboard|my-bookings|my-tickets|my-transactions|bookings|ticket|become-organizer|notifications|profile|organizer)(\/|$)/;

// Entry points that every site renders itself.
const EVERYWHERE = new Set(['/', '/unauthorized']);

// Paths a signed-out visitor may open on app.* (everything else -> /login).
// Guest ticket links and the Paystack callback are sent to people who may
// never have an account, so they stay reachable.
const APP_PUBLIC_PATHS =
  /^\/(login|register|forgot-password|verify-otp|reset-password|guest|payment|terms|privacy|legal|refund-policy|unauthorized)(\/|$)/;

export function isAppPublicPath(pathname) {
  return APP_PUBLIC_PATHS.test(pathname);
}

/** The site that should serve `pathname`. null when not enforcing. */
export function siteForPath(pathname, currentSite = CURRENT_SITE) {
  if (!currentSite) return null;
  if (EVERYWHERE.has(pathname)) return currentSite;
  if (SUPPORT_PATHS.test(pathname)) return SITES.SUPPORT;
  if (ADMIN_PATHS.test(pathname)) return SITES.ADMIN;
  if (DEV_PATHS.test(pathname)) return SITES.DEV;
  if (APP_PATHS.test(pathname)) return SITES.APP;
  return currentSite === SITES.APP ? SITES.APP : SITES.ROOT;
}

// ── Roles ↔ sites ─────────────────────────────────────────────────────────────

/** May this role use the given site? (attendee/organizer: root, app, support) */
export function siteAllowsRole(site, role) {
  if (site === SITES.ADMIN) return role === ROLES.ADMIN || role === ROLES.DEV;
  if (site === SITES.DEV) return role === ROLES.DEV;
  return true;
}

/** Where a signed-in user of this role lands: { site, path, external, url } */
export function homeTargetForRole(role) {
  if (!CURRENT_SITE) {
    return {
      site: null,
      path: getDefaultPath(role),
      external: false,
      url: null,
    };
  }

  let site = SITES.APP;
  let path = '/dashboard';

  if (role === ROLES.DEV) {
    site = SITES.DEV;
    path = '/dev';
  } else if (role === ROLES.ADMIN) {
    site = SITES.ADMIN;
    path = '/admin/dashboard';
  } else if (role === ROLES.ORGANIZER) {
    path = '/organizer/dashboard';
  }

  const external = site !== CURRENT_SITE;
  return { site, path, external, url: external ? siteUrl(site, path) : null };
}

/** Navigate (in-app or full page load) to the user's home for their role. */
export function redirectToHome(navigate, role) {
  const target = homeTargetForRole(role);
  if (target.external) {
    window.location.assign(target.url);
  } else {
    navigate(target.path);
  }
}

/** Login lives on app.*; elsewhere it's a full navigation to it. */
export function loginUrl() {
  return CURRENT_SITE && CURRENT_SITE !== SITES.APP
    ? siteUrl(SITES.APP, '/login')
    : '/login';
}
