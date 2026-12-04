import { AppSettings, InterviewProfile } from "../types/interview";

const SETTINGS_KEY = "layarkata_settings_v2";

export const DEFAULT_PROFILES: InterviewProfile[] = [
  {
    id: "industrial-engineering",
    name: "Teknik Industri — Time Study",
    targetRole: "Industrial Engineer / Process Improvement",
    backgroundSummary:
      "Berpengalaman dalam pengukuran waktu kerja (Time & Motion Study), menghitung waktu siklus rata-rata (observed time), menentukan performance rating, menghitung normal time serta allowance (kelonggaran kelelahan dan kebutuhan pribadi) hingga menghasilkan standard time untuk line balancing produksi.",
    speakingTone: "santai-profesional",
    sourceFileName: "",
  },
  {
    id: "software-engineer",
    name: "Software Engineer",
    targetRole: "Full-Stack Web Engineer",
    backgroundSummary:
      "Berpengalaman membangun aplikasi web dengan React, TypeScript, Node.js, dan arsitektur API real-time. Terbiasa mengoptimalkan performa frontend, menjaga keandalan backend, serta berkolaborasi lintas tim produk.",
    speakingTone: "santai-profesional",
    sourceFileName: "",
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  sourceMode: "tab",
  preferredTabApp: "meet",
  selectedMicDeviceId: "",
  triggerMode: "auto-and-manual",
  responseSpeed: "fast",
  silenceDurationMs: 1500,
  vadThreshold: 14,
  fontSizePx: 24,
  autoScrollEnabled: true,
  scrollSpeed: 24,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } as AppSettings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}
