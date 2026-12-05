import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Lang = "id" | "en";
export type Theme = "light" | "dark";

// Cakupan terjemahan: navigasi, header, dan halaman login.
// Bagian lain aplikasi masih memakai Bahasa Indonesia.
const DICT: Record<Lang, Record<string, string>> = {
  id: {
    "nav.start": "Mulai",
    "nav.profiles": "Profil CV",
    "nav.practice": "Latihan",
    "nav.history": "Riwayat",
    "nav.guide": "Panduan",
    "nav.pricing": "Paket Harga",
    "nav.help": "Bantuan",
    "header.popupOpen": "Buka Pop-up Teleprompter",
    "header.popupClose": "Tutup Teleprompter Mengambang",
    "header.lang": "Bahasa",
    "header.theme": "Tampilan",
    "header.themeLight": "Terang",
    "header.themeDark": "Gelap",
    "login.tagline": "Asisten Teleprompter Interview Real-Time",
    "login.headline": "Jawab pertanyaan interview lebih tenang tanpa terlihat mengetik",
    "login.intro":
      "LayarKata mendengarkan suara pewawancara dari tab Google Meet, Zoom, atau mikrofon Anda, lalu menyusun jawaban natural yang disesuaikan dengan CV Anda tepat di teleprompter mengambang di bawah kamera.",
    "login.feature1Title": "Tangkap Suara Otomatis",
    "login.feature1Body": "Pilih audio tab meeting atau perangkat mikrofon spesifik Anda.",
    "login.feature2Title": "Auto-Deteksi CV via AI",
    "login.feature2Body": "Unggah file resume PDF/gambar dan biarkan AI mengisi profil Anda.",
    "login.feature3Title": "Teleprompter Mengambang",
    "login.feature3Body": "Posisikan di tengah atas layar agar kontak mata tetap ke kamera.",
    "login.cardTitle": "Masuk dengan Akun Google",
    "login.cardBody":
      "Login diperlukan untuk mengaktifkan mesin AI Gemini, membaca CV otomatis, dan menyimpan profil wawancara serta kuota sesi Anda.",
    "login.agreePrefix": "Saya sudah membaca dan menyetujui",
    "login.terms": "Syarat & Ketentuan",
    "login.and": "serta",
    "login.privacy": "Kebijakan Privasi",
    "login.agreeSuffix": "LayarKata.",
    "login.agreeRequired": "Centang persetujuan di atas terlebih dahulu sebelum masuk.",
    "login.button": "Masuk dengan Google",
    "login.buttonLoading": "Menghubungkan ke Google...",
    "login.promoCode": "Punya kode promo? Masukkan di tab Paket Harga setelah masuk.",
    "login.modalTitle": "Syarat & Ketentuan Layanan",
    "login.modalClose": "Tutup",
    "login.errorPopupClosed": "Jendela login Google ditutup sebelum selesai.",
    "login.errorPopupBlocked": "Popup login diblokir oleh browser. Izinkan popup lalu coba lagi.",
    "login.errorGeneric": "Gagal masuk dengan Google. Silakan coba beberapa saat lagi.",
    "legal.title": "Syarat & Ketentuan dan Kebijakan Privasi",
    "common.close": "Tutup",
    "app.loading": "Menyiapkan sesi LayarKata...",
    "app.navLabel": "Navigasi utama",
    "app.closeNotice": "Tutup pemberitahuan",
    "app.dragTitle": "Geser posisi teleprompter",
    "app.pipTitle": "LayarKata — Teleprompter Mengambang",
    "app.pipFallback": "Mode jendela selalu-di-atas browser dibatasi di bingkai pratinjau, dialihkan ke mode teleprompter tengah-atas layar.",
    "app.pipUnsupported": "Browser ini menggunakan mode teleprompter mengambang di tengah atas layar.",
    "app.openNewTabPopup": "Buka di Tab Baru untuk Pop-up Selalu-di-Atas",
    "app.sampleQuestion": "Oke, menurutmu apa aja sih perhitungan di time study ini?",
    "app.pipActiveTitle": "Teleprompter sedang aktif di jendela mengambang",
    "app.pipActiveBody":
      "Geser jendela teleprompter ke tengah atas layar tepat di bawah kamera webcam Anda agar kontak mata tetap terjaga selama panggilan berlangsung.",
    "app.backToWorkspace": "Kembalikan ke Workspace Utama",
  },
  en: {
    "legal.title": "Terms of Service & Privacy Policy",
    "common.close": "Close",
    "app.loading": "Preparing your LayarKata session...",
    "app.navLabel": "Main navigation",
    "app.closeNotice": "Close notice",
    "app.dragTitle": "Drag to move the teleprompter",
    "app.pipTitle": "LayarKata — Floating Teleprompter",
    "app.pipFallback": "Always-on-top browser windows are restricted inside the preview frame, so the app switched to a teleprompter placed at the top center of the screen.",
    "app.pipUnsupported": "This browser uses a floating teleprompter placed at the top center of the screen.",
    "app.openNewTabPopup": "Open in a New Tab for an Always-on-Top Pop-up",
    "app.sampleQuestion": "Okay, what calculations do you think are involved in this time study?",
    "app.pipActiveTitle": "The teleprompter is active in the floating window",
    "app.pipActiveBody":
      "Move the teleprompter window to the top center of your screen, right below your webcam, so you keep eye contact throughout the call.",
    "app.backToWorkspace": "Return to Main Workspace",
    "nav.start": "Start",
    "nav.profiles": "CV Profiles",
    "nav.practice": "Practice",
    "nav.history": "History",
    "nav.guide": "Guide",
    "nav.pricing": "Pricing",
    "nav.help": "Help",
    "header.popupOpen": "Open Teleprompter Pop-up",
    "header.popupClose": "Close Floating Teleprompter",
    "header.lang": "Language",
    "header.theme": "Appearance",
    "header.themeLight": "Light",
    "header.themeDark": "Dark",
    "login.tagline": "Real-Time Interview Teleprompter Assistant",
    "login.headline": "Answer interview questions calmly, without looking like you're typing",
    "login.intro":
      "LayarKata listens to the interviewer through your Google Meet or Zoom tab, or your microphone, then writes natural answers tailored to your CV right on a floating teleprompter just below your camera.",
    "login.feature1Title": "Automatic Audio Capture",
    "login.feature1Body": "Pick the meeting tab's audio or a specific microphone.",
    "login.feature2Title": "AI CV Detection",
    "login.feature2Body": "Upload your resume as PDF or image and let AI fill in your profile.",
    "login.feature3Title": "Floating Teleprompter",
    "login.feature3Body": "Place it at the top center of your screen so your eyes stay on the camera.",
    "login.cardTitle": "Sign in with Google",
    "login.cardBody":
      "Sign-in is required to enable the Gemini AI engine, read CVs automatically, and save your interview profiles and session quota.",
    "login.agreePrefix": "I have read and agree to the",
    "login.terms": "Terms of Service",
    "login.and": "and",
    "login.privacy": "Privacy Policy",
    "login.agreeSuffix": "of LayarKata.",
    "login.agreeRequired": "Please check the agreement above before signing in.",
    "login.button": "Sign in with Google",
    "login.buttonLoading": "Connecting to Google...",
    "login.promoCode": "Have a promo code? Enter it in the Pricing tab after signing in.",
    "login.modalTitle": "Terms of Service",
    "login.modalClose": "Close",
    "login.errorPopupClosed": "The Google sign-in window was closed before finishing.",
    "login.errorPopupBlocked": "Sign-in popup was blocked by the browser. Allow popups and try again.",
    "login.errorGeneric": "Could not sign in with Google. Please try again shortly.",
  },
};

const LANG_KEY = "layarkata_lang";
const THEME_KEY = "layarkata_theme";

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

function readStored<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return allowed.includes(value as T) ? (value as T) : fallback;
  } catch {
    return fallback;
  }
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => readStored(LANG_KEY, ["id", "en"] as const, "id"));
  const [theme, setThemeState] = useState<Theme>(() =>
    readStored(THEME_KEY, ["light", "dark"] as const, "light")
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.lang = lang;
  }, [theme, lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // Abaikan jika penyimpanan penuh atau diblokir
    }
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Abaikan jika penyimpanan penuh atau diblokir
    }
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      setLang,
      theme,
      setTheme,
      t: (key: string) => DICT[lang][key] ?? DICT.id[key] ?? key,
    }),
    [lang, setLang, theme, setTheme]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

// Untuk kode non-React (hook status audio, klien API). Membaca bahasa aktif dari <html lang>.
export function tr(id: string, en: string): string {
  return typeof document !== "undefined" && document.documentElement.lang === "en" ? en : id;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n harus dipakai di dalam I18nProvider");
  return ctx;
}
