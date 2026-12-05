import { AppSettings, InterviewProfile } from "../types/interview";

const SETTINGS_KEY = "layarkata_settings_v2";

// Profil kosong untuk akun baru. Jangan isi dengan data pribadi pengembang.
export const DEFAULT_PROFILES: InterviewProfile[] = [
  {
    id: "default-profile",
    name: "Profil Saya",
    targetRole: "",
    backgroundSummary: "",
    speakingTone: "santai-profesional",
    sourceFileName: "",
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  sourceMode: "tab",
  preferredTabApp: "meet",
  selectedMicDeviceId: "",
  triggerMode: "auto-and-manual",
  responseSpeed: "balanced",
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
