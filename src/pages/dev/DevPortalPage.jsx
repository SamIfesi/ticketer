// dev.ticketer.com.ng — developer portal. Dev role only (frontend guard here,
// real enforcement is DevMiddleware on /api/dev/*).

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Terminal, ArrowRight } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import Spinner from '../../components/loaders/Spinner';
import DevService from '../../services/dev.service';

function Tile({ label, value }) {
  return (
    <div className="bg-card border border-border rounded-card p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="text-xl font-black text-primary mt-1">{value ?? '—'}</p>
    </div>
  );
}

function Group({ title, children }) {
  return (
    <section className="mb-8">
      <h2 className="text-base font-bold text-primary mb-3">{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{children}</div>
    </section>
  );
}

export default function DevPortalPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    DevService.getOverview()
      .then((data) => {
        if (!cancelled) setOverview(data);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err?.response?.status === 404
            ? 'Dev access denied for this account or site.'
            : 'Could not load the overview. Try again.'
        );
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const u = overview?.users;
  const b = overview?.bookings;
  const e = overview?.events;

  return (
    <div className="min-h-screen bg-main-bg flex flex-col">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-btn bg-accent-text flex items-center justify-center">
              <Terminal size={18} className="text-accent" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-xl font-black text-primary">
                Developer Portal
              </h1>
              <p className="text-xs text-muted">
                {overview
                  ? `${overview.environment} · PHP ${overview.php_version} · ${overview.server_time} UTC`
                  : 'Internal tools'}
              </p>
            </div>
          </div>
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover transition-colors"
          >
            Admin dashboard <ArrowRight size={13} strokeWidth={2.5} />
          </Link>
        </div>

        {error && <p className="text-sm text-error">{error}</p>}

        {!overview && !error && (
          <div className="py-16 flex justify-center">
            <Spinner size={28} className="text-accent" />
          </div>
        )}

        {overview && (
          <>
            <Group title="Users">
              <Tile label="Total" value={u?.total_users} />
              <Tile label="Attendees" value={u?.attendees} />
              <Tile label="Organizers" value={u?.organizers} />
              <Tile label="Admins" value={u?.admins} />
              <Tile label="Dev accounts" value={u?.dev_accounts} />
            </Group>

            <Group title="Bookings">
              <Tile label="Total" value={b?.total_bookings} />
              <Tile label="Pending" value={b?.pending} />
              <Tile label="Failed" value={b?.failed} />
              <Tile label="Refunded" value={b?.refunded} />
            </Group>

            <Group title="Events">
              <Tile label="Total" value={e?.total} />
              <Tile label="Published" value={e?.published} />
              <Tile label="Drafts" value={e?.drafts} />
              <Tile label="Cancelled" value={e?.cancelled} />
            </Group>

            <Group title="Table row counts">
              {Object.entries(overview.table_counts ?? {}).map(([k, v]) => (
                <Tile key={k} label={k} value={v} />
              ))}
            </Group>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
