// /guest/tickets/:token — same design as /ticket/:id, for guests (no login).
// One full ticket card per ticket in the booking.

import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Share2,
  AlertCircle,
  ExternalLink,
  Music,
  Cpu,
  Trophy,
  Briefcase,
  Utensils,
  BookOpen,
  Heart,
  Star,
  Ticket,
} from 'lucide-react';
import BookingsService from '../../services/bookings.service';
import { useUiStore } from '../../store/uiStore';
import { formatShortDate, formatTime } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import QRCodeDisplay from '../../components/tickets/QRCodeDisplay';
import GuestDownloadButtons from '../../components/tickets/GuestDownloadButtons';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';

// ── Category icons ────────────────────────────────────────────
const CATEGORY_ICONS = {
  music: Music,
  technology: Cpu,
  sports: Trophy,
  business: Briefcase,
  food: Utensils,
  education: BookOpen,
  health: Heart,
  entertainment: Star,
};

const BANNER_GRADIENTS = [
  'linear-gradient(135deg, #1a1f2e 0%, #2c3e6b 50%, #3b5bdb 100%)',
  'linear-gradient(135deg, #2d0a00 0%, #7c2d12 50%, #c2410c 100%)',
  'linear-gradient(135deg, #052e16 0%, #14532d 50%, #16a34a 100%)',
  'linear-gradient(135deg, #2d1b69 0%, #6d28d9 50%, #a855f7 100%)',
  'linear-gradient(135deg, #0c1445 0%, #1e3a8a 50%, #2563eb 100%)',
  'linear-gradient(135deg, #1a0a2e 0%, #6b21a8 50%, #a855f7 100%)',
];

function getGradientIndex(id) {
  return (
    parseInt(String(id ?? '0').replace(/\D/g, '') || '0', 10) %
    BANNER_GRADIENTS.length
  );
}

// ── Category pill ─────────────────────────────────────────────
function CategoryPill({ categoryName }) {
  if (!categoryName) return null;
  const key = categoryName.toLowerCase().split(' ')[0];
  const Icon = CATEGORY_ICONS[key] ?? Ticket;
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 backdrop-blur-sm border border-white/20 text-white text-xs font-medium mb-2">
      <Icon size={11} strokeWidth={2} />
      {categoryName}
    </span>
  );
}

// ── Status pill ───────────────────────────────────────────────
function StatusPill({ status }) {
  const styles = {
    valid: {
      bg: 'bg-success/10',
      text: 'text-success',
      border: 'border-success/20',
      dot: 'bg-success',
      label: 'Valid',
    },
    used: {
      bg: 'bg-border',
      text: 'text-muted',
      border: 'border-border',
      dot: 'bg-muted',
      label: 'Used',
    },
    cancelled: {
      bg: 'bg-error/10',
      text: 'text-error',
      border: 'border-error/20',
      dot: 'bg-error',
      label: 'Cancelled',
    },
    expired: {
      bg: 'bg-border',
      text: 'text-muted',
      border: 'border-border',
      dot: 'bg-muted',
      label: 'Expired',
    },
  };
  const s = styles[status?.toLowerCase()] ?? styles.expired;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border text-xs font-medium px-3 py-1 ${s.bg} ${s.text} ${s.border}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

// ── Perforation divider ───────────────────────────────────────
function Perforation() {
  return (
    <div className="relative flex items-center" style={{ margin: '0 -1px' }}>
      <div
        className="w-5 h-5 rounded-full shrink-0 bg-main-bg border border-border"
        style={{ marginLeft: '-10px', zIndex: 1 }}
      />
      <div
        className="flex-1 border-t-2 border-dashed border-border"
        style={{ margin: '0 4px' }}
      />
      <div
        className="w-5 h-5 rounded-full shrink-0 bg-main-bg border border-border"
        style={{ marginRight: '-10px', zIndex: 1 }}
      />
    </div>
  );
}

// ── Page skeleton ─────────────────────────────────────────────
function PageSkeleton() {
  return (
    <div className="animate-pulse flex flex-col gap-4">
      <div className="h-44 bg-border rounded-card" />
      <div className="bg-card border border-border rounded-b-card px-5 py-5 flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="h-2.5 bg-border rounded w-16" />
              <div className="h-4 bg-border rounded w-28" />
            </div>
          ))}
        </div>
      </div>
      <div className="h-px bg-border" />
      <div className="flex items-center gap-4 px-5 py-4">
        <div className="w-20 h-20 bg-border rounded-card shrink-0" />
        <div className="flex flex-col gap-2">
          <div className="h-2.5 bg-border rounded w-16" />
          <div className="h-5 bg-border rounded w-24" />
          <div className="h-6 bg-border rounded-full w-16 mt-1" />
        </div>
      </div>
    </div>
  );
}

// ── One full ticket card (identical layout to TicketDetailPage) ──
function GuestTicketCard({ data, ticket, index, total, token }) {
  const isUsed = ticket.status?.toLowerCase() === 'used';
  const isValid = ticket.status?.toLowerCase() === 'valid';
  const isCancelled =
    ticket.status?.toLowerCase() === 'cancelled' ||
    ticket.status?.toLowerCase() === 'expired';
  const gradientIndex = getGradientIndex(data.event_id);
  const ticketAmount = data.unit_price;

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card border border-border rounded-card overflow-hidden shadow-md">
        {/* Banner */}
        <div
          className="relative h-50 overflow-hidden"
          style={{ background: BANNER_GRADIENTS[gradientIndex] }}
        >
          {data.banner_image && (
            <img
              src={data.banner_image}
              alt={data.event_title}
              className="absolute inset-0 w-full h-full object-cover opacity-50"
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.1) 55%, transparent 100%)',
            }}
          />
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <CategoryPill categoryName={data.category_name} />
            <h1 className="text-xl font-bold text-white leading-tight line-clamp-2">
              {data.event_title ?? 'Event'}
            </h1>
          </div>
        </div>

        {/* Meta grid */}
        <div className="px-5 pt-5 pb-4 grid grid-cols-2 gap-x-6 gap-y-4">
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">
              Date
            </p>
            <p className="text-base font-semibold text-primary">
              {data.event_start_date
                ? formatShortDate(data.event_start_date)
                : '—'}
            </p>
            {data.event_start_date && (
              <p className="text-sm text-secondary mt-0.5">
                {formatTime(data.event_start_date)}
              </p>
            )}
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">
              Venue
            </p>
            <p className="text-base font-semibold text-primary line-clamp-2">
              {data.event_location ?? '—'}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">
              Ticket type
            </p>
            <p className="text-base font-semibold text-primary">
              {data.ticket_type ?? 'General Admission'}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">
              Ticket Amount
            </p>
            <p className="text-base font-semibold text-primary">
              {Number(ticketAmount) === 0
                ? 'FREE'
                : formatCurrency(ticketAmount)}
            </p>
          </div>
          <div>
            {ticket.attendee_name || data.guest_name ? (
              <>
                <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">
                  Holder
                </p>
                <p className="text-base font-semibold text-primary truncate">
                  {ticket.attendee_name || data.guest_name}
                </p>
              </>
            ) : null}
          </div>
        </div>

        <Perforation />

        {/* QR stub */}
        <div className="px-5 py-4 flex items-center gap-4">
          <QRCodeDisplay
            url={ticket.qr_code_url}
            size={80}
            disabled={isUsed || isCancelled}
          />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">
              Ticket ID
            </p>
            <p className="text-base font-semibold text-primary tracking-wide">
              {ticket.ticket_number}
            </p>
            <div className="mt-2">
              <StatusPill status={ticket.status} />
            </div>
            {data.checkin_mode === 'multi_day' && (
              <p className="text-xs text-muted mt-1">
                {ticket.days_used ?? 0}/{ticket.total_days} days used
              </p>
            )}
            {total > 1 && (
              <p className="text-xs text-muted mt-1">
                Ticket {index + 1} of {total}
              </p>
            )}
          </div>
        </div>
      </div>

      {(isValid || isUsed) && (
        <GuestDownloadButtons token={token} ticketId={ticket.id} />
      )}

      <p className="text-center text-xs text-muted pb-2">
        Ticket ID: {ticket.ticket_number} · Issued via Ticketer
      </p>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────
export default function GuestTicketsPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toastSuccess = useUiStore((s) => s.toastSuccess);

  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    BookingsService.getGuestTickets(token)
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setError(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [token]);

  function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      navigator
        .share({ title: data?.event_title ?? 'My Ticket', url })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(url).then(() => {
        toastSuccess('Ticket link copied to clipboard!');
      });
    }
  }

  if (error && !loading) {
    return (
      <div className="min-h-screen bg-main-bg flex flex-col items-center justify-center gap-5 px-6 text-center">
        <div className="w-14 h-14 rounded-card bg-error/10 border border-error/20 flex items-center justify-center">
          <AlertCircle size={26} className="text-error" strokeWidth={1.5} />
        </div>
        <div>
          <p className="font-bold text-primary text-lg">Ticket not found</p>
          <p className="text-sm text-secondary mt-1">
            This ticket link doesn't exist or is no longer valid.
          </p>
        </div>
        <Link
          to="/events"
          className="flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-hover transition-colors"
        >
          <ArrowLeft size={15} strokeWidth={2.5} /> Browse events
        </Link>
      </div>
    );
  }

  const tickets = data?.tickets ?? [];
  const isPaid = data?.payment_status === 'paid';

  return (
    <div className="flex flex-col min-h-screen bg-main-bg">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 max-w-lg mx-auto w-full px-6 py-8">
        {/* Back + Share header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() =>
              window.history.length > 1 ? navigate(-1) : navigate('/events')
            }
            className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary transition-colors"
          >
            <ArrowLeft size={16} strokeWidth={2.5} />
            Back
          </button>
          {!loading && data && (
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 h-9 px-3 border border-border rounded-btn text-xs font-semibold text-secondary hover:text-primary hover:border-accent/40 transition-colors"
            >
              <Share2 size={14} strokeWidth={2} />
              Share
            </button>
          )}
        </div>

        {loading ? (
          <PageSkeleton />
        ) : data ? (
          <div className="flex flex-col gap-8">
            {!isPaid && (
              <div className="p-4 bg-warning/10 border border-warning/20 rounded-card text-sm text-secondary">
                Payment for this booking hasn't been confirmed yet. Refresh in a
                minute, your tickets appear here once it clears.
              </div>
            )}

            {tickets.map((ticket, i) => (
              <GuestTicketCard
                key={ticket.id}
                data={data}
                ticket={ticket}
                index={i}
                total={tickets.length}
                token={token}
              />
            ))}

            {/* Action buttons */}
            <div className="flex items-center gap-3">
              <Link
                to={`/events/${data.event_slug ?? data.event_id}`}
                className="flex-1 flex items-center justify-center gap-2 h-11 border border-border rounded-btn text-sm font-semibold text-secondary hover:text-primary hover:border-accent/40 transition-colors"
              >
                View event
                <ExternalLink size={14} strokeWidth={2} />
              </Link>
              <Link
                to="/events"
                className="flex-1 flex items-center justify-center gap-2 h-11 bg-accent-text text-accent border border-accent-border rounded-btn text-sm font-semibold hover:bg-accent hover:text-white transition-colors duration-150"
              >
                Browse events
              </Link>
            </div>

            <p className="text-center text-xs text-muted -mt-4">
              Keep this page's link. It's how you get back to your tickets. We
              also emailed it to {data.guest_email}.
            </p>
          </div>
        ) : null}
      </main>

      <Footer variant="minimal" />
    </div>
  );
}
