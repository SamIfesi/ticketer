import { useState } from 'react';
import { Download, FileText, ImageIcon, Loader2 } from 'lucide-react';
import { downloadGuestTicket } from '../../services/guestDownload.service';
import { useUiStore } from '../../store/uiStore';

export default function GuestDownloadButtons({ token, ticketId }) {
  const toastError = useUiStore((s) => s.toastError);
  const [busy, setBusy] = useState(null); // 'pdf' | 'png' | null

  async function handle(format) {
    if (busy) return;
    setBusy(format);
    try {
      await downloadGuestTicket(token, ticketId, format);
    } catch {
      toastError('Could not download your ticket. Please try again.');
    } finally {
      setBusy(null);
    }
  }

  const base =
    'flex-1 flex items-center justify-center gap-2 h-10 rounded-btn text-xs font-semibold transition-colors disabled:opacity-60 touch-manipulation';

  return (
    <div className="mt-4 flex gap-2">
      <button
        onClick={() => handle('pdf')}
        disabled={!!busy}
        className={`${base} bg-accent hover:bg-accent-hover text-white`}
      >
        {busy === 'pdf' ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <FileText size={14} strokeWidth={2.25} />
        )}
        Save as PDF
      </button>
      <button
        onClick={() => handle('png')}
        disabled={!!busy}
        className={`${base} border border-border text-primary hover:border-accent/40`}
      >
        {busy === 'png' ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <ImageIcon size={14} strokeWidth={2.25} />
        )}
        Save as image
      </button>
    </div>
  );
}
