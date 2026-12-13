// /guest/tickets/:token — private link a guest gets by email after checkout.

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Loader2,
  Ticket,
  CalendarDays,
  MapPin,
  AlertCircle,
} from 'lucide-react';
import BookingsService from '../../services/bookings.service';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import QRCodeDisplay from '../../components/tickets/QRCodeDisplay';
import GuestDownloadButtons from '../../components/tickets/GuestDownloadButtons';

export default function GuestTicketsPage() {
  const { token } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    BookingsService.getGuestTickets(token)
      .then((d) => !cancelled && setData(d))
      .catch(
        (err) =>
          !cancelled &&
          setError(
            err?.response?.data?.message ?? 'We could not find these tickets.'
          )
      )
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <div className="flex flex-col min-h-screen bg-main-bg">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8">
        {loading && (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-accent" size={28} />
          </div>
        )}

        {!loading && error && (
          <div className="text-center py-16 flex flex-col items-center gap-3">
            <AlertCircle size={36} className="text-error" strokeWidth={1.5} />
            <p className="font-bold text-primary">{error}</p>
            <Link to="/events" className="text-sm font-semibold text-accent">
              Browse events
            </Link>
          </div>
        )}

        {!loading && data && (
          <>
            <h1 className="text-2xl font-black text-primary tracking-tight">
              {data.event_title}
            </h1>
            <div className="mt-2 flex flex-col gap-1 text-sm text-secondary">
              {data.event_start_date && (
                <span className="flex items-center gap-2">
                  <CalendarDays size={14} />
                  {new Date(data.event_start_date).toLocaleString()}
                </span>
              )}
              {data.event_location && (
                <span className="flex items-center gap-2">
                  <MapPin size={14} /> {data.event_location}
                </span>
              )}
              <span className="text-xs text-muted">
                Booking {data.booking_number} · {data.ticket_type}
              </span>
            </div>

            <p className="mt-4 text-xs text-muted">
              Keep this page's link, it's how you get back to your tickets. We
              also emailed it to {data.guest_email}.
            </p>

            {data.payment_status !== 'paid' && (
              <div className="mt-6 p-4 bg-warning/10 border border-warning/20 rounded-card text-sm text-secondary">
                Payment for this booking hasn't been confirmed yet. Refresh in a
                minute, your tickets appear here once it clears.
              </div>
            )}

            <div className="mt-6 flex flex-col gap-4">
              {data.tickets.map((t, i) => (
                <div
                  key={t.id}
                  className="bg-card border border-border rounded-card p-5 flex flex-col sm:flex-row gap-5 items-center"
                >
                  <QRCodeDisplay
                    url={t.qr_code_url}
                    size={160}
                    disabled={!!t.is_used}
                  />
                  <div className="flex-1 w-full min-w-0">
                    <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1">
                      Ticket {i + 1} of {data.tickets.length}
                    </p>
                    <p className="text-lg font-bold text-primary truncate">
                      {t.attendee_name || data.guest_name}
                    </p>
                    <p className="text-xs text-secondary truncate">
                      {t.attendee_email || data.guest_email}
                    </p>
                    <p className="mt-3 flex items-center gap-1.5 text-xs font-mono text-muted">
                      <Ticket size={12} /> {t.ticket_number}
                    </p>
                    {!!t.is_used && (
                      <p className="mt-2 text-xs font-semibold text-warning">
                        Already checked in
                      </p>
                    )}

                    <GuestDownloadButtons token={token} ticketId={t.id} />                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
