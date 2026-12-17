import axios from 'axios';
import { useLoaderStore } from '../store/loaderStore';
import { useAuthStore } from '../store/authStore';
import { BASE_URL } from '../config/constants';
import { loginUrl } from '../utils/siteGuard';

const SLOW_THRESHOLD_MS = 1200;

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
  withCredentials: true,
});

// REQUEST INTERCEPTOR
// Runs before every single API call leaves the browser.
//
// What it does:
// 1. Attach JWT from Zustand (not localStorage directly — single source of
//    truth lives in the store). Kept as a fallback/legacy header during
//    rollout — the cookie is now the primary auth mechanism, set
//    automatically by the browser via withCredentials above.
// 2. Start top bar immediately.
// 3. After 800ms: kill top bar, start 3-bar center loader instead.
api.interceptors.request.use(
  (config) => {
    // REMOVED: no more Authorization header attach. The auth cookie
    // (Domain=.ticketer.com.ng, HttpOnly) is sent automatically by
    // the browser on every request via withCredentials. Attaching a
    // stale token from localStorage here was overriding the cookie
    // and causing cross-subdomain session bugs.

    if (config.skipLoader) {
      return config; // Skip Loader for silent background requests
    }

    const { startTopBar, stopTopBar, startCenter, stopCenter } =
      useLoaderStore.getState();

    startTopBar();
    stopCenter();

    config._slowTimer = setTimeout(() => {
      stopTopBar();
      startCenter();
      config._isSlowRequest = true;
    }, SLOW_THRESHOLD_MS);

    return config;
  },
  (error) => {
    const { stopTopBar, stopCenter } = useLoaderStore.getState();
    stopTopBar();
    stopCenter();
    return Promise.reject(error);
  }
);

// RESPONSE INTERCEPTOR
// Runs after every API response (success or error).
//
// What it does:
// 1. Cancel the slow-request timer.
// 2. Stop whichever loader is active.
// 3. On 401: call clearAuth() (wipes Zustand + its persisted localStorage key
//    in one shot) then hard-redirect to /login.
api.interceptors.response.use(
  (response) => {
    if (response.config._slowTimer) clearTimeout(response.config._slowTimer);

    if (!response.config.skipLoader) {
      const { stopTopBar, stopCenter } = useLoaderStore.getState();
      response.config._isSlowRequest ? stopCenter() : stopTopBar();
    }
    return response;
  },
  (error) => {
    if (error.config?._slowTimer) clearTimeout(error.config._slowTimer);

    if (!error.config.skipLoader) {
      const { stopTopBar, stopCenter } = useLoaderStore.getState();
      error.config?._isSlowRequest ? stopCenter() : stopTopBar();
    }

    // 401 = expired or invalid token → force logout
    if (error.response?.status === 401) {
      const isAuthEndpoint = error.config?.url?.includes('/auth/');
      const isAlreadyOnLogin = window.location.pathname === '/login';
      const hadToken = Boolean(useAuthStore.getState().token);

      if (!isAuthEndpoint && !isAlreadyOnLogin && hadToken) {
        useAuthStore.getState().clearAuth();
        window.location.href = loginUrl();
      }
    }

    return Promise.reject(error);
  }
);

export default api;
