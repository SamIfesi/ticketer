import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  Mail,
  Calendar,
  UserX,
  UserCheck,
  ChevronDown,
  MapPin,
} from 'lucide-react';
import { useAdmin } from '../../hooks/useAdmin';
import { formatShortDate, formatEventDateTime } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import { ROLE_OPTIONS, ROLE_COLORS, ROLES } from '../../config/constants';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import Badge from '../../components/ui/Badge';
import { ConfirmModal } from '../../components/ui/Modal';

function StatBlock({ label, value }) {
  return (
    <div className="flex flex-col items-center justify-center min-w-0 bg-main-bg rounded-card p-3 sm:p-4 text-center">
      <p className="text-base sm:text-lg font-black text-primary max-w-full wrap-break-words">
        {value ?? '—'}
      </p>
      <p className="text-[11px] text-muted mt-0.5">{label}</p>
    </div>
  );
}

function OrganizedEventRow({ event }) {
  return (
    <Link
      to={`/organizer/events/${event.slug}`}
      className="flex items-center justify-between gap-3 bg-main-bg border border-border hover:border-accent rounded-card p-3 sm:p-4 transition-colors"
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-primary truncate">{event.title}</p>
        <p className="text-[11px] text-muted mt-0.5 flex items-center gap-1 min-w-0">
          <Calendar size={11} className="shrink-0" />
          <span className="truncate">{formatShortDate(event.start_date)}</span>
        </p>
        {event.location && (
          <p className="text-[11px] text-muted mt-0.5 flex items-center gap-1 min-w-0">
            <MapPin size={11} className="shrink-0" />
            <span className="truncate">{event.location}</span>
          </p>
        )}
        <p className="text-[11px] font-semibold text-secondary mt-1.5">
          {event.tickets_sold}/{event.total_tickets} tickets sold
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Badge status={event.status} className="whitespace-nowrap" />
        <ChevronDown size={14} className="-rotate-90 text-muted" />
      </div>
    </Link>
  );
}

function EventAttendanceCard({ event }) {
  const [open, setOpen] = useState(false);
  const isMultiDay = event.checkin_mode === 'multi_day';

  return (
    <div className="bg-main-bg border border-border rounded-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-start justify-between gap-3 p-3 sm:p-4 text-left"
      >
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-primary truncate">
            {event.title}
          </p>
          <p className="text-[11px] text-muted mt-0.5 flex items-center gap-1 min-w-0">
            <Calendar size={11} className="shrink-0" />
            <span className="truncate">
              {formatShortDate(event.start_date)}
            </span>
          </p>
          {event.location && (
            <p className="text-[11px] text-muted mt-0.5 flex items-center gap-1 min-w-0">
              <MapPin size={11} className="shrink-0" />
              <span className="truncate">{event.location}</span>
            </p>
          )}
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            <span className="text-[11px] font-semibold text-secondary bg-card border border-border rounded-full px-2 py-0.5">
              {event.bookings} {event.bookings === 1 ? 'booking' : 'bookings'}
            </span>
            <span className="text-[11px] font-semibold text-secondary bg-card border border-border rounded-full px-2 py-0.5">
              {event.tickets_bought}{' '}
              {event.tickets_bought === 1 ? 'ticket' : 'tickets'}
            </span>
            <span
              className={`text-[11px] font-semibold rounded-full px-2 py-0.5 border ${
                event.tickets_scanned > 0
                  ? 'text-success border-success/20 bg-success/10'
                  : 'text-muted border-border bg-card'
              }`}
            >
              {event.tickets_scanned}/{event.tickets_bought} scanned
            </span>
          </div>
        </div>
        <ChevronDown
          size={14}
          className={`shrink-0 mt-1 text-muted transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="border-t border-border px-3 sm:px-4 divide-y divide-border">
          {event.tickets.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-primary font-mono truncate">
                  {t.ticket_number ?? `#${t.id}`}
                </p>
                <p className="text-[11px] text-muted truncate">
                  {t.ticket_type}
                  {t.booking_number ? ` · ${t.booking_number}` : ''}
                </p>
                {t.scanned && t.scanned_at && (
                  <p className="text-[11px] text-muted truncate">
                    Last scanned {formatEventDateTime(t.scanned_at)}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <Badge
                  variant={t.scanned ? 'success' : 'neutral'}
                  className="whitespace-nowrap"
                >
                  {t.scanned ? 'Scanned' : 'Not scanned'}
                </Badge>
                {isMultiDay && (
                  <span className="text-[10px] text-muted">
                    Day {t.days_used}/{event.checkin_days}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminUserDetailPage() {
  const { id } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState(false);

  const {
    selectedUser,
    selectedUserLoading,
    fetchUser,
    updateUserRole,
    updateUserStatus,
    mutating,
  } = useAdmin();

  useEffect(() => {
    if (id) fetchUser(id);
  }, [id, fetchUser]);

  const user = selectedUser;
  const isActive = user?.is_active !== 0;
  const roleColor = ROLE_COLORS[user?.role] ?? '#94a3b8';
  const role = user?.role ?? null;
  const isOrganizer =
    role === ROLES.ORGANIZER || role === ROLES.ADMIN || role === ROLES.DEV;

  return (
    <div className="flex flex-col min-h-screen bg-main-bg">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-8">
        <div className="flex items-center gap-2 text-xs text-secondary mb-6">
          <Link
            to="/admin/users"
            className="hover:text-primary transition-colors flex items-center gap-1"
          >
            <ArrowLeft size={13} strokeWidth={2.5} /> Manage Users
          </Link>
          <span className="text-muted">/</span>
          <span className="text-primary font-medium truncate max-w-50">
            {selectedUserLoading ? 'Loading…' : (user?.name ?? 'User')}
          </span>
        </div>

        {selectedUserLoading ? (
          <div className="animate-pulse h-48 bg-border rounded-card" />
        ) : !user ? (
          <p className="text-sm text-muted py-10 text-center">
            User not found.
          </p>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Header card */}
            <div className="bg-card border border-border rounded-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                  <div className="w-14 h-14 rounded-full bg-accent-text flex items-center justify-center shrink-0 overflow-hidden">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-lg font-black text-accent">
                        {user.name?.charAt(0)?.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h1 className="text-lg font-black text-primary truncate">
                      {user.name}
                    </h1>
                    <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5 min-w-0">
                      <Mail size={11} className="shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </p>
                    <p className="text-xs text-muted flex items-center gap-1.5 mt-1">
                      <Calendar size={11} /> Joined{' '}
                      {formatShortDate(user.created_at)}
                    </p>
                  </div>
                </div>
                <div className="shrink-0">
                  <Badge
                    status={isActive ? 'active' : 'suspended'}
                    dot
                    variant={isActive ? 'success' : 'error'}
                    className="whitespace-nowrap"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 mt-5 pt-5 border-t border-border">
                <div className="relative">
                  <button
                    onClick={() => setRoleMenuOpen((v) => !v)}
                    disabled={mutating}
                    className="flex items-center gap-1.5 h-9 px-3 rounded-btn text-xs font-semibold border border-border hover:border-accent/40 transition-colors disabled:opacity-50"
                    style={{ color: roleColor }}
                  >
                    <ShieldCheck size={13} /> {user.role}
                    <ChevronDown size={12} />
                  </button>
                  {roleMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setRoleMenuOpen(false)}
                      />
                      <div className="absolute left-0 top-10 z-20 w-44 bg-card border border-border rounded-card shadow-lg py-1 overflow-hidden">
                        {ROLE_OPTIONS.filter((r) => r.value !== user.role).map(
                          (r) => (
                            <button
                              key={r.value}
                              onClick={() => {
                                updateUserRole(user.id, r.value);
                                setRoleMenuOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs font-medium text-secondary hover:bg-main-bg hover:text-primary transition-colors"
                            >
                              Set as {r.label}
                            </button>
                          )
                        )}
                      </div>
                    </>
                  )}
                </div>

                <button
                  onClick={() => setConfirmStatus(true)}
                  disabled={mutating}
                  className={`flex items-center gap-1.5 h-9 px-3 rounded-btn text-xs font-semibold border transition-colors disabled:opacity-50 ${
                    isActive
                      ? 'text-error border-error/20 hover:bg-error/10'
                      : 'text-success border-success/20 hover:bg-success/10'
                  }`}
                >
                  {isActive ? <UserX size={13} /> : <UserCheck size={13} />}
                  {isActive ? 'Suspend' : 'Activate'}
                </button>
              </div>
            </div>

            {/* Booking summary */}
            <div className="bg-card border border-border rounded-card p-5">
              <h2 className="text-sm font-bold text-primary mb-4">
                Booking Activity
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <StatBlock
                  label="Total Bookings"
                  value={user.booking_summary?.total_bookings ?? 0}
                />
                <StatBlock
                  label="Paid Bookings"
                  value={user.booking_summary?.paid_bookings ?? 0}
                />
                <StatBlock
                  label="Total Initiated"
                  value={formatCurrency(
                    user.booking_summary?.total_initiated ?? 0
                  )}
                />
                <StatBlock
                  label="Tickets Bought"
                  value={user.attendance_summary?.tickets_bought ?? 0}
                />
                <StatBlock
                  label="Tickets Scanned"
                  value={user.attendance_summary?.tickets_scanned ?? 0}
                />
                <StatBlock
                  label="Total Paid"
                  value={formatCurrency(user.booking_summary?.total_paid ?? 0)}
                />
              </div>
            </div>

            {/* Events & tickets */}
            <div className="bg-card border border-border rounded-card p-5">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="text-sm font-bold text-primary">
                  Events & Tickets
                </h2>
                <span className="text-[11px] text-muted shrink-0">
                  {user.attendance_summary?.events_booked ?? 0} events
                </span>
              </div>
              {(user.ticket_events ?? []).length === 0 ? (
                <p className="text-xs text-muted py-4 text-center">
                  No tickets yet.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {user.ticket_events.map((ev) => (
                    <EventAttendanceCard key={ev.id} event={ev} />
                  ))}
                </div>
              )}
            </div>

            {/* Organizer summary */}
            {isOrganizer && user.organizer_summary && (
              <div className="bg-card border border-border rounded-card p-5">
                <h2 className="text-sm font-bold text-primary mb-4">
                  Organizer Activity
                </h2>
                <div className="grid grid-cols-3 gap-3">
                  <StatBlock
                    label="Total Events"
                    value={user.organizer_summary.total_events ?? 0}
                  />
                  <StatBlock
                    label="Live Events"
                    value={user.organizer_summary.live_events ?? 0}
                  />
                  <StatBlock
                    label="Tickets Sold"
                    value={user.organizer_summary.total_tickets_sold ?? 0}
                  />
                </div>

                <div className="mt-5 pt-5 border-t border-border">
                  <h3 className="text-xs font-bold text-primary mb-3">
                    Organized Events
                  </h3>
                  {(user.organized_events ?? []).length === 0 ? (
                    <p className="text-xs text-muted py-4 text-center">
                      No events created yet.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {user.organized_events.map((ev) => (
                        <OrganizedEventRow key={ev.id} event={ev} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
      <Footer variant="minimal" />

      <ConfirmModal
        isOpen={confirmStatus}
        onClose={() => setConfirmStatus(false)}
        onConfirm={() => {
          updateUserStatus(user.id, !isActive);
          setConfirmStatus(false);
        }}
        loading={mutating}
        title={isActive ? `Suspend ${user?.name}?` : `Activate ${user?.name}?`}
        description={
          isActive
            ? 'This user will immediately lose access to their account.'
            : 'This user will regain full access to their account.'
        }
        confirmLabel={isActive ? 'Yes, suspend' : 'Yes, activate'}
        danger={isActive}
      />
    </div>
  );
}
