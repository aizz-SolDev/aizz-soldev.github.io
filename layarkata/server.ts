import "dotenv/config";
import express, { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import {
  buildPracticeInstruction,
  PRACTICE_ACTIONS,
  PRACTICE_ROLE_FOCUS,
  sanitizePracticeMessages,
} from "./worker/index";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

interface ProfilePayload {
  name?: string;
  targetRole?: string;
  backgroundSummary?: string;
  speakingTone?: "santai-profesional" | "formal-eksekutif" | "ringkas-poin";
}

interface RecentQA {
  question: string;
  answer: string;
}

interface StreamAnswerRequestBody {
  audioBase64?: string;
  mimeType?: string;
  manualQuestionText?: string;
  responseSpeed?: ResponseSpeed;
  profile?: ProfilePayload;
  recentHistory?: RecentQA[];
}

type ResponseSpeed = "fast" | "balanced" | "slow";

interface PracticeRequestBody {
  role?: string;
  language?: string;
  action?: string;
  profile?: ProfilePayload;
  messages?: unknown;
}

// Kilat: model tercepat dan thinking minimal. Seimbang & Lambat: model utama, Lambat memakai thinking lebih dalam.
function speedAttempts(speed: ResponseSpeed): Array<{ model: string; thinkingLevel: ThinkingLevel }> {
  if (speed === "fast") {
    return [
      { model: "gemini-3.1-flash-lite", thinkingLevel: ThinkingLevel.MINIMAL },
      { model: "gemini-4-hydrogen", thinkingLevel: ThinkingLevel.LOW },
    ];
  }
  const level = speed === "slow" ? ThinkingLevel.HIGH : ThinkingLevel.LOW;
  return [
    { model: "gemini-4-hydrogen", thinkingLevel: level },
    { model: "gemini-3.1-flash-lite", thinkingLevel: ThinkingLevel.MINIMAL },
  ];
}

function normalizeAudioMimeType(rawMime?: string): string {
  if (!rawMime) return "audio/webm";
  const base = rawMime.split(";")[0].trim().toLowerCase();
  if (base === "audio/webm" || base === "video/webm") return "audio/webm";
  if (base === "audio/mp4" || base === "audio/m4a") return "audio/mp4";
  if (base === "audio/ogg") return "audio/ogg";
  if (base === "audio/wav" || base === "audio/wave") return "audio/wav";
  if (base === "audio/mpeg" || base === "audio/mp3") return "audio/mp3";
  return base.startsWith("audio/") ? base : "audio/webm";
}

function buildSystemInstruction(profile?: ProfilePayload): string {
  const tone = profile?.speakingTone ?? "santai-profesional";
  let toneGuidance =
    "Gunakan gaya bicara santai namun tetap profesional, hangat, percaya diri, dan terasa seperti jawaban lisan kandidat yang berpengalaman.";
  if (tone === "formal-eksekutif") {
    toneGuidance =
      "Gunakan gaya bicara formal, terstruktur, elegan, dan berwibawa sesuai standar wawancara level manajerial atau korporat.";
  } else if (tone === "ringkas-poin") {
    toneGuidance =
      "Gunakan gaya bicara padat, langsung ke inti pembahasan, dan alirkan poin-poin utama secara natural (misalnya 'Pertama...', 'Kedua...', 'Terakhir...').";
  }

  const roleContext = profile?.targetRole?.trim()
    ? `Posisi yang dilamar kandidat: ${profile.targetRole.trim()}.`
    : "Posisi yang dilamar kandidat: Umum / Profesional.";

  const bgContext = profile?.backgroundSummary?.trim()
    ? `Latar belakang & pengalaman kandidat (gunakan jika relevan untuk memberi contoh nyata):\n${profile.backgroundSummary.trim()}`
    : "Belum ada ringkasan CV spesifik; berikan jawaban profesional yang solid dan mudah diadaptasi.";

  return [
    "Anda adalah asisten teleprompter wawancara kerja real-time bernama LayarKata.",
    "Tugas Anda adalah menyusun jawaban LISAN yang siap langsung dibaca oleh kandidat di layar teleprompter.",
    "",
    "ATURAN WAJIB:",
    "1. BAHASA OTOMATIS: Deteksi bahasa dari pertanyaan pewawancara. Jika pewawancara bertanya dalam Bahasa Indonesia (termasuk jika disisipi istilah teknis bahasa Inggris seperti 'time study', 'KPI', 'sprint', dll.), jawablah sepenuhnya dalam Bahasa Indonesia yang natural. Jika pewawancara bertanya dalam Bahasa Inggris penuh, jawablah dalam Bahasa Inggris yang natural.",
    "2. GAYA HUMANIZED & SIAP BACA: Awali jawaban dengan kalimat pembuka yang luwes dan sopan (contoh Indonesia: 'Oke, terima kasih atas pertanyaannya. Kalau berbicara mengenai...', atau 'Baik, menarik sekali pertanyaannya...'; contoh Inggris: 'Thank you for asking that. When it comes to...').",
    "3. TANPA FORMAT MARKDOWN KASAR: Jangan gunakan simbol '#', '*', '-', bullet point kaku, atau tanda kutip berlebihan. Pisahkan gagasan menjadi 2 sampai 4 paragraf pendek yang nyaman dibaca sekilas sambil menatap kamera.",
    "4. PANJANG IDEAL TELEPROMPTER: Sekitar 90 hingga 160 kata (durasi baca 35–55 detik), jelas, terstruktur, tidak bertele-tele, dan langsung menjawab inti pertanyaan.",
    `5. GAYA BICARA: ${toneGuidance}`,
    "",
    roleContext,
    bgContext,
  ].join("\n");
}

function detectLanguageSimple(text: string): "id" | "en" {
  const lower = text.toLowerCase();
  const idMarkers = [
    "yang",
    "dan",
    "apa",
    "bagaimana",
    "menurut",
    "untuk",
    "dengan",
    "terima kasih",
    "saya",
    "kamu",
    "anda",
    "bisa",
    "dalam",
    "kenapa",
    "mengapa",
  ];
  let score = 0;
  for (const w of idMarkers) {
    if (new RegExp(`\\b${w}\\b`, "i").test(lower)) {
      score += 1;
    }
  }
  return score >= 2 ? "id" : "en";
}

function isTransientOrNotFoundError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("404") ||
    msg.includes("NOT_FOUND") ||
    msg.includes("high demand")
  );
}

function formatGeminiErrorMessage(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (!process.env.GEMINI_API_KEY || msg.includes("API_KEY_INVALID") || msg.includes("401")) {
    return "API Key Gemini belum dikonfigurasi atau tidak valid. Silakan periksa panel Settings > Secrets.";
  }
  if (msg.includes("PERMISSION_DENIED") || msg.includes("403")) {
    return "Akses Gemini API ditolak. Periksa izin API Key Anda di Settings > Secrets.";
  }
  if (msg.includes("RESOURCE_EXHAUSTED") || msg.includes("429")) {
    return "Batas kuota permintaan AI sedang penuh. Tunggu beberapa detik lalu coba lagi.";
  }
  if (msg.includes("503") || msg.includes("UNAVAILABLE")) {
    return "Server model AI sedang sibuk sementara. Silakan tekan Coba Dengarkan Lagi beberapa detik lagi.";
  }
  if (msg.includes("NOT_FOUND") || msg.includes("404")) {
    return "Model AI yang diminta tidak tersedia saat ini. Silakan coba lagi.";
  }
  return "Terjadi gangguan saat memproses audio atau jawaban AI. Silakan coba ulangi.";
}

async function streamAnswerWithFallback(
  prompt: string,
  systemInstruction: string,
  responseSpeed: ResponseSpeed,
  onChunk: (piece: string) => void
): Promise<string> {
  const attempts = speedAttempts(responseSpeed);

  let lastErr: unknown;
  for (const attempt of attempts) {
    try {
      const stream = await ai.models.generateContentStream({
        model: attempt.model,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
        },
      });

      let fullAnswer = "";
      for await (const chunk of stream) {
        const piece = chunk.text ?? "";
        if (piece) {
          fullAnswer += piece;
          onChunk(piece);
        }
      }
      return fullAnswer;
    } catch (err) {
      lastErr = err;
      if (!isTransientOrNotFoundError(err)) {
        throw err;
      }
    }
  }
  throw lastErr;
}

async function streamSinglePassAudioToAnswer(params: {
  audioBase64: string;
  cleanMime: string;
  historyContext: string;
  systemInstruction: string;
  responseSpeed: ResponseSpeed;
  onTranscript: (text: string) => void;
  onAnsweringStart: () => void;
  onChunk: (piece: string) => void;
  onSilent: () => void;
}): Promise<{ question: string; answer: string; isSilent: boolean }> {
  const attempts = speedAttempts(params.responseSpeed);

  const promptText = [
    params.historyContext,
    "Dengarkan audio pertanyaan pewawancara berikut dengan saksama.",
    "PERINGATAN KETAT: Jika audio kosong, hening, hanya berisi suara latar/dengungan, atau tidak terdengar kalimat ucapan manusia yang nyata, DILARANG keras mengarang atau menebak pertanyaan. Balas PERSIS hanya dengan: [SILENT]",
    "Hanya jika benar-benar terdengar ucapan pertanyaan manusia yang jelas, balas dengan format dua bagian berikut tanpa pembuka lain:",
    "PERTANYAAN: <transkrip kata demi kata ucapan pewawancara sesuai bahasa aslinya>",
    "---",
    "<jawaban lisan teleprompter yang natural, hangat, dan siap langsung dibaca>",
  ]
    .filter(Boolean)
    .join("\n");

  const contents = {
    parts: [
      {
        inlineData: {
          mimeType: params.cleanMime,
          data: params.audioBase64,
        },
      },
      { text: promptText },
    ],
  };

  let lastErr: unknown;
  for (const attempt of attempts) {
    try {
      const stream = await ai.models.generateContentStream({
        model: attempt.model,
        contents,
        config: {
          systemInstruction: params.systemInstruction,
          thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
        },
      });

      let buffer = "";
      let foundSeparator = false;
      let questionText = "";
      let fullAnswer = "";

      for await (const chunk of stream) {
        const piece = chunk.text ?? "";
        if (!piece) continue;

        if (foundSeparator) {
          fullAnswer += piece;
          params.onChunk(piece);
          continue;
        }

        buffer += piece;

        if (buffer.includes("[SILENT]")) {
          params.onSilent();
          return { question: "", answer: "", isSilent: true };
        }

        const sepMatch = buffer.match(/\n?---\n?/);
        if (sepMatch && sepMatch.index !== undefined) {
          foundSeparator = true;
          const rawHeader = buffer.slice(0, sepMatch.index).trim();
          questionText = rawHeader.replace(/^PERTANYAAN\s*:\s*/i, "").trim();
          params.onTranscript(questionText || "Pertanyaan pewawancara");
          params.onAnsweringStart();

          const afterSep = buffer
            .slice(sepMatch.index + sepMatch[0].length)
            .replace(/^\s+/, "");
          if (afterSep) {
            fullAnswer += afterSep;
            params.onChunk(afterSep);
          }
          buffer = "";
        } else if (buffer.length > 260 && !buffer.trimStart().startsWith("[SILENT")) {
          // Safety fallback if delimiter wasn't emitted
          foundSeparator = true;
          questionText = "Pertanyaan pewawancara";
          params.onTranscript(questionText);
          params.onAnsweringStart();
          const cleanBuf = buffer.replace(/^PERTANYAAN\s*:\s*/i, "");
          fullAnswer += cleanBuf;
          params.onChunk(cleanBuf);
          buffer = "";
        }
      }

      if (!foundSeparator) {
        const trimmed = buffer.trim();
        if (!trimmed || trimmed.includes("[SILENT]")) {
          params.onSilent();
          return { question: "", answer: "", isSilent: true };
        }
        questionText = "Pertanyaan pewawancara";
        params.onTranscript(questionText);
        params.onAnsweringStart();
        fullAnswer = trimmed.replace(/^PERTANYAAN\s*:\s*/i, "");
        params.onChunk(fullAnswer);
      }

      return {
        question: questionText || "Pertanyaan pewawancara",
        answer: fullAnswer.trim(),
        isSilent: false,
      };
    } catch (err) {
      lastErr = err;
      if (!isTransientOrNotFoundError(err)) {
        throw err;
      }
    }
  }
  throw lastErr;
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: "25mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post("/api/cv/extract", async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error:
            "GEMINI_API_KEY belum tersedia di server. Tambahkan kunci di Settings > Secrets.",
        });
        return;
      }

      const {
        fileBase64,
        mimeType,
        rawText,
        fileName,
      } = (req.body ?? {}) as {
        fileBase64?: string;
        mimeType?: string;
        rawText?: string;
        fileName?: string;
      };

      const parts: Array<
        { inlineData: { mimeType: string; data: string } } | { text: string }
      > = [];

      if (fileBase64 && mimeType) {
        parts.push({
          inlineData: {
            mimeType,
            data: fileBase64,
          },
        });
      }

      if (rawText && rawText.trim()) {
        parts.push({
          text: `Isi dokumen CV (${fileName || "resume"}):\n\n${rawText.slice(0, 30000)}`,
        });
      }

      if (parts.length === 0) {
        res.status(400).json({
          error: "Unggah file CV (PDF, gambar, atau teks) terlebih dahulu.",
        });
        return;
      }

      parts.push({
        text: [
          "Baca CV / resume ini secara menyeluruh dan ekstrak menjadi profil konteks wawancara untuk teleprompter AI.",
          "Aturan hasil:",
          "- name: Nama preset profil singkat (contoh: 'CV — Industrial Engineer' atau 'CV — Andi (Product Analyst)'). Maksimal 60 karakter.",
          "- targetRole: Posisi utama yang paling cocok atau dilamar kandidat berdasarkan CV. Maksimal 100 karakter.",
          "- backgroundSummary: Ringkasan padat berisi pengalaman kerja utama, proyek relevan, metrik/pencapaian penting, serta keahlian/istilah teknis kunci agar AI dapat menyusun jawaban interview yang personal dan akurat. Tulis dalam 1-2 paragraf jelas (maksimal 1800 karakter).",
          "- speakingTone: Pilih salah satu dari 'santai-profesional', 'formal-eksekutif', atau 'ringkas-poin' yang paling sesuai dengan level pengalaman di CV.",
        ].join("\n"),
      });

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          targetRole: { type: Type.STRING },
          backgroundSummary: { type: Type.STRING },
          speakingTone: {
            type: Type.STRING,
            enum: ["santai-profesional", "formal-eksekutif", "ringkas-poin"],
          },
        },
        required: ["name", "targetRole", "backgroundSummary", "speakingTone"],
      };

      let resultText = "";
      try {
        const resp = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: { parts },
          config: {
            responseMimeType: "application/json",
            responseSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
        resultText = (resp.text ?? "").trim();
      } catch (primaryErr) {
        if (!isTransientOrNotFoundError(primaryErr)) {
          throw primaryErr;
        }
        const fallbackResp = await ai.models.generateContent({
          model: "gemini-3.1-flash-lite",
          contents: { parts },
          config: {
            responseMimeType: "application/json",
            responseSchema,
          },
        });
        resultText = (fallbackResp.text ?? "").trim();
      }

      const parsed = JSON.parse(resultText || "{}") as {
        name?: string;
        targetRole?: string;
        backgroundSummary?: string;
        speakingTone?: string;
      };

      res.json({
        name: (parsed.name || `CV — ${fileName || "Kandidat"}`).slice(0, 120),
        targetRole: (parsed.targetRole || "Profesional").slice(0, 150),
        backgroundSummary: (parsed.backgroundSummary || "").slice(0, 5500),
        speakingTone:
          parsed.speakingTone === "formal-eksekutif" ||
          parsed.speakingTone === "ringkas-poin"
            ? parsed.speakingTone
            : "santai-profesional",
      });
    } catch (error) {
      console.error("Error in /api/cv/extract:", error);
      res.status(500).json({ error: formatGeminiErrorMessage(error) });
    }
  });

  app.post("/api/interview/practice", async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: "GEMINI_API_KEY belum tersedia di server." });
      return;
    }
    const body = (req.body ?? {}) as PracticeRequestBody;
    const role = typeof body.role === "string" ? body.role : "";
    const action = typeof body.action === "string" ? body.action : "";
    const language: "id" | "en" = body.language === "en" ? "en" : "id";
    if (!(role in PRACTICE_ROLE_FOCUS) || !PRACTICE_ACTIONS.includes(action)) {
      res.status(400).json({ error: "Permintaan latihan tidak valid." });
      return;
    }
    const messages = sanitizePracticeMessages(body.messages);
    if (action !== "start" && messages.length === 0) {
      res.status(400).json({ error: "Belum ada percakapan untuk dilanjutkan." });
      return;
    }

    const contents = messages.map((message) => ({
      role: message.role === "interviewer" ? "model" : "user",
      parts: [{ text: message.text }],
    }));
    if (contents.length === 0 || contents[0].role !== "user") {
      contents.unshift({
        role: "user",
        parts: [{ text: language === "en" ? "Let's begin the interview." : "Mulai wawancaranya sekarang." }],
      });
    }
    if (action === "evaluate") {
      contents.push({
        role: "user",
        parts: [{ text: language === "en" ? "Please give the evaluation now." : "Berikan evaluasi sekarang." }],
      });
    }

    const systemInstruction = buildPracticeInstruction(role, language, action, body.profile);
    try {
      let lastError: unknown = new Error("Gemini request failed");
      for (const model of ["gemini-4-hydrogen", "gemini-3.1-flash-lite"]) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });
          const reply = (response.text ?? "").trim();
          if (reply) {
            res.json({ reply });
            return;
          }
          lastError = new Error("Gemini returned an empty reply");
        } catch (err) {
          lastError = err;
          if (!isTransientOrNotFoundError(err)) throw err;
        }
      }
      throw lastError;
    } catch (error) {
      console.error("Error in /api/interview/practice", error);
      res.status(500).json({ error: formatGeminiErrorMessage(error) });
    }
  });

  app.post("/api/interview/stream-answer", async (req: Request, res: Response) => {
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const sendEvent = (event: string, data: unknown) => {
      if (!res.writableEnded) {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      }
    };

    try {
      if (!process.env.GEMINI_API_KEY) {
        sendEvent("error", {
          message:
            "GEMINI_API_KEY belum tersedia di server. Tambahkan kunci di Settings > Secrets terlebih dahulu.",
        });
        res.end();
        return;
      }

      const body = (req.body ?? {}) as StreamAnswerRequestBody;
      // Server dev ini tidak memverifikasi login, jadi pembatasan paket Kilat hanya ada di worker produksi.
      const responseSpeed: ResponseSpeed =
        body.responseSpeed === "slow" || body.responseSpeed === "fast"
          ? body.responseSpeed
          : "balanced";
      const systemInstruction = buildSystemInstruction(body.profile);

      const historyContext =
        body.recentHistory && body.recentHistory.length > 0
          ? "Konteks pertanyaan-jawaban sebelumnya pada sesi ini:\n" +
            body.recentHistory
              .slice(-2)
              .map((item, idx) => `Q${idx + 1}: ${item.question}\nA${idx + 1}: ${item.answer}`)
              .join("\n\n") +
            "\n\n"
          : "";

      let questionText = body.manualQuestionText?.trim() ?? "";

      if (!questionText) {
        const audioBase64 = body.audioBase64?.trim();
        if (!audioBase64) {
          sendEvent("error", {
            message: "Tidak ada data audio maupun teks pertanyaan yang diterima.",
          });
          res.end();
          return;
        }

        sendEvent("status", { stage: "transcribing" });

        const cleanMime = normalizeAudioMimeType(body.mimeType);
        const result = await streamSinglePassAudioToAnswer({
          audioBase64,
          cleanMime,
          historyContext,
          systemInstruction,
          responseSpeed,
          onTranscript: (text) => sendEvent("transcript", { text }),
          onAnsweringStart: () => sendEvent("status", { stage: "answering" }),
          onChunk: (piece) => sendEvent("chunk", { text: piece }),
          onSilent: () =>
            sendEvent("silent", {
              message:
                "Hanya terdeteksi suara hening atau noise. Tetap mendengarkan pertanyaan berikutnya.",
            }),
        });

        if (result.isSilent) {
          res.end();
          return;
        }

        const detectedLanguage = detectLanguageSimple(
          result.answer || result.question
        );
        sendEvent("done", {
          question: result.question,
          answer: result.answer,
          detectedLanguage,
        });
        res.end();
        return;
      }

      sendEvent("transcript", { text: questionText });
      sendEvent("status", { stage: "answering" });

      const prompt = `${historyContext}Pertanyaan terbaru dari pewawancara:\n"${questionText}"\n\nSusun jawaban lisan yang natural dan siap langsung dibaca pada teleprompter.`;

      const fullAnswer = await streamAnswerWithFallback(
        prompt,
        systemInstruction,
        responseSpeed,
        (piece) => {
          sendEvent("chunk", { text: piece });
        }
      );

      const detectedLanguage = detectLanguageSimple(fullAnswer || questionText);
      sendEvent("done", {
        question: questionText,
        answer: fullAnswer.trim(),
        detectedLanguage,
      });
      res.end();
    } catch (error) {
      console.error("Error in /api/interview/stream-answer:", error);
      sendEvent("error", { message: formatGeminiErrorMessage(error) });
      res.end();
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LayarKata server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start LayarKata server:", err);
  process.exit(1);
});
