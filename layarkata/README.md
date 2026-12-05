<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/d06a366c-17cc-488a-9740-54b9770040a2

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Hosting saat ini: cPanel (layarkata.web.id)

Status per 5 Des 2026: live di https://layarkata.web.id, login Google sudah diuji berhasil.

- Domain `layarkata.web.id` terdaftar di Helipod. Nameserver diarahkan ke `ns1.cloudhosting.id` dan `ns2.cloudhosting.id`.
- Hosting: CloudHosting.id (cPanel, akun `layarkat`, folder `/home/layarkat/layarkata`).
- Backend jalan sebagai Node.js App di cPanel: startup file `node-server.mjs`. Server ini memanggil handler `worker/index.ts` yang sudah di-bundle ke `dist-node/worker.mjs`, dan melayani `dist/`.
- SSL: Let's Encrypt, diterbitkan lewat cPanel → Let's Encrypt™ SSL.
- Environment variable di cPanel (Node.js → layarkata → Environment variables): `GEMINI_API_KEY`, `HELIPOD_API_KEY`, opsional `HELIPOD_MODEL`, `FIREBASE_PROJECT_ID`, dan `PORT` diatur hosting.
- Firebase Authorized domains sudah berisi `layarkata.web.id`.

Cara deploy ulang:

1. `npm run build:node` (membuat `dist/` dan `dist-node/worker.mjs`).
2. Upload `node-server.mjs`, `dist/`, dan `dist-node/worker.mjs` ke `/home/layarkat/layarkata` lewat File Manager cPanel. `node_modules` tidak perlu.
3. Di cPanel → Node.js → Restart.
4. Cek `https://layarkata.web.id/api/health`, harus `{"ok":true,...}`.

Catatan:
- Worker Cloudflare (`layarkata.asdbusiness-official.workers.dev`) sudah dihapus (`wrangler delete`). Hanya `layarkata.web.id` yang aktif. Untuk deploy Cloudflare lagi, jalankan `npm run deploy:cloudflare`, lalu ubah `workers_dev` di `wrangler.jsonc` jika perlu.
- Key jangan ditaruh di repo atau chat. Ganti key lewat cPanel, bukan lewat file.

## Deploy ke Helipod

Atur direktori proyek ke `layarkata`, perintah build ke `npm run build`, dan perintah start ke `npm run start`. Build membuat frontend di `dist/` dan server Node.js siap-jalan di `server.mjs`.

Tambahkan Environment Variables berikut di Helipod:

- `GEMINI_API_KEY`: API key Gemini Anda.
- `NODE_ENV`: `production`.

Server menerima port dari `PORT` yang disediakan hosting dan mendengarkan pada `0.0.0.0`. Health check tersedia di `/api/health`.

## Siapkan Cloudflare Workers

Worker tersedia di `worker/index.ts`. Ia menggantikan Express untuk hosting Cloudflare, menyajikan SPA dari `dist/`, dan mempertahankan endpoint AI. Endpoint AI mewajibkan Firebase ID token dari sesi login Google; secret Gemini tidak pernah dikirim ke browser.

Persiapan ini bisa diuji lokal tanpa login Cloudflare atau billing:

1. Gunakan Node.js 24 atau lebih baru (sesuai `engines` di `package.json`) dan jalankan `npm install`.
2. Jalankan `npm run dev:cloudflare` lalu buka URL lokal yang dicetak Wrangler. `/api/health` akan menunjukkan `hasApiKey: false` sampai secret lokal dikonfigurasi.
3. Jika ingin menguji fitur AI, buat `.dev.vars` di direktori proyek dengan `GEMINI_API_KEY="kunci-Anda"`. Jangan commit atau bagikan file ini; `.dev.vars` sudah diabaikan Git.
4. Karena Worker ini dibatasi ke akun yang diizinkan, isi `AI_ALLOWED_EMAILS` di `wrangler.jsonc` dengan email Google akunmu (atau daftar email yang dipisahkan koma). Biarkan kosong untuk menolak semua permintaan AI. Ini bukan API key; jangan menaruh secret di `vars`.

Untuk menerbitkan ke alamat gratis `https://layarkata.<subdomain-akun>.workers.dev` (tidak memakai domain Helipod):

1. Jalankan `npx wrangler login` untuk menghubungkan akun Cloudflare.
2. Isi `AI_ALLOWED_EMAILS` di `wrangler.jsonc` dengan email akun Google yang boleh memakai Gemini. Worker memverifikasi token Firebase termasuk email terverifikasi dan menolak semua email di luar allowlist untuk mencegah penyalahgunaan kuota.
3. Simpan key sebagai secret terenkripsi dengan `npx wrangler secret put GEMINI_API_KEY` lalu masukkan nilainya ketika diminta. Jangan masukkan key di chat, source code, atau `vars`.
4. Jalankan `npm run deploy:cloudflare`. Wrangler akan meminta otorisasi deploy dan menampilkan URL Worker.
5. Tambahkan hostname `workers.dev` yang diberikan Cloudflare ke Firebase Console → Authentication → Settings → Authorized domains agar login Google di domain baru diizinkan.

Tidak ada perubahan DNS dalam langkah-langkah ini. Cloudflare tidak memerlukan domain khusus untuk `workers.dev`; namun Gemini API masih memiliki kuota/kebijakan biaya tersendiri. Jika ingin mematikan AI, hapus secret tersebut dari dashboard Cloudflare atau jalankan `npx wrangler secret delete GEMINI_API_KEY`.
