// Penukaran kode promo (redeem). Hanya server yang boleh mengubah paket pengguna,
// jadi penulisan memakai token admin dari akun layanan Firebase, bukan token pengguna.
//
// Struktur data yang dibutuhkan di Firestore:
//   redeemCodes/{KODE}  -> tier ("go" | "profesional"), active (boolean),
//                          maxUses (integer, 0 = tanpa batas), uses (integer),
//                          expiresAt (timestamp, opsional)
//   users/{uid}/redemptions/{KODE} -> dibuat otomatis saat kode berhasil dipakai

export interface RedeemEnv {
  FIREBASE_PROJECT_ID: string;
  FIREBASE_SERVICE_ACCOUNT_JSON?: string;
}

export class RedeemError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type FsValue = {
  stringValue?: string;
  integerValue?: string;
  booleanValue?: boolean;
  timestampValue?: string;
};

interface FsDocument {
  name?: string;
  updateTime?: string;
  fields?: Record<string, FsValue>;
}

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const FIRESTORE_SCOPE = "https://www.googleapis.com/auth/datastore";
const PLAN_RANK: Record<string, number> = { basic: 0, go: 1, profesional: 2 };

let cachedAdminToken: { value: string; expiresAt: number } | null = null;

function base64UrlFromBytes(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlFromString(value: string): string {
  return base64UrlFromBytes(new TextEncoder().encode(value));
}

function pemToDer(pem: string): ArrayBuffer {
  const base64 = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return bytes.buffer as ArrayBuffer;
}

// Menukar JWT yang ditandatangani akun layanan dengan access token OAuth.
async function adminAccessToken(env: RedeemEnv): Promise<string> {
  if (cachedAdminToken && cachedAdminToken.expiresAt > Date.now() + 60_000) {
    return cachedAdminToken.value;
  }
  if (!env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    throw new RedeemError(503, "Layanan kode redeem belum dikonfigurasi di server.");
  }
  const account = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON) as {
    client_email: string;
    private_key: string;
  };
  const now = Math.floor(Date.now() / 1000);
  const unsigned = [
    base64UrlFromString(JSON.stringify({ alg: "RS256", typ: "JWT" })),
    base64UrlFromString(
      JSON.stringify({
        iss: account.client_email,
        scope: FIRESTORE_SCOPE,
        aud: TOKEN_URL,
        iat: now,
        exp: now + 3600,
      }),
    ),
  ].join(".");
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToDer(account.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned),
  );
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${base64UrlFromBytes(new Uint8Array(signature))}`,
    }),
  });
  if (!response.ok) throw new Error(`Gagal mendapat token admin: ${response.status}`);
  const data = (await response.json()) as { access_token: string; expires_in: number };
  cachedAdminToken = {
    value: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  return data.access_token;
}

export function normalizeRedeemCode(raw: string): string {
  return raw.trim().toUpperCase();
}

export async function redeemCode(
  env: RedeemEnv,
  uid: string,
  rawCode: string,
): Promise<{ planTier: "go" | "profesional" }> {
  const code = normalizeRedeemCode(rawCode);
  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
    throw new RedeemError(400, "Format kode tidak valid. Gunakan huruf, angka, tanda - atau _.");
  }

  const token = await adminAccessToken(env);
  const project = env.FIREBASE_PROJECT_ID;
  const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
  const headers = { Authorization: `Bearer ${token}` };

  const codeResponse = await fetch(`${base}/redeemCodes/${code}`, { headers });
  if (codeResponse.status === 404) throw new RedeemError(404, "Kode tidak ditemukan.");
  if (!codeResponse.ok) throw new RedeemError(502, "Kode belum bisa diperiksa. Coba lagi sebentar.");
  const codeDoc = (await codeResponse.json()) as FsDocument;
  const codeFields = codeDoc.fields ?? {};

  const tier = codeFields.tier?.stringValue;
  if (tier !== "go" && tier !== "profesional") {
    throw new RedeemError(500, "Konfigurasi kode ini belum benar. Hubungi pengembang.");
  }
  if (codeFields.active?.booleanValue !== true) {
    throw new RedeemError(410, "Kode ini sudah tidak aktif.");
  }
  const expiresAt = codeFields.expiresAt?.timestampValue
    ? Date.parse(codeFields.expiresAt.timestampValue)
    : null;
  if (expiresAt !== null && expiresAt < Date.now()) {
    throw new RedeemError(410, "Kode ini sudah kedaluwarsa.");
  }
  const maxUses = Number(codeFields.maxUses?.integerValue ?? 0);
  const uses = Number(codeFields.uses?.integerValue ?? 0);
  if (maxUses > 0 && uses >= maxUses) {
    throw new RedeemError(410, "Kuota pemakaian kode ini sudah habis.");
  }

  const userResponse = await fetch(`${base}/users/${uid}`, { headers });
  if (!userResponse.ok) throw new RedeemError(502, "Data akun belum bisa dibaca. Coba lagi sebentar.");
  const userDoc = (await userResponse.json()) as FsDocument;
  const currentTier = userDoc.fields?.planTier?.stringValue ?? "basic";

  const alreadyRedeemed = await fetch(`${base}/users/${uid}/redemptions/${code}`, { headers });
  if (alreadyRedeemed.ok) {
    throw new RedeemError(409, "Kode ini sudah pernah dipakai di akun ini.");
  }
  if ((PLAN_RANK[currentTier] ?? 0) >= PLAN_RANK[tier]) {
    throw new RedeemError(409, "Paket akun Anda sudah sama atau lebih tinggi dari kode ini.");
  }

  // Semua penulisan dalam satu commit. Kuota dicek ulang lewat updateTime kode
  // supaya dua permintaan bersamaan tidak melewati batas pemakaian.
  const docPrefix = `projects/${project}/databases/(default)/documents`;
  const now = new Date().toISOString();
  const commitResponse = await fetch(`${base}:commit`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      writes: [
        {
          update: {
            name: `${docPrefix}/redeemCodes/${code}`,
            fields: { uses: { integerValue: String(uses + 1) } },
          },
          updateMask: { fieldPaths: ["uses"] },
          currentDocument: { updateTime: codeDoc.updateTime },
        },
        {
          update: {
            name: `${docPrefix}/users/${uid}`,
            fields: {
              planTier: { stringValue: tier },
              updatedAt: { timestampValue: now },
            },
          },
          updateMask: { fieldPaths: ["planTier", "updatedAt"] },
          currentDocument: { exists: true },
        },
        {
          update: {
            name: `${docPrefix}/users/${uid}/redemptions/${code}`,
            fields: {
              code: { stringValue: code },
              tier: { stringValue: tier },
              redeemedAt: { timestampValue: now },
            },
          },
          currentDocument: { exists: false },
        },
      ],
    }),
  });
  if (!commitResponse.ok) {
    const detail = await commitResponse.text().catch(() => "");
    console.error("Commit redeem gagal", commitResponse.status, detail.slice(0, 300));
    if (commitResponse.status === 400 || commitResponse.status === 409) {
      throw new RedeemError(409, "Kode sedang diproses. Coba lagi beberapa detik lagi.");
    }
    throw new RedeemError(502, "Kode belum bisa diproses. Coba lagi sebentar.");
  }

  return { planTier: tier };
}
