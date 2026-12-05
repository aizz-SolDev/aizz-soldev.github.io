import { InterviewProfile, ResponseSpeedMode } from "../types/interview";
import { auth } from "./firebase";
import { tr } from "./i18n";

export interface StreamInterviewParams {
  audioBase64?: string;
  mimeType?: string;
  manualQuestionText?: string;
  responseSpeed?: ResponseSpeedMode;
  profile?: InterviewProfile;
  recentHistory?: Array<{ question: string; answer: string }>;
  signal?: AbortSignal;
  onStatus?: (stage: "transcribing" | "answering") => void;
  onTranscript?: (text: string) => void;
  onChunk?: (text: string) => void;
  onSilent?: (message: string) => void;
  onDone?: (payload: {
    question: string;
    answer: string;
    detectedLanguage: "id" | "en";
  }) => void;
  onError?: (message: string) => void;
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIndex = result.indexOf(",");
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(new Error(tr("Gagal membaca rekaman audio.", "Failed to read the audio recording.")));
    reader.readAsDataURL(blob);
  });
}

export async function streamInterviewAnswer(
  params: StreamInterviewParams
): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    params.onError?.(tr("Silakan masuk dengan Google untuk menggunakan fitur AI.", "Please sign in with Google to use the AI features."));
    return;
  }
  const idToken = await user.getIdToken();

  const response = await fetch("/api/interview/stream-answer", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    signal: params.signal,
    body: JSON.stringify({
      audioBase64: params.audioBase64,
      mimeType: params.mimeType,
      manualQuestionText: params.manualQuestionText,
      responseSpeed: params.responseSpeed,
      profile: params.profile,
      recentHistory: params.recentHistory,
    }),
  });

  if (!response.ok || !response.body) {
    params.onError?.(
      tr(
        "Gagal terhubung ke server AI. Pastikan koneksi internet stabil dan coba lagi.",
        "Could not connect to the AI server. Make sure your internet connection is stable and try again."
      )
    );
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  const processBlock = (block: string) => {
    const lines = block.split("\n");
    let eventName = "message";
    const dataLines: string[] = [];

    for (const line of lines) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length === 0) return;
    const rawJson = dataLines.join("\n");

    try {
      const payload = JSON.parse(rawJson) as Record<string, unknown>;
      if (eventName === "status") {
        const stage = payload.stage as "transcribing" | "answering";
        params.onStatus?.(stage);
      } else if (eventName === "transcript") {
        params.onTranscript?.(String(payload.text ?? ""));
      } else if (eventName === "chunk") {
        params.onChunk?.(String(payload.text ?? ""));
      } else if (eventName === "silent") {
        params.onSilent?.(String(payload.message ?? ""));
      } else if (eventName === "done") {
        params.onDone?.({
          question: String(payload.question ?? ""),
          answer: String(payload.answer ?? ""),
          detectedLanguage: payload.detectedLanguage === "en" ? "en" : "id",
        });
      } else if (eventName === "error") {
        params.onError?.(
          String(payload.message ?? tr("Terjadi kesalahan saat memproses jawaban.", "An error occurred while processing the answer."))
        );
      }
    } catch {
      // Ignore malformed SSE chunk
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      if (part.trim()) {
        processBlock(part);
      }
    }
  }

  if (buffer.trim()) {
    processBlock(buffer);
  }
}
