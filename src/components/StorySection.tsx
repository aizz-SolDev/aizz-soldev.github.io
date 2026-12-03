import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { SITE_COPY } from '../data/soldevData';
import { Locale } from '../types/soldev';

interface StorySectionProps {
  locale: Locale;
}

export function StorySection({ locale }: StorySectionProps) {
  const [open, setOpen] = useState(true);
  const copy = SITE_COPY[locale].philosophy;

  return (
    <section id="philosophy" className="border-b border-white/8 py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="mb-3 text-xs font-medium text-[#3b82f6]">{copy.kicker}</div>
            <h2
              className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {copy.heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">{copy.subheading}</p>

            <div className="mt-10 border-t border-white/8 pt-6">
              <p className="text-sm italic leading-relaxed text-zinc-300">“{copy.quote}”</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#0d0e14]">
              <div className="flex items-center justify-between gap-4 border-b border-white/8 px-6 py-5">
                <div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    {copy.cardTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-500">{copy.cardSubtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.07] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {open ? copy.rollUp : copy.openScroll}
                  {open ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              {open && (
                <div className="space-y-6 p-6 sm:p-8">
                  <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                    {copy.bodyPrimary}
                  </p>
                  <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
                    {copy.bodySecondary}
                  </p>

                  <div className="divide-y divide-white/8 border-t border-white/8 pt-2">
                    {copy.pillars.map((pillar, idx) => (
                      <div key={idx} className="py-4">
                        <h4 className="font-display text-base font-semibold text-white">
                          {pillar.title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                          {pillar.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
