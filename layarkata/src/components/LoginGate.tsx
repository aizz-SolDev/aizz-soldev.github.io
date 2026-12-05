import React, { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { ArrowRight, FileCheck2, Mic, PictureInPicture2, X } from "lucide-react";
import { auth, googleProvider } from "../lib/firebase";
import { useI18n } from "../lib/i18n";
import { LayarKataLogo } from "./LayarKataLogo";
import { LangThemeToggle } from "./LangThemeToggle";
import { LEGAL_SECTIONS } from "./HelpView";

export const LoginGate: React.FC = () => {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [showAgreeHint, setShowAgreeHint] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const handleGoogleLogin = async () => {
    if (!agreed) {
      setShowAgreeHint(true);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("popup-closed-by-user")) {
        setError(t("login.errorPopupClosed"));
      } else if (msg.includes("popup-blocked")) {
        setError(t("login.errorPopupBlocked"));
      } else {
        setError(t("login.errorGeneric"));
      }
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: Mic, title: "login.feature1Title", body: "login.feature1Body" },
    { icon: FileCheck2, title: "login.feature2Title", body: "login.feature2Body" },
    { icon: PictureInPicture2, title: "login.feature3Title", body: "login.feature3Body" },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
            <LayarKataLogo size={28} />
            <span>LayarKata</span>
          </span>
          <LangThemeToggle />
        </div>
      </header>

      <main className="flex-1 max-w-[1100px] w-full mx-auto px-6 py-12 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-medium text-blue-700">{t("login.tagline")}</p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
              {t("login.headline")}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">{t("login.intro")}</p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title} className="space-y-1.5">
                    <Icon className="w-4 h-4 text-blue-600" />
                    <h2 className="text-sm font-semibold text-slate-900">{t(f.title)}</h2>
                    <p className="text-xs text-slate-500 leading-relaxed">{t(f.body)}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 rounded-xl p-7 space-y-5">
              <div className="space-y-1.5">
                <h2 className="text-lg font-semibold text-slate-900">{t("login.cardTitle")}</h2>
                <p className="text-sm text-slate-500 leading-relaxed">{t("login.cardBody")}</p>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed">
                  {error}
                </div>
              )}

              <label
                className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                  !agreed && showAgreeHint
                    ? "border-red-500 bg-red-50 ring-2 ring-red-500/30"
                    : agreed
                      ? "border-blue-200 bg-blue-50/50"
                      : "border-slate-300 bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked);
                    if (e.target.checked) setShowAgreeHint(false);
                  }}
                  className="mt-0.5 w-4 h-4 accent-blue-600 cursor-pointer shrink-0"
                />
                <span className="text-xs text-slate-700 leading-relaxed">
                  {t("login.agreePrefix")}{" "}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowTerms(true);
                    }}
                    className="font-medium text-blue-700 hover:underline"
                  >
                    {t("login.terms")}
                  </button>{" "}
                  {t("login.and")}{" "}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowTerms(true);
                    }}
                    className="font-medium text-blue-700 hover:underline"
                  >
                    {t("login.privacy")}
                  </button>{" "}
                  {t("login.agreeSuffix")}
                </span>
              </label>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                aria-disabled={!agreed}
                className={`w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer ${
                  agreed
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                <span>{loading ? t("login.buttonLoading") : t("login.button")}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>

              {!agreed && showAgreeHint && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {t("login.agreeRequired")}
                </p>
              )}

              <div className="pt-3 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
                {t("login.promoCode")}
              </div>
            </div>
          </div>
        </div>
      </main>

      {showTerms && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-title"
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          onClick={() => setShowTerms(false)}
        >
          <div
            className="bg-white rounded-xl border border-slate-200 max-w-xl w-full max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <h2 id="terms-title" className="text-sm font-semibold text-slate-900">
                {t("login.modalTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setShowTerms(false)}
                aria-label={t("login.modalClose")}
                className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-4 space-y-4">
              {LEGAL_SECTIONS.map((section) => (
                <div key={section.title} className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900">{section.title}</p>
                  <p className="text-sm text-slate-600 leading-relaxed">{section.body}</p>
                </div>
              ))}
            </div>
            <div className="px-6 py-3 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setShowTerms(false)}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium"
              >
                {t("login.modalClose")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
