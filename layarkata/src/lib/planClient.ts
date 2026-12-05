import { PlanTier } from "../types/interview";
import { auth } from "./firebase";
import { tr } from "./i18n";

// Menukar kode promo. Server yang mengubah paket akun, lalu tampilan ikut berubah lewat listener Firestore.
export async function redeemPlanCode(code: string): Promise<PlanTier> {
  const user = auth.currentUser;
  if (!user) throw new Error(tr("Silakan masuk dengan Google terlebih dahulu.", "Please sign in with Google first."));
  const idToken = await user.getIdToken();

  const response = await fetch("/api/plan/redeem", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ code }),
  });
  const data = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    planTier?: PlanTier;
    error?: string;
  };
  if (!response.ok || !data.ok || !data.planTier) {
    throw new Error(data.error || tr("Kode belum bisa dipakai. Coba lagi sebentar.", "This code can't be used yet. Please try again shortly."));
  }
  return data.planTier;
}
