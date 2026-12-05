import React from "react";
import { Moon, Sun } from "lucide-react";
import { Lang, useI18n } from "../lib/i18n";

const LANG_OPTIONS: Array<{ id: Lang; label: string }> = [
  { id: "id", label: "ID" },
  { id: "en", label: "EN" },
];

// Tombol bahasa (ID / EN) dan tampilan (terang / gelap). Dipakai di header dan halaman login.
export const LangThemeToggle: React.FC = () => {
  const { lang, setLang, theme, setTheme, t } = useI18n();

  return (
    <div className="flex items-center gap-2 shrink-0">
      <div
        role="group"
        aria-label={t("header.lang")}
        className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200"
      >
        {LANG_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={lang === opt.id}
            onClick={() => setLang(opt.id)}
            className={`px-2 py-1 text-[11px] font-semibold rounded-md transition-colors ${
              lang === opt.id
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        aria-label={`${t("header.theme")}: ${theme === "dark" ? t("header.themeLight") : t("header.themeDark")}`}
        title={`${t("header.theme")}: ${theme === "dark" ? t("header.themeLight") : t("header.themeDark")}`}
        className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
      >
        {theme === "dark" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
};
