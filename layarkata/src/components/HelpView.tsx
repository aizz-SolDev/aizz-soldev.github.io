import React, { useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, FileText, Mail, Send, Trash2 } from "lucide-react";
import { SupportReport, SupportReportCategory } from "../types/interview";
import { Lang, useI18n } from "../lib/i18n";
import { LegalModal } from "./LegalModal";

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

const DEVELOPER_EMAIL = "asdbusiness.official@gmail.com";

const TEXT = {
  id: {
    categories: { bug: "Laporan Bug", feature: "Saran Fitur", account: "Akun & Paket" } as Record<SupportReportCategory, string>,
    formTitle: "Lapor Bug & Hubungi Pengembang",
    formIntro: "Menemukan kendala audio, bug tampilan, atau punya saran fitur baru? Kirim laporan Anda di sini.",
    categoryLabel: "Kategori Pesan",
    subjectLabel: "Judul Singkat",
    subjectPlaceholder: "Contoh: Suara Zoom Web tidak masuk saat klik Audio Tab",
    messageLabel: "Detail Kendala / Saran",
    messagePlaceholder: "Jelaskan langkah yang Anda lakukan, browser yang dipakai, atau fitur yang Anda harapkan...",
    versionAttached: (v: string) => `Versi aplikasi terlampir otomatis: LayarKata ${v}`,
    savedNotice: "Laporan tersimpan. Terima kasih atas masukannya!",
    openEmail: "Buka di Email",
    sending: "Mengirim...",
    send: "Kirim Laporan",
    historyTitle: "Riwayat Laporan Anda",
    deleteReport: "Hapus laporan",
    replyTitle: "Balasan dari tim LayarKata",
    contactTitle: "Kontak Pengembang",
    contactIntro: "Butuh bantuan langsung terkait integrasi, kerja sama, atau kendala akun? Hubungi kami melalui email di bawah ini.",
    copy: "Salin",
    copied: "Tersalin",
    appVersion: "Versi Aplikasi",
    faqTitle: "Solusi Kendala Umum (FAQ)",
    legalTitle: "Syarat & Ketentuan dan Kebijakan Privasi",
    legalIntro: "Ketentuan lengkap layanan LayarKata, termasuk kebijakan privasi dan data Anda.",
    legalButton: "Baca Syarat & Ketentuan",
    mailSubjectFallback: "Masukan Pengguna",
  },
  en: {
    categories: { bug: "Bug Report", feature: "Feature Idea", account: "Account & Plan" } as Record<SupportReportCategory, string>,
    formTitle: "Report a Bug & Contact the Developer",
    formIntro: "Found an audio issue, a display bug, or have a feature idea? Send your report here.",
    categoryLabel: "Message Category",
    subjectLabel: "Short Title",
    subjectPlaceholder: "Example: Zoom Web audio is missing when I click Tab Audio",
    messageLabel: "Details / Suggestion",
    messagePlaceholder: "Describe the steps you took, the browser you used, or the feature you expected...",
    versionAttached: (v: string) => `App version attached automatically: LayarKata ${v}`,
    savedNotice: "Report saved. Thank you for your feedback!",
    openEmail: "Open in Email",
    sending: "Sending...",
    send: "Send Report",
    historyTitle: "Your Reports",
    deleteReport: "Delete report",
    replyTitle: "Reply from the LayarKata team",
    contactTitle: "Contact the Developer",
    contactIntro: "Need direct help with integrations, partnerships, or account issues? Reach us by email below.",
    copy: "Copy",
    copied: "Copied",
    appVersion: "App Version",
    faqTitle: "Common Issues (FAQ)",
    legalTitle: "Terms of Service & Privacy Policy",
    legalIntro: "The full terms for using LayarKata, including how we handle your data.",
    legalButton: "Read the Terms of Service",
    mailSubjectFallback: "User Feedback",
  },
} as const;

const FAQ: Record<Lang, Array<{ q: string; a: string }>> = {
  id: [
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
      a: "CV, profil, dan riwayat sesi disimpan di akun Google Anda dan hanya dipakai untuk menjalankan layanan. Data tidak dijual kepada pihak ketiga. Detail lengkapnya ada di Syarat & Ketentuan dan Kebijakan Privasi.",
    },
    {
      q: "Bagaimana cara memakai kode promo?",
      a: "Buka tab Paket Harga, masukkan kode di kolom 'Punya kode promo?', lalu tekan Pakai Kode. Paket yang dibuka langsung aktif di akun Anda. Setiap kode hanya bisa dipakai sekali per akun.",
    },
    {
      q: "Apakah ada pembayaran di dalam aplikasi?",
      a: "Belum. Paket Go dan Profesional saat ini diaktifkan lewat kode promo dari pengembang. Daftar harga yang berlaku ada di tab Paket Harga.",
    },
    {
      q: "Apakah jawaban AI selalu benar?",
      a: "Tidak selalu. Jawaban AI adalah bahan referensi, bukan jaminan hasil wawancara. Baca ulang, sesuaikan dengan pengalaman Anda sendiri, dan jangan membacanya mentah-mentah tanpa memahami isinya.",
    },
  ],
  en: [
    {
      q: "Why is Tab Audio missing or limited in the preview?",
      a: "Browsers restrict tab audio sharing inside an embedded preview frame. Click 'Open in New Tab' so the app runs in a full browser tab, then pick your Google Meet / Zoom Web tab and tick 'Share tab audio'.",
    },
    {
      q: "What if the interviewer's voice gets cut off before the question ends?",
      a: "Open the Start tab and increase 'Pause before answering' (for example to 2.2–2.8 seconds), or switch the trigger to 'Manual Only' and press 'Answer Now' right after the interviewer finishes asking.",
    },
    {
      q: "How do I keep the teleprompter floating above Zoom or Meet?",
      a: "Use Google Chrome or Microsoft Edge in a separate browser tab (not the preview mode), then click 'Open Teleprompter Pop-up'. The small floating window stays on top of other apps and can be moved right below your webcam lens.",
    },
    {
      q: "Which CV file formats can AI read automatically?",
      a: "You can upload a CV as PDF, image (PNG/JPG/WEBP), or text (.txt/.md), up to 10 MB, from the CV Profiles tab.",
    },
    {
      q: "Is my CV and data safe?",
      a: "Your CVs, profiles, and session history are stored in your Google account and used only to run the service. Data is not sold to third parties. See the Terms of Service and Privacy Policy for details.",
    },
    {
      q: "How do I use a promo code?",
      a: "Open the Pricing tab, enter the code in the 'Have a promo code?' field, then press Use Code. The plan activates on your account right away. Each code can be used once per account.",
    },
    {
      q: "Is there payment inside the app?",
      a: "Not yet. The Go and Professional plans are currently activated with promo codes from the developer. The current prices are shown in the Pricing tab.",
    },
    {
      q: "Are AI answers always correct?",
      a: "Not always. AI answers are a reference, not a guarantee of your interview result. Re-read them, adapt them to your own experience, and don't read them word for word without understanding them.",
    },
  ],
};

export const HelpView: React.FC<HelpViewProps> = ({ appVersion, reports, onSubmitReport, onDeleteReport }) => {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  const [category, setCategory] = useState<SupportReportCategory>("bug");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showLegal, setShowLegal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    setSubmitting(true);
    try {
      await onSubmitReport({ category, subject: subject.trim(), message: message.trim() });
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
      // Abaikan jika clipboard tidak tersedia
    }
  };

  const formatDate = (ts: number) =>
    new Intl.DateTimeFormat(lang === "en" ? "en-US" : "id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ts));

  const mailtoHref = `mailto:${DEVELOPER_EMAIL}?subject=${encodeURIComponent(
    `[LayarKata ${appVersion} - ${tx.categories[category]}] ${subject || tx.mailSubjectFallback}`
  )}&body=${encodeURIComponent(message)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-6">
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{tx.formTitle}</h2>
            <p className="text-sm text-slate-500 mt-1">{tx.formIntro}</p>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">{tx.categoryLabel}</span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {(Object.keys(tx.categories) as SupportReportCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    category === cat ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tx.categories[cat]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="support-subject" className="block text-xs font-medium text-slate-700 mb-1.5">
              {tx.subjectLabel}
            </label>
            <input
              id="support-subject"
              type="text"
              required
              maxLength={150}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={tx.subjectPlaceholder}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="support-message" className="block text-xs font-medium text-slate-700 mb-1.5">
              {tx.messageLabel}
            </label>
            <textarea
              id="support-message"
              required
              maxLength={3000}
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={tx.messagePlaceholder}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-xs text-slate-500">
              {submittedNotice ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                  <Check className="w-4 h-4" />
                  <span>{tx.savedNotice}</span>
                </span>
              ) : (
                <span>{tx.versionAttached(appVersion)}</span>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{tx.openEmail}</span>
              </a>
              <button
                type="submit"
                disabled={submitting || !subject.trim() || !message.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? tx.sending : tx.send}</span>
              </button>
            </div>
          </div>
        </form>

        {reports.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900">{tx.historyTitle}</h3>
            </div>
            <div className="divide-y divide-slate-200">
              {reports.map((rep) => (
                <div key={rep.id} className="p-5 space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-slate-700">{tx.categories[rep.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatDate(rep.timestamp)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">v{rep.appVersion}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onDeleteReport(rep.id)}
                      title={tx.deleteReport}
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{rep.subject}</p>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{rep.message}</p>
                  {rep.adminReply && (
                    <div className="mt-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 space-y-1">
                      <p className="text-xs font-semibold text-emerald-800">
                        {tx.replyTitle}
                        {rep.adminRepliedAt ? ` · ${formatDate(rep.adminRepliedAt)}` : ""}
                      </p>
                      <p className="text-sm text-emerald-900 leading-relaxed whitespace-pre-line">{rep.adminReply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">{tx.contactTitle}</h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">{tx.contactIntro}</p>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <span className="text-xs font-mono text-slate-800 truncate">{DEVELOPER_EMAIL}</span>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors shrink-0"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{tx.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{tx.copy}</span>
                </>
              )}
            </button>
          </div>

          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>{tx.appVersion}</span>
            <span className="font-mono font-medium text-slate-900 tabular-nums">LayarKata {appVersion}</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-sm font-semibold text-slate-900">{tx.faqTitle}</h2>
          </div>
          <div className="divide-y divide-slate-200">
            {FAQ[lang].map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-start justify-between gap-3 hover:bg-slate-50 transition-colors"
                  >
                    <span className="text-sm font-medium text-slate-900 leading-snug">{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                  </button>
                  {isOpen && <div className="px-6 pb-4 text-sm text-slate-600 leading-relaxed">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">{tx.legalTitle}</h2>
          <p className="text-xs text-slate-500 leading-relaxed">{tx.legalIntro}</p>
          <button
            type="button"
            onClick={() => setShowLegal(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{tx.legalButton}</span>
          </button>
        </div>
      </div>

      {showLegal && <LegalModal onClose={() => setShowLegal(false)} />}
    </div>
  );
};
