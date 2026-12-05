import React, { useState } from "react";
import { Check, Ticket } from "lucide-react";
import { PlanTier } from "../types/interview";
import { redeemPlanCode } from "../lib/planClient";

interface SubscriptionViewProps {
  currentPlan: PlanTier;
  weeklyUsedSeconds: number;
}

interface PlanDefinition {
  id: PlanTier;
  name: string;
  price: string;
  priceNote: string;
  idrEstimate: string;
  weeklyQuotaLabel: string;
  description: string;
  features: string[];
}

export const PLANS: PlanDefinition[] = [
  {
    id: "basic",
    name: "Basic",
    price: "$0",
    priceNote: "Gratis selamanya",
    idrEstimate: "Rp 0",
    weeklyQuotaLabel: "30 menit interview / minggu",
    description: "Untuk mencoba teleprompter dan latihan singkat setiap minggu.",
    features: [
      "Kuota 30 menit durasi bicara per minggu",
      "Maksimal 3 profil CV tersimpan",
      "Kecepatan respons AI Seimbang & Lambat",
      "Tangkap suara Audio Tab & Mikrofon",
      "Auto-deteksi CV / Resume dengan AI",
      "Teleprompter mengambang & riwayat sesi",
    ],
  },
  {
    id: "go",
    name: "Go",
    price: "$0.99",
    priceNote: "Aktif dengan kode promo",
    idrEstimate: "Sekitar Rp 16.000 / bulan",
    weeklyQuotaLabel: "2 jam interview / minggu",
    description: "Untuk kandidat yang menjalani beberapa ronde interview setiap minggu.",
    features: [
      "Kuota 2 jam durasi bicara per minggu",
      "Maksimal 5 profil CV tersimpan",
      "Akses kecepatan respons AI Kilat (Tercepat)",
      "Fitur Latihan Interview AI (HR, User, BOD)",
      "Semua fitur lengkap paket Basic",
    ],
  },
  {
    id: "profesional",
    name: "Profesional",
    price: "$1.99",
    priceNote: "Aktif dengan kode promo",
    idrEstimate: "Sekitar Rp 32.000 / bulan",
    weeklyQuotaLabel: "Unlimited / Tanpa batas waktu",
    description: "Untuk simulasi intensif dan sesi panel panjang tanpa batas kuota.",
    features: [
      "Kuota tidak terbatas durasi bicara per minggu",
      "Jumlah profil CV tidak terbatas",
      "Akses kecepatan respons AI Kilat (Tercepat)",
      "Fitur Latihan Interview AI (HR, User, BOD)",
      "Semua fitur lengkap paket Basic & Go",
    ],
  },
];

export const SubscriptionView: React.FC<SubscriptionViewProps> = ({
  currentPlan,
  weeklyUsedSeconds,
}) => {
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const usedMinutes = Math.floor(weeklyUsedSeconds / 60);
  const currentPlanName = PLANS.find((p) => p.id === currentPlan)?.name ?? "Basic";

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || submitting) return;
    setSubmitting(true);
    setNotice(null);
    try {
      const tier = await redeemPlanCode(code);
      const name = PLANS.find((p) => p.id === tier)?.name ?? tier;
      setNotice({ kind: "ok", text: `Kode berhasil dipakai. Paket ${name} sudah aktif di akun Anda.` });
      setCode("");
    } catch (err) {
      setNotice({
        kind: "error",
        text: err instanceof Error ? err.message : "Kode belum bisa dipakai. Coba lagi sebentar.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Kode redeem dan ringkasan akun */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleRedeem} className="lg:col-span-7 space-y-3">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Ticket className="w-4 h-4 text-blue-600" />
              <span>Punya kode promo?</span>
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              Masukkan kode dari pengembang untuk membuka paket Go atau Profesional.
              Setiap kode hanya bisa dipakai sekali per akun.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              aria-label="Kode promo"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Contoh: LAYARKATABETA26"
              maxLength={40}
              autoComplete="off"
              spellCheck={false}
              className="flex-1 min-w-[200px] px-3.5 py-2.5 text-sm font-mono tracking-wide border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
            <button
              type="submit"
              disabled={submitting || !code.trim()}
              className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium transition-colors whitespace-nowrap"
            >
              {submitting ? "Memeriksa..." : "Pakai Kode"}
            </button>
          </div>
          {notice && (
            <p
              role="status"
              className={`text-xs font-medium ${notice.kind === "ok" ? "text-emerald-700" : "text-red-600"}`}
            >
              {notice.text}
            </p>
          )}
        </form>

        <div className="lg:col-span-5 p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Paket aktif</span>
            <span className="font-semibold text-slate-900">{currentPlanName}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Pemakaian minggu ini</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">{usedMinutes} mnt</span>
          </div>
        </div>
      </div>

      {/* Kartu paket */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.id;
          return (
            <div
              key={plan.id}
              className={`bg-white rounded-xl p-6 flex flex-col justify-between border ${
                isCurrent ? "border-blue-600 ring-1 ring-blue-600/20" : "border-slate-200"
              }`}
            >
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900">{plan.name}</h3>
                    {isCurrent && (
                      <span className="text-xs font-medium text-blue-700">Paket Aktif</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed">{plan.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                      {plan.price}
                    </span>
                    {plan.id !== "basic" && (
                      <span className="text-xs font-medium text-slate-500">/ bulan</span>
                    )}
                    <span className="text-xs text-slate-500">{plan.priceNote}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{plan.idrEstimate}</p>
                </div>

                <div className="py-2.5 px-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Kuota Mingguan</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{plan.weeklyQuotaLabel}</p>
                </div>

                <ul className="space-y-2.5 text-sm text-slate-600">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="pt-6 text-xs text-slate-500 leading-relaxed">
                {plan.id === "basic"
                  ? "Paket default setiap akun baru."
                  : "Aktifkan paket ini dengan memasukkan kode promo di atas."}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
