import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Ticket,
  ShieldCheck,
  Zap,
  Heart,
  Users,
  TrendingUp,
  ArrowRight,
  Target,
  Eye,
  Lightbulb,
  Scale,
  BadgeCheck,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import { useAuthStore } from '../../store/authStore';

const HIGHLIGHTS = [
  { label: 'Introductory fee per ticket', value: '1.5%' },
  { label: 'Maximum fee per ticket', value: '₦1,500' },
  { label: 'Ticket prices supported', value: '₦0 – ₦200k' },
  { label: 'QR check-in scanner', value: 'Built in' },
];

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Trust & Integrity',
    desc: 'We build trust through honesty, transparency, and accountability. Every payment runs through Paystack and every ticket carries a unique QR code.',
    color: '#2563eb',
  },
  {
    icon: Zap,
    title: 'Simplicity',
    desc: "We make complex processes feel effortless. Creating an event or buying a ticket shouldn't take a manual.",
    color: '#f59e0b',
  },
  {
    icon: Heart,
    title: 'Customer-Centricity',
    desc: 'We put our users at the heart of every decision, from how a flow is designed to how quickly we respond when you need help.',
    color: '#ef4444',
  },
  {
    icon: Lightbulb,
    title: 'Innovation',
    desc: 'We continuously find better ways to connect people with experiences, like check-in scanning built right into the organiser dashboard.',
    color: '#8b5cf6',
  },
  {
    icon: Users,
    title: 'Accessibility & Inclusion',
    desc: 'Great experiences should be easier for everyone to discover and access, whether you run a campus meetup or a citywide festival.',
    color: '#10b981',
  },
  {
    icon: Scale,
    title: 'Accountability',
    desc: 'We take responsibility for our actions, our technology, and the experiences we help create.',
    color: '#0ea5e9',
  },
];

export default function AboutPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const token = useAuthStore((state) => state.token);
  const isLoggedIn = Boolean(token);

  return (
    <div className="flex flex-col min-h-screen bg-main-bg">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-main-bg pt-16 pb-16 px-6">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-accent/5 blur-3xl" />
            <div className="absolute top-1/2 -left-24 w-64 h-64 rounded-full bg-accent/5 blur-2xl" />
          </div>

          <div className="relative max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent-text border border-accent-border rounded-full mb-6">
              <Sparkles size={13} className="text-accent" />
              <span className="text-xs font-semibold text-accent">
                About Ticketer
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-black text-primary tracking-tight leading-[1.05] mb-6">
              Helping Nigeria's best events find their crowd
            </h1>

            <p className="text-base sm:text-lg text-secondary leading-relaxed max-w-2xl mx-auto">
              Ticketer is an event management and ticketing platform for organisers and
              attendees. Organisers sell tickets, track attendees and revenue,
              and verify tickets at the gate. Attendees discover events, pay
              securely, and keep a record of every ticket they own.
            </p>
          </div>
        </section>

        <section className="border-y border-border bg-card">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-0 sm:divide-x divide-border">
              {HIGHLIGHTS.map((s) => (
                <div
                  key={s.label}
                  className="flex flex-col items-center gap-1 text-center px-2"
                >
                  <span className="text-2xl font-black text-primary tracking-tight">
                    {s.value}
                  </span>
                  <span className="text-xs text-secondary font-medium">
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
            <div>
              <p className="text-xs font-semibold text-accent uppercase tracking-widest mb-2">
                Our story
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-primary tracking-tight mb-4">
                Why we built Ticketer
              </h2>
            </div>
            <div className="flex flex-col gap-4 text-sm text-secondary leading-relaxed">
              <p>
                Ticketer started with a problem our founder lived through. As
                Faculty President of Biological Sciences at the University of
                Nigeria, Nsukka (2023/2024 session), he organised a faculty
                dinner night and relied on a committee to sell tickets and help
                run the event.
              </p>
              <p>
                There was no reliable record of how many tickets were sold, how
                much money came in, or who was actually coming. The event made
                less profit than it should have. Many campus and community
                events in Nigeria still run this way, on committees, manual
                lists, and trust.
              </p>
              <p>
                So he built the fix: one platform that tracks every detail.
                Organisers get secure payment, a searchable attendee list,
                financial records, and a built-in QR scanner that stops fake
                tickets at the gate. Attendees get a real ticket the moment
                they pay, plus a record of every purchase and what they have
                spent.
              </p>
              <p>
                We're starting at the University of Nigeria, Nsukka and the
                events around it, working with partners like AfriLED
                Foundation, and growing from there to campuses and communities
                across Nigeria.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-card border-y border-border py-16">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-12">
              <p className="text-xs font-semibold text-accent uppercase tracking-widest mb-2">
                What we do
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
                One platform, two sides of the same event
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-main-bg border border-border rounded-card p-6">
                <div className="w-11 h-11 rounded-card bg-accent-text border border-accent-border flex items-center justify-center mb-4">
                  <Ticket size={20} className="text-accent" strokeWidth={1.75} />
                </div>
                <h3 className="font-bold text-primary mb-2">For attendees</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  Discover and browse events, pay securely with Paystack, and
                  get a QR-coded ticket instantly. Your bookings, tickets, and
                  transaction history live in one place, so you always know
                  what you've bought and what you've spent.
                </p>
              </div>
              <div className="bg-main-bg border border-border rounded-card p-6">
                <div className="w-11 h-11 rounded-card bg-accent-text border border-accent-border flex items-center justify-center mb-4">
                  <TrendingUp
                    size={20}
                    className="text-accent"
                    strokeWidth={1.75}
                  />
                </div>
                <h3 className="font-bold text-primary mb-2">For organisers</h3>
                <p className="text-sm text-secondary leading-relaxed">
                  Create events with a guided flow, set your own ticket prices,
                  and follow sales and revenue on one dashboard. Scan
                  attendees in at the gate, including multi-day events, with no
                  separate app or device.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold text-accent uppercase tracking-widest mb-2">
              Where we're going
            </p>
            <h2 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
              Our mission and vision
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-card border border-border rounded-card p-6">
              <div className="w-11 h-11 rounded-card bg-accent-text border border-accent-border flex items-center justify-center mb-4">
                <Target size={20} className="text-accent" strokeWidth={1.75} />
              </div>
              <h3 className="font-bold text-primary mb-2">Our mission</h3>
              <p className="text-sm text-secondary leading-relaxed">
                To simplify event discovery, ticketing, and event management by
                providing a seamless, accessible, and reliable platform that
                empowers event organisers to manage their events effectively,
                while helping people discover and experience events that matter
                to them.
              </p>
            </div>
            <div className="bg-card border border-border rounded-card p-6">
              <div className="w-11 h-11 rounded-card bg-accent-text border border-accent-border flex items-center justify-center mb-4">
                <Eye size={20} className="text-accent" strokeWidth={1.75} />
              </div>
              <h3 className="font-bold text-primary mb-2">Our vision</h3>
              <p className="text-sm text-secondary leading-relaxed">
                To become one of Africa's most trusted event technology
                platforms, transforming how people discover experiences and how
                organisers create, manage, and deliver successful events.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-card border-y border-border py-16">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-12">
              <p className="text-xs font-semibold text-accent uppercase tracking-widest mb-2">
                Core values
              </p>
              <h2 className="text-2xl sm:text-3xl font-black text-primary tracking-tight">
                The principles behind the product
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {VALUES.map(({ icon: Icon, title, desc, color }) => (
                <div
                  key={title}
                  className="flex items-start gap-4 p-5 bg-main-bg border border-border rounded-card hover:border-accent/20 transition-colors duration-150"
                >
                  <div
                    className="w-10 h-10 rounded-btn flex items-center justify-center shrink-0"
                    style={{ background: `${color}18` }}
                  >
                    <Icon size={18} strokeWidth={1.75} style={{ color }} />
                  </div>
                  <div>
                    <p className="font-bold text-primary text-sm mb-1">
                      {title}
                    </p>
                    <p className="text-sm text-secondary leading-relaxed">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-4xl mx-auto px-6 py-16">
          <div className="flex items-start gap-4 p-5 bg-card border border-border rounded-card">
            <div className="w-10 h-10 rounded-btn bg-accent-text flex items-center justify-center shrink-0">
              <BadgeCheck size={18} className="text-accent" strokeWidth={1.75} />
            </div>
            <div>
              <p className="font-bold text-primary text-sm mb-1">
                A registered business
              </p>
              <p className="text-sm text-secondary leading-relaxed">
                Ticketer is operated by{' '}
                <span className="font-semibold text-primary">
                  Ticketer Wave
                </span>
                , a business registered with the Corporate Affairs Commission
                (CAC) of Nigeria under the Companies and Allied Matters Act
                2020. Business Name Registration No. 10016978, registered on
                18 November 2026.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-accent mx-6 lg:mx-auto lg:max-w-6xl rounded-card mb-16 px-6 py-12 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-white/7" />
            <div className="absolute -bottom-16 -left-8 w-48 h-48 rounded-full bg-white/7" />
          </div>
          <div className="relative flex flex-col sm:flex-row items-center justify-between gap-8">
            <div className="text-center sm:text-left">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight mb-3">
                Want to be part of the story?
              </h2>
              <p className="text-sm text-white/80 leading-relaxed max-w-sm">
                Whether you're planning your next event or just want to see
                what's happening near you, Ticketer is ready when you are.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full sm:w-auto">
              <Link
                to="/events"
                className="flex items-center justify-center gap-2 h-12 px-6 bg-white text-accent font-bold text-sm rounded-btn hover:bg-white/90 transition-colors duration-180 active:scale-95 w-full sm:w-auto"
              >
                Browse Events <ArrowRight size={16} strokeWidth={2.5} />
              </Link>
              {!isLoggedIn && (
                <Link
                  to="/register"
                  className="flex items-center justify-center h-12 px-6 border border-white/40 text-white font-semibold text-sm rounded-btn hover:bg-white/10 transition-colors duration-180 w-full sm:w-auto"
                >
                  Create account
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}