import React, { useState } from "react";
import { Check, Ticket } from "lucide-react";
import { PlanTier } from "../types/interview";
import { redeemPlanCode } from "../lib/planClient";
import { Lang, useI18n } from "../lib/i18n";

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
  features: readonly string[];
}

const TEXT = {
  id: {
    promoTitle: "Punya kode promo?",
    promoBody: "Masukkan kode dari pengembang untuk membuka paket Go atau Profesional. Setiap kode hanya bisa dipakai sekali per akun.",
    promoLabel: "Kode promo",
    checking: "Memeriksa...",
    useCode: "Pakai Kode",
    redeemOk: (name: string) => `Kode berhasil dipakai. Paket ${name} sudah aktif di akun Anda.`,
    redeemFail: "Kode belum bisa dipakai. Coba lagi sebentar.",
    activePlan: "Paket aktif",
    usageWeek: "Pemakaian minggu ini",
    minutes: (n: number) => `${n} mnt`,
    activeBadge: "Paket Aktif",
    perMonth: "/ bulan",
    weeklyQuota: "Kuota Mingguan",
    defaultNote: "Paket default setiap akun baru.",
    activateNote: "Aktifkan paket ini dengan memasukkan kode promo di atas.",
    plans: [
      {
        id: "basic", name: "Basic", price: "$0", priceNote: "Gratis selamanya", idrEstimate: "Rp 0",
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
        id: "go", name: "Go", price: "$0.99", priceNote: "Aktif dengan kode promo", idrEstimate: "Sekitar Rp 16.000 / bulan",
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
        id: "profesional", name: "Profesional", price: "$1.99", priceNote: "Aktif dengan kode promo", idrEstimate: "Sekitar Rp 32.000 / bulan",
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
    ] as const,
  },
  en: {
    promoTitle: "Have a promo code?",
    promoBody: "Enter the code from the developer to unlock the Go or Professional plan. Each code can only be used once per account.",
    promoLabel: "Promo code",
    checking: "Checking...",
    useCode: "Use Code",
    redeemOk: (name: string) => `Code redeemed. The ${name} plan is now active on your account.`,
    redeemFail: "The code couldn't be used. Please try again shortly.",
    activePlan: "Active plan",
    usageWeek: "Usage this week",
    minutes: (n: number) => `${n} min`,
    activeBadge: "Active Plan",
    perMonth: "/ month",
    weeklyQuota: "Weekly Quota",
    defaultNote: "The default plan for every new account.",
    activateNote: "Activate this plan by entering a promo code above.",
    plans: [
      {
        id: "basic", name: "Basic", price: "$0", priceNote: "Free forever", idrEstimate: "Rp 0",
        weeklyQuotaLabel: "30 minutes of interview / week",
        description: "For trying the teleprompter and short practice every week.",
        features: [
          "30 minutes of speaking time per week",
          "Up to 3 saved CV profiles",
          "Balanced & Slow AI response speed",
          "Capture Tab Audio & Microphone",
          "AI CV / Resume auto-detection",
          "Floating teleprompter & session history",
        ],
      },
      {
        id: "go", name: "Go", price: "$0.99", priceNote: "Activated with a promo code", idrEstimate: "About Rp 16,000 / month",
        weeklyQuotaLabel: "2 hours of interview / week",
        description: "For candidates going through several interview rounds each week.",
        features: [
          "2 hours of speaking time per week",
          "Up to 5 saved CV profiles",
          "Access to Flash (fastest) AI response speed",
          "AI Interview Practice (HR, User, BOD)",
          "All features in the Basic plan",
        ],
      },
      {
        id: "profesional", name: "Professional", price: "$1.99", priceNote: "Activated with a promo code", idrEstimate: "About Rp 32,000 / month",
        weeklyQuotaLabel: "Unlimited / No time limit",
        description: "For intensive simulations and long panel sessions with no quota limit.",
        features: [
          "Unlimited speaking time per week",
          "Unlimited CV profiles",
          "Access to Flash (fastest) AI response speed",
          "AI Interview Practice (HR, User, BOD)",
          "All features in the Basic & Go plans",
        ],
      },
    ] as const,
  },
} as const;

export const SubscriptionView: React.FC<SubscriptionViewProps> = ({
  currentPlan,
  weeklyUsedSeconds,
}) => {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  const plans = tx.plans as readonly PlanDefinition[];
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const usedMinutes = Math.floor(weeklyUsedSeconds / 60);
  const currentPlanName = plans.find((p) => p.id === currentPlan)?.name ?? "Basic";

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || submitting) return;
    setSubmitting(true);
    setNotice(null);
    try {
      const tier = await redeemPlanCode(code);
      const name = plans.find((p) => p.id === tier)?.name ?? tier;
      setNotice({ kind: "ok", text: tx.redeemOk(name) });
      setCode("");
    } catch (err) {
      setNotice({
        kind: "error",
        text: err instanceof Error ? err.message : tx.redeemFail,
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
              <span>{tx.promoTitle}</span>
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">{tx.promoBody}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              aria-label={tx.promoLabel}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder={lang === "en" ? "Example: LAYARKATABETA26" : "Contoh: LAYARKATABETA26"}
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
              {submitting ? tx.checking : tx.useCode}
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
            <span className="text-slate-500">{tx.activePlan}</span>
            <span className="font-semibold text-slate-900">{currentPlanName}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">{tx.usageWeek}</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">{tx.minutes(usedMinutes)}</span>
          </div>
        </div>
      </div>

      {/* Kartu paket */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan) => {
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
                    {isCurrent && <span className="text-xs font-medium text-blue-700">{tx.activeBadge}</span>}
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed">{plan.description}</p>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">{plan.price}</span>
                    {plan.id !== "basic" && <span className="text-xs font-medium text-slate-500">{tx.perMonth}</span>}
                    <span className="text-xs text-slate-500">{plan.priceNote}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{plan.idrEstimate}</p>
                </div>

                <div className="py-2.5 px-3 rounded-lg bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">{tx.weeklyQuota}</p>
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
                {plan.id === "basic" ? tx.defaultNote : tx.activateNote}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
