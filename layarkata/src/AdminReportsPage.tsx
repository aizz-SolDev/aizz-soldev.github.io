import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import {
  collectionGroup,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { auth, db, googleProvider } from "./lib/firebase";

// Daftar email admin untuk UI. Keamanan yang sebenarnya ada di firestore.rules (isAdmin);
// daftar ini harus sama dengan yang ada di sana.
const ADMIN_EMAILS = ["asdbusiness.official@gmail.com"];

interface AdminReport {
  path: string;
  userId: string;
  id: string;
  category: string;
  subject: string;
  message: string;
  appVersion: string;
  createdAt: Date | null;
  adminReply: string;
  adminRepliedAt: Date | null;
}

function ReplyBox({ report, onSaved }: { report: AdminReport; onSaved: () => void }) {
  const [text, setText] = useState(report.adminReply);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await updateDoc(doc(db, report.path), {
        adminReply: text.trim(),
        adminRepliedAt: serverTimestamp(),
      });
      onSaved();
    } catch (err) {
      console.error(err);
      setSaveError("Gagal menyimpan balasan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pt-2 space-y-2 border-t border-slate-100">
      <textarea
        rows={3}
        maxLength={2000}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Tulis balasan untuk user..."
        className="w-full text-sm rounded-lg border border-slate-300 p-2"
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving || text.trim().length === 0}
          className="text-sm px-3 py-1.5 rounded-lg bg-slate-900 text-white disabled:opacity-40"
        >
          {saving ? "Menyimpan..." : report.adminRepliedAt ? "Perbarui balasan" : "Kirim balasan"}
        </button>
        {report.adminRepliedAt && (
          <span className="text-xs text-slate-500">Dibalas {report.adminRepliedAt.toLocaleString("id-ID")}</span>
        )}
        {saveError && <span className="text-xs text-red-600">{saveError}</span>}
      </div>
    </div>
  );
}

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  if (value && typeof value === "object" && "toDate" in value && typeof (value as { toDate: unknown }).toDate === "function") {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

export default function AdminReportsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = !!user?.email && ADMIN_EMAILS.includes(user.email);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
  }, []);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const snap = await getDocs(query(collectionGroup(db, "supportReports"), orderBy("createdAt", "desc")));
      const rows: AdminReport[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          path: d.ref.path,
          userId: d.ref.parent.parent?.id ?? "-",
          id: d.id,
          category: String(data.category ?? "-"),
          subject: String(data.subject ?? ""),
          message: String(data.message ?? ""),
          appVersion: String(data.appVersion ?? "-"),
          createdAt: toDate(data.createdAt),
          adminReply: typeof data.adminReply === "string" ? data.adminReply : "",
          adminRepliedAt: toDate(data.adminRepliedAt),
        };
      });
      setReports(rows);
    } catch (err) {
      console.error(err);
      setError("Gagal memuat laporan. Pastikan akun ini terdaftar sebagai admin dan aturan Firestore sudah dideploy.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) void loadReports();
  }, [isAdmin, loadReports]);

  if (!authReady) {
    return <div className="p-8 text-sm text-slate-600">Memuat...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-center">
          <h1 className="text-lg font-semibold text-slate-900">Admin LayarKata</h1>
          <button
            type="button"
            onClick={() => void signInWithPopup(auth, googleProvider)}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium"
          >
            Masuk dengan Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-center">
          <p className="text-sm text-slate-700">Akun {user.email} tidak punya akses admin.</p>
          <button type="button" onClick={() => void signOut(auth)} className="text-sm underline text-slate-600">
            Keluar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-slate-900">Laporan Support ({reports.length})</h1>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => void loadReports()}
              disabled={loading}
              className="text-sm px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
            >
              {loading ? "Memuat..." : "Muat ulang"}
            </button>
            <button type="button" onClick={() => void signOut(auth)} className="text-sm underline text-slate-600">
              Keluar
            </button>
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        {reports.map((r) => (
          <div key={r.path} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex flex-wrap gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-800">{r.category}</span>
              <span>·</span>
              <span>{r.createdAt ? r.createdAt.toLocaleString("id-ID") : "-"}</span>
              <span>·</span>
              <span>v{r.appVersion}</span>
              <span>·</span>
              <span>user: {r.userId}</span>
            </div>
            <p className="text-sm font-medium text-slate-900">{r.subject}</p>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{r.message}</p>
            <ReplyBox key={r.path + (r.adminRepliedAt?.getTime() ?? 0)} report={r} onSaved={() => void loadReports()} />
          </div>
        ))}

        {!loading && !error && reports.length === 0 && (
          <p className="text-sm text-slate-500">Belum ada laporan.</p>
        )}
      </div>
    </div>
  );
}
