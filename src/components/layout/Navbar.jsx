import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  ChevronDown,
  LogOut,
  Monitor,
  Sun,
  Moon,
  Bell,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { useThemeStore } from '../../store/themeStore';
import { useNotifications } from '../../hooks/useNotification';
import { ROLES, NAV_GROUPS, PROFILE_MENU } from '../../config/constants';
import Dropdown from '../ui/Dropdown';
import logo from '/assets/icons/logo.svg';

function isRoleAllowed(group, role, isLoggedIn) {
  if (group.requireAuth && !isLoggedIn) return false;
  if (group.guestOnly && isLoggedIn) return false;
  if (!group.roles || group.roles.length === 0) return true;
  return group.roles.includes(role);
}

// ─── Nav group dropdown panel ────────────────────────────────────────────────

function NavGroupPanel({ items, close }) {
  const location = useLocation();

  function isActive(to) {
    return location.pathname === to || location.pathname.startsWith(to + '/');
  }

  return (
    <div
      className="bg-card border-b border-border shadow-xl overflow-hidden p-1.5"
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${Math.min(items.length, 3)}, minmax(130px, 1fr))`,
      }}
    >
      {items.map(({ to, label, description }) => (
        <Link
          key={to}
          to={to}
          onClick={close}
          role="menuitem"
          className={`flex flex-col px-3 py-2 transition-colors duration-150 group border-b-2 ${
            isActive(to)
              ? 'border-accent'
              : 'border-transparent hover:bg-border'
          }`}
        >
          <span className="text-sm font-medium leading-snug text-primary">
            {label}
          </span>
          {description && (
            <span className="text-[8px] text-muted leading-tight mt-0.5">
              {description}
            </span>
          )}
        </Link>
      ))}
    </div>
  );
}

// ─── Single nav group tab ────────────────────────────────────────────────────

function NavGroupTab({ group, role, isLoggedIn }) {
  const location = useLocation();

  // Highlight the tab if any of its items is active
  const isAnyActive = group.items.some(
    (item) =>
      location.pathname === item.to ||
      location.pathname.startsWith(item.to + '/')
  );

  return (
    <Dropdown
      hoverOpen
      align="center"
      panel={({ close }) => <NavGroupPanel items={group.items} close={close} />}
    >
      <button
        className={`flex items-center gap-1 px-1 py-1 text-sm font-medium transition-colors duration-150 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
          isAnyActive ? 'text-accent' : 'text-secondary hover:text-primary'
        }`}
        aria-haspopup="menu"
      >
        {group.label}
        <ChevronDown size={13} strokeWidth={2} className="mt-px opacity-60" />
      </button>
    </Dropdown>
  );
}

function NavLinkTab({ group }) {
  const location = useLocation();
  const isActive =
    location.pathname === group.to ||
    location.pathname.startsWith(group.to + '/');

  return (
    <Link
      to={group.to}
      className={`px-1 py-1 text-sm font-medium transition-colors duration-150 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
        isActive ? 'text-accent' : 'text-secondary hover:text-primary'
      }`}
    >
      {group.label}
    </Link>
  );
}

// ─── Profile dropdown panel ──────────────────────────────────────────────────

function ProfilePanel({ user, close, logout }) {
  return (
    <div className="min-w-50 bg-card border border-border rounded-card shadow-xl overflow-hidden">
      {/* User info header */}
      <div className="px-4 py-3 border-b border-border">
        <p className="text-sm font-semibold text-primary truncate">
          {user?.name}
        </p>
        <p className="text-xs text-muted truncate">{user?.email}</p>
      </div>

      {/* Profile links */}
      {PROFILE_MENU.map(({ to, icon: Icon, label }) => (
        <Link
          key={to}
          to={to}
          onClick={close}
          role="menuitem"
          className="flex items-center gap-3 px-4 py-2.5 text-sm text-secondary hover:text-primary hover:bg-border transition-colors duration-150"
        >
          <Icon size={15} strokeWidth={2} className="shrink-0 text-muted" />
          {label}
        </Link>
      ))}

      <div className="border-t border-border" />

      {/* Sign out */}
      <button
        onClick={async () => {
          close();
          await logout();
        }}
        role="menuitem"
        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-error hover:bg-error/10 transition-colors duration-150"
      >
        <LogOut size={15} strokeWidth={2} className="shrink-0" />
        Sign out
      </button>
    </div>
  );
}

// ─── Theme toggle button ─────────────────────────────────────────────────────

function ThemeToggleButton({ onNavigate }) {
  const { resolvedTheme, toggleTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  return (
    <div className="flex items-center gap-0.5">
      <button
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        className="w-9 h-9 flex items-center justify-center rounded-btn text-muted hover:text-primary hover:bg-border transition-colors duration-150"
        title={isDark ? 'Light mode' : 'Dark mode'}
      >
        {isDark ? (
          <Sun size={16} strokeWidth={2} />
        ) : (
          <Moon size={16} strokeWidth={2} />
        )}
      </button>

      {/* Link to full theme page */}
      <Link
        to="/theme"
        onClick={onNavigate}
        aria-label="Theme settings"
        title="More theme options"
        className="w-9 h-9 flex items-center justify-center rounded-btn text-muted hover:text-primary hover:bg-border transition-colors duration-150"
      >
        <Monitor size={15} strokeWidth={2} />
      </Link>
    </div>
  );
}

// ─── Notification Bell ───────────────────────────────────────────────────────

function NotificationBell() {
  const token = useAuthStore((state) => state.token);
  const { unreadCount } = useNotifications(
    token ? { pollInterval: 15000 } : {}
  );

  return (
    <Link
      to="/notifications"
      aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
      className="relative w-9 h-9 flex items-center justify-center rounded-btn text-muted hover:text-primary hover:bg-border transition-colors duration-150"
    >
      <Bell size={18} strokeWidth={2} />
      {unreadCount > 0 && (
        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-error text-white text-[9px] font-bold flex items-center justify-center leading-none">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </Link>
  );
}

// ─── Avatar trigger ──────────────────────────────────────────────────────────

function AvatarTrigger({ user }) {
  const { profile, fetchProfile } = useProfile();
  const avatar = profile?.avatar;

  useEffect(() => {
    if (!user) return;
    fetchProfile();
  }, [user, fetchProfile]);

  return (
    <button
      aria-haspopup="menu"
      className="flex items-center gap-2 px-2 py-1 rounded-btn hover:bg-border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      <div className="w-8 h-8 rounded-full bg-accent-text flex items-center justify-center shrink-0">
        {avatar ? (
          <img
            src={
              avatar?.includes('cloudinary.com')
                ? avatar.replace(
                    '/upload/',
                    '/upload/w_160,h_160,c_fill,f_auto,q_auto/'
                  )
                : avatar
            }
            alt={user?.name}
            className="w-8 h-8 rounded-full object-cover border-2 border-border"
          />
        ) : (
          <span className="font-bold text-accent text-sm">
            {user?.name?.charAt(0)?.toUpperCase()}
          </span>
        )}
      </div>
      <span className="hidden sm:block text-sm font-medium text-primary max-w-25 truncate">
        {user?.name?.split(' ')[0]}
      </span>
      <ChevronDown
        size={13}
        strokeWidth={2}
        className="text-muted hidden sm:block"
      />
    </button>
  );
}

// ─── Main Navbar ─────────────────────────────────────────────────────────────

export default function Navbar({ onMenuClick }) {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const isLoggedIn = Boolean(token);
  const role = user?.role ?? null;

  const { logout } = useAuth();

  // Determine which groups this user can see
  const visibleGroups = NAV_GROUPS.filter((g) =>
    isRoleAllowed(g, role, isLoggedIn)
  );

  return (
    <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-md border-b border-border">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        {/* ── Logo ── */}
        <Link to="/home" className="flex items-center gap-2 shrink-0">
          <img src={logo} alt="Ticketer" className="h-6" />
        </Link>

        {/* ── Desktop grouped nav ── */}
        <nav
          className="hidden md:flex items-center gap-1"
          aria-label="Primary navigation"
        >
          {visibleGroups.map((group) =>
            group.to ? (
              <NavLinkTab key={group.id} group={group} />
            ) : (
              <NavGroupTab
                key={group.id}
                group={group}
                role={role}
                isLoggedIn={isLoggedIn}
              />
            )
          )}
        </nav>

        {/* ── Right-side controls ── */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Theme toggle (desktop) */}
          <div className="hidden md:flex items-center">
            <ThemeToggleButton />
          </div>
          {isLoggedIn ? (
            <>
              {/* Notification bell */}
              <div className="hidden md:flex items-center">
                <NotificationBell />
              </div>

              {/* Vertical divider */}
              <div className="hidden md:block w-px h-5 bg-border mx-1" />

              {/* Profile avatar + dropdown */}
              <Dropdown
                align="right"
                panel={({ close }) => (
                  <ProfilePanel user={user} close={close} logout={logout} />
                )}
              >
                <AvatarTrigger user={user} />
              </Dropdown>

              {/* Hamburger — mobile only */}
              <button
                onClick={onMenuClick}
                aria-label="Open menu"
                className="md:hidden w-10 h-10 flex items-center justify-center rounded-btn text-secondary hover:text-primary hover:bg-border transition-colors duration-150 touch-manipulation"
              >
                <Menu size={20} strokeWidth={2} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-1.5 md:py-0 bg-accent md:bg-transparent hover:bg-accent-hover md:hover:bg-transparent text-white md:text-secondary md:hover:text-primary text-sm font-semibold rounded-btn transition-colors duration-180 md:duration-150 flex items-center md:inline-flex"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="hidden md:flex h-9 px-4 py-1.5 bg-accent hover:bg-accent-hover text-white text-sm font-semibold rounded-btn transition-colors duration-180 items-center"
              >
                Get started
              </Link>

              {/* Hamburger — mobile guests */}
              <button
                onClick={onMenuClick}
                aria-label="Open menu"
                className="md:hidden w-10 h-10 flex items-center justify-center rounded-btn text-secondary hover:text-primary hover:bg-border transition-colors duration-150 touch-manipulation"
              >
                <Menu size={20} strokeWidth={2} />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
