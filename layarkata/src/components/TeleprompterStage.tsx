import React, { useEffect, useRef } from "react";
import {
  ArrowDown,
  Mic,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import { AppSettings, SessionStage } from "../types/interview";
import { useI18n } from "../lib/i18n";

interface TeleprompterStageProps {
  stage: SessionStage;
  isStreamConnected: boolean;
  currentQuestion: string;
  currentAnswer: string;
  statusNote: string;
  errorMessage: string | null;
  recordingSeconds: number;
  silenceProgress: number;
  settings: AppSettings;
  isFloatingMode?: boolean;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onListenAgain: () => void;
  onAnswerNow: () => void;
  onTogglePause: () => void;
  onTestSample: () => void;
  onCloseFloating?: () => void;
}

const TEXT = {
  id: {
    stage: {
      idle: "Siap Dihubungkan",
      listening: "Mendengarkan Pewawancara",
      "speech-detected": "Suara Pertanyaan Terdeteksi",
      transcribing: "Mentranskrip Ucapan",
      "streaming-answer": "Menyusun Jawaban",
      ready: "Jawaban Siap Dibaca",
      paused: "Dijeda",
      error: "Perlu Perhatian",
    } as Record<SessionStage, string>,
    seconds: (n: number) => `${n}d`,
    pause: (p: number) => `Jeda ${p}%`,
    smaller: "Perkecil huruf",
    larger: "Perbesar huruf",
    autoScroll: "Auto-gulir",
    closeFloating: "Tutup jendela mengambang",
    questionDetected: "Pertanyaan terdeteksi",
    errorTitle: "Gagal Memproses Audio",
    retry: "Coba Dengarkan Lagi",
    transcribing: "Mentranskrip pertanyaan pewawancara...",
    transcribingBody: "Mengubah rekaman suara menjadi teks konteks sebelum menyusun jawaban.",
    waiting: "Menunggu suara pertanyaan pewawancara",
    stageReady: "Panggung Teleprompter Siap",
    sample: "Uji Contoh: Pertanyaan Time Study",
    resume: "Lanjutkan",
    pauseBtn: "Jeda",
    answerNow: "Jawab Sekarang",
    listenAgain: "Dengarkan Lagi",
    startListening: "Mulai Mendengarkan",
  },
  en: {
    stage: {
      idle: "Ready to Connect",
      listening: "Listening to the Interviewer",
      "speech-detected": "Question Speech Detected",
      transcribing: "Transcribing Speech",
      "streaming-answer": "Writing the Answer",
      ready: "Answer Ready to Read",
      paused: "Paused",
      error: "Needs Attention",
    } as Record<SessionStage, string>,
    seconds: (n: number) => `${n}s`,
    pause: (p: number) => `Pause ${p}%`,
    smaller: "Decrease font size",
    larger: "Increase font size",
    autoScroll: "Auto-scroll",
    closeFloating: "Close floating window",
    questionDetected: "Detected question",
    errorTitle: "Failed to Process Audio",
    retry: "Try Listening Again",
    transcribing: "Transcribing the interviewer's question...",
    transcribingBody: "Converting the audio into context text before writing the answer.",
    waiting: "Waiting for the interviewer's question",
    stageReady: "Teleprompter Stage Ready",
    sample: "Try a Sample: Time Study Question",
    resume: "Resume",
    pauseBtn: "Pause",
    answerNow: "Answer Now",
    listenAgain: "Listen Again",
    startListening: "Start Listening",
  },
} as const;

export const TeleprompterStage: React.FC<TeleprompterStageProps> = ({
  stage,
  isStreamConnected,
  currentQuestion,
  currentAnswer,
  statusNote,
  errorMessage,
  recordingSeconds,
  silenceProgress,
  settings,
  isFloatingMode = false,
  onUpdateSettings,
  onListenAgain,
  onAnswerNow,
  onTogglePause,
  onTestSample,
  onCloseFloating,
}) => {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll smoothly while answer streams in or auto-scroll is active
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || !settings.autoScrollEnabled) return;

    if (stage === "streaming-answer") {
      el.scrollTop = el.scrollHeight;
    }
  }, [currentAnswer, stage, settings.autoScrollEnabled]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || !settings.autoScrollEnabled || stage !== "ready" || !currentAnswer) {
      return;
    }

    const timer = window.setInterval(() => {
      if (el.scrollTop + el.clientHeight < el.scrollHeight - 2) {
        el.scrollTop += 1;
      }
    }, Math.max(20, 85 - settings.scrollSpeed));

    return () => window.clearInterval(timer);
  }, [stage, currentAnswer, settings.autoScrollEnabled, settings.scrollSpeed]);

  const stageDotColor =
    stage === "listening" || stage === "speech-detected"
      ? "bg-emerald-500"
      : stage === "transcribing" || stage === "streaming-answer"
        ? "bg-amber-500"
        : stage === "error"
          ? "bg-red-500"
          : stage === "ready"
            ? "bg-blue-500"
            : "bg-slate-500";

  const paragraphs = currentAnswer
    ? currentAnswer
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <div
      className={`flex flex-col bg-[#0B0F17] text-slate-100 border border-slate-800 ${
        isFloatingMode
          ? "h-full w-full rounded-xl shadow-2xl"
          : "h-full min-h-[540px] rounded-xl"
      }`}
    >
      {/* Teleprompter Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-800/90 bg-[#111723] rounded-t-xl">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${stageDotColor}`} aria-hidden="true" />
          <span className="text-xs font-medium text-slate-200 whitespace-nowrap">{tx.stage[stage]}</span>
          {stage === "speech-detected" && (
            <>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="font-mono text-xs text-emerald-400 tabular-nums whitespace-nowrap">
                {tx.seconds(recordingSeconds)}
              </span>
            </>
          )}
          {stage === "speech-detected" &&
            settings.triggerMode === "auto-and-manual" &&
            silenceProgress > 5 && (
              <>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-xs text-amber-300 tabular-nums whitespace-nowrap">
                  {tx.pause(silenceProgress)}
                </span>
              </>
            )}
        </div>

        {/* Font size & scroll controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onUpdateSettings({ fontSizePx: Math.max(16, settings.fontSizePx - 2) })}
            title={tx.smaller}
            className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-xs text-slate-300 tabular-nums w-8 text-center">
            {settings.fontSizePx}
          </span>
          <button
            type="button"
            onClick={() => onUpdateSettings({ fontSizePx: Math.min(36, settings.fontSizePx + 2) })}
            title={tx.larger}
            className="p-1.5 rounded-md text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>

          <span className="w-px h-4 bg-slate-800 mx-1" aria-hidden="true" />

          <button
            type="button"
            onClick={() => onUpdateSettings({ autoScrollEnabled: !settings.autoScrollEnabled })}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              settings.autoScrollEnabled
                ? "bg-slate-800 text-blue-300"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span>{tx.autoScroll}</span>
          </button>

          {isFloatingMode && onCloseFloating && (
            <button
              type="button"
              onClick={onCloseFloating}
              title={tx.closeFloating}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Question Context Banner */}
      {currentQuestion && (
        <div className="px-5 py-2.5 border-b border-slate-800/80 bg-[#0F1520]">
          <p className="text-xs text-slate-400 mb-0.5">{tx.questionDetected}</p>
          <p className="text-sm text-slate-200 leading-snug">{currentQuestion}</p>
        </div>
      )}

      {/* Main Reading Viewport */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto prompter-scroll px-6 py-5">
        {errorMessage ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-8">
            <p className="text-sm font-medium text-red-400 mb-2">{tx.errorTitle}</p>
            <p className="text-sm text-slate-300 leading-relaxed mb-5">{errorMessage}</p>
            <button
              type="button"
              onClick={onListenAgain}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{tx.retry}</span>
            </button>
          </div>
        ) : stage === "transcribing" ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-10">
            <p className="text-base font-medium text-slate-200 mb-1">{tx.transcribing}</p>
            <p className="text-sm text-slate-400">{tx.transcribingBody}</p>
          </div>
        ) : paragraphs.length > 0 ? (
          <div className="max-w-3xl mx-auto space-y-4">
            {paragraphs.map((paragraph, index) => (
              <p
                key={index}
                style={{ fontSize: `${settings.fontSizePx}px`, lineHeight: 1.62 }}
                className="font-normal tracking-[0.01em] text-slate-50"
              >
                {paragraph}
              </p>
            ))}
            {stage === "streaming-answer" && (
              <span
                className="inline-block w-2 h-5 bg-blue-400 align-middle ml-1 animate-pulse"
                aria-hidden="true"
              />
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto py-8">
            <p className="text-base font-medium text-slate-100 mb-2">
              {isStreamConnected ? tx.waiting : tx.stageReady}
            </p>
            <p className="text-sm text-slate-400 leading-relaxed mb-6">{statusNote}</p>
            {!isFloatingMode && (
              <button
                type="button"
                onClick={onTestSample}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 bg-[#141B29] hover:bg-slate-800 text-slate-200 text-sm font-medium transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 text-blue-400" />
                <span>{tx.sample}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-slate-800/90 bg-[#111723] rounded-b-xl">
        <p className="text-xs text-slate-400 truncate max-w-[260px] sm:max-w-sm">{statusNote}</p>

        <div className="flex items-center gap-2 shrink-0">
          {isStreamConnected && (
            <button
              type="button"
              onClick={onTogglePause}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              {stage === "paused" ? (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>{tx.resume}</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>{tx.pauseBtn}</span>
                </>
              )}
            </button>
          )}

          {(stage === "listening" || stage === "speech-detected") && (
            <button
              type="button"
              onClick={onAnswerNow}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Square className="w-3.5 h-3.5" />
              <span>{tx.answerNow}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onListenAgain}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            {isStreamConnected ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{tx.listenAgain}</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5" />
                <span>{tx.startListening}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
