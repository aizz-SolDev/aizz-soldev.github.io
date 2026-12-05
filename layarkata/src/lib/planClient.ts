import { PlanTier } from "../types/interview";
import { auth } from "./firebase";

// Menukar kode promo. Server yang mengubah paket akun, lalu tampilan ikut berubah lewat listener Firestore.
export async function redeemPlanCode(code: string): Promise<PlanTier> {
  const user = auth.currentUser;
  if (!user) throw new Error("Silakan masuk dengan Google terlebih dahulu.");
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
    throw new Error(data.error || "Kode belum bisa dipakai. Coba lagi sebentar.");
  }
  return data.planTier;
}
