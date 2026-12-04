import React, { useState } from "react";
import { Check } from "lucide-react";
import { PlanTier } from "../types/interview";

interface SubscriptionViewProps {
  currentPlan: PlanTier;
  trialStartedAtMs: number;
  weeklyUsedSeconds: number;
  onSelectPlan: (tier: PlanTier) => Promise<void>;
}

interface PlanDefinition {
  id: PlanTier;
  name: string;
  originalPriceUsd: string;
  idrEstimate: string;
  weeklyQuotaLabel: string;
  description: string;
  features: string[];
}

const PLANS: PlanDefinition[] = [
  {
    id: "basic",
    name: "Basic",
    originalPriceUsd: "$0",
    idrEstimate: "Rp 0 / minggu",
    weeklyQuotaLabel: "30 menit interview / minggu",
    description:
      "Cocok untuk mencoba sesi wawancara singkat atau latihan tanya-jawab mingguan.",
    features: [
      "Kuota 30 menit durasi bicara per minggu",
      "Tangkap suara Audio Tab & Mikrofon",
      "Auto-deteksi CV / Resume dengan AI",
      "Teleprompter mengambang & riwayat sesi",
    ],
  },
  {
    id: "go",
    name: "Go",
    originalPriceUsd: "$1",
    idrEstimate: "Sekitar Rp 16.000 / minggu setelah uji coba",
    weeklyQuotaLabel: "2 jam interview / minggu",
    description:
      "Untuk kandidat aktif yang menjalani beberapa ronde interview HR dan user setiap minggu.",
    features: [
      "Kuota 2 jam durasi bicara per minggu",
      "Semua fitur lengkap paket Basic",
      "Multi-profil CV untuk beberapa posisi sekaligus",
      "Prioritas respons streaming teleprompter",
    ],
  },
  {
    id: "profesional",
    name: "Profesional",
    originalPriceUsd: "$5",
    idrEstimate: "Sekitar Rp 80.000 / minggu setelah uji coba",
    weeklyQuotaLabel: "Unlimited / Tanpa batas waktu",
    description:
      "Bebas berbicara dan berlatih wawancara selama apa pun tanpa batas kuota mingguan.",
    features: [
      "Durasi bicara Unlimited setiap minggu",
      "Cocok untuk simulasi intensif & sesi panel panjang",
      "Semua fitur lengkap paket Basic & Go",
      "Akses penuh tanpa batasan sesi",
    ],
  },
];

export const SubscriptionView: React.FC<SubscriptionViewProps> = ({
  currentPlan,
  trialStartedAtMs,
  weeklyUsedSeconds,
  onSelectPlan,
}) => {
  const [updatingTier, setUpdatingTier] = useState<PlanTier | null>(null);

  const daysElapsed = Math.max(
    0,
    Math.floor((Date.now() - trialStartedAtMs) / (1000 * 60 * 60 * 24))
  );
  const trialDaysLeft = Math.max(0, 30 - daysElapsed);
  const usedMinutes = Math.floor(weeklyUsedSeconds / 60);

  const handleChoose = async (tier: PlanTier) => {
    setUpdatingTier(tier);
    try {
      await onSelectPlan(tier);
    } finally {
      setUpdatingTier(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Free 1-Month Trial Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-lg font-semibold text-slate-900">
            Uji Coba Gratis 1 Bulan Penuh dari Pengembang
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Selama 1 bulan pertama sejak peluncuran, seluruh paket dibuka
            gratis ($0) agar Anda bisa langsung menggunakan fitur teleprompter,
            auto-deteksi CV, dan kuota penuh tanpa biaya langganan.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div>
            <p className="text-xs text-slate-500">Sisa masa uji coba</p>
            <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {trialDaysLeft} hari
            </p>
          </div>
          <div className="w-px h-10 bg-slate-200" aria-hidden="true" />
          <div>
            <p className="text-xs text-slate-500">Pemakaian minggu ini</p>
            <p className="font-mono text-xl font-semibold text-slate-900 tabular-nums">
              {usedMinutes} mnt
            </p>
          </div>
        </div>
      </div>

      {/* 3 Plan Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {PLANS.map((plan) => {
          const isCurrent = currentPlan === plan.id;
          const isStrikethrough = plan.originalPriceUsd !== "$0";

          return (
            <div
              key={plan.id}
              className={`bg-white rounded-xl p-6 flex flex-col justify-between border ${
                isCurrent
                  ? "border-blue-600 ring-1 ring-blue-600/20"
                  : "border-slate-200"
              }`}
            >
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {plan.name}
                    </h3>
                    <span className="text-xs font-medium text-blue-700">
                      {isCurrent ? "Paket Dipilih" : "Uji Coba Gratis"}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    {plan.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <div className="flex items-baseline gap-2.5">
                    {isStrikethrough ? (
                      <>
                        <span className="font-mono text-lg text-slate-400 line-through tabular-nums">
                          {plan.originalPriceUsd}
                        </span>
                        <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                          $0
                        </span>
                        <span className="text-xs font-medium text-emerald-700">
                          Gratis 1 Bulan
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                          $0
                        </span>
                        <span className="text-xs text-slate-500">
                          Gratis selamanya
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {plan.idrEstimate}
                  </p>
                </div>

                <div className="py-2.5 px-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Kuota Mingguan</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    {plan.weeklyQuotaLabel}
                  </p>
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

              <div className="pt-6">
                <button
                  type="button"
                  disabled={isCurrent || updatingTier === plan.id}
                  onClick={() => void handleChoose(plan.id)}
                  className={`w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isCurrent
                      ? "bg-slate-100 text-slate-600 cursor-default"
                      : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                  }`}
                >
                  {updatingTier === plan.id
                    ? "Mengaktifkan..."
                    : isCurrent
                      ? "Aktif di Akun Anda"
                      : `Pilih Paket ${plan.name}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
