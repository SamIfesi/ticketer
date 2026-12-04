import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageSquare,
  User,
  Send,
  Sparkles,
  CircleHelp,
  ArrowRight,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import Footer from '../../components/layout/Footer';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import HelpResourcesCard from '../../components/ui/HelpResourcesCard';
import { useUiStore } from '../../store/uiStore';
import {
  InstagramIcon,
  LinkedInIcon,
  WhatsAppIcon,
} from '../../components/ui/SocialIcons';

const CONTACT = {
  supportEmail: 'support@ticketer.com.ng',
  // phone: '+234 800 000 0000',
  // address: 'Nsukka, Enugu State, Nigeria',
  hours: 'Mon – Fri, 9:00am – 5:00pm (WAT)',
  responseTime: 'We usually reply within 24 hours.',
  // WhatsApp number in international format: no "+", no spaces, no leading 0.
  // (08076260047 -> 2348076260047). Only the icon is shown, never the number.
  whatsapp: '2348076260047',
  whatsappMessage: 'Hello Ticketer, I need some help.',
  socials: [
    // { label: 'X (Twitter)', href: 'https://x.com/ticketer' },
    {
      label: 'Instagram',
      href: 'https://instagram.com/ticketer',
      icon: InstagramIcon,
    },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/company/ticketerwave',
      icon: LinkedInIcon,
    },
  ],
};

const WHATSAPP_HREF = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(CONTACT.whatsappMessage)}`;

// Social links + WhatsApp chat, shown as icon-only buttons.
const SOCIALS = [
  ...CONTACT.socials,
  {
    label: 'Chat on WhatsApp',
    href: WHATSAPP_HREF,
    icon: WhatsAppIcon,
  },
];

const DETAILS = [
  {
    icon: Mail,
    label: 'Email',
    value: CONTACT.supportEmail,
    href: `mailto:${CONTACT.supportEmail}`,
  },
  // {
  //   icon: Phone,
  //   label: 'Phone',
  //   value: CONTACT.phone,
  //   href: `tel:${CONTACT.phone.replace(/\s+/g, '')}`,
  // },
  // { icon: MapPin, label: 'Location', value: CONTACT.address },
  { icon: Clock, label: 'Support hours', value: CONTACT.hours },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toastSuccess = useUiStore((state) => state.toastSuccess);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});

  function validate() {
    const next = {};
    if (name.trim().length < 2) next.name = 'Please enter your name.';
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email.';
    if (message.trim().length < 10)
      next.message = 'Please write at least 10 characters.';
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const body = `${message.trim()}\n\n— ${name.trim()} (${email.trim()})`;
    const href =
      `mailto:${CONTACT.supportEmail}` +
      `?subject=${encodeURIComponent(subject.trim() || 'Message from Ticketer contact page')}` +
      `&body=${encodeURIComponent(body)}`;

    window.location.href = href;
    toastSuccess('Opening your email app to send your message.');
  }

  return (
    <div className="flex flex-col min-h-screen bg-main-bg">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1">
        <section className="relative overflow-hidden bg-main-bg pt-16 pb-12 px-6">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-accent/5 blur-3xl" />
          </div>

          <div className="relative max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent-text border border-accent-border rounded-full mb-6">
              <Sparkles size={13} className="text-accent" />
              <span className="text-xs font-semibold text-accent">
                Contact Us
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-black text-primary tracking-tight leading-[1.05] mb-6">
              We'd love to hear from you
            </h1>

            <p className="text-base sm:text-lg text-secondary leading-relaxed max-w-2xl mx-auto">
              Questions about an event, a payment, or becoming an organiser?
              Send us a message and our team will get back to you.
            </p>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-6 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            <div className="lg:col-span-3 flex flex-col gap-6">
              {/* ── Form ── */}
              <form
                onSubmit={handleSubmit}
                noValidate
                className="lg:col-span-3 bg-card border border-border rounded-2xl p-6 sm:p-8 flex flex-col gap-5"
              >
                <div>
                  <h2 className="text-xl font-black text-primary tracking-tight">
                    Send us a message
                  </h2>
                  <p className="text-sm text-secondary mt-1">
                    {CONTACT.responseTime}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Input
                    label="Full name"
                    id="contact-name"
                    type="text"
                    placeholder="John Doe"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    error={errors.name}
                    icon={<User size={17} />}
                  />
                  <Input
                    label="Email"
                    id="contact-email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={errors.email}
                    icon={<Mail size={17} />}
                  />
                </div>

                <Input
                  label="Subject (optional)"
                  id="contact-subject"
                  type="text"
                  placeholder="How can we help?"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  icon={<MessageSquare size={17} />}
                />

                <Input
                  label="Message"
                  id="contact-message"
                  as="textarea"
                  rows={6}
                  placeholder="Tell us a bit more..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  error={errors.message}
                />

                <Button
                  type="submit"
                  size="lg"
                  iconRight={<Send size={16} />}
                  className="w-full"
                >
                  Send message
                </Button>
              </form>

              <div className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-3 items-center justify-center text-center">
                <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-text text-accent shrink-0">
                  <CircleHelp size={20} />
                </span>
                <div>
                  <h3 className="text-base font-black text-primary tracking-tight">
                    Want to know how Ticketer works or have any questions?
                  </h3>
                  <p className="text-sm text-secondary mt-1">
                    Learn how buying and selling tickets works, and find answers
                    to common questions.
                  </p>
                </div>
                <Link
                  to="/how-it-works"
                  className="inline-flex w-full items-center justify-center gap-2 px-5 h-12 rounded-card bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors duration-180"
                >
                  See how it works
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            {/* ── Details ── */}
            <aside className="lg:col-span-2 flex flex-col gap-6">
              <div className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-5">
                {DETAILS.map(({ icon: Icon, label, value, href }) => (
                  <div key={label} className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-text text-accent shrink-0">
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-muted uppercase tracking-widest">
                        {label}
                      </p>
                      {href ? (
                        <a
                          href={href}
                          className="text-sm font-medium text-primary hover:text-accent wrap-break-words transition-colors duration-180"
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="text-sm font-medium text-primary">
                          {value}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-card border border-border rounded-2xl p-6">
                <p className="text-xs font-semibold text-muted uppercase tracking-widest mb-4">
                  Connect with us
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {SOCIALS.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className="flex items-center justify-center w-10 h-10 rounded-xl border border-border text-secondary hover:text-accent hover:border-accent transition-colors duration-180"
                    >
                      <Icon className="w-5 h-5" />
                    </a>
                  ))}
                </div>
              </div>

              <HelpResourcesCard
                supportHref={WHATSAPP_HREF}
                className="flex-1"
              />
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
