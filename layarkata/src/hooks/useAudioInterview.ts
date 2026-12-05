import { useCallback, useEffect, useRef, useState } from "react";
import { blobToBase64, streamInterviewAnswer } from "../lib/sseClient";
import { tr } from "../lib/i18n";
import {
  AppSettings,
  InterviewProfile,
  SessionQAItem,
  SessionStage,
} from "../types/interview";

interface UseAudioInterviewOptions {
  settings: AppSettings;
  activeProfile: InterviewProfile;
  recentHistory: SessionQAItem[];
  onSaveQA: (item: SessionQAItem) => void;
}

const WAVEFORM_BAR_COUNT = 28;

function pickSupportedAudioMime(): string {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  for (const mime of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return "";
}

export function useAudioInterview({
  settings,
  activeProfile,
  recentHistory,
  onSaveQA,
}: UseAudioInterviewOptions) {
  const [stage, setStage] = useState<SessionStage>("idle");
  const [isStreamConnected, setIsStreamConnected] = useState(false);
  const [connectedSourceLabel, setConnectedSourceLabel] = useState<string>("");
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [waveformBars, setWaveformBars] = useState<number[]>(() =>
    Array(WAVEFORM_BAR_COUNT).fill(6)
  );
  const [silenceProgress, setSilenceProgress] = useState(0);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusNote, setStatusNote] = useState<string>(() =>
    tr(
      "Pilih sumber audio untuk mulai menangkap suara pewawancara.",
      "Choose an audio source to start capturing the interviewer's voice."
    )
  );
  const [availableMics, setAvailableMics] = useState<MediaDeviceInfo[]>([]);

  const refreshMics = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.enumerateDevices
    ) {
      return;
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const mics = devices.filter((d) => d.kind === "audioinput");
      setAvailableMics(mics);
    } catch {
      // Ignore enumerate failure
    }
  }, []);

  useEffect(() => {
    void refreshMics();
    const mediaDevices = navigator.mediaDevices;
    if (!mediaDevices?.addEventListener) return;
    const onChange = () => {
      void refreshMics();
    };
    mediaDevices.addEventListener("devicechange", onChange);
    return () => {
      mediaDevices.removeEventListener("devicechange", onChange);
    };
  }, [refreshMics]);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const activeControlRef = useRef<{ discard: boolean; recycle: boolean } | null>(null);
  const rafRef = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stageRef = useRef<SessionStage>("idle");
  const settingsRef = useRef(settings);
  const profileRef = useRef(activeProfile);
  const historyRef = useRef(recentHistory);
  const onSaveQARef = useRef(onSaveQA);
  const startRecorderCycleRef = useRef<(() => void) | null>(null);

  const hasSpeechStartedRef = useRef(false);
  const lastSpeechTimeRef = useRef(0);
  const speechStartTimeRef = useRef(0);
  const recorderStartedAtRef = useRef(0);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    profileRef.current = activeProfile;
  }, [activeProfile]);

  useEffect(() => {
    historyRef.current = recentHistory;
  }, [recentHistory]);

  useEffect(() => {
    onSaveQARef.current = onSaveQA;
  }, [onSaveQA]);

  const setStageSync = useCallback((next: SessionStage) => {
    stageRef.current = next;
    setStage(next);
  }, []);

  const stopRecorderSilently = useCallback(() => {
    if (activeControlRef.current) {
      activeControlRef.current.discard = true;
      activeControlRef.current.recycle = false;
    }
    const rec = recorderRef.current;
    if (rec && rec.state !== "inactive") {
      try {
        rec.stop();
      } catch {
        // Ignore stop errors
      }
    }
    recorderRef.current = null;
    activeControlRef.current = null;
  }, []);

  const processRecordedBlob = useCallback(
    async (audioBlob: Blob, mimeType: string) => {
      if (audioBlob.size < 1200) {
        setStatusNote(tr("Potongan suara terlalu singkat. Kembali mendengarkan...", "Audio clip too short. Listening again..."));
        if (streamRef.current) {
          startRecorderCycleRef.current?.();
        } else {
          setStageSync("idle");
        }
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setErrorMessage(null);
      setCurrentAnswer("");
      setStageSync("transcribing");
      setStatusNote(tr("Mengenali pertanyaan pewawancara...", "Recognizing the interviewer's question..."));

      try {
        const base64 = await blobToBase64(audioBlob);
        let streamedText = "";

        await streamInterviewAnswer({
          audioBase64: base64,
          mimeType,
          responseSpeed: settingsRef.current.responseSpeed,
          profile: profileRef.current,
          recentHistory: historyRef.current.slice(0, 2).map((h) => ({
            question: h.questionTranscript,
            answer: h.answerText,
          })),
          signal: controller.signal,
          onStatus: (serverStage) => {
            if (serverStage === "transcribing") {
              setStageSync("transcribing");
              setStatusNote(tr("Mengenali pertanyaan pewawancara...", "Recognizing the interviewer's question..."));
            } else if (serverStage === "answering") {
              setStageSync("streaming-answer");
              setStatusNote(tr("Menyusun jawaban natural untuk teleprompter...", "Writing a natural answer for the teleprompter..."));
            }
          },
          onTranscript: (text) => {
            setCurrentQuestion(text);
          },
          onChunk: (piece) => {
            streamedText += piece;
            setCurrentAnswer(streamedText);
          },
          onSilent: (msg) => {
            setStatusNote(
              msg || tr("Tidak terdengar ucapan jelas. Tetap mendengarkan...", "No clear speech heard. Still listening...")
            );
            if (streamRef.current) {
              startRecorderCycleRef.current?.();
            } else {
              setStageSync("idle");
            }
          },
          onDone: ({ question, answer, detectedLanguage }) => {
            setCurrentQuestion(question);
            setCurrentAnswer(answer);
            setStageSync("ready");
            setStatusNote(
              tr(
                "Jawaban siap dibaca. Klik 'Dengarkan Lagi' setelah Anda selesai menjawab.",
                "Answer ready to read. Click 'Listen Again' after you finish answering."
              )
            );
            onSaveQARef.current({
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              timestamp: Date.now(),
              detectedLanguage,
              questionTranscript: question,
              answerText: answer,
              profileName: profileRef.current.name,
            });
          },
          onError: (msg) => {
            setErrorMessage(msg);
            setStageSync("error");
            setStatusNote(tr("Pemrosesan terhenti. Anda bisa coba dengarkan lagi.", "Processing stopped. You can try listening again."));
          },
        });
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setErrorMessage(
          tr(
            "Koneksi terputus saat memproses audio. Pastikan server berjalan dan coba lagi.",
            "The connection dropped while processing audio. Make sure the server is running and try again."
          )
        );
        setStageSync("error");
      }
    },
    [setStageSync]
  );

  const startRecorderCycle = useCallback(() => {
    const stream = streamRef.current;
    if (!stream) return;

    const audioOnlyStream = new MediaStream(stream.getAudioTracks());
    if (audioOnlyStream.getAudioTracks().length === 0) {
      setErrorMessage(tr("Track audio tidak ditemukan pada sumber yang dipilih.", "No audio track was found on the selected source."));
      setStageSync("error");
      return;
    }

    stopRecorderSilently();

    const mimeType = pickSupportedAudioMime();
    let recorder: MediaRecorder;
    try {
      recorder = mimeType
        ? new MediaRecorder(audioOnlyStream, {
            mimeType,
            audioBitsPerSecond: 32000,
          })
        : new MediaRecorder(audioOnlyStream, { audioBitsPerSecond: 32000 });
    } catch {
      recorder = new MediaRecorder(audioOnlyStream);
    }

    const localChunks: Blob[] = [];
    const control = { discard: false, recycle: false };
    activeControlRef.current = control;
    hasSpeechStartedRef.current = false;
    lastSpeechTimeRef.current = 0;
    speechStartTimeRef.current = 0;
    recorderStartedAtRef.current = Date.now();
    setSilenceProgress(0);
    setRecordingSeconds(0);

    recorder.ondataavailable = (event: BlobEvent) => {
      if (event.data && event.data.size > 0) {
        localChunks.push(event.data);
      }
    };

    recorder.onstop = () => {
      if (control.discard) {
        if (
          control.recycle &&
          streamRef.current &&
          (stageRef.current === "listening" || stageRef.current === "speech-detected")
        ) {
          setTimeout(() => {
            if (streamRef.current && stageRef.current === "listening") {
              startRecorderCycleRef.current?.();
            }
          }, 20);
        }
        return;
      }

      const usedMime = recorder.mimeType || mimeType || "audio/webm";
      const blob = new Blob(localChunks, { type: usedMime });
      void processRecordedBlob(blob, usedMime);
    };

    recorder.start(250);
    recorderRef.current = recorder;
    setStageSync("listening");
    setStatusNote(tr("Sedang mendengarkan suara pewawancara...", "Listening to the interviewer's voice..."));
  }, [processRecordedBlob, setStageSync, stopRecorderSilently]);

  useEffect(() => {
    startRecorderCycleRef.current = startRecorderCycle;
  }, [startRecorderCycle]);

  const disconnectAudio = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopRecorderSilently();
    abortRef.current?.abort();

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setIsStreamConnected(false);
    setConnectedSourceLabel("");
    setVolumeLevel(0);
    setWaveformBars(Array(WAVEFORM_BAR_COUNT).fill(6));
    setSilenceProgress(0);
    setRecordingSeconds(0);
    setStageSync("idle");
    setStatusNote(tr("Sumber audio terputus. Hubungkan kembali untuk mulai mendengarkan.", "Audio source disconnected. Reconnect to start listening."));
  }, [setStageSync, stopRecorderSilently]);

  const runMeterLoop = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;

    const dataArray = new Uint8Array(analyser.fftSize);
    const freqArray = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      if (!analyserRef.current) return;

      analyser.getByteTimeDomainData(dataArray);
      let sumSquares = 0;
      for (let i = 0; i < dataArray.length; i += 1) {
        const normalized = (dataArray[i] - 128) / 128;
        sumSquares += normalized * normalized;
      }
      const rms = Math.sqrt(sumSquares / dataArray.length);
      const scaledLevel = Math.min(100, Math.round(rms * 320));
      setVolumeLevel(scaledLevel);

      analyser.getByteFrequencyData(freqArray);
      const bars: number[] = [];
      const step = Math.max(1, Math.floor(freqArray.length / 2 / WAVEFORM_BAR_COUNT));
      for (let i = 0; i < WAVEFORM_BAR_COUNT; i += 1) {
        const val = freqArray[i * step] ?? 0;
        bars.push(Math.max(6, Math.round((val / 255) * 100)));
      }
      setWaveformBars(bars);

      const now = Date.now();
      const activeStage = stageRef.current;
      const curSettings = settingsRef.current;

      if (activeStage === "listening" || activeStage === "speech-detected") {
        if (scaledLevel >= curSettings.vadThreshold) {
          if (!hasSpeechStartedRef.current) {
            hasSpeechStartedRef.current = true;
            speechStartTimeRef.current = now;
            setStageSync("speech-detected");
            setStatusNote(tr("Pertanyaan terdeteksi... terus merekam.", "Question detected... still recording."));
          }
          lastSpeechTimeRef.current = now;
          setSilenceProgress(0);
        } else if (hasSpeechStartedRef.current) {
          const elapsedSilence = now - lastSpeechTimeRef.current;
          if (curSettings.triggerMode === "auto-and-manual") {
            const pct = Math.min(
              100,
              Math.round((elapsedSilence / curSettings.silenceDurationMs) * 100)
            );
            setSilenceProgress(pct);

            if (elapsedSilence >= curSettings.silenceDurationMs) {
              const spokenDuration = lastSpeechTimeRef.current - speechStartTimeRef.current;
              if (spokenDuration >= 450 && recorderRef.current?.state === "recording") {
                if (activeControlRef.current) {
                  activeControlRef.current.discard = false;
                }
                recorderRef.current.stop();
              } else {
                // Too brief (click/cough), reset speech flag
                hasSpeechStartedRef.current = false;
                setSilenceProgress(0);
                setStageSync("listening");
              }
            }
          }
        } else {
          // No speech yet: recycle rolling buffer every 4.5s so payload stays small and fast
          if (now - recorderStartedAtRef.current > 4500) {
            if (recorderRef.current?.state === "recording") {
              if (activeControlRef.current) {
                activeControlRef.current.discard = true;
                activeControlRef.current.recycle = true;
              }
              recorderRef.current.stop();
            }
          }
        }

        if (hasSpeechStartedRef.current && speechStartTimeRef.current > 0) {
          setRecordingSeconds(
            Math.max(1, Math.round((now - speechStartTimeRef.current) / 1000))
          );
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [setStageSync]);

  const connectAndListen = useCallback(
    async (modeOverride?: "tab" | "mic") => {
      const mode = modeOverride ?? settingsRef.current.sourceMode;
      disconnectAudio();
      setErrorMessage(null);

      try {
        let stream: MediaStream;
        let label: string;

        if (mode === "tab") {
          const displayStream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: {
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false,
            } as MediaTrackConstraints,
          });

          // Stop video tracks immediately so we only capture tab/system audio
          displayStream.getVideoTracks().forEach((vt) => vt.stop());

          if (displayStream.getAudioTracks().length === 0) {
            throw new Error("NO_TAB_AUDIO");
          }

          stream = displayStream;
          const trackLabel = displayStream.getAudioTracks()[0]?.label;
          label = trackLabel
            ? `Tab Audio (${trackLabel})`
            : tr("Audio Tab Browser", "Browser Tab Audio");
        } else {
          const selectedId = settingsRef.current.selectedMicDeviceId;
          const micStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              deviceId: selectedId ? { exact: selectedId } : undefined,
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          stream = micStream;
          const trackLabel = micStream.getAudioTracks()[0]?.label;
          label = trackLabel
            ? `${tr("Mikrofon", "Microphone")} (${trackLabel})`
            : tr("Mikrofon Perangkat", "Device Microphone");
          void refreshMics();
        }

        stream.getAudioTracks().forEach((track) => {
          track.onended = () => {
            disconnectAudio();
          };
        });

        const AudioContextCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioContextCtor();
        if (ctx.state === "suspended") {
          await ctx.resume();
        }

        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.75;
        source.connect(analyser);

        streamRef.current = stream;
        audioCtxRef.current = ctx;
        analyserRef.current = analyser;

        setIsStreamConnected(true);
        setConnectedSourceLabel(label);
        runMeterLoop();
        startRecorderCycle();
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        const inIframe = typeof window !== "undefined" && window.self !== window.top;
        if (msg === "NO_TAB_AUDIO") {
          setErrorMessage(
            tr(
              "Audio tab tidak ikut dibagikan. Saat memilih tab Google Meet atau Zoom, pastikan kotak 'Share tab audio' / 'Bagikan audio tab' dicentang.",
              "Tab audio was not shared. When you pick the Google Meet or Zoom tab, make sure the 'Share tab audio' box is ticked."
            )
          );
        } else if (
          mode === "tab" &&
          (msg.toLowerCase().includes("permissions policy") ||
            msg.toLowerCase().includes("disallowed") ||
            (inIframe && msg.includes("NotAllowedError")))
        ) {
          setErrorMessage(
            tr(
              "Berbagi Audio Tab dibatasi oleh bingkai pratinjau. Klik 'Buka di Tab Baru' di bawah untuk memilih tab Google Meet/Zoom/Teams langsung, atau pilih mode Mikrofon.",
              "Tab audio sharing is blocked inside the preview frame. Click 'Open in New Tab' below to pick your Google Meet/Zoom/Teams tab directly, or use Microphone mode."
            )
          );
        } else if (msg.includes("Permission denied") || msg.includes("NotAllowedError")) {
          setErrorMessage(
            mode === "tab"
              ? tr(
                  "Pemilihan tab dibatalkan atau izin berbagi audio tidak diberikan.",
                  "Tab selection was cancelled or audio sharing permission was not granted."
                )
              : tr(
                  "Izin mikrofon ditolak browser. Aktifkan izin mikrofon di bilah alamat browser lalu coba lagi.",
                  "The browser denied microphone permission. Enable it in the address bar, then try again."
                )
          );
        } else {
          setErrorMessage(
            tr(
              "Tidak dapat mengakses sumber audio. Periksa perangkat Anda atau coba buka di tab browser baru.",
              "Could not access the audio source. Check your device or try opening the app in a new browser tab."
            )
          );
        }
        setStageSync("error");
      }
    },
    [disconnectAudio, runMeterLoop, setStageSync, startRecorderCycle]
  );

  const triggerAnswerNow = useCallback(() => {
    const rec = recorderRef.current;
    if (rec && rec.state === "recording") {
      if (!hasSpeechStartedRef.current) {
        setStatusNote(
          tr("Belum terdengar suara pertanyaan. Tetap mendengarkan...", "No question heard yet. Still listening...")
        );
        return;
      }
      if (activeControlRef.current) {
        activeControlRef.current.discard = false;
        activeControlRef.current.recycle = false;
      }
      rec.stop();
    } else if (!isStreamConnected) {
      setErrorMessage(
        tr("Hubungkan audio terlebih dahulu sebelum memproses suara.", "Connect audio first before processing speech.")
      );
    }
  }, [isStreamConnected]);

  const listenAgain = useCallback(() => {
    abortRef.current?.abort();
    setErrorMessage(null);
    setCurrentQuestion("");
    setCurrentAnswer("");
    if (isStreamConnected && streamRef.current) {
      startRecorderCycle();
    } else {
      void connectAndListen();
    }
  }, [connectAndListen, isStreamConnected, startRecorderCycle]);

  const togglePause = useCallback(() => {
    if (!isStreamConnected) return;
    if (stageRef.current === "paused") {
      startRecorderCycle();
    } else if (
      stageRef.current === "listening" ||
      stageRef.current === "speech-detected" ||
      stageRef.current === "ready"
    ) {
      stopRecorderSilently();
      setStageSync("paused");
      setStatusNote(tr("Pendengaran dijeda sementara.", "Listening is paused for now."));
    }
  }, [isStreamConnected, setStageSync, startRecorderCycle, stopRecorderSilently]);

  const submitManualQuestion = useCallback(
    async (questionText: string) => {
      const trimmed = questionText.trim();
      if (!trimmed) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      stopRecorderSilently();
      setErrorMessage(null);
      setCurrentQuestion(trimmed);
      setCurrentAnswer("");
      setStageSync("streaming-answer");
      setStatusNote(tr("Menyusun jawaban natural untuk teleprompter...", "Writing a natural answer for the teleprompter..."));

      try {
        let streamedText = "";
        await streamInterviewAnswer({
          manualQuestionText: trimmed,
          responseSpeed: settingsRef.current.responseSpeed,
          profile: profileRef.current,
          recentHistory: historyRef.current.slice(0, 2).map((h) => ({
            question: h.questionTranscript,
            answer: h.answerText,
          })),
          signal: controller.signal,
          onChunk: (piece) => {
            streamedText += piece;
            setCurrentAnswer(streamedText);
          },
          onDone: ({ question, answer, detectedLanguage }) => {
            setCurrentQuestion(question);
            setCurrentAnswer(answer);
            setStageSync("ready");
            setStatusNote(
              tr(
                "Jawaban siap dibaca. Klik 'Dengarkan Lagi' untuk kembali menangkap suara.",
                "Answer ready to read. Click 'Listen Again' to start capturing audio again."
              )
            );
            onSaveQARef.current({
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              timestamp: Date.now(),
              detectedLanguage,
              questionTranscript: question,
              answerText: answer,
              profileName: profileRef.current.name,
            });
          },
          onError: (msg) => {
            setErrorMessage(msg);
            setStageSync("error");
          },
        });
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        setErrorMessage(tr("Gagal memproses pertanyaan. Silakan coba lagi.", "Failed to process the question. Please try again."));
        setStageSync("error");
      }
    },
    [setStageSync, stopRecorderSilently]
  );

  useEffect(() => {
    return () => {
      disconnectAudio();
    };
  }, [disconnectAudio]);

  return {
    stage,
    isStreamConnected,
    connectedSourceLabel,
    availableMics,
    refreshMics,
    volumeLevel,
    waveformBars,
    silenceProgress,
    recordingSeconds,
    currentQuestion,
    currentAnswer,
    errorMessage,
    statusNote,
    connectAndListen,
    disconnectAudio,
    triggerAnswerNow,
    listenAgain,
    togglePause,
    submitManualQuestion,
  };
}
