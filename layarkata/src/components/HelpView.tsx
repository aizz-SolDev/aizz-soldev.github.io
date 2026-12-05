import React, { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Mail,
  Send,
  Trash2,
} from "lucide-react";
import { SupportReport, SupportReportCategory } from "../types/interview";
import { PLANS } from "./SubscriptionView";

interface HelpViewProps {
  appVersion: string;
  reports: SupportReport[];
  onSubmitReport: (payload: {
    category: SupportReportCategory;
    subject: string;
    message: string;
  }) => Promise<void>;
  onDeleteReport: (id: string) => Promise<void>;
}

const CATEGORY_LABELS: Record<SupportReportCategory, string> = {
  bug: "Laporan Bug",
  feature: "Saran Fitur",
  account: "Akun & Paket",
};

const FAQ_ITEMS = [
  {
    q: "Mengapa Audio Tab tidak muncul atau dibatasi di pratinjau?",
    a: "Browser membatasi fitur berbagi audio tab di dalam bingkai pratinjau editor. Klik tautan 'Buka di Tab Baru' agar aplikasi berjalan di tab browser penuh, lalu pilih tab Google Meet / Zoom Web dan centang 'Bagikan audio tab'.",
  },
  {
    q: "Bagaimana jika suara pewawancara terpotong sebelum pertanyaan selesai?",
    a: "Buka tab Mulai, lalu geser pengatur 'Jeda diam sebelum menjawab' menjadi lebih lama (misalnya 2,2–2,8 detik), atau ubah pemicu ke mode 'Manual Saja' dan tekan tombol 'Jawab Sekarang' tepat saat pewawancara selesai bertanya.",
  },
  {
    q: "Bagaimana cara membuat teleprompter tetap melayang di atas Zoom atau Meet?",
    a: "Gunakan Google Chrome atau Microsoft Edge di tab browser terpisah (bukan mode pratinjau), lalu klik 'Buka Pop-up Teleprompter'. Jendela kecil mengambang akan muncul selalu di atas aplikasi lain dan dapat digeser tepat di bawah lensa webcam Anda.",
  },
  {
    q: "Format file CV apa saja yang bisa dibaca otomatis oleh AI?",
    a: "Anda dapat mengunggah CV berformat PDF, gambar (PNG/JPG/WEBP), atau teks (.txt/.md) dengan ukuran maksimal 10 MB melalui tab Profil CV.",
  },
  {
    q: "Apakah CV dan data saya aman?",
    a: "CV, profil, dan riwayat sesi disimpan di akun Google Anda dan hanya dipakai untuk menjalankan layanan. Data tidak dijual kepada pihak ketiga. Detail lengkapnya ada di Kebijakan Privasi di bawah.",
  },
  {
    q: "Bagaimana cara memakai kode promo?",
    a: "Buka tab Paket Harga, masukkan kode di kolom 'Punya kode promo?', lalu tekan Pakai Kode. Paket yang dibuka langsung aktif di akun Anda. Setiap kode hanya bisa dipakai sekali per akun.",
  },
  {
    q: "Apakah ada pembayaran di dalam aplikasi?",
    a: "Belum. Paket Go dan Profesional saat ini diaktifkan lewat kode promo dari pengembang. Daftar harga di bawah ini adalah harga yang berlaku.",
  },
  {
    q: "Apakah jawaban AI selalu benar?",
    a: "Tidak selalu. Jawaban AI adalah bahan referensi, bukan jaminan hasil wawancara. Baca ulang, sesuaikan dengan pengalaman Anda sendiri, dan jangan membacanya mentah-mentah tanpa memahami isinya.",
  },
];

const LEGAL_SECTIONS: Array<{ title: string; body: string }> = [
  {
    title: "1. Persetujuan",
    body: "Dengan mendaftar, masuk, atau menggunakan LayarKata, Anda menyetujui seluruh Syarat & Ketentuan ini.",
  },
  {
    title: "2. Kepatuhan dan tanggung jawab pengguna",
    body: "Anda bertanggung jawab penuh atas cara Anda memakai LayarKata. Pastikan penggunaannya sesuai aturan yang ditetapkan penyelenggara wawancara serta ketentuan hukum yang berlaku di wilayah Anda, termasuk aturan perekaman dan pemrosesan suara.",
  },
  {
    title: "3. Sifat jawaban AI",
    body: "Semua jawaban, transkrip, dan hasil latihan dihasilkan oleh AI sebagai referensi. LayarKata tidak menjamin akurasi mutlak maupun hasil akhir wawancara Anda.",
  },
  {
    title: "4. Batasan tanggung jawab",
    body: "LayarKata disediakan apa adanya (as-is). Pengembang tidak bertanggung jawab atas kerugian langsung maupun tidak langsung, termasuk pembatalan wawancara atau keputusan pihak ketiga yang terjadi akibat penggunaan aplikasi ini.",
  },
  {
    title: "5. Privasi dan keamanan data",
    body: "Data profil CV, riwayat sesi, dan laporan bantuan disimpan di akun Anda untuk menjalankan layanan. Data tersebut tidak diperjualbelikan kepada pihak ketiga. Anda dapat menghapus profil, riwayat, dan laporan kapan saja dari aplikasi.",
  },
];

const DEVELOPER_EMAIL = "asdbusiness.official@gmail.com";

export const HelpView: React.FC<HelpViewProps> = ({
  appVersion,
  reports,
  onSubmitReport,
  onDeleteReport,
}) => {
  const [category, setCategory] = useState<SupportReportCategory>("bug");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitReport({
        category,
        subject: subject.trim(),
        message: message.trim(),
      });
      setSubject("");
      setMessage("");
      setSubmittedNotice(true);
      window.setTimeout(() => setSubmittedNotice(false), 3000);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const formatDate = (ts: number) =>
    new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ts));

  const mailtoHref = `mailto:${DEVELOPER_EMAIL}?subject=${encodeURIComponent(
    `[LayarKata ${appVersion} - ${CATEGORY_LABELS[category]}] ${subject || "Masukan Pengguna"}`
  )}&body=${encodeURIComponent(message)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Report Bug / Contact Form + Submitted List */}
      <div className="lg:col-span-7 space-y-6">
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Lapor Bug & Hubungi Pengembang
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Menemukan kendala audio, bug tampilan, atau punya saran fitur baru?
              Kirim laporan Anda di sini.
            </p>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">
              Kategori Pesan
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {(Object.keys(CATEGORY_LABELS) as SupportReportCategory[]).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      category === cat
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                )
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="support-subject"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Judul Singkat
            </label>
            <input
              id="support-subject"
              type="text"
              required
              maxLength={150}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Contoh: Suara Zoom Web tidak masuk saat klik Audio Tab"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="support-message"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Detail Kendala / Saran
            </label>
            <textarea
              id="support-message"
              required
              maxLength={3000}
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Jelaskan langkah yang Anda lakukan, browser yang dipakai, atau fitur yang Anda harapkan..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-xs text-slate-500">
              {submittedNotice ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                  <Check className="w-4 h-4" />
                  <span>Laporan tersimpan. Terima kasih atas masukannya!</span>
                </span>
              ) : (
                <span>Versi aplikasi terlampir otomatis: LayarKata {appVersion}</span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Buka di Email</span>
              </a>
              <button
                type="submit"
                disabled={submitting || !subject.trim() || !message.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? "Mengirim..." : "Kirim Laporan"}</span>
              </button>
            </div>
          </div>
        </form>

        {/* User's Submitted Reports */}
        {reports.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900">
                Riwayat Laporan Anda
              </h3>
            </div>
            <div className="divide-y divide-slate-200">
              {reports.map((rep) => (
                <div key={rep.id} className="p-5 space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">
                        {CATEGORY_LABELS[rep.category]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatDate(rep.timestamp)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        v{rep.appVersion}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onDeleteReport(rep.id)}
                      title="Hapus laporan"
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">
                    {rep.subject}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {rep.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right: Direct Contact + FAQ */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Kontak Pengembang
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Butuh bantuan langsung terkait integrasi, kerja sama, atau kendala
              akun? Hubungi kami melalui email di bawah ini.
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <span className="text-xs font-mono text-slate-800 truncate">
              {DEVELOPER_EMAIL}
            </span>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors shrink-0"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>Versi Aplikasi</span>
            <span className="font-mono font-medium text-slate-900 tabular-nums">
              LayarKata {appVersion}
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">
              Daftar Harga
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Paket berbayar dibuka dengan kode promo di tab Paket Harga.
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {PLANS.map((plan) => (
              <div key={plan.id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{plan.name}</p>
                  <p className="text-xs text-slate-500">{plan.weeklyQuotaLabel}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {plan.price}
                    {plan.id !== "basic" && <span className="font-sans font-normal text-slate-500"> / bulan</span>}
                  </p>
                  <p className="text-[11px] text-slate-500">{plan.priceNote}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">
              Solusi Kendala Umum (FAQ)
            </h2>
          </div>

          <div className="divide-y divide-slate-200">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-start justify-between gap-3 hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-sm font-medium text-slate-900 leading-snug">
                      {item.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-4 text-sm text-slate-600 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">
              Syarat &amp; Ketentuan Layanan
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Berlaku sejak 5 Desember 2026. Ketuk setiap bagian untuk
              membacanya.
            </p>
          </div>
          <div className="divide-y divide-slate-200">
            {LEGAL_SECTIONS.map((section) => (
              <details key={section.title} className="group">
                <summary className="px-6 py-3.5 cursor-pointer list-none flex items-center justify-between gap-3 text-sm font-medium text-slate-900 hover:bg-slate-50">
                  <span>{section.title}</span>
                  <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="px-6 pb-4 text-sm text-slate-600 leading-relaxed">
                  {section.body}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
