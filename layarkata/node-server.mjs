// Entry point untuk hosting Node.js (cPanel "Setup Node.js App").
// Menjalankan handler yang sama dengan Cloudflare Worker (worker/index.ts, sudah dibundel
// ke dist-node/worker.mjs) dan melayani folder dist/ sebagai aset statis.
// Tidak butuh node_modules: hanya modul bawaan Node dan file hasil bundel.
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(here, "dist");
const PORT = Number(process.env.PORT) || 3000;
const MAX_BODY_BYTES = 25 * 1024 * 1024;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

// Pengganti binding ASSETS dari Cloudflare: file dari dist/, fallback ke index.html (SPA).
const assets = {
  async fetch(request) {
    const url = new URL(request.url);
    let pathname = decodeURIComponent(url.pathname);
    let filePath = path.normalize(path.join(distDir, pathname));
    if (!filePath.startsWith(distDir)) return new Response("Forbidden", { status: 403 });
    try {
      const info = await stat(filePath);
      if (info.isDirectory()) filePath = path.join(filePath, "index.html");
    } catch {
      filePath = path.join(distDir, "index.html");
    }
    if (!existsSync(filePath)) return new Response("Not found", { status: 404 });
    const body = await readFile(filePath);
    return new Response(body, {
      headers: { "Content-Type": MIME[path.extname(filePath).toLowerCase()] ?? "application/octet-stream" },
    });
  },
};

const workerModule = await import(pathToFileURL(path.join(here, "dist-node", "worker.mjs")).href);
const worker = workerModule.default;

// Kunci akun layanan dibaca dari file di folder secrets/ (di luar dist/, jadi tidak bisa diakses dari web).
// Env variable tetap dipakai sebagai cadangan. Format JSON tidak aman di environment cPanel karena spasi dan tanda kutipnya terpotong.
async function loadServiceAccountJson() {
  const secretFile = path.join(here, "secrets", "firebase-service-account.json");
  if (existsSync(secretFile)) return readFile(secretFile, "utf8");
  return process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
}

const env = {
  ASSETS: assets,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  HELIPOD_API_KEY: process.env.HELIPOD_API_KEY,
  HELIPOD_MODEL: process.env.HELIPOD_MODEL || "deepseek-v4.1-flash",
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || "layarkata-34da0",
  FIREBASE_SERVICE_ACCOUNT_JSON: await loadServiceAccountJson(),
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("Body too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function toWebRequest(req, body) {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "localhost";
  const proto = req.headers["x-forwarded-proto"] || "http";
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    headers.set(key, Array.isArray(value) ? value.join(", ") : value);
  }
  const hasBody = req.method !== "GET" && req.method !== "HEAD" && body.length > 0;
  return new Request(`${proto}://${host}${req.url}`, {
    method: req.method,
    headers,
    body: hasBody ? body : undefined,
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const body = req.method === "GET" || req.method === "HEAD" ? Buffer.alloc(0) : await readBody(req);
    const request = toWebRequest(req, body);
    const response = await worker.fetch(request, env);
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    if (!response.body) {
      res.end();
      return;
    }
    // Streaming SSE: kirim per potongan supaya teleprompter tetap menerima chunk real-time.
    const reader = response.body.getReader();
    req.on("close", () => reader.cancel().catch(() => {}));
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      res.write(value);
    }
    res.end();
  } catch (error) {
    console.error("Request error", error instanceof Error ? error.message : error);
    if (!res.headersSent) {
      res.statusCode = error instanceof Error && error.message === "Body too large" ? 413 : 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
    }
    res.end(JSON.stringify({ error: "Terjadi kesalahan pada server." }));
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`LayarKata (Node) listening on port ${PORT}`);
});
