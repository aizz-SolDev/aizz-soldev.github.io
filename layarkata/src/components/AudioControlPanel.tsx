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
import { useI18n } from "../lib/i18n";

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

const TEXT = {
  id: {
    sourceTitle: "Sumber Audio Pewawancara",
    tabAudio: "Audio Tab",
    mic: "Mikrofon",
    pickTab: "Pilih Sumber Tab Meeting",
    tabTips: {
      meet: "Klik salah satu platform di atas atau tombol Hubungkan di bawah, lalu pilih tab Google Meet di Chrome dan centang 'Bagikan audio tab'.",
      zoom: "Pilih tab Zoom Web di browser lalu centang 'Bagikan audio tab'. Jika memakai aplikasi Zoom Desktop, gunakan mode Mikrofon.",
      teams: "Pilih tab Microsoft Teams Web di browser dan pastikan kotak 'Bagikan audio tab' dicentang.",
      other: "Pilih tab browser mana saja yang memutar suara wawancara dan centang 'Bagikan audio tab'.",
    },
    tabLabels: { meet: "Google Meet", zoom: "Zoom Web", teams: "Microsoft Teams", other: "Tab Lain" },
    pickMic: "Pilih Perangkat Mikrofon",
    refreshMicTitle: "Muat ulang daftar mikrofon",
    refresh: "Segarkan",
    defaultMic: "Mikrofon Bawaan Sistem (Default)",
    micFallback: (n: number) => `Mikrofon #${n}`,
    micHint: "Cocok untuk aplikasi Zoom Desktop atau suara pewawancara yang keluar melalui speaker perangkat.",
    notConnected: "Belum terhubung",
    threshold: (v: number) => `Ambang ${v}`,
    openNewTab: "Buka di Tab Baru",
    disconnect: "Putuskan Sumber Audio",
    connectTab: "Hubungkan Audio Tab Meeting",
    connectMic: "Hubungkan Mikrofon",
    triggerTitle: "Pemicu Jawaban AI",
    autoManual: "Otomatis + Manual",
    manualOnly: "Manual Saja",
    silence: "Jeda diam sebelum menjawab",
    sensitivity: "Sensitivitas deteksi suara",
    toneTitle: "Gaya Bahasa Jawaban Teleprompter",
    toneAria: "Gaya bahasa jawaban teleprompter",
    toneHint: "Sama dengan pengaturan di profil CV aktif. Perubahan di sini ikut tersimpan ke profil.",
    speedTitle: "Kecepatan Respons AI",
    speedLocked: "Tersedia di paket Go & Profesional",
    fastNotice: "Mode Kilat tersedia di paket Go & Profesional.",
    seePricing: "Lihat Paket Harga",
    speedOptions: { fast: ["Kilat", "Tercepat"], balanced: ["Seimbang", "Sedang"], slow: ["Lambat", "Lengkap"] },
    speedDesc: {
      fast: "Jawaban paling cepat, cocok untuk pertanyaan singkat.",
      balanced: "Keseimbangan antara kecepatan dan kedalaman jawaban.",
      slow: "Jawaban lebih lama muncul, tetapi lebih lengkap dan terstruktur.",
    },
    tones: {
      "santai-profesional": "Santai namun Profesional",
      "formal-eksekutif": "Formal & Terstruktur",
      "ringkas-poin": "Ringkas & Langsung ke Inti",
    },
  },
  en: {
    sourceTitle: "Interviewer Audio Source",
    tabAudio: "Tab Audio",
    mic: "Microphone",
    pickTab: "Choose Meeting Tab Source",
    tabTips: {
      meet: "Click one of the platforms above or the Connect button below, then choose your Google Meet tab in Chrome and tick 'Share tab audio'.",
      zoom: "Choose your Zoom Web tab in the browser and tick 'Share tab audio'. If you use the Zoom Desktop app, use Microphone mode.",
      teams: "Choose your Microsoft Teams Web tab in the browser and make sure 'Share tab audio' is ticked.",
      other: "Choose any browser tab that plays the interview audio and tick 'Share tab audio'.",
    },
    tabLabels: { meet: "Google Meet", zoom: "Zoom Web", teams: "Microsoft Teams", other: "Other Tab" },
    pickMic: "Choose Microphone Device",
    refreshMicTitle: "Reload the microphone list",
    refresh: "Refresh",
    defaultMic: "System Default Microphone",
    micFallback: (n: number) => `Microphone #${n}`,
    micHint: "Suitable for the Zoom Desktop app or when the interviewer's voice comes out of your device speakers.",
    notConnected: "Not connected",
    threshold: (v: number) => `Threshold ${v}`,
    openNewTab: "Open in New Tab",
    disconnect: "Disconnect Audio Source",
    connectTab: "Connect Meeting Tab Audio",
    connectMic: "Connect Microphone",
    triggerTitle: "AI Answer Trigger",
    autoManual: "Auto + Manual",
    manualOnly: "Manual Only",
    silence: "Silence before answering",
    sensitivity: "Voice detection sensitivity",
    toneTitle: "Teleprompter Answer Tone",
    toneAria: "Teleprompter answer tone",
    toneHint: "Same as the setting in the active CV profile. Changes here are saved to the profile too.",
    speedTitle: "AI Response Speed",
    speedLocked: "Available in the Go & Professional plans",
    fastNotice: "Flash mode is available in the Go & Professional plans.",
    seePricing: "See Pricing",
    speedOptions: { fast: ["Flash", "Fastest"], balanced: ["Balanced", "Medium"], slow: ["Slow", "Complete"] },
    speedDesc: {
      fast: "The fastest answers, good for short questions.",
      balanced: "A balance between answer speed and depth.",
      slow: "Answers take longer to appear, but are more complete and structured.",
    },
    tones: {
      "santai-profesional": "Casual yet Professional",
      "formal-eksekutif": "Formal & Structured",
      "ringkas-poin": "Concise & To the Point",
    },
  },
} as const;

const TAB_IDS: TabAppTarget[] = ["meet", "zoom", "teams", "other"];
const TONE_IDS: SpeakingTone[] = ["santai-profesional", "formal-eksekutif", "ringkas-poin"];
const SPEED_IDS: ResponseSpeedMode[] = ["fast", "balanced", "slow"];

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
  const { lang } = useI18n();
  const tx = TEXT[lang];

  const activeTabId: TabAppTarget = TAB_IDS.includes(settings.preferredTabApp)
    ? settings.preferredTabApp
    : "meet";
  const activeTabTip = tx.tabTips[activeTabId];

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

  const segBase = "whitespace-nowrap transition-colors";
  const segActive = "bg-white text-slate-900 shadow-sm";
  const segIdle = "text-slate-600 hover:text-slate-900";

  return (
    <aside className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
      {/* Section 1: Sumber Audio */}
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">{tx.sourceTitle}</h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">{volumeLevel}%</span>
        </div>

        {/* Segmented Control: Tab vs Mic */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => onUpdateSettings({ sourceMode: "tab" })}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md ${segBase} ${
              settings.sourceMode === "tab" ? segActive : segIdle
            }`}
          >
            <Laptop className="w-3.5 h-3.5 shrink-0" />
            <span>{tx.tabAudio}</span>
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ sourceMode: "mic" })}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md ${segBase} ${
              settings.sourceMode === "mic" ? segActive : segIdle
            }`}
          >
            <Mic className="w-3.5 h-3.5 shrink-0" />
            <span>{tx.mic}</span>
          </button>
        </div>

        {settings.sourceMode === "tab" ? (
          <div className="space-y-2.5">
            <span className="block text-xs font-medium text-slate-700">{tx.pickTab}</span>
            <div className="grid grid-cols-2 gap-1.5">
              {TAB_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ preferredTabApp: id });
                    onConnectAudio("tab");
                  }}
                  className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-left transition-colors whitespace-nowrap truncate cursor-pointer ${
                    settings.preferredTabApp === id
                      ? "border-blue-600 bg-blue-50/70 text-blue-900"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {tx.tabLabels[id]}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">{activeTabTip}</p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="mic-device-select" className="text-xs font-medium text-slate-700">
                {tx.pickMic}
              </label>
              <button
                type="button"
                onClick={onRefreshMics}
                title={tx.refreshMicTitle}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                <span>{tx.refresh}</span>
              </button>
            </div>
            <select
              id="mic-device-select"
              value={settings.selectedMicDeviceId}
              onChange={(e) => onUpdateSettings({ selectedMicDeviceId: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="">{tx.defaultMic}</option>
              {availableMics.map((mic, index) => (
                <option key={mic.deviceId || index} value={mic.deviceId}>
                  {mic.label || tx.micFallback(index + 1)}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 leading-relaxed">{tx.micHint}</p>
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
            <span className="truncate">{isStreamConnected ? connectedSourceLabel : tx.notConnected}</span>
            <span className="inline-flex items-center gap-1 shrink-0">
              <Volume2 className="w-3.5 h-3.5" />
              <span className="tabular-nums">{tx.threshold(settings.vadThreshold)}</span>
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
                <span>{tx.openNewTab}</span>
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
            <span>{tx.disconnect}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onConnectAudio(settings.sourceMode)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            {settings.sourceMode === "tab" ? <Laptop className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{settings.sourceMode === "tab" ? tx.connectTab : tx.connectMic}</span>
          </button>
        )}
      </div>

      {/* Section 2: Pemicu & Deteksi Jeda */}
      <div className="p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900">{tx.triggerTitle}</h2>

        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => onUpdateSettings({ triggerMode: "auto-and-manual" })}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md ${segBase} ${
              settings.triggerMode === "auto-and-manual" ? segActive : segIdle
            }`}
          >
            {tx.autoManual}
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ triggerMode: "manual-only" })}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md ${segBase} ${
              settings.triggerMode === "manual-only" ? segActive : segIdle
            }`}
          >
            {tx.manualOnly}
          </button>
        </div>

        {settings.triggerMode === "auto-and-manual" && (
          <div className="space-y-3 pt-1">
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="silence-range" className="text-slate-600">
                  {tx.silence}
                </label>
                <span className="font-mono text-slate-900 tabular-nums">
                  {(settings.silenceDurationMs / 1000).toFixed(1)}s
                </span>
              </div>
              <input
                id="silence-range"
                type="range"
                min={1000}
                max={3500}
                step={200}
                value={settings.silenceDurationMs}
                onChange={(e) => onUpdateSettings({ silenceDurationMs: Number(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor="vad-range" className="text-slate-600">
                  {tx.sensitivity}
                </label>
                <span className="font-mono text-slate-900 tabular-nums">{settings.vadThreshold}</span>
              </div>
              <input
                id="vad-range"
                type="range"
                min={5}
                max={40}
                step={1}
                value={settings.vadThreshold}
                onChange={(e) => onUpdateSettings({ vadThreshold: Number(e.target.value) })}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>
        )}

        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <span className="block text-xs font-medium text-slate-700">{tx.toneTitle}</span>
          <select
            aria-label={tx.toneAria}
            value={activeProfile?.speakingTone ?? "santai-profesional"}
            disabled={!activeProfile}
            onChange={(e) => onChangeSpeakingTone(e.target.value as SpeakingTone)}
            className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:opacity-60"
          >
            {TONE_IDS.map((id) => (
              <option key={id} value={id}>
                {tx.tones[id]}
              </option>
            ))}
          </select>
          <p className="text-[11px] leading-snug text-slate-500">{tx.toneHint}</p>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <span className="block text-xs font-medium text-slate-700">{tx.speedTitle}</span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {SPEED_IDS.map((id) => {
              const locked = id === "fast" && !canUseFast;
              const active = effectiveSpeed === id;
              const [label, caption] = tx.speedOptions[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectSpeed(id)}
                  aria-disabled={locked}
                  title={locked ? tx.speedLocked : caption}
                  className={`flex flex-col items-center justify-center px-2 py-1.5 text-xs font-medium rounded-md ${segBase} ${
                    active
                      ? segActive
                      : locked
                        ? "text-slate-400 cursor-not-allowed"
                        : segIdle
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {locked && <Lock className="w-3 h-3 shrink-0" />}
                    <span>{label}</span>
                  </span>
                  <span className="text-[10px] font-normal text-slate-500">{caption}</span>
                </button>
              );
            })}
          </div>
          {showFastLockNotice && !canUseFast ? (
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200">
              <p className="text-[11px] leading-snug text-amber-900">{tx.fastNotice}</p>
              <button
                type="button"
                onClick={onOpenPricing}
                className="text-[11px] font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                {tx.seePricing}
              </button>
            </div>
          ) : (
            <p className="text-[11px] leading-snug text-slate-500">{tx.speedDesc[effectiveSpeed]}</p>
          )}
        </div>
      </div>
    </aside>
  );
};
