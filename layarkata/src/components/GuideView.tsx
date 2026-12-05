import React from "react";
import { useI18n } from "../lib/i18n";

const TEXT = {
  id: {
    s1Title: "01. Menangkap Suara dari Google Meet atau Zoom Web",
    s1Intro: (
      <>
        Untuk kualitas transkripsi paling jernih tanpa bocor suara bising ruangan, gunakan mode <strong>Audio Tab</strong>:
      </>
    ),
    s1Steps: [
      "Buka Google Meet atau Zoom Web di salah satu tab Chrome/Edge.",
      <>
        Di LayarKata, pilih sumber <strong>Audio Tab</strong> lalu klik <strong>Hubungkan Audio Tab Meeting</strong>.
      </>,
      <>
        Pada jendela pemilih browser, pilih tab meeting Anda dan pastikan kotak <strong>Bagikan audio tab (Share tab audio)</strong> dicentang.
      </>,
    ],
    s2Title: "02. Menangkap Suara dari Aplikasi Zoom Desktop",
    s2Intro: (
      <>
        Jika Anda memakai aplikasi Zoom atau Microsoft Teams desktop yang suaranya keluar lewat speaker laptop, pilih mode <strong>Mikrofon</strong>:
      </>
    ),
    s2Steps: [
      "Pastikan suara pewawancara terdengar melalui speaker laptop (bukan earphone tertutup) agar mikrofon dapat menangkapnya.",
      <>
        Pilih sumber <strong>Mikrofon</strong> dan atur <strong>Sensitivitas deteksi suara</strong> agar hanya aktif saat pewawancara berbicara.
      </>,
    ],
    s3Title: "03. Menempatkan Teleprompter agar Tatapan Tetap ke Kamera",
    s3Body: (
      <>
        Klik tombol <strong>Buka Pop-up Teleprompter</strong> di pojok kanan atas. Di Chrome atau Edge, jendela mengambang akan muncul selalu di atas aplikasi lain. Posisikan jendela tersebut tepat di <strong>tengah atas monitor</strong>, persis di bawah lensa webcam Anda, sehingga saat membaca teks jawaban mata Anda tetap terlihat menatap lawan bicara.
      </>
    ),
    s4Title: "04. Alur Saat Pertanyaan Berlangsung",
    s4Body: (
      <>
        Saat pewawancara selesai berbicara dan hening selama jeda yang diatur (default 1,8 detik), AI langsung memproses rekaman dan menampilkan jawaban kata demi kata. Anda juga dapat menekan <strong>Jawab Sekarang</strong> untuk memproses seketika tanpa menunggu jeda, lalu tekan <strong>Dengarkan Lagi</strong> setelah Anda selesai menjawab untuk menyambut pertanyaan berikutnya.
      </>
    ),
  },
  en: {
    s1Title: "01. Capturing Audio from Google Meet or Zoom Web",
    s1Intro: (
      <>
        For the clearest transcription without room noise leaking in, use <strong>Tab Audio</strong> mode:
      </>
    ),
    s1Steps: [
      "Open Google Meet or Zoom Web in a Chrome or Edge tab.",
      <>
        In LayarKata, choose the <strong>Tab Audio</strong> source, then click <strong>Connect Meeting Tab Audio</strong>.
      </>,
      <>
        In the browser's picker, select your meeting tab and make sure <strong>Share tab audio</strong> is ticked.
      </>,
    ],
    s2Title: "02. Capturing Audio from the Zoom Desktop App",
    s2Intro: (
      <>
        If you use the Zoom or Microsoft Teams desktop app and its audio plays through your laptop speakers, choose <strong>Microphone</strong> mode:
      </>
    ),
    s2Steps: [
      "Make sure the interviewer's voice comes through your laptop speakers (not closed earphones) so the microphone can pick it up.",
      <>
        Choose the <strong>Microphone</strong> source and set <strong>Voice detection sensitivity</strong> so it only activates when the interviewer speaks.
      </>,
    ],
    s3Title: "03. Placing the Teleprompter So Your Gaze Stays on the Camera",
    s3Body: (
      <>
        Click <strong>Open Teleprompter Pop-up</strong> in the top-right corner. In Chrome or Edge, the floating window stays on top of other apps. Position it at the <strong>top center of your monitor</strong>, right below your webcam lens, so that while reading the answer text your eyes still look like they are looking at the person you are talking to.
      </>
    ),
    s4Title: "04. Flow While a Question Is Asked",
    s4Body: (
      <>
        When the interviewer stops speaking and there is silence for the set pause (default 1.8 seconds), the AI processes the recording right away and shows the answer word by word. You can also press <strong>Answer Now</strong> to process immediately without waiting for the pause, then press <strong>Listen Again</strong> after you finish answering to get ready for the next question.
      </>
    ),
  },
} as const;

export const GuideView: React.FC = () => {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  const card = "bg-white border border-slate-200 rounded-xl p-6 space-y-3";
  const h2 = "text-base font-semibold text-slate-900";
  const p = "text-sm text-slate-600 leading-relaxed";
  const ol = "list-decimal list-inside space-y-2 text-sm text-slate-600 leading-relaxed";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className={card}>
        <h2 className={h2}>{tx.s1Title}</h2>
        <p className={p}>{tx.s1Intro}</p>
        <ol className={ol}>
          {tx.s1Steps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>
      </div>

      <div className={card}>
        <h2 className={h2}>{tx.s2Title}</h2>
        <p className={p}>{tx.s2Intro}</p>
        <ol className={ol}>
          {tx.s2Steps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>
      </div>

      <div className={card}>
        <h2 className={h2}>{tx.s3Title}</h2>
        <p className={p}>{tx.s3Body}</p>
      </div>

      <div className={card}>
        <h2 className={h2}>{tx.s4Title}</h2>
        <p className={p}>{tx.s4Body}</p>
      </div>
    </div>
  );
};
