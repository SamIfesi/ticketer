import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  X,
  Home,
  Search,
  Ticket,
  BookOpen,
  LayoutDashboard,
  CalendarDays,
  PlusCircle,
  Users,
  ShieldCheck,
  LogOut,
  User,
  ChevronRight,
  Moon,
  Sun,
  Monitor,
  ShieldUser,
  ClipboardList,
  Bell,
  ScrollText,
  CreditCard,
  BarChart3,
  Handshake,
  Lock,
  Sparkles,
  Gavel,
  Mail,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { ROLES } from '../../config/constants';
import logo from '/assets/icons/logo.svg';
import { useThemeStore } from '../../store/themeStore';
import { useNotifications } from '../../hooks/useNotification';

function NavItem({ to, icon: Icon, label, onClick, active }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-btn text-sm font-medium transition-all duration-150 group touch-manipulation ${
        active
          ? 'bg-accent-text text-accent'
          : 'text-secondary hover:text-primary hover:bg-border'
      }`}
    >
      <Icon
        size={17}
        strokeWidth={active ? 2.5 : 2}
        className={`shrink-0 transition-colors ${
          active ? 'text-accent' : 'text-muted group-hover:text-primary'
        }`}
      />
      <span className="flex-1">{label}</span>
      {active && <ChevronRight size={14} className="text-accent/60" />}
    </Link>
  );
}

function SectionLabel({ label }) {
  return (
    <p className="px-4 pt-4 pb-1 text-[11px] font-bold text-muted uppercase tracking-widest select-none">
      {label}
    </p>
  );
}

function Divider() {
  return <div className="my-2 border-t border-border" />;
}

function ThemeToggle({ onClose }) {
  const { resolvedTheme, theme, toggleTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const Icon = isDark ? Sun : Moon;
  const label = isDark ? 'Light Mode' : 'Dark Mode';
  const modeLabel =
    theme === 'system' ? 'System default' : theme === 'dark' ? 'Dark' : 'Light';

  return (
    <div className="flex items-center gap-1 px-2">
      <button
        onClick={toggleTheme}
        className="flex-1 flex items-center gap-3 px-3 py-3 rounded-btn text-sm font-medium text-secondary hover:bg-border transition-colors duration-150"
      >
        <Icon size={17} className="shrink-0 text-muted" />
        <div className="flex flex-col items-start">
          <span className="leading-snug">{label}</span>
          <span className="text-[10px] text-muted font-normal">
            {modeLabel}
          </span>
        </div>
      </button>
      <Link
        to="/theme"
        onClick={onClose}
        title="More theme options"
        className="w-9 h-9 flex items-center justify-center rounded-btn text-muted hover:text-primary hover:bg-border transition-colors"
      >
        <Monitor size={15} strokeWidth={2} />
      </Link>
    </div>
  );
}

export default function Sidebar({ isOpen, onClose }) {
  const location = useLocation();
  const isOnLegalPage = ['/legal', '/terms', '/privacy', '/refund-policy'].some(
    isActive
  );
  const { profile, fetchProfile } = useProfile();
  const { logout } = useAuth();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const isLoggedIn = Boolean(token);
  const role = user?.role;
  const avatar = profile?.avatar;

  const isAdmin = role === ROLES.ADMIN || role === ROLES.DEV;
  const isOrganizer = role === ROLES.ORGANIZER || isAdmin;
  const { unreadCount } = useNotifications(
    token ? { pollInterval: 15000 } : {}
  );

  useEffect(() => {
    if (!user) return;
    fetchProfile();
  }, [user, fetchProfile]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    if (isOpen) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  function isActive(path) {
    return (
      location?.pathname === path || location?.pathname.startsWith(path + '/')
    );
  }

  async function handleLogout() {
    onClose();
    await logout();
  }

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-9980 backdrop-blur-[1.5px] transition-opacity duration-300 ${
          isOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        className={`fixed top-0 right-0 h-full z-9981 w-72 max-w-[85vw] bg-card border-l border-border flex flex-col shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 h-16 border-b border-border shrink-0">
          <img src={logo} alt="Ticketer" className="h-5" />
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="w-10 h-10 flex items-center justify-center rounded-btn text-muted hover:text-primary hover:bg-border transition-colors duration-150 touch-manipulation"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* User card */}
        {isLoggedIn && user && (
          <div className="px-4 py-4 border-b border-border shrink-0">
            <Link
              to="/profile"
              onClick={onClose}
              className="flex items-center gap-3 p-3 rounded-card bg-main-bg hover:bg-border transition-colors duration-150 touch-manipulation group"
            >
              {/* Avatar */}
              <div className="w-15 h-15 rounded-full bg-accent-text flex items-center justify-center shrink-0">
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
                    alt={name}
                    className="w-15 h-15 rounded-full object-cover border-2 border-border"
                  />
                ) : (
                  <span className="font-bold text-accent text-sm">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-primary truncate">
                  {user.name}
                </p>
                <p className="text-xs text-muted truncate">{user.email}</p>
              </div>
              <ChevronRight
                size={15}
                className="text-muted group-hover:text-primary transition-colors shrink-0"
              />
            </Link>
          </div>
        )}

        {/* Scrollable nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-2">
          {/* Discover */}
          <SectionLabel label="Discover" />
          <NavItem
            to="/home"
            icon={Home}
            label="Home"
            onClick={onClose}
            active={isActive('/home')}
          />
          <NavItem
            to="/events"
            icon={Search}
            label="Browse Events"
            onClick={onClose}
            active={isActive('/events')}
          />
          {!isLoggedIn && (
            <>
              <NavItem
                to="/about"
                icon={ShieldUser}
                label="About Us"
                onClick={onClose}
                active={isActive('/about')}
              />
              <NavItem
                to="/contact"
                icon={Mail}
                label="Contact Us"
                onClick={onClose}
                active={isActive('/contact')}
              />
              <NavItem
                to="/how-it-works"
                icon={Sparkles}
                label="How it works"
                onClick={onClose}
                active={isActive('/how-it-works')}
              />
              <NavItem
                to="/legal"
                icon={Gavel}
                label="Legal"
                onClick={onClose}
                active={isActive('/legal')}
              />
            </>
          )}

          {isOnLegalPage && (
            <>
              <Divider />
              <SectionLabel label="Legal" />
              <NavItem
                to="/terms"
                icon={Handshake}
                label="Terms of Use"
                onClick={onClose}
                active={isActive('/terms')}
              />
              <NavItem
                to="/privacy"
                icon={Lock}
                label="Privacy Policy"
                onClick={onClose}
                active={isActive('/privacy')}
              />
              <NavItem
                to="/refund-policy"
                icon={CreditCard}
                label="Refund Policy"
                onClick={onClose}
                active={isActive('/refund-policy')}
              />
            </>
          )}

          {isLoggedIn && (
            <>
              <Divider />
              <SectionLabel label="My Activity" />
              <NavItem
                to="/dashboard"
                icon={LayoutDashboard}
                label="Dashboard"
                onClick={onClose}
                active={isActive('/dashboard')}
              />
              <NavItem
                to="/my-bookings"
                icon={BookOpen}
                label="My Bookings"
                onClick={onClose}
                active={isActive('/my-bookings')}
              />
              <NavItem
                to="/my-tickets"
                icon={Ticket}
                label="My Tickets"
                onClick={onClose}
                active={isActive('/my-tickets')}
              />

              {/* ── NEW ── */}
              <Link
                to="/notifications"
                onClick={onClose}
                className={`flex items-center gap-3 px-4 py-3 rounded-btn text-sm font-medium transition-all duration-150 group touch-manipulation ${
                  isActive('/notifications')
                    ? 'bg-accent-text text-accent'
                    : 'text-secondary hover:text-primary hover:bg-border'
                }`}
              >
                <div className="relative shrink-0">
                  <Bell
                    size={17}
                    strokeWidth={isActive('/notifications') ? 2.5 : 2}
                    className={
                      isActive('/notifications')
                        ? 'text-accent'
                        : 'text-muted group-hover:text-primary'
                    }
                  />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-error text-white text-[9px] font-bold flex items-center justify-center leading-none">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </div>
                <span className="flex-1">Notifications</span>
                {isActive('/notifications') && (
                  <ChevronRight size={14} className="text-accent/60" />
                )}
              </Link>
              <NavItem
                to="/my-transactions"
                icon={ScrollText}
                label="Transaction History"
                onClick={onClose}
                active={isActive('/my-transactions')}
              />

              {(role === ROLES.ATTENDEE || role === ROLES.DEV) && (
                <NavItem
                  to="/become-organizer"
                  icon={ShieldUser}
                  label="Become Organizer"
                  onClick={onClose}
                  active={isActive('/become-organizer')}
                />
              )}
              <NavItem
                to="/profile"
                icon={User}
                label="Profile"
                onClick={onClose}
                active={isActive('/profile')}
              />
            </>
          )}

          {isOrganizer && (
            <>
              <Divider />
              <SectionLabel label="Organiser" />
              <NavItem
                to="/organizer/dashboard"
                icon={LayoutDashboard}
                label="Organiser Dashboard"
                onClick={onClose}
                active={isActive('/organizer/dashboard')}
              />
              <NavItem
                to="/organizer/events"
                icon={CalendarDays}
                label="My Events"
                onClick={onClose}
                active={isActive('/organizer/events')}
              />
              <NavItem
                to="/organizer/create/event"
                icon={PlusCircle}
                label="Create Event"
                onClick={onClose}
                active={isActive('/organizer/create/event')}
              />

              {/* ── NEW ── */}
              <NavItem
                to="/organizer/payment-details"
                icon={CreditCard}
                label="Payment Settings"
                onClick={onClose}
                active={isActive('/organizer/payment-details')}
              />
              <NavItem
                to="/organizer/transactions"
                icon={BarChart3}
                label="Revenue Ledger"
                onClick={onClose}
                active={isActive('/organizer/transactions')}
              />
            </>
          )}

          {isAdmin && (
            <>
              <Divider />
              <SectionLabel label="Admin" />
              <NavItem
                to="/admin/dashboard"
                icon={ShieldCheck}
                label="Admin Dashboard"
                onClick={onClose}
                active={isActive('/admin/dashboard')}
              />
              <NavItem
                to="/admin/users"
                icon={Users}
                label="Manage Users"
                onClick={onClose}
                active={isActive('/admin/users')}
              />
              <NavItem
                to="/admin/events"
                icon={CalendarDays}
                label="All Events"
                onClick={onClose}
                active={isActive('/admin/events')}
              />
              <NavItem
                to="/admin/organizer/applications"
                icon={ClipboardList}
                label="Organizer Applications"
                onClick={onClose}
                active={isActive('/admin/organizer/applications')}
              />

              {/* ── NEW ── */}
              <NavItem
                to="/admin/transactions"
                icon={BarChart3}
                label="Transactions"
                onClick={onClose}
                active={isActive('/admin/transactions')}
              />
              <NavItem
                to="/admin/payouts"
                icon={CreditCard}
                label="Payouts"
                onClick={onClose}
                active={isActive('/admin/payouts')}
              />
            </>
          )}
        </nav>

        {/* Footer */}
        <div className="px-2 py-4 border-t border-border shrink-0">
          <ThemeToggle onClose={onClose} />
          <div className="mt-2">
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-btn text-sm font-medium text-error hover:bg-error/10 transition-colors duration-150 touch-manipulation"
              >
                <LogOut size={17} strokeWidth={2} className="shrink-0" />
                Sign out
              </button>
            ) : (
              <div className="flex flex-col gap-2 px-2">
                <Link
                  to="/login"
                  onClick={onClose}
                  className="flex items-center justify-center h-11 rounded-btn border border-border text-sm font-semibold text-primary hover:bg-border transition-colors duration-150"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={onClose}
                  className="flex items-center justify-center h-11 rounded-btn bg-accent hover:bg-accent-hover text-white text-sm font-semibold transition-colors duration-180"
                >
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
