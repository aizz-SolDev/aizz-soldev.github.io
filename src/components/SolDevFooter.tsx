import { ArrowUpRight, Heart, Mail } from 'lucide-react';
import { useState } from 'react';
import { CONTACT_EMAIL, GITHUB_PROFILE_URL, SITE_COPY } from '../data/soldevData';
import { Locale } from '../types/soldev';

interface SolDevFooterProps {
  locale: Locale;
  onContactClick: () => void;
}

export function SolDevFooter({ locale, onContactClick }: SolDevFooterProps) {
  const [showToast, setShowToast] = useState(false);
  const copy = SITE_COPY[locale].footer;

  const triggerSupport = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3200);
  };

  return (
    <footer className="bg-[#06060a] py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="rounded-2xl border border-white/10 bg-[#0d0e14] p-8 sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div className="max-w-xl">
            <h2
              className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {copy.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-400">{copy.subheading}</p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3 lg:mt-0 shrink-0">
            <button
              type="button"
              onClick={triggerSupport}
              className="inline-flex items-center gap-2 rounded-lg border border-white/14 bg-white/[0.03] px-4 py-3 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Heart className="h-4 w-4 text-zinc-400" />
              {copy.supportBtn}
            </button>

            <button
              type="button"
              onClick={onContactClick}
              className="inline-flex items-center gap-2 rounded-lg border border-white/14 bg-white/[0.03] px-4 py-3 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Mail className="h-4 w-4 text-zinc-400" />
              {copy.contactBtn}
            </button>

            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#3b82f6] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#2563eb] whitespace-nowrap shrink-0"
            >
              {copy.githubBtn}
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {showToast && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-[#3b82f6]/30 bg-[#0d0e14] px-4 py-3 text-xs font-medium text-zinc-200"
          >
            {copy.supportToast}
          </div>
        )}

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/8 pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <div>
            © {new Date().getFullYear()} Aizz SolDev · {copy.copyright}
          </div>
          <a href={`mailto:${CONTACT_EMAIL}`} className="transition-colors hover:text-zinc-200">
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </footer>
  );
}
