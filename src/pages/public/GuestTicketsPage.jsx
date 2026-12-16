// /guest/tickets/:token — the guest's ticket list (same look as My Tickets).
// 1 ticket  → shown already expanded
// 2+ tickets → shown as closed rows; "Details" opens the download page.

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import BookingsService from '../../services/bookings.service';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import ExpandableTicketCard from '../../components/tickets/ExpandableTicketCard';

function TicketSkeleton() {
  return (
    <div className="bg-card border border-border rounded-card overflow-hidden animate-pulse">
      <div className="p-4 flex items-start gap-3">
        <div className="w-11 h-11 rounded-btn bg-border shrink-0" />
        <div className="flex-1 flex flex-col gap-2">
          <div className="h-4 bg-border rounded w-2/3" />
          <div className="h-3 bg-border rounded w-1/3" />
        </div>
        <div className="h-5 bg-border rounded w-14 shrink-0" />
      </div>
    </div>
  );
}

export default function GuestTicketsPage() {
  const { token } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  if (error && !loading) {
    return (
      <div className="min-h-screen bg-main-bg flex flex-col items-center justify-center gap-5 px-6 text-center">
        <div className="w-14 h-14 rounded-card bg-error/10 border border-error/20 flex items-center justify-center">
          <AlertCircle size={26} className="text-error" strokeWidth={1.5} />
        </div>
        <div>
          <p className="font-bold text-primary text-lg">Tickets not found</p>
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

  // Merge booking-level event info into each ticket so the shared card
  // gets the same shape it gets on My Tickets.
  const tickets = (data?.tickets ?? []).map((t) => ({
    ...t,
    event_title: data.event_title,
    ticket_type: data.ticket_type,
    event_start_date: data.event_start_date,
    event_location: data.event_location,
    banner_image: data.banner_image,
    category_name: data.category_name,
    unit_price: data.unit_price,
    checkin_mode: data.checkin_mode,
    attendee_name: t.attendee_name || data.guest_name,
  }));

  const isPaid = data?.payment_status === 'paid';
  const single = tickets.length === 1;

  return (
    <div className="flex flex-col min-h-screen bg-main-bg">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
            Your Tickets
          </h1>
          <p className="text-sm text-secondary mt-1">
            {data
              ? `Booking ${data.booking_number} · ${single ? 'Open Details to download your ticket.' : 'Tap a ticket to expand it, then open Details to download.'}`
              : 'Your QR-coded entry passes, ready to scan at the gate.'}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[0, 1].map((i) => (
              <TicketSkeleton key={i} />
            ))}
          </div>
        ) : data ? (
          <>
            {!isPaid && (
              <div className="mb-6 p-4 bg-warning/10 border border-warning/20 rounded-card text-sm text-secondary">
                Payment for this booking hasn't been confirmed yet. Refresh in a
                minute, your tickets appear here once it clears.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              {tickets.map((ticket) => (
                <ExpandableTicketCard
                  key={ticket.id}
                  ticket={ticket}
                  defaultExpanded={single}
                  detailsTo={`/guest/tickets/${token}/${ticket.id}`}
                />
              ))}
            </div>

            <p className="text-center text-xs text-muted mt-8">
              Keep this page's link. It's how you get back to your tickets. We
              also emailed it to {data.guest_email}.
            </p>
          </>
        ) : null}
      </main>

      <Footer variant="minimal" />
    </div>
  );
}
