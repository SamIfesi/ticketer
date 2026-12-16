import { useState } from 'react';
import {
  Download,
  Loader2,
  ChevronDown,
  ChevronUp,
  FileText,
  ImageIcon,
} from 'lucide-react';
import { downloadGuestTicket } from '../../services/guestDownload.service';
import { useUiStore } from '../../store/uiStore';

export default function GuestDownloadButtons({ token, ticketId }) {
  const toastError = useUiStore((s) => s.toastError);
  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, setBusy] = useState(null); // 'pdf' | 'png' | null

  async function handle(format) {
    if (busy) return;
    setMenuOpen(false);
    setBusy(format);
    try {
      await downloadGuestTicket(token, ticketId, format);
    } catch {
      toastError('Could not download your ticket. Please try again.');
    } finally {
      setBusy(null);
    }
  }

  const label =
    busy === 'pdf'
      ? 'Downloading PDF…'
      : busy === 'png'
        ? 'Downloading image…'
        : 'Download ticket';

  return (
    <div className="relative w-full">
      <div className="flex rounded-btn overflow-hidden border border-accent h-11 text-sm">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          disabled={!!busy}
          className="flex-1 flex items-center justify-center gap-2 px-4 bg-accent hover:bg-accent-hover text-white font-semibold transition-colors duration-150 disabled:opacity-60 touch-manipulation"
        >
          {busy ? (
            <Loader2 size={15} className="animate-spin shrink-0" />
          ) : (
            <Download size={15} className="shrink-0" strokeWidth={2.5} />
          )}
          <span>{label}</span>
        </button>
        <div className="w-px bg-white/20 self-stretch" />
        <button
          onClick={() => setMenuOpen((v) => !v)}
          disabled={!!busy}
          className="w-11 flex items-center justify-center bg-accent hover:bg-accent-hover text-white transition-colors duration-150 disabled:opacity-60 touch-manipulation"
          aria-label="Choose download format"
        >
          {menuOpen ? (
            <ChevronUp size={15} strokeWidth={2.5} />
          ) : (
            <ChevronDown size={15} strokeWidth={2.5} />
          )}
        </button>
      </div>

      {menuOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute top-full left-0 right-0 mt-1 z-20 bg-card border border-border rounded-card shadow-lg overflow-hidden">
            <button
              onClick={() => handle('pdf')}
              className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-main-bg transition-colors duration-150 touch-manipulation text-left"
            >
              <div className="w-9 h-9 rounded-btn bg-error/10 flex items-center justify-center shrink-0">
                <FileText size={16} className="text-error" strokeWidth={1.75} />
              </div>
              <div>
                <p className="text-sm font-semibold text-primary">
                  Save ticket as PDF
                </p>
                <p className="text-xs text-muted mt-0.5">
                  Vector quality · Best for printing
                </p>
              </div>
            </button>
            <div className="border-t border-border" />
            <button
              onClick={() => handle('png')}
              className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-main-bg transition-colors duration-150 touch-manipulation text-left"
            >
              <div className="w-9 h-9 rounded-btn bg-accent-text flex items-center justify-center shrink-0">
                <ImageIcon
                  size={16}
                  className="text-accent"
                  strokeWidth={1.75}
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-primary">
                  Save ticket as image
                </p>
                <p className="text-xs text-muted mt-0.5">Best for sharing</p>
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
