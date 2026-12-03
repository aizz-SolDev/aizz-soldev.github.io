import {
  ArrowLeft,
  ArrowUpRight,
  Cpu,
  Download,
  Home,
  Layers,
  Smartphone,
  Usb,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { SITE_COPY } from '../data/soldevData';
import { Locale, ReleaseInfo, ToolProject } from '../types/soldev';

interface ToolDetailModalProps {
  project: ToolProject | null;
  release?: ReleaseInfo;
  locale: Locale;
  onClose: () => void;
}

function LinkAsdSimulator({ locale }: { locale: Locale }) {
  const [mode, setMode] = useState<'usb' | 'wifi'>('usb');
  const [screen, setScreen] = useState<'home' | 'back' | 'recent'>('home');

  const statusText =
    mode === 'usb'
      ? locale === 'id'
        ? 'Aktifkan USB debugging pada perangkat Android untuk memulai koneksi.'
        : 'Enable USB debugging on your Android device to start a connection.'
      : locale === 'id'
      ? 'Pasangkan perangkat melalui Wireless debugging atau sambungkan memakai ADB TCP.'
      : 'Pair the device with Wireless debugging or connect using ADB TCP.';

  const screenLabel =
    screen === 'home'
      ? locale === 'id'
        ? 'Layar utama simulasi'
        : 'Simulated home screen'
      : screen === 'back'
      ? locale === 'id'
        ? 'Simulasi kembali ke layar sebelumnya'
        : 'Simulated return to previous screen'
      : locale === 'id'
      ? 'Simulasi tampilan aplikasi terbaru'
      : 'Simulated recent apps view';

  return (
    <div className="rounded-xl border border-white/10 bg-[#06060a] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-3">
        <span className="font-mono-tabular text-xs font-medium text-zinc-400">
          DEMO UI · {mode === 'usb' ? 'USB ADB' : 'WI-FI ADB'}
        </span>

        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0d0e14] p-0.5">
          <button
            type="button"
            onClick={() => setMode('usb')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              mode === 'usb' ? 'bg-[#3b82f6] text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Usb className="h-3.5 w-3.5" />
            USB
          </button>
          <button
            type="button"
            onClick={() => setMode('wifi')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              mode === 'wifi' ? 'bg-[#3b82f6] text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Wifi className="h-3.5 w-3.5" />
            Wi-Fi
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
        <div className="sm:col-span-5 flex flex-col items-center justify-between rounded-xl border border-white/12 bg-[#0d0e14] p-4 min-h-[168px]">
          <div className="flex w-full items-center justify-between font-mono-tabular text-[10px] text-zinc-500">
            <span>09:41</span>
            <span>{mode === 'usb' ? 'USB' : '5GHz'}</span>
          </div>

          <div className="my-3 text-center">
            <Smartphone className="mx-auto h-7 w-7 text-[#3b82f6]" />
            <div className="mt-2 text-xs font-semibold text-white">{screenLabel}</div>
          </div>

          <div className="flex items-center gap-2 border-t border-white/8 pt-2.5">
            <button
              type="button"
              onClick={() => setScreen('back')}
              aria-label="Back"
              className={`rounded p-1.5 text-xs transition-colors cursor-pointer ${
                screen === 'back' ? 'bg-[#3b82f6] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setScreen('home')}
              aria-label="Home"
              className={`rounded p-1.5 text-xs transition-colors cursor-pointer ${
                screen === 'home' ? 'bg-[#3b82f6] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Home className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setScreen('recent')}
              aria-label="Recent apps"
              className={`rounded p-1.5 text-xs transition-colors cursor-pointer ${
                screen === 'recent' ? 'bg-[#3b82f6] text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="sm:col-span-7 space-y-2.5 text-xs">
          <div className="rounded-lg border border-white/8 bg-[#0d0e14] p-3">
            <div className="text-zinc-500">{locale === 'id' ? 'Status Koneksi' : 'Connection Hint'}</div>
            <div className="mt-1 text-zinc-200">{statusText}</div>
          </div>
          <div className="rounded-lg border border-white/8 bg-[#0d0e14] p-3 font-mono-tabular text-zinc-400">
            Input: Mouse & Keyboard · Protocol: scrcpy-server
          </div>
        </div>
      </div>
    </div>
  );
}

const PING_TARGETS = [
  { name: 'Valorant (SG)', ms: 24, jitter: 2 },
  { name: 'Genshin Impact', ms: 46, jitter: 4 },
  { name: 'eFootball', ms: 38, jitter: 3 },
  { name: 'Mobile Legends', ms: 29, jitter: 2 },
  { name: 'Cloudflare 1.1.1.1', ms: 14, jitter: 1 },
];

function PingAsdSimulator({ locale }: { locale: Locale }) {
  const [unit, setUnit] = useState<'kbps' | 'mbps'>('mbps');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const selected = PING_TARGETS[selectedIdx];

  return (
    <div className="rounded-xl border border-white/10 bg-[#06060a] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-3">
        <span className="font-mono-tabular text-xs font-medium text-zinc-400">
          PING CHECKER · PARALLEL 1s
        </span>

        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0d0e14] p-0.5">
          <button
            type="button"
            onClick={() => setUnit('kbps')}
            className={`rounded-md px-2.5 py-1 font-mono-tabular text-xs font-medium cursor-pointer ${
              unit === 'kbps' ? 'bg-[#3b82f6] text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            KB/s
          </button>
          <button
            type="button"
            onClick={() => setUnit('mbps')}
            className={`rounded-md px-2.5 py-1 font-mono-tabular text-xs font-medium cursor-pointer ${
              unit === 'mbps' ? 'bg-[#3b82f6] text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            MB/s
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {PING_TARGETS.map((target, idx) => (
          <button
            key={target.name}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selectedIdx === idx
                ? 'border-[#3b82f6] bg-[#3b82f6]/15 text-white'
                : 'border-white/10 bg-[#0d0e14] text-zinc-400 hover:text-white'
            }`}
          >
            {target.name}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-white/8 bg-[#0d0e14] p-3">
          <div className="text-[11px] text-zinc-500">{locale === 'id' ? 'Latensi' : 'Latency'}</div>
          <div className="mt-1 font-mono-tabular text-lg font-semibold text-white">
            {selected.ms} ms
          </div>
        </div>
        <div className="rounded-lg border border-white/8 bg-[#0d0e14] p-3">
          <div className="text-[11px] text-zinc-500">Jitter</div>
          <div className="mt-1 font-mono-tabular text-lg font-semibold text-white">
            ±{selected.jitter} ms
          </div>
        </div>
        <div className="rounded-lg border border-white/8 bg-[#0d0e14] p-3">
          <div className="text-[11px] text-zinc-500">Download</div>
          <div className="mt-1 font-mono-tabular text-lg font-semibold text-[#3b82f6]">
            {unit === 'mbps' ? '12.4 MB/s' : '12,698 KB/s'}
          </div>
        </div>
      </div>
    </div>
  );
}

function AsdBoostSimulator({ locale }: { locale: Locale }) {
  const [boosted, setBoosted] = useState(true);

  return (
    <div className="rounded-xl border border-white/10 bg-[#06060a] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-3">
        <span className="font-mono-tabular text-xs font-medium text-zinc-400">
          AEROBOOST MINI HUD
        </span>

        <button
          type="button"
          onClick={() => setBoosted((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            boosted
              ? 'bg-[#3b82f6] text-white'
              : 'border border-white/14 bg-[#0d0e14] text-zinc-300 hover:text-white'
          }`}
        >
          <Zap className="h-3.5 w-3.5" />
          {boosted
            ? locale === 'id'
              ? 'Gaming Boost Aktif'
              : 'Gaming Boost Active'
            : locale === 'id'
            ? 'Mode Normal Dipulihkan'
            : 'Default Power Restored'}
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-white/8 bg-[#0d0e14] p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <Cpu className="h-3 w-3" />
            CPU
          </div>
          <div className="mt-1 font-mono-tabular text-base font-semibold text-white">
            {boosted ? '38% · 4.6 GHz' : '24% · 3.2 GHz'}
          </div>
        </div>
        <div className="rounded-lg border border-white/8 bg-[#0d0e14] p-3">
          <div className="text-[11px] text-zinc-500">GPU</div>
          <div className="mt-1 font-mono-tabular text-base font-semibold text-white">
            {boosted ? '94% · 68°C' : '45% · 54°C'}
          </div>
        </div>
        <div className="rounded-lg border border-white/8 bg-[#0d0e14] p-3">
          <div className="text-[11px] text-zinc-500">RAM</div>
          <div className="mt-1 font-mono-tabular text-base font-semibold text-white">
            {boosted ? '11.2 / 16 GB' : '12.6 / 16 GB'}
          </div>
        </div>
        <div className="rounded-lg border border-white/8 bg-[#0d0e14] p-3">
          <div className="text-[11px] text-zinc-500">Power Plan</div>
          <div className="mt-1 text-xs font-semibold text-[#3b82f6]">
            {boosted ? 'High Performance' : 'Balanced (Restored)'}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ToolDetailModal({ project, release, locale, onClose }: ToolDetailModalProps) {
  const [imgBroken, setImgBroken] = useState(false);

  useEffect(() => {
    setImgBroken(false);
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const copy = SITE_COPY[locale].modal;
  const hasInstaller = release?.status === 'ready' && Boolean(release.assetDownloadUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={project.name}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/14 bg-[#0d0e14] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/14 bg-[#06060a]/90 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {project.image && !imgBroken && (
          <div className="aspect-[16/8] w-full overflow-hidden border-b border-white/8 bg-black">
            <img
              src={project.image}
              alt={project.name}
              referrerPolicy="no-referrer"
              onError={() => setImgBroken(true)}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="space-y-6 p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <span className="font-mono-tabular text-zinc-500">{project.number}</span>
              <span aria-hidden="true">·</span>
              <span>{project.language}</span>
              <span aria-hidden="true">·</span>
              <span>{project.platform}</span>
              <span aria-hidden="true">·</span>
              <span>{project.license}</span>
              {release?.latestTag && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-[#3b82f6]">{release.latestTag}</span>
                </>
              )}
            </div>

            <h3 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
              {project.name}
            </h3>
            <p className="mt-1.5 text-base font-medium text-zinc-300">
              {project.shortDescription[locale]}
            </p>
          </div>

          {/* Interactive Browser Simulator */}
          {project.hasInteractiveSimulator && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-400">{copy.simulatorTitle}</div>
              {project.id === 'linkasd' && <LinkAsdSimulator locale={locale} />}
              {project.id === 'pingasd' && <PingAsdSimulator locale={locale} />}
              {project.id === 'asdboost' && <AsdBoostSimulator locale={locale} />}
            </div>
          )}

          {/* Problem & Solution */}
          <div className="grid grid-cols-1 gap-6 border-y border-white/8 py-6 sm:grid-cols-2">
            <div>
              <h4 className="text-xs font-semibold text-zinc-400">{copy.problemTitle}</h4>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {project.problem[locale]}
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-zinc-400">{copy.solutionTitle}</h4>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {project.solution[locale]}
              </p>
            </div>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-400">{copy.featuresTitle}</h4>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {project.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/8 bg-[#06060a] p-4"
                >
                  <div className="font-display text-sm font-semibold text-white">
                    {feat.title[locale]}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {feat.description[locale]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Release Availability & Actions */}
          <div className="rounded-xl border border-white/8 bg-[#06060a] p-4 sm:p-5">
            <div className="text-xs font-semibold text-zinc-400">{copy.availabilityTitle}</div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
              {hasInstaller
                ? `${release?.assetName ?? ''} (${release?.assetSizeLabel ?? ''}) · ${release?.totalDownloads.toLocaleString('en-US')} downloads`
                : project.availabilityNote[locale]}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {hasInstaller && (
                <a
                  href={release!.assetDownloadUrl!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#3b82f6] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2563eb]"
                >
                  <Download className="h-3.5 w-3.5" />
                  {copy.downloadWindows}
                </a>
              )}

              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/14 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
              >
                {copy.viewGithub}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>

              <a
                href={project.commitsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-4 py-2.5 text-xs font-medium text-zinc-400 hover:text-white"
              >
                {copy.viewCommits}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
