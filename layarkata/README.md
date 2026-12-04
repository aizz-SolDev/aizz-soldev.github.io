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

## Deploy ke Helipod

Atur direktori proyek ke `layarkata`, perintah build ke `npm run build`, dan perintah start ke `npm run start`. Build membuat frontend di `dist/` dan server Node.js siap-jalan di `server.mjs`.

Tambahkan Environment Variables berikut di Helipod:

- `GEMINI_API_KEY`: API key Gemini Anda.
- `NODE_ENV`: `production`.

Server menerima port dari `PORT` yang disediakan hosting dan mendengarkan pada `0.0.0.0`. Health check tersedia di `/api/health`.
