import { Ticket } from 'lucide-react';

function toDate(str) {
  if (!str) return null;
  const d = new Date(String(str).replace(' ', 'T'));
  return Number.isNaN(d.getTime()) ? null : d;
}

function getStatus(left, total) {
  if (total <= 0 || left <= 0) {
    return {
      label: 'Sold out',
      text: 'text-error',
      bar: 'bg-error',
      chip: 'bg-error/10',
    };
  }
  const ratio = left / total;
  if (ratio <= 0.1) {
    return {
      label: 'Almost gone',
      text: 'text-error',
      bar: 'bg-error',
      chip: 'bg-error/10',
    };
  }
  if (ratio <= 0.3) {
    return {
      label: 'Selling fast',
      text: 'text-warning',
      bar: 'bg-warning',
      chip: 'bg-warning/10',
    };
  }
  return {
    label: 'Available',
    text: 'text-success',
    bar: 'bg-success',
    chip: 'bg-success/10',
  };
}

export default function TicketAvailability({ event }) {
  const now = new Date();

  const tiers = (event.ticket_types ?? []).map((tt) => {
    const total = Math.max(0, Number(tt.quantity) || 0);
    const sold = Math.max(0, Number(tt.quantity_sold) || 0);
    const rawLeft = tt.available ?? total - sold;
    const left = Math.max(0, Math.min(total, Number(rawLeft) || 0));
    const salesEnd = toDate(tt.sales_end_at);
    return {
      id: tt.id,
      name: tt.name,
      total,
      sold,
      left,
      salesEnded: !!salesEnd && salesEnd < now,
    };
  });

  // Ticket tiers are what buyers can actually purchase, so they are the
  // source of truth. Fall back to event totals for events with no tiers.
  const total = tiers.length
    ? tiers.reduce((n, t) => n + t.total, 0)
    : Math.max(0, Number(event.total_tickets) || 0);
  const sold = tiers.length
    ? tiers.reduce((n, t) => n + t.sold, 0)
    : Math.max(0, Number(event.tickets_sold) || 0);
  const left = tiers.length
    ? tiers.reduce((n, t) => n + (t.salesEnded ? 0 : t.left), 0)
    : Math.max(0, total - sold);

  if (total <= 0) return null;

  const status = getStatus(left, total);
  const soldPct = Math.min(100, Math.round((sold / total) * 100));

  return (
    <div className="flex items-start gap-3 p-4 bg-card border border-border rounded-card sm:col-span-2">
      <div className="w-9 h-9 rounded-btn bg-accent-text flex items-center justify-center shrink-0">
        <Ticket size={17} className="text-accent" strokeWidth={1.75} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-muted uppercase tracking-wide">
            Tickets
          </p>
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${status.chip} ${status.text}`}
          >
            {status.label}
          </span>
        </div>

        <p className="text-sm font-semibold text-primary mt-1">
          {left > 0 ? (
            <>
              {left.toLocaleString()} of {total.toLocaleString()} tickets left
            </>
          ) : (
            'No tickets left'
          )}
        </p>

        {/* Progress: how much has been claimed */}
        <div
          className="mt-2 h-1.5 w-full rounded-full bg-border overflow-hidden"
          role="progressbar"
          aria-valuenow={soldPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${soldPct}% of tickets sold`}
        >
          <div
            className={`h-full rounded-full ${status.bar} transition-all`}
            style={{ width: `${soldPct}%` }}
          />
        </div>

        <p className="text-xs text-secondary mt-1.5">
          {sold.toLocaleString()} sold · {soldPct}% claimed
          {left > 0 &&
            left / total <= 0.1 &&
            ' · get yours before they run out'}
        </p>

        {/* Per-tier breakdown, only useful when there is more than one tier */}
        {tiers.length > 1 && (
          <ul className="mt-3 pt-3 border-t border-border flex flex-col gap-1.5">
            {tiers.map((t) => {
              let label;
              let tone = 'text-secondary';
              if (t.salesEnded) {
                label = 'Sales ended';
                tone = 'text-muted';
              } else if (t.left <= 0) {
                label = 'Sold out';
                tone = 'text-error';
              } else if (t.total > 0 && t.left / t.total <= 0.1) {
                label = `Only ${t.left.toLocaleString()} left`;
                tone = 'text-error';
              } else {
                label = `${t.left.toLocaleString()} left`;
              }
              return (
                <li
                  key={t.id ?? t.name}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <span className="text-primary font-medium truncate">
                    {t.name}
                  </span>
                  <span className={`shrink-0 font-semibold ${tone}`}>
                    {label}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
