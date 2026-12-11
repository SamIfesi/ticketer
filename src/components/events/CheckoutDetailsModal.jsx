// Shown after a ticket type + quantity is picked.
//  - Logged out: choose "Sign in / Create account" or "Continue as guest",
//    then enter buyer name + email.
//  - Everyone: optional name + email to print on each ticket
//    (blank = buyer's details).

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { formatCurrency } from '../../utils/formatCurrency';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CheckoutDetailsModal({
  isOpen,
  onClose,
  ticketType,
  quantity = 1,
  user = null,
  loginState,
  loading = false,
  onSubmit,
}) {
  const isLoggedIn = !!user;
  const [step, setStep] = useState('choose'); // choose | form
  const [buyer, setBuyer] = useState({ name: '', email: '' });
  const [attendees, setAttendees] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    setStep(isLoggedIn ? 'form' : 'choose');
    setBuyer({ name: '', email: '' });
    setAttendees(
      Array.from({ length: quantity }, () => ({ name: '', email: '' }))
    );
    setErrors({});
  }, [isOpen, quantity, isLoggedIn]);

  function setAttendee(i, field, value) {
    setAttendees((list) =>
      list.map((a, idx) => (idx === i ? { ...a, [field]: value } : a))
    );
  }

  function handleSubmit() {
    const e = {};
    if (!isLoggedIn) {
      if (buyer.name.trim().length < 2) e.buyerName = 'Enter your full name.';
      if (!EMAIL_RE.test(buyer.email.trim()))
        e.buyerEmail = 'Enter a valid email.';
    }
    attendees.forEach((a, i) => {
      const n = a.name.trim();
      const m = a.email.trim();
      if (n && n.length < 2) e[`n${i}`] = 'Name is too short.';
      if (m && !EMAIL_RE.test(m)) e[`m${i}`] = 'Enter a valid email.';
    });
    setErrors(e);
    if (Object.keys(e).length) return;

    onSubmit({
      guest: isLoggedIn
        ? null
        : { name: buyer.name.trim(), email: buyer.email.trim().toLowerCase() },
      attendees: attendees.map((a) => ({
        name: a.name.trim(),
        email: a.email.trim().toLowerCase(),
      })),
    });
  }

  const isFree = Number(ticketType?.price) === 0;
  const total = Number(ticketType?.price ?? 0) * quantity;
  const fallbackName = isLoggedIn ? user.name : buyer.name;
  const fallbackEmail = isLoggedIn ? user.email : buyer.email;

  return (
    <Modal
      isOpen={isOpen}
      onClose={loading ? () => {} : onClose}
      title={
        step === 'choose' ? 'How would you like to continue?' : 'Ticket details'
      }
      footer={
        step === 'form' ? (
          <>
            <Button variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit} loading={loading}>
              {isFree ? 'Get ticket' : `Pay ${formatCurrency(total)}`}
            </Button>
          </>
        ) : null
      }
    >
      {step === 'choose' && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-secondary">
            Create an account to manage all your tickets in one place, or check
            out as a guest. We'll email your tickets either way.
          </p>
          <Link
            to="/login"
            state={loginState}
            className="flex items-center justify-center h-11 rounded-btn bg-accent hover:bg-accent-hover text-white text-sm font-semibold transition-colors"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            state={loginState}
            className="flex items-center justify-center h-11 rounded-btn border border-border text-primary text-sm font-semibold hover:border-accent/40 transition-colors"
          >
            Create account
          </Link>
          <button
            type="button"
            onClick={() => setStep('form')}
            className="h-11 text-sm font-semibold text-accent hover:text-accent-hover transition-colors"
          >
            Continue as guest →
          </button>
        </div>
      )}

      {step === 'form' && (
        <div className="flex flex-col gap-5">
          {!isLoggedIn && (
            <div className="flex flex-col gap-3">
              <p className="text-xs font-bold text-muted uppercase tracking-widest">
                Your details (receipt + tickets sent here)
              </p>
              <Input
                label="Full name"
                placeholder="Ada Okafor"
                value={buyer.name}
                onChange={(e) =>
                  setBuyer((b) => ({ ...b, name: e.target.value }))
                }
                error={errors.buyerName}
              />
              <Input
                label="Email address"
                type="email"
                placeholder="you@example.com"
                value={buyer.email}
                onChange={(e) =>
                  setBuyer((b) => ({ ...b, email: e.target.value }))
                }
                error={errors.buyerEmail}
              />
            </div>
          )}

          <div className="flex flex-col gap-4">
            <p className="text-xs font-bold text-muted uppercase tracking-widest">
              Name on ticket{quantity > 1 ? 's' : ''} (optional)
            </p>
            {attendees.map((a, i) => (
              <div key={i} className="flex flex-col gap-3">
                {quantity > 1 && (
                  <p className="text-sm font-semibold text-primary">
                    Ticket {i + 1}
                  </p>
                )}
                <Input
                  label="Name"
                  placeholder={fallbackName || 'Same as buyer'}
                  value={a.name}
                  onChange={(e) => setAttendee(i, 'name', e.target.value)}
                  error={errors[`n${i}`]}
                />
                <Input
                  label="Email (gets the event reminder)"
                  type="email"
                  placeholder={fallbackEmail || 'Same as buyer'}
                  value={a.email}
                  onChange={(e) => setAttendee(i, 'email', e.target.value)}
                  error={errors[`m${i}`]}
                />
              </div>
            ))}
            <p className="text-xs text-muted">
              Leave blank to use the buyer's details.
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
}
