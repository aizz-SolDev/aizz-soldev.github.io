import React, { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  Building2,
  Lock,
  Mic,
  RotateCcw,
  Send,
  Sparkles,
  Users,
} from "lucide-react";
import {
  InterviewProfile,
  PlanTier,
  PracticeLanguage,
  PracticeMessage,
  PracticeRole,
} from "../types/interview";
import { PracticeAction, requestPractice } from "../lib/practiceClient";
import { useI18n } from "../lib/i18n";

interface PracticeInterviewViewProps {
  planTier: PlanTier;
  activeProfile?: InterviewProfile;
  onOpenPricing: () => void;
}

const TEXT = {
  id: {
    roles: {
      hr: { title: "HR / Recruiter", focus: "Perkenalan diri, pengalaman kerja, budaya kerja, motivasi, dan ekspektasi." },
      user: { title: "User / Hiring Manager", focus: "Keahlian teknis, studi kasus, dan pengalaman proyek sesuai profil CV aktif." },
      bod: { title: "BOD / Direksi", focus: "Pola pikir strategis, kepemimpinan, pengambilan keputusan, dan dampak bisnis." },
    },
    languages: { id: "Bahasa Indonesia", en: "Bahasa Inggris" },
    basicTitle: "Latihan Interview AI",
    basicBody:
      "Simulasi wawancara dengan AI sebagai pewawancara HR, User, atau BOD. Setiap jawaban Anda ditanggapi dengan pertanyaan lanjutan, lalu diakhiri dengan evaluasi. Fitur ini tersedia di paket Go dan Profesional.",
    basicCta: "Lihat Paket Go & Profesional",
    greeting: "Halo! Simulasi wawancara apa yang ingin kamu lakukan hari ini?",
    setupBody: (profileName: string | null) =>
      `AI berperan sebagai pewawancara. Pertanyaan disesuaikan dengan profil CV aktif${profileName ? `: ${profileName}` : ""}.`,
    pickInterviewer: "Pilih pewawancara",
    practiceLang: "Bahasa latihan",
    start: "Mulai Sesi Latihan",
    headerTitle: "Latihan Interview AI",
    evaluate: "Akhiri & Evaluasi Latihan",
    restartTitle: "Mulai ulang dari awal",
    thinking: "Pewawancara sedang menyusun respons...",
    evalTitle: "Hasil Evaluasi",
    stopRec: "Berhenti merekam",
    listeningLabel: "Mendengarkan",
    speakAnswer: "Jawab dengan suara",
    placeholder: "Ketik jawaban Anda di sini. Enter untuk kirim, Shift+Enter untuk baris baru.",
    send: "Kirim",
    genericError: "Terjadi kendala saat memproses simulasi.",
  },
  en: {
    roles: {
      hr: { title: "HR / Recruiter", focus: "Self-introduction, work experience, work culture, motivation, and expectations." },
      user: { title: "User / Hiring Manager", focus: "Technical skills, case studies, and project experience matching your active CV profile." },
      bod: { title: "BOD / Executive Board", focus: "Strategic thinking, leadership, decision-making, and business impact." },
    },
    languages: { id: "Indonesian", en: "English" },
    basicTitle: "AI Interview Practice",
    basicBody:
      "Mock interviews with AI as an HR, User, or BOD interviewer. Each answer you give is followed by a follow-up question, and the session ends with an evaluation. This feature is available in the Go and Professional plans.",
    basicCta: "See the Go & Professional Plans",
    greeting: "Hi! Which mock interview would you like to do today?",
    setupBody: (profileName: string | null) =>
      `The AI plays the interviewer. Questions are tailored to the active CV profile${profileName ? `: ${profileName}` : ""}.`,
    pickInterviewer: "Choose an interviewer",
    practiceLang: "Practice language",
    start: "Start Practice Session",
    headerTitle: "AI Interview Practice",
    evaluate: "End & Evaluate Practice",
    restartTitle: "Start over from the beginning",
    thinking: "The interviewer is preparing a response...",
    evalTitle: "Evaluation Result",
    stopRec: "Stop recording",
    listeningLabel: "Listening",
    speakAnswer: "Answer by voice",
    placeholder: "Type your answer here. Enter to send, Shift+Enter for a new line.",
    send: "Send",
    genericError: "Something went wrong while processing the simulation.",
  },
} as const;

const ROLE_IDS: PracticeRole[] = ["hr", "user", "bod"];
const ROLE_ICONS: Record<PracticeRole, typeof Users> = { hr: Users, user: Briefcase, bod: Building2 };
const LANGUAGE_IDS: PracticeLanguage[] = ["id", "en"];

// Tipe minimal untuk Web Speech API, karena tidak semua browser menyediakannya di lib TypeScript.
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> & { length: number } }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const PracticeInterviewView: React.FC<PracticeInterviewViewProps> = ({
  planTier,
  activeProfile,
  onOpenPricing,
}) => {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  const [role, setRole] = useState<PracticeRole>("hr");
  const [language, setLanguage] = useState<PracticeLanguage>("id");
  const [phase, setPhase] = useState<"setup" | "chat">("setup");
  const [messages, setMessages] = useState<PracticeMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const speechSupported = typeof window !== "undefined" && getSpeechRecognitionCtor() !== null;

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy]);

  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  // Paket Basic: hanya tampilkan pengenalan fitur.
  if (planTier === "basic") {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-2xl mx-auto text-center space-y-5">
        <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
          <Lock className="w-5 h-5 text-slate-500" />
        </div>
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-slate-900">{tx.basicTitle}</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{tx.basicBody}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          {ROLE_IDS.map((id) => (
            <div key={id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <p className="text-xs font-semibold text-slate-900">{tx.roles[id].title}</p>
              <p className="text-[11px] text-slate-500 leading-snug">{tx.roles[id].focus}</p>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={onOpenPricing}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap"
        >
          <span>{tx.basicCta}</span>
        </button>
      </div>
    );
  }

  const runAction = async (action: PracticeAction, history: PracticeMessage[]) => {
    setBusy(true);
    setError(null);
    try {
      return await requestPractice({
        role,
        language,
        action,
        profile: activeProfile,
        messages: history,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : tx.genericError);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const handleStart = async () => {
    setEvaluation(null);
    setMessages([]);
    setPhase("chat");
    const opening = await runAction("start", []);
    if (opening) setMessages([{ role: "interviewer", text: opening }]);
  };

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || busy) return;
    const nextHistory: PracticeMessage[] = [...messages, { role: "candidate", text }];
    setMessages(nextHistory);
    setDraft("");
    const reply = await runAction("reply", nextHistory);
    if (reply) setMessages([...nextHistory, { role: "interviewer", text: reply }]);
  };

  const handleEvaluate = async () => {
    if (busy || messages.length === 0) return;
    const result = await runAction("evaluate", messages);
    if (result) setEvaluation(result);
  };

  const handleReset = () => {
    recognitionRef.current?.stop();
    setListening(false);
    setPhase("setup");
    setMessages([]);
    setDraft("");
    setEvaluation(null);
    setError(null);
  };

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    const recognition = new Ctor();
    recognition.lang = language === "id" ? "id-ID" : "en-US";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? "")
        .join(" ")
        .trim();
      if (transcript) setDraft((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  if (phase === "setup") {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 max-w-3xl mx-auto space-y-7">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{tx.basicTitle}</span>
          </p>
          <h2 className="text-xl font-semibold text-slate-900">{tx.greeting}</h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            {tx.setupBody(activeProfile ? activeProfile.name : null)}
          </p>
        </div>

        <div className="space-y-2.5">
          <span className="block text-xs font-medium text-slate-700">{tx.pickInterviewer}</span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {ROLE_IDS.map((id) => {
              const Icon = ROLE_ICONS[id];
              const selected = role === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRole(id)}
                  aria-pressed={selected}
                  className={`text-left p-4 rounded-xl border transition-colors space-y-2 ${
                    selected ? "border-blue-600 bg-blue-50/70" : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${selected ? "text-blue-700" : "text-slate-500"}`} />
                  <p className="text-sm font-semibold text-slate-900">{tx.roles[id].title}</p>
                  <p className="text-xs text-slate-500 leading-relaxed">{tx.roles[id].focus}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <span className="block text-xs font-medium text-slate-700">{tx.practiceLang}</span>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg max-w-sm">
            {LANGUAGE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setLanguage(id)}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  language === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tx.languages[id]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void handleStart()}
            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap"
          >
            {tx.start}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl flex flex-col max-w-3xl mx-auto h-[min(72vh,640px)]">
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900 truncate">{tx.roles[role].title}</p>
          <p className="text-xs text-slate-500">{tx.languages[language]}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void handleEvaluate()}
            disabled={busy || messages.length === 0}
            className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-50 text-xs font-medium text-slate-700 whitespace-nowrap"
          >
            {tx.evaluate}
          </button>
          <button
            type="button"
            onClick={handleReset}
            title={tx.restartTitle}
            className="p-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-600"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "candidate" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] px-3.5 py-2.5 rounded-xl text-sm leading-relaxed whitespace-pre-line ${
                msg.role === "candidate" ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-900"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {busy && <p className="text-xs text-slate-500 italic">{tx.thinking}</p>}

        {evaluation && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
            <p className="text-sm font-semibold text-emerald-900">{tx.evalTitle}</p>
            <p className="text-sm text-emerald-900 leading-relaxed whitespace-pre-line">{evaluation}</p>
          </div>
        )}

        {error && <p className="text-xs font-medium text-red-600">{error}</p>}
        <div ref={chatEndRef} />
      </div>

      <div className="px-5 py-3.5 border-t border-slate-200 flex items-end gap-2">
        {speechSupported && (
          <button
            type="button"
            onClick={toggleListening}
            disabled={busy}
            title={listening ? tx.stopRec : tx.speakAnswer}
            className={`flex items-center gap-1.5 px-2.5 py-2.5 rounded-lg border transition-colors shrink-0 text-xs font-semibold ${
              listening
                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                : "border-slate-300 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {listening ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                </span>
                <Mic className="w-4 h-4" />
                <span>{tx.listeningLabel}</span>
              </>
            ) : (
              <Mic className="w-4 h-4" />
            )}
          </button>
        )}
        <textarea
          rows={2}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void handleSend();
            }
          }}
          disabled={busy}
          placeholder={tx.placeholder}
          className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={() => void handleSend()}
          disabled={busy || !draft.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{tx.send}</span>
        </button>
      </div>
    </div>
  );
};
