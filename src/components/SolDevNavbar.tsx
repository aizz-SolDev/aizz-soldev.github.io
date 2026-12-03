import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { GITHUB_PROFILE_URL, SITE_COPY } from '../data/soldevData';
import { Locale } from '../types/soldev';

interface SolDevNavbarProps {
  locale: Locale;
  cinemaMode: boolean;
}

export function SolDevNavbar({ locale, cinemaMode }: SolDevNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const copy = SITE_COPY[locale].nav;

  return (
    <header
      className={`sticky top-0 z-40 border-b border-white/8 bg-[#06060a]/85 backdrop-blur-md transition-opacity duration-300 ${
        cinemaMode ? 'opacity-30 hover:opacity-100' : 'opacity-100'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3b82f6]"
        >
          Aizz SolDev
        </a>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400">
          <a
            href="#projects"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-white hover:underline hover:underline-offset-8 decoration-[#3b82f6]"
          >
            {copy.projects}
          </a>
          <a
            href="#releases"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-white hover:underline hover:underline-offset-8 decoration-[#3b82f6]"
          >
            {copy.releases}
          </a>
          <a
            href="#philosophy"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-white hover:underline hover:underline-offset-8 decoration-[#3b82f6]"
          >
            {copy.philosophy}
          </a>
          <a
            href={GITHUB_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap shrink-0 py-1 transition-colors duration-150 hover:text-white hover:underline hover:underline-offset-8 decoration-[#3b82f6]"
          >
            {copy.github}
          </a>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#projects"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#3b82f6] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#2563eb] whitespace-nowrap shrink-0"
          >
            {copy.cta}
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-300 hover:bg-white/5 hover:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/8 bg-[#06060a] px-6 py-4">
          <nav className="flex flex-col gap-3">
            <a
              href="#projects"
              onClick={() => setMobileOpen(false)}
              className="py-2 text-sm font-medium text-zinc-300 hover:text-white"
            >
              {copy.projects}
            </a>
            <a
              href="#releases"
              onClick={() => setMobileOpen(false)}
              className="py-2 text-sm font-medium text-zinc-300 hover:text-white"
            >
              {copy.releases}
            </a>
            <a
              href="#philosophy"
              onClick={() => setMobileOpen(false)}
              className="py-2 text-sm font-medium text-zinc-300 hover:text-white"
            >
              {copy.philosophy}
            </a>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="py-2 text-sm font-medium text-zinc-300 hover:text-white"
            >
              {copy.github}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
