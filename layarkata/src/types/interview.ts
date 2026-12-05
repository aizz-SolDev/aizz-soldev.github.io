export type AudioSourceMode = "tab" | "mic";

export type TabAppTarget = "meet" | "zoom" | "teams" | "other";

export type TriggerMode = "auto-and-manual" | "manual-only";

export type SpeakingTone =
  | "santai-profesional"
  | "formal-eksekutif"
  | "ringkas-poin";

export type PlanTier = "basic" | "go" | "profesional";

export type SessionStage =
  | "idle"
  | "listening"
  | "speech-detected"
  | "transcribing"
  | "streaming-answer"
  | "ready"
  | "paused"
  | "error";

export interface InterviewProfile {
  id: string;
  ownerId?: string;
  name: string;
  targetRole: string;
  backgroundSummary: string;
  speakingTone: SpeakingTone;
  sourceFileName?: string;
}

export type ResponseSpeedMode = "fast" | "balanced" | "slow";

export type PracticeRole = "hr" | "user" | "bod";

export type PracticeLanguage = "id" | "en";

export interface PracticeMessage {
  role: "interviewer" | "candidate";
  text: string;
}

export interface AppSettings {
  sourceMode: AudioSourceMode;
  preferredTabApp: TabAppTarget;
  selectedMicDeviceId: string;
  triggerMode: TriggerMode;
  responseSpeed: ResponseSpeedMode;
  silenceDurationMs: number;
  vadThreshold: number;
  fontSizePx: number;
  autoScrollEnabled: boolean;
  scrollSpeed: number;
}

export interface SessionQAItem {
  id: string;
  timestamp: number;
  detectedLanguage: "id" | "en";
  questionTranscript: string;
  answerText: string;
  profileName: string;
}

export interface UserAccountState {
  uid: string;
  email: string;
  displayName: string;
  activeProfileId: string;
  planTier: PlanTier;
  trialStartedAtMs: number;
  weeklyUsedSeconds: number;
  weekWindowStartMs: number;
}

export type SupportReportCategory = "bug" | "feature" | "account";

export interface SupportReport {
  id: string;
  category: SupportReportCategory;
  subject: string;
  message: string;
  appVersion: string;
  timestamp: number;
  adminReply?: string;
  adminRepliedAt?: number;
}
