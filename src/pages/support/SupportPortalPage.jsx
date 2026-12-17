// support.ticketer.com.ng — the help centre / contact portal.
// On that host it adds a slim strip with ways back to the root site and the
// app, then renders the existing contact page. Anywhere else (local dev) it
// is just the contact page.

import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import ContactPage from '../public/ContactPage';
import { CURRENT_SITE, siteUrl } from '../../utils/siteGuard';
import { SITES } from '../../config/constants';

export default function SupportPortalPage() {
  if (CURRENT_SITE !== SITES.SUPPORT) return <ContactPage />;

  return (
    <>
      <div className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-10 flex items-center justify-between text-xs font-medium">
          <a
            href={siteUrl(SITES.ROOT, '/home')}
            className="flex items-center gap-1.5 text-secondary hover:text-primary transition-colors"
          >
            <ArrowLeft size={13} strokeWidth={2.5} />
            Back to Ticketer
          </a>
          <a
            href={siteUrl(SITES.APP, '/')}
            className="flex items-center gap-1 text-accent hover:text-accent-hover transition-colors"
          >
            Open the app
            <ArrowUpRight size={13} strokeWidth={2.5} />
          </a>
        </div>
      </div>
      <ContactPage />
    </>
  );
}
