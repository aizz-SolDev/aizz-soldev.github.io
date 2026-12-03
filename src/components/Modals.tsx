import { Check, Copy, Mail, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ContactModalProps {
  open: boolean;
  email: string;
  fullName: string;
  onClose: () => void;
}

export function ContactModal({ open, email, fullName, onClose }: ContactModalProps) {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const mailtoHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
    subject || `Project Inquiry for ${fullName}`
  )}&body=${encodeURIComponent(
    `${name ? `From: ${name}\n\n` : ''}${message || 'Hi, I would love to collaborate on a tool or project.'}`
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Contact"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-white/14 bg-[#0d0e14] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-semibold text-white">Contact {fullName}</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Send a message or copy the direct email address below.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#06060a] px-4 py-3">
          <div className="flex items-center gap-2.5 truncate text-sm text-zinc-200">
            <Mail className="h-4 w-4 shrink-0 text-[#3b82f6]" />
            <span className="truncate">{email}</span>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/5 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            window.location.href = mailtoHref;
          }}
        >
          <div>
            <label className="block text-xs font-medium text-zinc-400">Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dio"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#06060a] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#3b82f6] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Windows Utility / Web Collaboration"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#06060a] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#3b82f6] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400">Message</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share what you're building or feedback on Aizz SolDev tools..."
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#06060a] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#3b82f6] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 px-4 py-2.5 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#3b82f6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563eb] cursor-pointer"
            >
              Open Email Draft
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
