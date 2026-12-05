import React, { useMemo, useState } from "react";
import { Check, Copy, Search, Trash2 } from "lucide-react";
import { SessionQAItem } from "../types/interview";
import { Lang, useI18n } from "../lib/i18n";

interface HistoryViewProps {
  history: SessionQAItem[];
  onLoadToPrompter: (item: SessionQAItem) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

const TEXT = {
  id: {
    search: "Cari pertanyaan atau isi jawaban...",
    all: "Semua",
    indonesian: "Indonesia",
    english: "Inggris",
    clearAll: "Bersihkan Semua",
    emptyTitle: "Belum ada riwayat tanya-jawab",
    emptyBody:
      "Setiap pertanyaan pewawancara yang berhasil diproses akan otomatis tersimpan di browser Anda untuk bahan evaluasi setelah sesi selesai.",
    noMatch: "Tidak ada riwayat yang cocok dengan kata kunci pencarian Anda.",
    langEn: "Bahasa Inggris",
    langId: "Bahasa Indonesia",
    openPrompter: "Buka di Teleprompter",
    copied: "Tersalin",
    copy: "Salin",
    deleteEntry: "Hapus entri",
    question: "Pertanyaan",
    answer: "Jawaban",
  },
  en: {
    search: "Search questions or answer text...",
    all: "All",
    indonesian: "Indonesian",
    english: "English",
    clearAll: "Clear All",
    emptyTitle: "No question history yet",
    emptyBody:
      "Every interviewer question that is processed successfully is saved automatically in your browser for review after the session.",
    noMatch: "No history matches your search keywords.",
    langEn: "English",
    langId: "Indonesian",
    openPrompter: "Open in Teleprompter",
    copied: "Copied",
    copy: "Copy",
    deleteEntry: "Delete entry",
    question: "Question",
    answer: "Answer",
  },
} as const;

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  onLoadToPrompter,
  onDeleteItem,
  onClearAll,
}) => {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  const [query, setQuery] = useState("");
  const [langFilter, setLangFilter] = useState<"all" | "id" | "en">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((item) => {
      if (langFilter !== "all" && item.detectedLanguage !== langFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.questionTranscript.toLowerCase().includes(q) ||
        item.answerText.toLowerCase().includes(q) ||
        item.profileName.toLowerCase().includes(q)
      );
    });
  }, [history, query, langFilter]);

  const handleCopy = async (item: SessionQAItem) => {
    const content = `${tx.question}: ${item.questionTranscript}\n\n${tx.answer}:\n${item.answerText}`;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Abaikan kegagalan clipboard
    }
  };

  const formatTime = (ts: number, l: Lang) => {
    return new Intl.DateTimeFormat(l === "en" ? "en-US" : "id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ts));
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tx.search}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: "all", label: tx.all },
                { id: "id", label: tx.indonesian },
                { id: "en", label: tx.english },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLangFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  langFilter === tab.id
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-xs font-medium text-slate-600 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{tx.clearAll}</span>
          </button>
        )}
      </div>

      {/* List */}
      {history.length === 0 ? (
        <div className="py-16 px-6 text-center max-w-md mx-auto">
          <p className="text-sm font-semibold text-slate-900 mb-1">{tx.emptyTitle}</p>
          <p className="text-sm text-slate-500 leading-relaxed">{tx.emptyBody}</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-14 px-6 text-center">
          <p className="text-sm text-slate-500">{tx.noMatch}</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {filtered.map((item) => (
            <div key={item.id} className="p-5 space-y-3 hover:bg-slate-50/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">{formatTime(item.timestamp, lang)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.detectedLanguage === "en" ? tx.langEn : tx.langId}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.profileName}</span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadToPrompter(item)}
                    className="px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
                  >
                    {tx.openPrompter}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-100 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
                  >
                    {copiedId === item.id ? (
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
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    title={tx.deleteEntry}
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-sm font-semibold text-slate-900 leading-snug">{item.questionTranscript}</p>

              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{item.answerText}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
