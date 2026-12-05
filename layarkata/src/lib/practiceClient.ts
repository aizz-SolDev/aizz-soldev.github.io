import {
  InterviewProfile,
  PracticeLanguage,
  PracticeMessage,
  PracticeRole,
} from "../types/interview";
import { auth } from "./firebase";
import { tr } from "./i18n";

export type PracticeAction = "start" | "reply" | "evaluate";

export interface PracticeRequest {
  role: PracticeRole;
  language: PracticeLanguage;
  action: PracticeAction;
  profile?: InterviewProfile;
  messages: PracticeMessage[];
}

// Memanggil endpoint simulasi wawancara. Respons dikirim utuh (bukan streaming).
export async function requestPractice(params: PracticeRequest): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error(tr("Silakan masuk dengan Google untuk menggunakan fitur ini.", "Please sign in with Google to use this feature."));
  const idToken = await user.getIdToken();

  const response = await fetch("/api/interview/practice", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      role: params.role,
      language: params.language,
      action: params.action,
      profile: params.profile
        ? {
            name: params.profile.name,
            targetRole: params.profile.targetRole,
            backgroundSummary: params.profile.backgroundSummary,
            speakingTone: params.profile.speakingTone,
          }
        : undefined,
      messages: params.messages,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    reply?: string;
    error?: string;
  };
  if (!response.ok || !data.reply) {
    throw new Error(data.error || tr("Simulasi belum bisa dijalankan. Coba lagi sebentar.", "The simulation can't run yet. Please try again shortly."));
  }
  return data.reply;
}
