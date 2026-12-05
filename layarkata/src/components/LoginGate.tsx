import React, { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { ArrowRight, FileCheck2, Mic, PictureInPicture2 } from "lucide-react";
import { auth, googleProvider } from "../lib/firebase";
import { LayarKataLogo } from "./LayarKataLogo";

export const LoginGate: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("popup-closed-by-user")) {
        setError("Jendela login Google ditutup sebelum selesai.");
      } else if (msg.includes("popup-blocked")) {
        setError(
          "Popup login diblokir oleh browser. Izinkan popup lalu coba lagi."
        );
      } else {
        setError("Gagal masuk dengan Google. Silakan coba beberapa saat lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900">
            <LayarKataLogo size={28} />
            <span>LayarKata</span>
          </span>
          <span className="text-xs text-slate-500">
            Uji Coba Gratis 1 Bulan Penuh
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-[1100px] w-full mx-auto px-6 py-12 flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-medium text-blue-700">
              Asisten Teleprompter Interview Real-Time
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
              Jawab pertanyaan interview lebih tenang tanpa terlihat mengetik
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              LayarKata mendengarkan suara pewawancara dari tab Google Meet,
              Zoom, atau mikrofon Anda, lalu menyusun jawaban natural yang
              disesuaikan dengan CV Anda tepat di teleprompter mengambang di
              bawah kamera.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
              <div className="space-y-1.5">
                <Mic className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Tangkap Suara Otomatis
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Pilih audio tab meeting atau perangkat mikrofon spesifik Anda.
                </p>
              </div>
              <div className="space-y-1.5">
                <FileCheck2 className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Auto-Deteksi CV via AI
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Unggah file resume PDF/gambar dan biarkan AI mengisi profil
                  Anda.
                </p>
              </div>
              <div className="space-y-1.5">
                <PictureInPicture2 className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Teleprompter Mengambang
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Posisikan di tengah atas layar agar kontak mata tetap ke
                  kamera.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 rounded-xl p-7 space-y-5">
              <div className="space-y-1.5">
                <h2 className="text-lg font-semibold text-slate-900">
                  Masuk dengan Akun Google
                </h2>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Login diperlukan untuk mengaktifkan mesin AI Gemini, membaca CV
                  otomatis, dan menyimpan profil wawancara serta kuota sesi
                  Anda.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <span>
                  {loading
                    ? "Menghubungkan ke Google..."
                    : "Masuk dengan Google"}
                </span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>

              <p className="text-[11px] text-slate-500 leading-relaxed text-center">
                Dengan masuk, Anda menyetujui Syarat &amp; Ketentuan serta
                Kebijakan Privasi LayarKata.
              </p>

              <div className="pt-3 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
                Semua paket (Basic, Go, dan Profesional) aktif selama masa uji
                coba gratis 1 bulan penuh.
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
