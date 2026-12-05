import React, { useState } from "react";
import {
  ExternalLink,
  Laptop,
  Lock,
  Mic,
  MicOff,
  RefreshCw,
  Volume2,
} from "lucide-react";
import {
  AppSettings,
  AudioSourceMode,
  InterviewProfile,
  PlanTier,
  ResponseSpeedMode,
  SessionStage,
  SpeakingTone,
  TabAppTarget,
} from "../types/interview";

interface AudioControlPanelProps {
  settings: AppSettings;
  stage: SessionStage;
  isStreamConnected: boolean;
  connectedSourceLabel: string;
  errorMessage: string | null;
  availableMics: MediaDeviceInfo[];
  volumeLevel: number;
  waveformBars: number[];
  planTier: PlanTier;
  activeProfile?: InterviewProfile;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onChangeSpeakingTone: (tone: SpeakingTone) => void;
  onOpenPricing: () => void;
  onRefreshMics: () => void;
  onConnectAudio: (mode: AudioSourceMode) => void;
  onDisconnectAudio: () => void;
}

const SPEAKING_TONE_OPTIONS: Array<{ id: SpeakingTone; label: string }> = [
  { id: "santai-profesional", label: "Santai namun Profesional" },
  { id: "formal-eksekutif", label: "Formal & Terstruktur" },
  { id: "ringkas-poin", label: "Ringkas & Langsung ke Inti" },
];

const SPEED_OPTIONS: Array<{
  id: ResponseSpeedMode;
  label: string;
  caption: string;
}> = [
  { id: "fast", label: "Kilat", caption: "Tercepat" },
  { id: "balanced", label: "Seimbang", caption: "Kecepatan & kualitas" },
  { id: "slow", label: "Lambat", caption: "Lebih lengkap & mendalam" },
];

const SPEED_DESCRIPTIONS: Record<ResponseSpeedMode, string> = {
  fast: "Jawaban paling cepat, cocok untuk pertanyaan singkat.",
  balanced: "Keseimbangan antara kecepatan dan kedalaman jawaban.",
  slow: "Jawaban lebih lama muncul, tetapi lebih lengkap dan terstruktur.",
};

const TAB_APP_OPTIONS: Array<{ id: TabAppTarget; label: string; tip: string }> = [
  {
    id: "meet",
    label: "Google Meet",
    tip: "Klik salah satu platform di atas atau tombol Hubungkan di bawah, lalu pilih tab Google Meet di Chrome dan centang 'Bagikan audio tab'.",
  },
  {
    id: "zoom",
    label: "Zoom Web",
    tip: "Pilih tab Zoom Web di browser lalu centang 'Bagikan audio tab'. Jika memakai aplikasi Zoom Desktop, gunakan mode Mikrofon.",
  },
  {
    id: "teams",
    label: "Microsoft Teams",
    tip: "Pilih tab Microsoft Teams Web di browser dan pastikan kotak 'Bagikan audio tab' dicentang.",
  },
  {
    id: "other",
    label: "Tab Lain",
    tip: "Pilih tab browser mana saja yang memutar suara wawancara dan centang 'Bagikan audio tab'.",
  },
];

export const AudioControlPanel: React.FC<AudioControlPanelProps> = ({
  settings,
  stage,
  isStreamConnected,
  connectedSourceLabel,
  errorMessage,
  availableMics,
  volumeLevel,
  waveformBars,
  planTier,
  activeProfile,
  onUpdateSettings,
  onChangeSpeakingTone,
  onOpenPricing,
  onRefreshMics,
  onConnectAudio,
  onDisconnectAudio,
}) => {
  const activeTabInfo =
    TAB_APP_OPTIONS.find((t) => t.id === settings.preferredTabApp) ??
    TAB_APP_OPTIONS[0];

  const isInIframe =
    typeof window !== "undefined" && window.self !== window.top;

  const [showFastLockNotice, setShowFastLockNotice] = useState(false);
  const canUseFast = planTier !== "basic";
  // Akun Basic yang sebelumnya menyimpan "Kilat" otomatis memakai "Seimbang".
  const effectiveSpeed: ResponseSpeedMode =
    !canUseFast && settings.responseSpeed === "fast"
      ? "balanced"
      : settings.responseSpeed;

  const handleSelectSpeed = (speed: ResponseSpeedMode) => {
    if (speed === "fast" && !canUseFast) {
      setShowFastLockNotice(true);
      return;
    }
    setShowFastLockNotice(false);
    onUpdateSettings({ responseSpeed: speed });
  };

  return (
    <aside className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
      {/* Section 1: Sumber Audio */}
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">
            Sumber Audio Pewawancara
          </h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {volumeLevel}%
          </span>
        </div>

        {/* Segmented Control: Tab vs Mic */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => onUpdateSettings({ sourceMode: "tab" })}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              settings.sourceMode === "tab"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Laptop className="w-3.5 h-3.5 shrink-0" />
            <span>Audio Tab</span>
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ sourceMode: "mic" })}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              settings.sourceMode === "mic"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Mic className="w-3.5 h-3.5 shrink-0" />
            <span>Mikrofon</span>
          </button>
        </div>

        {settings.sourceMode === "tab" ? (
          <div className="space-y-2.5">
            <span className="block text-xs font-medium text-slate-700">
              Pilih Sumber Tab Meeting
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {TAB_APP_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ preferredTabApp: opt.id });
                    onConnectAudio("tab");
                  }}
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-left transition-colors whitespace-nowrap truncate cursor-pointer ${
                    settings.preferredTabApp === opt.id
                      ? "border-blue-600 bg-blue-50/70 text-blue-900"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {activeTabInfo.tip}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="mic-device-select"
                className="text-xs font-medium text-slate-700"
              >
                Pilih Perangkat Mikrofon
              </label>
              <button
                type="button"
                onClick={onRefreshMics}
                title="Muat ulang daftar mikrofon"
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Segarkan</span>
              </button>
            </div>
            <select
              id="mic-device-select"
              value={settings.selectedMicDeviceId}
              onChange={(e) =>
                onUpdateSettings({ selectedMicDeviceId: e.target.value })
              }
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="">Mikrofon Bawaan Sistem (Default)</option>
              {availableMics.map((mic, index) => (
                <option key={mic.deviceId || index} value={mic.deviceId}>
                  {mic.label || `Mikrofon #${index + 1}`}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 leading-relaxed">
              Cocok untuk aplikasi Zoom Desktop atau suara pewawancara yang
              keluar melalui speaker perangkat.
            </p>
          </div>
        )}

        {/* Live Waveform Meter */}
        <div className="py-1">
          <div className="h-10 flex items-end gap-[3px] px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80">
            {waveformBars.map((heightPct, idx) => (
              <div
                key={idx}
                style={{ height: `${Math.max(10, heightPct)}%` }}
                className={`flex-1 rounded-sm transition-all duration-75 ${
                  stage === "speech-detected"
                    ? "bg-emerald-600"
                    : isStreamConnected
                      ? "bg-blue-600/75"
                      : "bg-slate-300"
                }`}
              />
            ))}
          </div>
          <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
            <span className="truncate">
              {isStreamConnected ? connectedSourceLabel : "Belum terhubung"}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0">
              <Volume2 className="w-3.5 h-3.5" />
              <span className="tabular-nums">Ambang {settings.vadThreshold}</span>
            </span>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 space-y-2">
            <p className="text-xs text-red-700 leading-relaxed">{errorMessage}</p>
            {isInIframe && (
              <a
                href={window.location.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
              >
                <span>Buka di Tab Baru</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        )}

        {isStreamConnected ? (
          <button
            type="button"
            onClick={onDisconnectAudio}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors whitespace-nowrap"
          >
            <MicOff className="w-4 h-4" />
            <span>Putuskan Sumber Audio</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onConnectAudio(settings.sourceMode)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            {settings.sourceMode === "tab" ? (
              <Laptop className="w-4 h-4" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
            <span>
              {settings.sourceMode === "tab"
                ? "Hubungkan Audio Tab Meeting"
                : "Hubungkan Mikrofon"}
            </span>
          </button>
        )}
      </div>

      {/* Section 2: Pemicu & Deteksi Jeda */}
      <div className="p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900">
          Pemicu Jawaban AI
        </h2>

        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => onUpdateSettings({ triggerMode: "auto-and-manual" })}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              settings.triggerMode === "auto-and-manual"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Otomatis + Manual
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ triggerMode: "manual-only" })}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              settings.triggerMode === "manual-only"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Manual Saja
          </button>
        </div>

        {settings.triggerMode === "auto-and-manual" && (
          <div className="space-y-3 pt-1">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="silence-range" className="text-slate-600">
                  Jeda diam sebelum menjawab
                </label>
                <span className="font-mono text-slate-900 tabular-nums">
                  {(settings.silenceDurationMs / 1000).toFixed(1)}d
                </span>
              </div>
              <input
                id="silence-range"
                type="range"
                min={1000}
                max={3500}
                step={200}
                value={settings.silenceDurationMs}
                onChange={(e) =>
                  onUpdateSettings({ silenceDurationMs: Number(e.target.value) })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="vad-range" className="text-slate-600">
                  Sensitivitas deteksi suara
                </label>
                <span className="font-mono text-slate-900 tabular-nums">
                  {settings.vadThreshold}
                </span>
              </div>
              <input
                id="vad-range"
                type="range"
                min={5}
                max={40}
                step={1}
                value={settings.vadThreshold}
                onChange={(e) =>
                  onUpdateSettings({ vadThreshold: Number(e.target.value) })
                }
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>
        )}

        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <span className="block text-xs font-medium text-slate-700">
            Gaya Bahasa Jawaban Teleprompter
          </span>
          <select
            aria-label="Gaya bahasa jawaban teleprompter"
            value={activeProfile?.speakingTone ?? "santai-profesional"}
            disabled={!activeProfile}
            onChange={(e) =>
              onChangeSpeakingTone(e.target.value as SpeakingTone)
            }
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:opacity-60"
          >
            {SPEAKING_TONE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
          <p className="text-[11px] leading-snug text-slate-500">
            Sama dengan pengaturan di profil CV aktif. Perubahan di sini ikut
            tersimpan ke profil.
          </p>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <span className="block text-xs font-medium text-slate-700">
            Kecepatan Respons AI
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {SPEED_OPTIONS.map((opt) => {
              const locked = opt.id === "fast" && !canUseFast;
              const active = effectiveSpeed === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectSpeed(opt.id)}
                  aria-disabled={locked}
                  title={locked ? "Tersedia di paket Go & Profesional" : opt.caption}
                  className={`flex flex-col items-center justify-center px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? "bg-white text-slate-900 shadow-sm"
                      : locked
                        ? "text-slate-400 cursor-not-allowed"
                        : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {locked && <Lock className="w-3 h-3 shrink-0" />}
                    <span>{opt.label}</span>
                  </span>
                  <span className="text-[10px] font-normal text-slate-500">
                    {opt.caption}
                  </span>
                </button>
              );
            })}
          </div>
          {showFastLockNotice && !canUseFast ? (
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200">
              <p className="text-[11px] leading-snug text-amber-900">
                Mode Kilat tersedia di paket Go & Profesional.
              </p>
              <button
                type="button"
                onClick={onOpenPricing}
                className="text-[11px] font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                Lihat Paket Harga
              </button>
            </div>
          ) : (
            <p className="text-[11px] leading-snug text-slate-500">
              {SPEED_DESCRIPTIONS[effectiveSpeed]}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
};
