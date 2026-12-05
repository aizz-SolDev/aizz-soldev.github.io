import { useEffect, useState } from "react";
import { collection, doc, getCountFromServer, query, serverTimestamp, setDoc, Timestamp, where } from "firebase/firestore";
import { db } from "./firebase";

// Dianggap online jika heartbeat terakhir dalam rentang ini.
const ONLINE_WINDOW_MS = 3 * 60 * 1000;
const HEARTBEAT_MS = 60 * 1000;
const COUNT_MS = 60 * 1000;

/**
 * Presence sederhana: setiap user yang login mengirim heartbeat ke presence/{uid}.
 * Mengembalikan jumlah user yang heartbeat-nya masih dalam ONLINE_WINDOW_MS.
 */
export function useOnlineCount(uid: string | null): number | null {
  const [count, setCount] = useState<number | null>(null);

  // Heartbeat dari akun yang sedang login.
  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    const beat = async () => {
      try {
        await setDoc(doc(db, "presence", uid), { uid, lastSeen: serverTimestamp() });
      } catch (err) {
        if (!cancelled) console.warn("presence heartbeat gagal", err);
      }
    };
    void beat();
    const id = window.setInterval(() => void beat(), HEARTBEAT_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [uid]);

  // Hitung user online secara berkala.
  useEffect(() => {
    if (!uid) {
      setCount(null);
      return;
    }
    let cancelled = false;
    const refresh = async () => {
      try {
        const cutoff = Timestamp.fromMillis(Date.now() - ONLINE_WINDOW_MS);
        const snap = await getCountFromServer(query(collection(db, "presence"), where("lastSeen", ">=", cutoff)));
        if (!cancelled) setCount(snap.data().count);
      } catch (err) {
        if (!cancelled) console.warn("hitung user online gagal", err);
      }
    };
    void refresh();
    const id = window.setInterval(() => void refresh(), COUNT_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [uid]);

  return count;
}
