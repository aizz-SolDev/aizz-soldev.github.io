import { ArrowUpRight, Monitor } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SITE_COPY, TOOL_PROJECTS } from '../data/soldevData';
import { Locale, ReleaseInfo, ToolCategory, ToolProject } from '../types/soldev';

interface ToolBentoGridProps {
  locale: Locale;
  releases: Record<string, ReleaseInfo>;
  onSelectProject: (project: ToolProject) => void;
}

export function ToolBentoGrid({ locale, releases, onSelectProject }: ToolBentoGridProps) {
  const [activeCategory, setActiveCategory] = useState<ToolCategory>('All Tools');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const copy = SITE_COPY[locale].projects;
  const relCopy = SITE_COPY[locale].releases;

  const filtered = useMemo(() => {
    if (activeCategory === 'All Tools') return TOOL_PROJECTS;
    return TOOL_PROJECTS.filter((tool) => tool.category === activeCategory);
  }, [activeCategory]);

  const formatReleaseLabel = (rel?: ReleaseInfo) => {
    if (!rel || rel.status === 'loading') return relCopy.checking;
    if (rel.status === 'ready' && rel.latestTag) return rel.latestTag;
    if (rel.status === 'no-release') return relCopy.noRelease;
    return relCopy.error;
  };

  return (
    <section id="projects" className="border-b border-white/8 py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 text-xs font-medium text-[#3b82f6]">{copy.kicker}</div>
            <h2
              className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {copy.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-400">{copy.subheading}</p>
          </div>

          <div
            role="tablist"
            aria-label="Filter tools by category"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/8 bg-[#0d0e14] p-1 self-start md:self-auto"
          >
            {copy.categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#3b82f6] text-white'
                      : 'text-zinc-400 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool, idx) => {
            const isFeatured = idx === 0 && activeCategory === 'All Tools';
            const showImage = Boolean(tool.image && !brokenImages[tool.id]);
            const rel = releases[tool.id];

            return (
              <article
                key={tool.id}
                className={`group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/8 bg-[#0d0e14] transition-colors duration-200 hover:border-white/20 ${
                  isFeatured ? 'lg:col-span-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(tool)}
                  className={`relative w-full overflow-hidden border-b border-white/8 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#3b82f6] ${
                    isFeatured ? 'aspect-[16/9]' : 'aspect-[4/3]'
                  }`}
                >
                  {showImage ? (
                    <>
                      <img
                        src={tool.image}
                        alt={`${tool.name} preview`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [tool.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#12141e] via-[#0b0c12] to-[#07080c] p-6">
                      <div className="flex items-center justify-between text-xs text-zinc-500">
                        <span className="font-mono-tabular">{tool.number}</span>
                        <Monitor className="h-4 w-4 text-[#3b82f6]" />
                      </div>
                      <div className="space-y-2">
                        <div className="h-2 w-16 rounded-sm bg-[#3b82f6]/50" />
                        <div className="h-2 w-32 rounded-sm bg-white/10" />
                        <div className="mt-3 grid grid-cols-3 gap-2">
                          <div className="h-10 rounded border border-white/8 bg-white/[0.02]" />
                          <div className="h-10 rounded border border-white/8 bg-white/[0.02]" />
                          <div className="h-10 rounded border border-white/8 bg-white/[0.03]" />
                        </div>
                      </div>
                      <div className="font-mono-tabular text-xs text-zinc-400">
                        VERSION.txt · Public Repo
                      </div>
                    </div>
                  )}
                </button>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    {/* Zero-pill unboxed metadata */}
                    <div className="mb-2.5 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      <span className="font-mono-tabular text-zinc-500">{tool.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tool.language}</span>
                      <span aria-hidden="true">·</span>
                      <span>{tool.platform}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular text-[#3b82f6]">
                        {formatReleaseLabel(rel)}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-semibold tracking-tight text-white">
                      {tool.name}
                    </h3>
                    <p className="mt-1.5 text-sm font-medium text-zinc-300">
                      {tool.shortDescription[locale]}
                    </p>

                    <div className="mt-4 space-y-1.5 border-t border-white/6 pt-4">
                      <div className="text-xs font-medium text-zinc-500">{copy.problemLabel}</div>
                      <p className="text-sm leading-relaxed text-zinc-400 line-clamp-3">
                        {tool.problem[locale]}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/6 pt-4">
                    <div className="truncate text-xs text-zinc-500">
                      {tool.specs.slice(0, 3).join(' · ')}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(tool)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3b82f6] transition-colors hover:text-blue-400 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copy.inspectLabel}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
