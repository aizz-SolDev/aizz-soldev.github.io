import React from "react";
import { X } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { LEGAL_LAST_UPDATED, LEGAL_SECTIONS } from "../lib/legal";

interface LegalModalProps {
  onClose: () => void;
}

// Modal Syarat & Ketentuan dan Kebijakan Privasi. Dipakai di halaman login dan tab Bantuan.
export const LegalModal: React.FC<LegalModalProps> = ({ onClose }) => {
  const { lang, t } = useI18n();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl border border-slate-200 max-w-xl w-full max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
          <div>
            <h2 id="legal-modal-title" className="text-sm font-semibold text-slate-900">
              {t("legal.title")}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{LEGAL_LAST_UPDATED[lang]}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-4 space-y-4">
          {LEGAL_SECTIONS[lang].map((section) => (
            <div key={section.title} className="space-y-1">
              <p className="text-sm font-semibold text-slate-900">{section.title}</p>
              <p className="text-sm text-slate-600 leading-relaxed">{section.body}</p>
            </div>
          ))}
        </div>
        <div className="px-6 py-3 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
          >
            {t("common.close")}
          </button>
        </div>
      </div>
    </div>
  );
};
