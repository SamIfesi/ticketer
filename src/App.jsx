import { BrowserRouter, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useLoaderStore } from './store/loaderStore';
import { useAuthStore } from './store/authStore';
import AuthService from './services/auth.service';
import Spinner from './components/loaders/Spinner';

import TopBarLoader from './components/loaders/TopBarLoader';
import CenterLoader from './components/loaders/CenterLoader';
import ToastContainer from './components/ui/ToastContainer';
import Canonical from './components/seo/Canonical';
import AppRoutes from './Routes';
import { HostGate, CrossSiteLinkInterceptor,} from './components/routing/SiteRouting';

function NavigationLoader() {
  const location = useLocation();
  const startTopBar = useLoaderStore((state) => state.startTopBar);
  const stopTopBar = useLoaderStore((state) => state.stopTopBar);

  useEffect(() => {
    startTopBar();
    const t = setTimeout(stopTopBar, 350);
    return () => {
      clearTimeout(t);
      stopTopBar();
    };
  }, [location.pathname, startTopBar, stopTopBar]);

  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// The login state kept in localStorage is per-origin, but the auth cookie is
// shared across every subdomain. So on every app start, ask the backend who
// the cookie belongs to: a login made on another subdomain shows up here, and
// a logout made elsewhere clears the stale local state.
function useSessionBootstrap() {
  const sessionChecked = useAuthStore((state) => state.sessionChecked);

  useEffect(() => {
    let cancelled = false;
    const { setAuth, clearAuth, setSessionChecked } = useAuthStore.getState();

    AuthService.me({ skipLoader: true })
      .then((data) => {
        if (cancelled || !data?.user) return;
        setAuth({
          user: data.user,
          isVerified: Boolean(data.user.email_verified),
        });
      })
      .catch((err) => {
        if (cancelled) return;
        // Only a 401 means "no valid session". Network errors / 5xx keep
        // whatever local state we have instead of logging people out.
        if (err?.response?.status === 401) clearAuth();
      })
      .finally(() => {
        if (!cancelled) setSessionChecked(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return sessionChecked;
}

function AppShell() {
  const sessionChecked = useSessionBootstrap();
  const hasLocalSession = useAuthStore((state) => Boolean(state.token));

  // With no local session, wait for the cookie check so a user already
  // logged in on another subdomain isn't bounced to /login first.
  if (!sessionChecked && !hasLocalSession) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size={35} className="text-accent" />
      </div>
    );
  }

  return (
    <HostGate>
      <AppRoutes />
    </HostGate>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <CrossSiteLinkInterceptor />
      <Canonical />
      <NavigationLoader />
      <TopBarLoader />
      <CenterLoader />
      <ToastContainer />
      <AppShell />
    </BrowserRouter>
  );
}
