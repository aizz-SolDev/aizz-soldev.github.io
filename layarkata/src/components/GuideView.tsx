import React from "react";

export const GuideView: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          01. Menangkap Suara dari Google Meet atau Zoom Web
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Untuk kualitas transkripsi paling jernih tanpa bocor suara bising
          ruangan, gunakan mode <strong>Audio Tab</strong>:
        </p>
        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-600 leading-relaxed">
          <li>Buka Google Meet atau Zoom Web di salah satu tab Chrome/Edge.</li>
          <li>
            Di LayarKata, pilih sumber <strong>Audio Tab</strong> lalu klik{" "}
            <strong>Hubungkan Audio Tab Meeting</strong>.
          </li>
          <li>
            Pada jendela pemilih browser, pilih tab meeting Anda dan pastikan
            kotak <strong>Bagikan audio tab (Share tab audio)</strong> dicentang.
          </li>
        </ol>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          02. Menangkap Suara dari Aplikasi Zoom Desktop
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Jika Anda memakai aplikasi Zoom atau Microsoft Teams desktop yang
          suaranya keluar lewat speaker laptop, pilih mode{" "}
          <strong>Mikrofon</strong>:
        </p>
        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-600 leading-relaxed">
          <li>
            Pastikan suara pewawancara terdengar melalui speaker laptop (bukan
            earphone tertutup) agar mikrofon dapat menangkapnya.
          </li>
          <li>
            Pilih sumber <strong>Mikrofon</strong> dan atur{" "}
            <strong>Sensitivitas deteksi suara</strong> agar hanya aktif saat
            pewawancara berbicara.
          </li>
        </ol>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          03. Menempatkan Teleprompter agar Tatapan Tetap ke Kamera
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Klik tombol <strong>Buka Pop-up Teleprompter</strong> di pojok kanan
          atas. Di Chrome atau Edge, jendela mengambang akan muncul selalu di
          atas aplikasi lain. Posisikan jendela tersebut tepat di{" "}
          <strong>tengah atas monitor</strong>, persis di bawah lensa webcam
          Anda, sehingga saat membaca teks jawaban mata Anda tetap terlihat
          menatap lawan bicara.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          04. Alur Saat Pertanyaan Berlangsung
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Saat pewawancara selesai berbicara dan hening selama jeda yang diatur
          (default 1,8 detik), AI langsung memproses rekaman dan menampilkan
          jawaban kata demi kata. Anda juga dapat menekan{" "}
          <strong>Jawab Sekarang</strong> untuk memproses seketika tanpa
          menunggu jeda, lalu tekan <strong>Dengarkan Lagi</strong> setelah Anda
          selesai menjawab untuk menyambut pertanyaan berikutnya.
        </p>
      </div>
    </div>
  );
};
