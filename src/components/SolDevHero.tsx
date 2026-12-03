import { ArrowDown, ArrowUpRight, Clapperboard, Smartphone, Usb, Wifi } from 'lucide-react';
import { useState } from 'react';
import { GITHUB_PROFILE_URL, SITE_COPY } from '../data/soldevData';
import { Locale, ReleaseInfo } from '../types/soldev';

interface SolDevHeroProps {
  locale: Locale;
  onChangeLocale: (locale: Locale) => void;
  cinemaMode: boolean;
  onToggleCinema: () => void;
  linkAsdRelease?: ReleaseInfo;
  onOpenLinkAsd: () => void;
}

export function SolDevHero({
  locale,
  onChangeLocale,
  cinemaMode,
  onToggleCinema,
  linkAsdRelease,
  onOpenLinkAsd,
}: SolDevHeroProps) {
  const [stageMode, setStageMode] = useState<'usb' | 'wifi'>('usb');
  const copy = SITE_COPY[locale];

  return (
    <section id="top" className="relative border-b border-white/8 pt-14 pb-16 lg:pt-20 lg:pb-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Column: Editorial Hierarchy */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="mb-6 text-sm font-medium text-zinc-400">
                {copy.hero.kicker}
              </div>

              <h1
                className="font-display text-5xl font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl leading-[1.04]"
                style={{ textWrap: 'balance' }}
              >
                {copy.hero.headlineTop}{' '}
                <span className="text-[#3b82f6]">{copy.hero.headlineEmphasis}</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                {copy.hero.bio}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#3b82f6] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#2563eb] whitespace-nowrap shrink-0"
                >
                  {copy.hero.primaryCta}
                  <ArrowDown className="h-4 w-4" />
                </a>

                <a
                  href={GITHUB_PROFILE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/14 bg-white/[0.03] px-5 py-3 text-sm font-medium text-zinc-200 transition-colors duration-150 hover:border-white/25 hover:bg-white/[0.07] whitespace-nowrap shrink-0"
                >
                  {copy.hero.secondaryCta}
                  <ArrowUpRight className="h-4 w-4 text-zinc-400" />
                </a>
              </div>
            </div>

            {/* Hero Utility Controls (ID/EN Switch + Cinema Mode) */}
            <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-white/8 pt-6">
              <div
                role="group"
                aria-label="Language switch"
                className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0d0e14] p-1"
              >
                <button
                  type="button"
                  onClick={() => onChangeLocale('id')}
                  aria-pressed={locale === 'id'}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    locale === 'id'
                      ? 'bg-[#3b82f6] text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  ID
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLocale('en')}
                  aria-pressed={locale === 'en'}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    locale === 'en'
                      ? 'bg-[#3b82f6] text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  EN
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleCinema}
                aria-pressed={cinemaMode}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  cinemaMode
                    ? 'border-[#3b82f6]/50 bg-[#3b82f6]/15 text-blue-300'
                    : 'border-white/10 bg-[#0d0e14] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                }`}
              >
                <Clapperboard className="h-3.5 w-3.5" />
                {cinemaMode ? copy.hero.cinemaOn : copy.hero.cinemaOff}
              </button>
            </div>
          </div>

          {/* Right Column: Interactive LinkASD Desktop/Android Cinema Stage */}
          <aside className="lg:col-span-5 flex">
            <div className="flex w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0d0e14] p-5 sm:p-6">
              {/* Top Stage Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-white/8 pb-4 text-xs">
                <span className="font-mono-tabular font-medium text-zinc-400">
                  {copy.hero.stageLabel}
                </span>
                <span className="font-mono-tabular text-zinc-500">
                  ANDROID → WINDOWS
                </span>
              </div>

              {/* Interactive Mirror Stage Mockup */}
              <div className="my-5 flex-1 rounded-xl border border-white/8 bg-[#07080d] p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 border-b border-white/6 pb-3">
                  <span className="font-mono-tabular text-[11px] text-zinc-400">
                    SOLDEV MIRROR · {stageMode === 'usb' ? 'USB ADB' : 'WIRELESS mDNS'}
                  </span>
                  <div className="flex items-center gap-1 rounded-md border border-white/10 bg-[#0d0e14] p-0.5">
                    <button
                      type="button"
                      onClick={() => setStageMode('usb')}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        stageMode === 'usb'
                          ? 'bg-[#3b82f6] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Usb className="h-3 w-3" />
                      USB
                    </button>
                    <button
                      type="button"
                      onClick={() => setStageMode('wifi')}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        stageMode === 'wifi'
                          ? 'bg-[#3b82f6] text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Wifi className="h-3 w-3" />
                      Wi-Fi
                    </button>
                  </div>
                </div>

                {/* Desktop + Phone Preview Visual */}
                <div className="my-4 grid grid-cols-12 items-center gap-3">
                  <div className="col-span-7 rounded-lg border border-white/10 bg-[#0d0e14] p-3">
                    <div className="flex items-center justify-between text-[10px] font-mono-tabular text-zinc-500">
                      <span>scrcpy-server</span>
                      <span>{stageMode === 'usb' ? '1.8ms' : '6.4ms'}</span>
                    </div>
                    <div className="mt-3 space-y-2">
                      <div className="h-2 w-3/4 rounded-sm bg-[#3b82f6]/60" />
                      <div className="h-2 w-1/2 rounded-sm bg-white/10" />
                      <div className="mt-3 grid grid-cols-2 gap-1.5">
                        <div className="h-8 rounded border border-white/8 bg-white/[0.03]" />
                        <div className="h-8 rounded border border-white/8 bg-white/[0.03]" />
                      </div>
                    </div>
                  </div>

                  <div className="col-span-5 flex flex-col items-center justify-center rounded-xl border border-white/14 bg-[#11131c] p-3">
                    <Smartphone className="h-6 w-6 text-[#3b82f6]" />
                    <span className="mt-2 font-mono-tabular text-[11px] font-semibold text-white">
                      Phone_ASD
                    </span>
                    <span className="mt-0.5 text-[10px] text-zinc-400">
                      {stageMode === 'usb' ? 'ADB Wired' : 'ADB TCP'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/6 pt-3 text-[11px] text-zinc-400">
                  <span className="font-mono-tabular">
                    {linkAsdRelease?.latestTag
                      ? `Release ${linkAsdRelease.latestTag}`
                      : 'GPL-3.0 · Open Source'}
                  </span>
                  <span className="text-zinc-500">Mouse & Keyboard Ready</span>
                </div>
              </div>

              {/* Bottom Caption */}
              <div className="flex items-center justify-between gap-4 border-t border-white/8 pt-4">
                <p className="text-xs text-zinc-400 truncate">{copy.hero.stageCaption}</p>
                <button
                  type="button"
                  onClick={onOpenLinkAsd}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#3b82f6] hover:text-blue-400 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copy.hero.stageOpen}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* 4-Column Summary Strip */}
        <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/8 pt-10 lg:grid-cols-4">
          {copy.metrics.map((metric, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="font-mono-tabular text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {metric.value}
              </div>
              <div className="text-sm font-medium text-zinc-200">{metric.label}</div>
              <div className="text-xs text-zinc-500">{metric.detail}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Marquee Ribbon */}
      <div className="mt-14 overflow-hidden border-y border-white/8 bg-[#090a0f] py-3">
        <div className="marquee-track text-xs font-medium tracking-wide text-zinc-500">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="mx-6 whitespace-nowrap">
              {copy.marquee}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
