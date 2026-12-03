import { ArrowUpRight, Download } from 'lucide-react';
import { SITE_COPY, TOOL_PROJECTS } from '../data/soldevData';
import { Locale, ReleaseInfo, ToolProject } from '../types/soldev';

interface ReleasesBoardProps {
  locale: Locale;
  releases: Record<string, ReleaseInfo>;
  onSelectProject: (project: ToolProject) => void;
}

export function ReleasesBoard({ locale, releases, onSelectProject }: ReleasesBoardProps) {
  const copy = SITE_COPY[locale].releases;

  return (
    <section id="releases" className="border-b border-white/8 py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-6">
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

        <div className="mt-10 divide-y divide-white/8 border-y border-white/8">
          {TOOL_PROJECTS.map((tool) => {
            const rel = releases[tool.id];
            const hasBinary = rel?.status === 'ready' && rel.assetDownloadUrl;

            return (
              <div
                key={tool.id}
                className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                    <span className="font-mono-tabular text-zinc-500">{tool.number}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tool.language}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tool.license}</span>
                    {rel?.stars !== null && rel?.stars !== undefined && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{rel.stars} stars</span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectProject(tool)}
                    className="mt-1.5 text-left font-display text-xl font-semibold text-white transition-colors hover:text-[#3b82f6] cursor-pointer"
                  >
                    {tool.name}
                  </button>
                  <p className="mt-1 text-sm text-zinc-400">{tool.subtitle[locale]}</p>
                </div>

                <div className="flex flex-wrap items-center gap-4 shrink-0">
                  <div className="text-left sm:text-right">
                    <div className="font-mono-tabular text-sm font-semibold text-white">
                      {!rel || rel.status === 'loading'
                        ? copy.checking
                        : rel.status === 'ready' && rel.latestTag
                        ? rel.latestTag
                        : rel.status === 'no-release'
                        ? copy.noRelease
                        : copy.error}
                    </div>
                    <div className="font-mono-tabular text-xs text-zinc-500">
                      {rel?.status === 'ready'
                        ? `${rel.totalDownloads.toLocaleString('en-US')} ${copy.downloadsUnit}${
                            rel.assetSizeLabel ? ` · ${rel.assetSizeLabel}` : ''
                          }`
                        : tool.repoSlug}
                    </div>
                  </div>

                  {hasBinary ? (
                    <a
                      href={rel.assetDownloadUrl!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#3b82f6] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2563eb] whitespace-nowrap shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {copy.downloadBtn}
                    </a>
                  ) : (
                    <a
                      href={tool.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/14 bg-white/[0.03] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] whitespace-nowrap shrink-0"
                    >
                      {copy.repoBtn}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
