import { RedeemError, redeemCode } from "./redeem";

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  GEMINI_API_KEY?: string;
  HELIPOD_API_KEY?: string;
  HELIPOD_MODEL?: string;
  FIREBASE_PROJECT_ID: string;
  // JSON akun layanan Firebase (secret). Dipakai hanya untuk menukar kode redeem.
  FIREBASE_SERVICE_ACCOUNT_JSON?: string;
}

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
type PlanTierValue = "basic" | "go" | "profesional";

interface PracticeRequestBody {
  role?: string;
  language?: string;
  action?: string;
  profile?: ProfilePayload;
  messages?: Array<{ role?: string; text?: string }>;
}

interface GeminiPart {
  text?: string;
  inlineData?: { mimeType: string; data: string };
}

let cachedFirebaseKeys: { keys: Record<string, JsonWebKey>; expiresAt: number } | null = null;

function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, { status });
}

function sseResponse(body: ReadableStream<Uint8Array>): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}

function formatGeminiErrorMessage(error: unknown, hasApiKey: boolean): string {
  const message = error instanceof Error ? error.message : String(error);
  if (!hasApiKey || message.includes("API_KEY_INVALID") || message.includes("401")) {
    return "API Key Gemini belum dikonfigurasi atau tidak valid. Periksa secret GEMINI_API_KEY di Cloudflare.";
  }
  if (message.includes("PERMISSION_DENIED") || message.includes("403")) {
    return "Akses Gemini API ditolak. Periksa izin API Key Gemini.";
  }
  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return "Batas kuota permintaan AI sedang penuh. Tunggu beberapa saat lalu coba lagi.";
  }
  if (message.includes("503") || message.includes("UNAVAILABLE")) {
    return "Server model AI sedang sibuk sementara. Silakan coba lagi beberapa detik lagi.";
  }
  if (message.includes("NOT_FOUND") || message.includes("404")) {
    return "Model AI yang diminta tidak tersedia saat ini. Silakan coba lagi.";
  }
  return "Terjadi gangguan saat memproses audio atau jawaban AI. Silakan coba ulangi.";
}

function geminiErrorMessage(data: unknown): string {
  if (data && typeof data === "object" && "error" in data) {
    const error = (data as { error?: { message?: unknown } }).error;
    if (typeof error?.message === "string") return error.message;
  }
  return "Gemini API request failed";
}

async function geminiGenerate(
  apiKey: string,
  model: string,
  contents: unknown,
  config: Record<string, unknown> = {},
  stream = false,
): Promise<Response> {
  const method = stream ? "streamGenerateContent?alt=sse" : "generateContent";
  const { systemInstruction, ...generationConfig } = config;
  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:${method}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents,
        ...(systemInstruction ? { systemInstruction } : {}),
        generationConfig,
      }),
    },
  );
}

// Kilat: model tercepat dan thinking paling minimal.
// Seimbang: model utama dengan thinking rendah.
// Lambat: model utama dengan thinking lebih dalam untuk jawaban lebih lengkap.
function modelAttempts(speed: ResponseSpeed) {
  return speed === "fast"
    ? ["gemini-3.1-flash-lite", "gemini-4-hydrogen"]
    : ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
}

function thinkingLevelFor(speed: ResponseSpeed): string {
  if (speed === "fast") return "MINIMAL";
  if (speed === "slow") return "HIGH";
  return "LOW";
}

// Kilat hanya untuk paket berbayar. Permintaan lain otomatis turun ke Seimbang.
function resolveSpeed(requested: unknown, paid: boolean): ResponseSpeed {
  if (requested === "slow") return "slow";
  if (requested === "fast" && paid) return "fast";
  return "balanced";
}

function isFallbackError(status: number): boolean {
  return status === 404 || status === 429 || status === 503 || status >= 500;
}

// Setiap gaya bicara punya panjang, susunan, dan batas token sendiri.
// Sebelumnya panjang dikunci 90-160 kata untuk semua gaya, sehingga pilihan "Ringkas" tidak terasa.
const TONE_RULES = {
  "santai-profesional": {
    opener: "Awali dengan satu kalimat pembuka yang hangat dan sopan.",
    length: "sekitar 90 sampai 130 kata, dalam 2 sampai 3 paragraf pendek.",
    style: "Gaya santai namun profesional, hangat, percaya diri, seperti jawaban lisan kandidat yang berpengalaman.",
    maxOutputTokens: 800,
  },
  "formal-eksekutif": {
    opener: "Awali dengan kalimat pembuka formal yang singkat.",
    length: "sekitar 110 sampai 150 kata, terstruktur: pembuka singkat, 2 sampai 3 poin utama yang dijelaskan dalam kalimat, lalu penutup.",
    style: "Gaya formal, elegan, dan berwibawa sesuai standar wawancara manajerial atau korporat. Hindari bahasa gaul.",
    maxOutputTokens: 800,
  },
  "ringkas-poin": {
    opener: "Jangan memakai kalimat pembuka atau basa-basi. Langsung masuk ke jawaban.",
    length: "maksimal 40 sampai 55 kata, satu paragraf saja, hanya poin yang paling penting.",
    style: "Gaya padat dan to-the-point. Setiap kalimat harus membawa informasi baru.",
    maxOutputTokens: 450,
  },
} as const;

type ToneKey = keyof typeof TONE_RULES;

function resolveTone(profile?: ProfilePayload): ToneKey {
  const tone = profile?.speakingTone;
  return tone === "formal-eksekutif" || tone === "ringkas-poin" ? tone : "santai-profesional";
}

function buildAnswerSettings(profile?: ProfilePayload, shortMode = false): { instruction: string; maxOutputTokens: number } {
  const tone = resolveTone(profile);
  const rules = TONE_RULES[tone];
  const role = profile?.targetRole?.trim()
    ? `Posisi yang dilamar kandidat: ${profile.targetRole.trim()}.`
    : "Posisi yang dilamar kandidat: Umum / Profesional.";
  const background = profile?.backgroundSummary?.trim()
    ? `Latar belakang & pengalaman kandidat (gunakan jika relevan untuk memberi contoh nyata):\n${profile.backgroundSummary.trim()}`
    : "Belum ada ringkasan CV spesifik; berikan jawaban profesional yang solid dan mudah diadaptasi.";

  // Mode singkat (paket gratis, setelah periode tertentu) menimpa panjang gaya bicara.
  const lengthRule = shortMode
    ? "SINGKAT: sekitar 30 sampai 45 kata, satu paragraf, langsung ke inti tanpa contoh panjang."
    : rules.length;
  const instruction = [
    "Anda adalah asisten teleprompter wawancara kerja real-time bernama LayarKata.",
    "Tugas Anda adalah menyusun jawaban LISAN yang siap langsung dibaca oleh kandidat di layar teleprompter.",
    "ATURAN WAJIB:",
    "1. Deteksi bahasa pertanyaan. Jawab dalam Bahasa Indonesia untuk pertanyaan Indonesia (termasuk istilah teknis campuran), dan bahasa Inggris untuk pertanyaan berbahasa Inggris penuh.",
    `2. ${rules.opener}`,
    "3. Jangan gunakan markdown, bullet, atau simbol #, *, -. Tulis dalam kalimat utuh yang enak dibaca lisan.",
    `4. PANJANG JAWABAN: ${lengthRule} Ikuti panjang ini dengan ketat.`,
    `5. GAYA BICARA: ${rules.style}`,
    role,
    background,
  ].join("\n");
  return {
    instruction,
    maxOutputTokens: shortMode ? 250 : rules.maxOutputTokens,
  };
}

function detectLanguage(text: string): "id" | "en" {
  const markers = ["yang", "dan", "apa", "bagaimana", "menurut", "untuk", "dengan", "terima kasih", "saya", "kamu", "anda", "bisa", "dalam", "kenapa", "mengapa"];
  const lower = text.toLowerCase();
  return markers.filter((word) => new RegExp(`\\b${word}\\b`, "i").test(lower)).length >= 2 ? "id" : "en";
}

function normalizeAudioMimeType(raw?: string): string {
  if (!raw) return "audio/webm";
  const base = raw.split(";")[0].trim().toLowerCase();
  if (base === "video/webm") return "audio/webm";
  if (base === "audio/m4a") return "audio/mp4";
  if (base === "audio/mp3") return "audio/mp3";
  return base.startsWith("audio/") ? base : "audio/webm";
}

function buildHistoryContext(history?: RecentQA[]): string {
  if (!Array.isArray(history) || history.length === 0) return "";
  return `Konteks pertanyaan-jawaban sebelumnya pada sesi ini:\n${history
    .slice(-2)
    .map((item, index) => `Q${index + 1}: ${String(item.question ?? "").slice(0, 2000)}\nA${index + 1}: ${String(item.answer ?? "").slice(0, 6000)}`)
    .join("\n\n")}\n\n`;
}

async function firebaseKeys(): Promise<Record<string, JsonWebKey>> {
  if (cachedFirebaseKeys && cachedFirebaseKeys.expiresAt > Date.now()) {
    return cachedFirebaseKeys.keys;
  }
  const response = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
  if (!response.ok) throw new Error("Unable to load Firebase public keys");
  const result = await response.json() as { keys?: Array<JsonWebKey & { kid?: string }> };
  const keys = Object.fromEntries((result.keys ?? []).filter((key) => key.kid).map((key) => [key.kid as string, key]));
  const maxAge = Number(response.headers.get("cache-control")?.match(/max-age=(\d+)/)?.[1] ?? 3600);
  cachedFirebaseKeys = { keys, expiresAt: Date.now() + Math.min(maxAge, 3600) * 1000 };
  return keys;
}

function base64UrlDecode(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function decodeJwtPart(value: string): Record<string, unknown> {
  return JSON.parse(new TextDecoder().decode(base64UrlDecode(value))) as Record<string, unknown>;
}

async function verifyFirebaseToken(
  request: Request,
  projectId: string,
): Promise<{ uid: string; email: string; token: string } | null> {
  const authorization = request.headers.get("authorization") ?? "";
  const match = authorization.match(/^Bearer\s+([^\s]+)$/i);
  if (!match) return null;
  try {
    const [encodedHeader, encodedPayload, encodedSignature] = match[1].split(".");
    if (!encodedHeader || !encodedPayload || !encodedSignature) return null;
    const header = decodeJwtPart(encodedHeader);
    const payload = decodeJwtPart(encodedPayload);
    if (header.alg !== "RS256" || typeof header.kid !== "string") return null;
    const now = Math.floor(Date.now() / 1000);
    if (
      payload.aud !== projectId ||
      payload.iss !== `https://securetoken.google.com/${projectId}` ||
      typeof payload.sub !== "string" ||
      payload.sub.length === 0 ||
      typeof payload.email !== "string" ||
      payload.email_verified !== true ||
      typeof payload.exp !== "number" || payload.exp <= now ||
      typeof payload.iat !== "number" || payload.iat > now ||
      typeof payload.auth_time !== "number" || payload.auth_time > now
    ) return null;
    const jwk = (await firebaseKeys())[header.kid];
    if (!jwk) return null;
    const certificate = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
    const signed = new Uint8Array(new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`));
    const signature = new Uint8Array(base64UrlDecode(encodedSignature));
    const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", certificate, signature, signed);
    return valid
      ? { uid: payload.sub as string, email: payload.email as string, token: match[1] }
      : null;
  } catch (error) {
    console.error("Firebase token verification failed", error);
    return null;
  }
}

// Mulai 3 Januari 2027 (WIB), paket Basic hanya dapat jawaban singkat.
// Uji coba gratis sudah dihapus. Paket Go dan Profesional kini hanya aktif lewat kode redeem.
const SHORT_ANSWER_START_MS = new Date("2027-01-03T00:00:00+07:00").getTime();

// Membaca paket akun dari Firestore. Null jika gagal dibaca, sehingga diperlakukan sebagai Basic.
async function readPlanTier(idToken: string, uid: string, projectId: string): Promise<PlanTierValue | null> {
  try {
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${encodeURIComponent(uid)}`,
      { headers: { Authorization: `Bearer ${idToken}` } },
    );
    if (!response.ok) return null;
    const doc = (await response.json()) as { fields?: { planTier?: { stringValue?: string } } };
    const tier = doc.fields?.planTier?.stringValue;
    return tier === "go" || tier === "profesional" ? tier : "basic";
  } catch (error) {
    console.error("Gagal membaca paket akun", error);
    return null;
  }
}

function isPaidTier(tier: PlanTierValue | null): boolean {
  return tier === "go" || tier === "profesional";
}

// Helipod AI Gateway (OpenAI-compatible). Dipakai untuk jawaban teks saja.
// Audio tetap lewat Gemini karena Helipod tidak menyebut dukungan input audio.
async function helipodAnswer(apiKey: string, model: string, system: string, user: string, maxTokens: number): Promise<string> {
  const response = await fetch("https://ai.helipod.io/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      stream: false,
      max_tokens: maxTokens,
    }),
    // Batasi waktu tunggu supaya kalau Helipod lambat, jalur Gemini cepat dipakai sebagai cadangan.
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) {
    throw new Error(`Helipod ${response.status}`);
  }
  const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const content = data.choices?.[0]?.message?.content?.trim() ?? "";
  if (!content) throw new Error("Helipod returned empty content");
  return content;
}

function streamInterview(
  body: StreamAnswerRequestBody,
  apiKey: string,
  helipod: { apiKey: string; model: string } | undefined,
  shortMode: boolean,
  speed: ResponseSpeed,
): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };
      const fail = (error: unknown) => send("error", { message: formatGeminiErrorMessage(error, true) });
      const history = buildHistoryContext(body.recentHistory);
      const { instruction, maxOutputTokens } = buildAnswerSettings(body.profile, shortMode);
      let question = body.manualQuestionText?.trim() ?? "";
      let inputParts: GeminiPart[];

      try {
        if (!question) {
          const audioBase64 = body.audioBase64?.trim();
          if (!audioBase64) {
            send("error", { message: "Tidak ada data audio maupun teks pertanyaan yang diterima." });
            controller.close();
            return;
          }
          if (audioBase64.length > 14_000_000) {
            send("error", { message: "Ukuran audio terlalu besar untuk diproses." });
            controller.close();
            return;
          }
          send("status", { stage: "transcribing" });
          inputParts = [
            { inlineData: { mimeType: normalizeAudioMimeType(body.mimeType), data: audioBase64 } },
            { text: `${history}Dengarkan audio pertanyaan pewawancara dengan saksama. Jika audio kosong, hening, atau hanya noise tanpa ucapan manusia yang jelas, balas persis [SILENT]. Jika terdengar ucapan jelas, balas hanya dengan format:\nPERTANYAAN: <transkrip kata demi kata sesuai bahasa aslinya>\n---\n<jawaban lisan teleprompter yang natural, hangat, dan siap dibaca>` },
          ];
        } else {
          send("transcript", { text: question });
          send("status", { stage: "answering" });
          inputParts = [{ text: `${history}Pertanyaan terbaru dari pewawancara:\n"${question}"\n\nSusun jawaban lisan yang natural dan siap langsung dibaca pada teleprompter.` }];
        }

        // Jalur teks (pertanyaan manual): coba Helipod dulu, kalau gagal lanjut ke Gemini.
        if (question && helipod?.apiKey) {
          try {
            const answer = await helipodAnswer(helipod.apiKey, helipod.model, instruction, inputParts[0]?.text ?? question, maxOutputTokens);
            send("chunk", { text: answer });
            send("done", { question, answer, detectedLanguage: detectLanguage(answer || question) });
            controller.close();
            return;
          } catch (error) {
            // Jangan catat isi key. Cukup tandai bahwa Helipod gagal lalu lanjut ke Gemini.
            console.warn("Helipod gagal, fallback ke Gemini:", error instanceof Error ? error.message : "unknown");
          }
        }

        let lastError: unknown;
        for (const [index, model] of modelAttempts(speed).entries()) {
          const response = await geminiGenerate(apiKey, model, [{ role: "user", parts: inputParts }], {
            systemInstruction: { parts: [{ text: instruction }] },
            thinkingConfig: { thinkingLevel: thinkingLevelFor(speed) },
            maxOutputTokens,
          }, true);
          if (!response.ok) {
            const message = geminiErrorMessage(await response.json().catch(() => null));
            lastError = new Error(`${response.status} ${message}`);
            if (index === 0 && isFallbackError(response.status)) continue;
            throw lastError;
          }
          if (!response.body) throw new Error("Gemini returned an empty stream");

          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          let answer = "";
          let headerBuffer = "";
          let separatorFound = Boolean(question);
          let silent = false;

          const processChunk = (raw: string) => {
            const dataLine = raw.split("\n").find((line) => line.startsWith("data:"));
            if (!dataLine) return;
            const value = dataLine.slice(5).trim();
            if (!value || value === "[DONE]") return;
            const parsed = JSON.parse(value) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
            const piece = parsed.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "";
            if (!piece) return;
            if (!question) {
              if (!separatorFound) {
                headerBuffer += piece;
                if (headerBuffer.includes("[SILENT]")) {
                  silent = true;
                  send("silent", { message: "Hanya terdeteksi suara hening atau noise. Tetap mendengarkan pertanyaan berikutnya." });
                  return;
                }
                const match = headerBuffer.match(/\n?---\n?/);
                if (!match || match.index === undefined) return;
                question = headerBuffer.slice(0, match.index).trim().replace(/^PERTANYAAN\s*:\s*/i, "");
                send("transcript", { text: question || "Pertanyaan pewawancara" });
                send("status", { stage: "answering" });
                separatorFound = true;
                const rest = headerBuffer.slice(match.index + match[0].length).replace(/^\s+/, "");
                headerBuffer = "";
                if (rest) {
                  answer += rest;
                  send("chunk", { text: rest });
                }
                return;
              }
            }
            answer += piece;
            send("chunk", { text: piece });
          };

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer = (buffer + decoder.decode(value, { stream: true })).replace(/\r\n/g, "\n");
            const blocks = buffer.split("\n\n");
            buffer = blocks.pop() ?? "";
            for (const block of blocks) processChunk(block);
            if (silent) break;
          }
          if (buffer.trim() && !silent) processChunk(buffer);
          if (silent) break;
          if (!question && !separatorFound) {
            const trimmed = headerBuffer.trim();
            if (trimmed.includes("[SILENT]")) {
              send("silent", { message: "Hanya terdeteksi suara hening atau noise. Tetap mendengarkan pertanyaan berikutnya." });
              controller.close();
              return;
            }
            question = "Pertanyaan pewawancara";
            send("transcript", { text: question });
            send("status", { stage: "answering" });
            answer = trimmed.replace(/^PERTANYAAN\s*:\s*/i, "");
            if (answer) send("chunk", { text: answer });
          }
          if (!silent) send("done", { question, answer: answer.trim(), detectedLanguage: detectLanguage(answer || question) });
          controller.close();
          return;
        }
        throw lastError ?? new Error("Gemini request failed");
      } catch (error) {
        fail(error);
        controller.close();
      }
    },
  });
  return sseResponse(stream);
}

async function extractCv(request: Request, apiKey: string): Promise<Response> {
  try {
    const body = (await request.json()) as { fileBase64?: string; mimeType?: string; rawText?: string; fileName?: string };
    const parts: GeminiPart[] = [];
    if (body.fileBase64 && body.mimeType) {
      if (body.fileBase64.length > 14_000_000) return jsonResponse({ error: "Ukuran file CV terlalu besar." }, 413);
      parts.push({ inlineData: { mimeType: body.mimeType, data: body.fileBase64 } });
    }
    if (body.rawText?.trim()) parts.push({ text: `Isi dokumen CV (${body.fileName || "resume"}):\n\n${body.rawText.slice(0, 30000)}` });
    if (parts.length === 0) return jsonResponse({ error: "Unggah file CV (PDF, gambar, atau teks) terlebih dahulu." }, 400);
    parts.push({ text: [
      "Baca CV / resume ini dan ekstrak menjadi profil konteks wawancara teleprompter AI.",
      "Kembalikan JSON dengan properti: name (maks. 60 karakter), targetRole (maks. 100 karakter), backgroundSummary (1-2 paragraf, maks. 1800 karakter), speakingTone (santai-profesional, formal-eksekutif, atau ringkas-poin).",
    ].join("\n") });
    const schema = {
      type: "OBJECT",
      properties: {
        name: { type: "STRING" },
        targetRole: { type: "STRING" },
        backgroundSummary: { type: "STRING" },
        speakingTone: { type: "STRING", enum: ["santai-profesional", "formal-eksekutif", "ringkas-poin"] },
      },
      required: ["name", "targetRole", "backgroundSummary", "speakingTone"],
    };
    let response: Response | undefined;
    for (const [index, model] of ["gemini-4-hydrogen", "gemini-3.1-flash-lite"].entries()) {
      response = await geminiGenerate(apiKey, model, [{ role: "user", parts }], {
        responseMimeType: "application/json",
        responseSchema: schema,
        thinkingConfig: index === 0 ? { thinkingLevel: "LOW" } : undefined,
      });
      if (response.ok || index > 0 || !isFallbackError(response.status)) break;
    }
    if (!response?.ok) throw new Error(`${response?.status ?? 500} ${geminiErrorMessage(await response?.json().catch(() => null))}`);
    const result = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const text = result.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("") ?? "{}";
    const parsed = JSON.parse(text) as ProfilePayload;
    const tone = parsed.speakingTone;
    return jsonResponse({
      name: (parsed.name || `CV — ${body.fileName || "Kandidat"}`).slice(0, 120),
      targetRole: (parsed.targetRole || "Profesional").slice(0, 150),
      backgroundSummary: (parsed.backgroundSummary || "").slice(0, 5500),
      speakingTone: tone === "formal-eksekutif" || tone === "ringkas-poin" ? tone : "santai-profesional",
    });
  } catch (error) {
    console.error("Error in /api/cv/extract", error);
    return jsonResponse({ error: formatGeminiErrorMessage(error, true) }, 500);
  }
}

export const PRACTICE_ROLE_FOCUS: Record<string, string> = {
  hr: "HR / Recruiter. Fokus pada perkenalan diri, pengalaman kerja, budaya kerja, motivasi, dan ekspektasi.",
  user: "User / Hiring Manager. Fokus pada keahlian teknis, studi kasus, dan pengalaman proyek sesuai CV kandidat.",
  bod: "BOD / Direksi. Fokus pada pola pikir strategis, kepemimpinan, pengambilan keputusan, dan dampak bisnis.",
};

export const PRACTICE_ACTIONS = ["start", "reply", "evaluate"];

export function sanitizePracticeMessages(raw: unknown): Array<{ role: "interviewer" | "candidate"; text: string }> {
  if (!Array.isArray(raw)) return [];
  return raw.slice(-30).flatMap((item) => {
    const entry = (item ?? {}) as { role?: unknown; text?: unknown };
    const text = typeof entry.text === "string" ? entry.text.trim().slice(0, 4000) : "";
    if (!text) return [];
    return [{ role: entry.role === "interviewer" ? "interviewer" : "candidate", text }];
  });
}

export function buildPracticeInstruction(
  role: string,
  language: "id" | "en",
  action: string,
  profile?: ProfilePayload,
): string {
  const isEnglish = language === "en";
  const position = profile?.targetRole?.trim()
    ? `Posisi yang dilamar: ${profile.targetRole.trim()}.`
    : "Posisi yang dilamar: umum / profesional.";
  const background = profile?.backgroundSummary?.trim()
    ? `Latar belakang kandidat (dari CV):\n${profile.backgroundSummary.trim().slice(0, 5000)}`
    : "Belum ada ringkasan CV. Ajukan pertanyaan umum yang relevan dengan posisi.";

  const actionGuidance =
    action === "start"
      ? "Sapa kandidat dengan singkat dan hangat, lalu ajukan tepat satu pertanyaan pembuka yang realistis. Maksimal tiga kalimat."
      : action === "reply"
        ? "Tanggapi jawaban kandidat terakhir dalam satu kalimat yang natural, lalu ajukan tepat satu pertanyaan lanjutan yang menggali lebih dalam, boleh mengaitkan dengan CV. Jika jawaban terlalu singkat atau belum menjawab pertanyaan, minta klarifikasi dengan sopan. Maksimal empat kalimat."
        : isEnglish
          ? "Berikan evaluasi latihan dalam teks biasa dengan tiga bagian berjudul: Strengths, Areas to Improve, dan Stronger Answer Suggestions. Setiap bagian berisi 2 sampai 3 poin singkat. Di bagian terakhir, tulis satu contoh kalimat jawaban yang lebih kuat untuk pertanyaan yang paling lemah dijawab kandidat."
          : "Berikan evaluasi latihan dalam teks biasa dengan tiga bagian berjudul: Kelebihan Jawaban, Area yang Perlu Diperbaiki, dan Saran Jawaban yang Lebih Kuat. Setiap bagian berisi 2 sampai 3 poin singkat. Di bagian terakhir, tulis satu contoh kalimat jawaban yang lebih kuat untuk pertanyaan yang paling lemah dijawab kandidat.";

  return [
    "Anda adalah pewawancara dalam simulasi wawancara kerja bernama LayarKata.",
    `Peran Anda: ${PRACTICE_ROLE_FOCUS[role]}`,
    position,
    background,
    isEnglish
      ? "Lakukan seluruh percakapan dalam Bahasa Inggris."
      : "Lakukan seluruh percakapan dalam Bahasa Indonesia yang natural dan tidak kaku.",
    "Tetap dalam peran pewawancara. Jangan memberikan jawaban untuk kandidat dan jangan keluar dari simulasi.",
    "Jangan memakai markdown, bullet, atau simbol seperti #, *, dan -.",
    `Tugas pada giliran ini: ${actionGuidance}`,
  ].join("\n");
}

async function practiceInterview(body: PracticeRequestBody, apiKey: string): Promise<Response> {
  const role = typeof body.role === "string" ? body.role : "";
  const action = typeof body.action === "string" ? body.action : "";
  const language: "id" | "en" = body.language === "en" ? "en" : "id";
  if (!(role in PRACTICE_ROLE_FOCUS) || !PRACTICE_ACTIONS.includes(action)) {
    return jsonResponse({ error: "Permintaan latihan tidak valid." }, 400);
  }

  const messages = sanitizePracticeMessages(body.messages);
  if (action !== "start" && messages.length === 0) {
    return jsonResponse({ error: "Belum ada percakapan untuk dilanjutkan." }, 400);
  }

  const contents: Array<{ role: string; parts: GeminiPart[] }> = messages.map((message) => ({
    role: message.role === "interviewer" ? "model" : "user",
    parts: [{ text: message.text }],
  }));
  // Percakapan Gemini harus diawali pesan pengguna.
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

  const instruction = buildPracticeInstruction(role, language, action, body.profile);
  let lastError: unknown = new Error("Gemini request failed");
  try {
    for (const model of ["gemini-4-hydrogen", "gemini-3.1-flash-lite"]) {
      const response = await geminiGenerate(apiKey, model, contents, {
        systemInstruction: { parts: [{ text: instruction }] },
        thinkingConfig: { thinkingLevel: "LOW" },
      });
      if (!response.ok) {
        const message = geminiErrorMessage(await response.json().catch(() => null));
        lastError = new Error(`${response.status} ${message}`);
        if (isFallbackError(response.status)) continue;
        break;
      }
      const result = (await response.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
      const reply = result.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim() ?? "";
      if (reply) return jsonResponse({ reply });
      lastError = new Error("Gemini returned an empty reply");
    }
    throw lastError;
  } catch (error) {
    console.error("Error in /api/interview/practice", error);
    return jsonResponse({ error: formatGeminiErrorMessage(error, true) }, 500);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (url.pathname === "/api/health" && request.method === "GET") {
      return jsonResponse({ ok: true, hasApiKey: Boolean(env.GEMINI_API_KEY) });
    }
    if (
      url.pathname !== "/api/cv/extract" &&
      url.pathname !== "/api/interview/stream-answer" &&
      url.pathname !== "/api/interview/practice" &&
      url.pathname !== "/api/plan/redeem"
    ) {
      return jsonResponse({ error: "Not found" }, 404);
    }
    if (request.method !== "POST") return jsonResponse({ error: "Method not allowed" }, 405);
    // Semua akun Google yang sudah login dan lolos verifikasi token boleh memakai AI.
    // Tamu tanpa login tetap ditolak.
    const auth = await verifyFirebaseToken(request, env.FIREBASE_PROJECT_ID);
    if (!auth) {
      return jsonResponse({ error: "Sesi login tidak valid. Silakan masuk kembali." }, 401);
    }
    if (url.pathname === "/api/plan/redeem") {
      let code = "";
      try {
        const body = (await request.json()) as { code?: unknown };
        code = typeof body.code === "string" ? body.code : "";
      } catch {
        return jsonResponse({ error: "Request body tidak valid." }, 400);
      }
      try {
        const result = await redeemCode(env, auth.uid, code);
        return jsonResponse({ ok: true, planTier: result.planTier });
      } catch (error) {
        if (error instanceof RedeemError) return jsonResponse({ error: error.message }, error.status);
        console.error("Error in /api/plan/redeem", error);
        return jsonResponse({ error: "Kode belum bisa diproses. Coba lagi sebentar." }, 500);
      }
    }
    if (!env.GEMINI_API_KEY) {
      const message = "GEMINI_API_KEY belum dikonfigurasi di Cloudflare Worker.";
      return url.pathname === "/api/interview/stream-answer"
        ? sseResponse(new ReadableStream({ start(controller) { controller.enqueue(new TextEncoder().encode(`event: error\ndata: ${JSON.stringify({ message })}\n\n`)); controller.close(); } }))
        : jsonResponse({ error: message }, 503);
    }
    if (url.pathname === "/api/interview/practice") {
      const tier = await readPlanTier(auth.token, auth.uid, env.FIREBASE_PROJECT_ID);
      if (!isPaidTier(tier)) {
        return jsonResponse({ error: "Latihan Interview AI tersedia di paket Go & Profesional." }, 403);
      }
      let body: PracticeRequestBody;
      try {
        body = (await request.json()) as PracticeRequestBody;
      } catch {
        return jsonResponse({ error: "Request body tidak valid." }, 400);
      }
      return practiceInterview(body, env.GEMINI_API_KEY);
    }
    if (url.pathname === "/api/interview/stream-answer") {
      try {
        const helipod = env.HELIPOD_API_KEY
          ? { apiKey: env.HELIPOD_API_KEY, model: env.HELIPOD_MODEL || "deepseek-v4.1-flash" }
          : undefined;
        const body = await request.json() as StreamAnswerRequestBody;
        const tier = await readPlanTier(auth.token, auth.uid, env.FIREBASE_PROJECT_ID);
        const paid = isPaidTier(tier);
        // Paket Basic mendapat jawaban singkat mulai tanggal yang ditentukan.
        const shortMode = Date.now() >= SHORT_ANSWER_START_MS && !paid;
        return streamInterview(body, env.GEMINI_API_KEY, helipod, shortMode, resolveSpeed(body.responseSpeed, paid));
      } catch {
        return jsonResponse({ error: "Request body tidak valid." }, 400);
      }
    }
    return extractCv(request, env.GEMINI_API_KEY);
  },
};