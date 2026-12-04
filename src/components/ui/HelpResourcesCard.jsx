import { Link } from 'react-router-dom';
import {
  LifeBuoy,
  Ticket,
  Wallet,
  CalendarDays,
  MessageCircle,
  ArrowUpRight,
} from 'lucide-react';
import { VARIANTS, SIZES, HELP_RESOURCES } from '../../config/constants';

// ─── Help resources ──────────────────────────────────────────────────────────
// Each `to` is an existing route. There is no dedicated help centre yet, so:
//  - Buying tickets / Organizer assistance → /how-it-works (its FAQ and
//    organiser sections).
//  - Payments & refunds → /refund-policy.
// INTEGRATION POINT: HowItWorksPage sections have no anchor ids yet. Once they
// do, point these at the exact section, e.g. '/how-it-works#faqs'.

// Usage:
//   <HelpResourcesCard supportHref="https://wa.me/234..." />
//
// `supportHref` is the official support channel (WhatsApp link from the
// Contact page config). If it is missing, the "Chat with support" button is
// not rendered rather than pointing somewhere invented.
export default function HelpResourcesCard({
  resources = HELP_RESOURCES,
  supportHref = '',
  className = '',
}) {
  return (
    <section
      aria-labelledby="help-resources-title"
      className={`bg-card border border-border rounded-2xl p-6 flex flex-col gap-5 ${className}`}
    >
      {/* Header */}
      <header className="flex items-center gap-3">
        <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-text text-accent shrink-0">
          <LifeBuoy size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3
            id="help-resources-title"
            className="text-base font-black text-primary tracking-tight"
          >
            Need a little help?
          </h3>
          <p className="text-sm text-secondary">
            We&apos;re here to make things easier.
          </p>
        </div>
      </header>

      <hr className="border-border" />

      {/* Resources */}
      <div>
        <h4 className="text-xs font-semibold text-muted uppercase tracking-widest mb-3">
          Explore our help resources
        </h4>
        <ul className="flex flex-col gap-1">
          {resources.map(({ icon: Icon, title, description, to }) => (
            <li key={title}>
              <Link
                to={to}
                className="group flex items-center gap-3 -mx-2 px-2 py-2.5 rounded-xl hover:bg-main-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors duration-180"
              >
                <span className="flex items-center justify-center w-9 h-9 shrink-0 text-accent">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-primary">
                    {title}
                  </span>
                  <span className="block text-xs text-secondary">
                    {description}
                  </span>
                </span>
                <ArrowUpRight
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 text-muted group-hover:text-accent transition-colors duration-180"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {supportHref && (
        <>
          <hr className="border-border" />

          {/* Support contact — inset, pushed to the bottom of the card */}
          <div className="mt-auto bg-main-bg border border-border rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <span className="flex items-center justify-center w-9 h-9 shrink-0 text-accent">
                <MessageCircle size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-primary">
                  Still need help?
                </h4>
                <p className="text-xs text-secondary leading-relaxed mt-0.5">
                  Talk directly to our support team and we&apos;ll be happy to
                  assist.
                </p>
              </div>
            </div>

            <a
              href={supportHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex w-full items-center justify-center whitespace-nowrap font-semibold tracking-wide border select-none transition-all duration-180 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[.97] ${VARIANTS.primary} ${SIZES.md}`}
            >
              Chat with support
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </>
      )}
    </section>
  );
}
