import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { PictureInPicture2, X } from "lucide-react";
import { AudioControlPanel } from "./components/AudioControlPanel";
import { GuideView } from "./components/GuideView";
import { HelpView } from "./components/HelpView";
import { HistoryView } from "./components/HistoryView";
import { LangThemeToggle } from "./components/LangThemeToggle";
import { LayarKataLogo } from "./components/LayarKataLogo";
import { useI18n } from "./lib/i18n";
import { useOnlineCount } from "./lib/presence";
import { LoginGate } from "./components/LoginGate";
import { PracticeInterviewView } from "./components/PracticeInterviewView";
import { ProfileManagerView } from "./components/ProfileManagerView";
import { SubscriptionView } from "./components/SubscriptionView";
import { TeleprompterStage } from "./components/TeleprompterStage";
import { useAudioInterview } from "./hooks/useAudioInterview";
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from "./lib/firebase";
import { DEFAULT_PROFILES, loadSettings, saveSettings } from "./lib/storage";
import {
  AppSettings,
  InterviewProfile,
  PlanTier,
  SessionQAItem,
  SupportReport,
  SupportReportCategory,
  UserAccountState,
} from "./types/interview";

const APP_VERSION = "1.3";

type ActiveTab =
  | "teleprompter"
  | "profiles"
  | "practice"
  | "history"
  | "guide"
  | "pricing"
  | "help";

// Batas jumlah profil CV per paket. null berarti tanpa batas.
const PROFILE_LIMIT_BY_PLAN: Record<PlanTier, number | null> = {
  basic: 3,
  go: 5,
  profesional: null,
};

// Mode Kilat hanya untuk paket berbayar. Akun Basic yang tersimpan "fast" dipakai sebagai "balanced".
function effectiveResponseSpeed(
  speed: AppSettings["responseSpeed"],
  planTier: PlanTier
): AppSettings["responseSpeed"] {
  return planTier === "basic" && speed === "fast" ? "balanced" : speed;
}

interface DocumentPictureInPictureApi {
  requestWindow: (options?: {
    width?: number;
    height?: number;
  }) => Promise<Window>;
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof (val as { toMillis?: () => number }).toMillis === "function") {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export default function App() {
  const { t, lang } = useI18n();
  // Ref so the bootstrap effect (deps: authReady, firebaseUser) reads the current language without re-running.
  const langRef = useRef(lang);
  langRef.current = lang;
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const onlineCount = useOnlineCount(firebaseUser?.uid ?? null);
  const [accountState, setAccountState] = useState<UserAccountState | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>("teleprompter");
  const [profiles, setProfiles] = useState<InterviewProfile[]>(DEFAULT_PROFILES);
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [history, setHistory] = useState<SessionQAItem[]>([]);
  const [supportReports, setSupportReports] = useState<SupportReport[]>([]);
  const [loadedHistoryPreview, setLoadedHistoryPreview] =
    useState<SessionQAItem | null>(null);

  // Floating teleprompter state
  const pipWindowRef = useRef<Window | null>(null);
  const [pipContainer, setPipContainer] = useState<HTMLElement | null>(null);
  const [isInlineFloatingOpen, setIsInlineFloatingOpen] = useState(false);
  const [floatingNotice, setFloatingNotice] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    originX: number;
    originY: number;
  } | null>(null);

  // 1. Auth Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setAccountState(null);
        setProfiles(DEFAULT_PROFILES);
        setHistory([]);
        setSupportReports([]);
      }
    });
    return () => unsub();
  }, []);

  // 2. Bootstrap user document & default profiles on sign-in, then subscribe via onSnapshot
  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    const uid = firebaseUser.uid;
    const userDocRef = doc(db, "users", uid);
    const profilesColRef = collection(db, "users", uid, "profiles");
    const historyColRef = collection(db, "users", uid, "history");
    const reportsColRef = collection(db, "users", uid, "supportReports");

    let cancelled = false;

    const ensureUserInitialized = async () => {
      try {
        const snap = await getDoc(userDocRef);
        if (cancelled) return;
        if (!snap.exists()) {
          const email = (firebaseUser.email || `${uid}@users.layarkata.app`).slice(
            0,
            254
          );
          const fallbackName = langRef.current === "en" ? "LayarKata User" : "Pengguna LayarKata";
          const displayName = (firebaseUser.displayName || fallbackName).slice(
            0,
            120
          );
          await setDoc(userDocRef, {
            uid,
            email,
            displayName,
            activeProfileId: DEFAULT_PROFILES[0].id,
            planTier: "basic",
            trialStartedAt: serverTimestamp(),
            weeklyUsedSeconds: 0,
            weekWindowStartAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          const batch = writeBatch(db);
          for (const preset of DEFAULT_PROFILES) {
            const pRef = doc(db, "users", uid, "profiles", preset.id);
            batch.set(pRef, {
              id: preset.id,
              ownerId: uid,
              name: preset.name.slice(0, 120),
              targetRole: preset.targetRole.slice(0, 150),
              backgroundSummary: preset.backgroundSummary.slice(0, 6000),
              speakingTone: preset.speakingTone,
              sourceFileName: "",
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
      }
    };

    void ensureUserInitialized();

    const unsubUser = onSnapshot(
      userDocRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        setAccountState({
          uid,
          email: String(data.email ?? ""),
          displayName: String(data.displayName ?? ""),
          activeProfileId: String(data.activeProfileId ?? DEFAULT_PROFILES[0].id),
          planTier:
            data.planTier === "go" || data.planTier === "profesional"
              ? data.planTier
              : "basic",
          trialStartedAtMs: toMillis(data.trialStartedAt),
          weeklyUsedSeconds: Number(data.weeklyUsedSeconds ?? 0),
          weekWindowStartMs: toMillis(data.weekWindowStartAt),
        });
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    );

    const profilesQuery = query(
      profilesColRef,
      where("ownerId", "==", uid)
    );
    const unsubProfiles = onSnapshot(
      profilesQuery,
      (snapshot) => {
        if (snapshot.empty) return;
        const list: InterviewProfile[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: String(data.id ?? d.id),
            ownerId: String(data.ownerId ?? uid),
            name: String(data.name ?? "Profil"),
            targetRole: String(data.targetRole ?? ""),
            backgroundSummary: String(data.backgroundSummary ?? ""),
            speakingTone:
              data.speakingTone === "formal-eksekutif" ||
              data.speakingTone === "ringkas-poin"
                ? data.speakingTone
                : "santai-profesional",
            sourceFileName: String(data.sourceFileName ?? ""),
          };
        });
        setProfiles(list);
      },
      (err) =>
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/profiles`)
    );

    const historyQuery = query(
      historyColRef,
      where("ownerId", "==", uid),
      limit(100)
    );
    const unsubHistory = onSnapshot(
      historyQuery,
      (snapshot) => {
        const items: SessionQAItem[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: String(data.id ?? d.id),
              timestamp: toMillis(data.createdAt),
              detectedLanguage: (data.detectedLanguage === "en" ? "en" : "id") as "id" | "en",
              questionTranscript: String(data.questionTranscript ?? ""),
              answerText: String(data.answerText ?? ""),
              profileName: String(data.profileName ?? ""),
            };
          })
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 60);
        setHistory(items);
      },
      (err) =>
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/history`)
    );

    const reportsQuery = query(
      reportsColRef,
      where("ownerId", "==", uid),
      limit(50)
    );
    const unsubReports = onSnapshot(
      reportsQuery,
      (snapshot) => {
        const list: SupportReport[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            const cat: SupportReportCategory =
              data.category === "feature" || data.category === "account"
                ? data.category
                : "bug";
            return {
              id: String(data.id ?? d.id),
              category: cat,
              subject: String(data.subject ?? ""),
              message: String(data.message ?? ""),
              appVersion: String(data.appVersion ?? APP_VERSION),
              timestamp: toMillis(data.createdAt),
              adminReply: typeof data.adminReply === "string" ? data.adminReply : undefined,
              adminRepliedAt: data.adminRepliedAt ? toMillis(data.adminRepliedAt) : undefined,
            };
          })
          .sort((a, b) => b.timestamp - a.timestamp);
        setSupportReports(list);
      },
      (err) =>
        handleFirestoreError(
          err,
          OperationType.LIST,
          `users/${uid}/supportReports`
        )
    );

    return () => {
      cancelled = true;
      unsubUser();
      unsubProfiles();
      unsubHistory();
      unsubReports();
    };
  }, [authReady, firebaseUser]);

  const activeProfileId = accountState?.activeProfileId ?? profiles[0]?.id ?? "";
  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0],
    [profiles, activeProfileId]
  );

  // 3. Save Q&A + increment weekly usage in Firestore
  const handleSaveQA = useCallback(
    async (item: SessionQAItem) => {
      setLoadedHistoryPreview(null);
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      const cleanId = item.id.replace(/[^a-zA-Z0-9_-]/g, "");
      const qaRef = doc(db, "users", uid, "history", cleanId);

      try {
        await setDoc(qaRef, {
          id: cleanId,
          ownerId: uid,
          detectedLanguage: item.detectedLanguage,
          questionTranscript: item.questionTranscript.slice(0, 2000),
          answerText: item.answerText.slice(0, 6000),
          profileName: item.profileName.slice(0, 120),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.CREATE,
          `users/${uid}/history/${cleanId}`
        );
      }
    },
    [firebaseUser]
  );

  const planTier: PlanTier = accountState?.planTier ?? "basic";
  const effectiveSettings = useMemo<AppSettings>(
    () => ({
      ...settings,
      responseSpeed: effectiveResponseSpeed(settings.responseSpeed, planTier),
    }),
    [settings, planTier]
  );

  const audio = useAudioInterview({
    settings: effectiveSettings,
    activeProfile,
    recentHistory: history,
    onSaveQA: (item) => {
      void handleSaveQA(item);
    },
  });

  // Track active listening seconds periodically when stream is connected
  useEffect(() => {
    if (!firebaseUser || !audio.isStreamConnected || audio.stage === "paused") {
      return;
    }
    const uid = firebaseUser.uid;
    const interval = window.setInterval(() => {
      if (!accountState) return;
      const now = Date.now();
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
      const resetWindow = now - accountState.weekWindowStartMs >= sevenDaysMs;
      const nextUsed = resetWindow
        ? 30
        : Math.min(1000000, accountState.weeklyUsedSeconds + 30);

      void updateDoc(doc(db, "users", uid), {
        weeklyUsedSeconds: nextUsed,
        weekWindowStartAt: resetWindow
          ? serverTimestamp()
          : Timestamp.fromMillis(accountState.weekWindowStartMs),
        updatedAt: serverTimestamp(),
      }).catch((err) => {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      });
    }, 30000);

    return () => window.clearInterval(interval);
  }, [accountState, audio.isStreamConnected, audio.stage, firebaseUser]);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const handleSelectProfile = useCallback(
    async (id: string) => {
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      try {
        await updateDoc(doc(db, "users", uid), {
          activeProfileId: id,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
      }
    },
    [firebaseUser]
  );

  const handleSaveProfile = useCallback(
    async (profile: InterviewProfile) => {
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      const cleanId = profile.id.replace(/[^a-zA-Z0-9_-]/g, "");
      const pRef = doc(db, "users", uid, "profiles", cleanId);

      try {
        const existingSnap = await getDoc(pRef);
        if (existingSnap.exists()) {
          await updateDoc(pRef, {
            name: profile.name.slice(0, 120),
            targetRole: profile.targetRole.slice(0, 150),
            backgroundSummary: profile.backgroundSummary.slice(0, 6000),
            speakingTone: profile.speakingTone,
            sourceFileName: (profile.sourceFileName ?? "").slice(0, 200),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(pRef, {
            id: cleanId,
            ownerId: uid,
            name: profile.name.slice(0, 120),
            targetRole: profile.targetRole.slice(0, 150),
            backgroundSummary: profile.backgroundSummary.slice(0, 6000),
            speakingTone: profile.speakingTone,
            sourceFileName: (profile.sourceFileName ?? "").slice(0, 200),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.WRITE,
          `users/${uid}/profiles/${cleanId}`
        );
      }
    },
    [firebaseUser]
  );

  const handleDeleteProfile = useCallback(
    async (id: string) => {
      if (!firebaseUser || profiles.length <= 1) return;
      const uid = firebaseUser.uid;
      try {
        await deleteDoc(doc(db, "users", uid, "profiles", id));
        if (activeProfileId === id) {
          const fallback = profiles.find((p) => p.id !== id);
          if (fallback) {
            await updateDoc(doc(db, "users", uid), {
              activeProfileId: fallback.id,
              updatedAt: serverTimestamp(),
            });
          }
        }
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.DELETE,
          `users/${uid}/profiles/${id}`
        );
      }
    },
    [activeProfileId, firebaseUser, profiles]
  );

  const handleDeleteHistoryItem = useCallback(
    async (id: string) => {
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      try {
        await deleteDoc(doc(db, "users", uid, "history", id));
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.DELETE,
          `users/${uid}/history/${id}`
        );
      }
    },
    [firebaseUser]
  );

  const handleClearHistory = useCallback(async () => {
    if (!firebaseUser || history.length === 0) return;
    const uid = firebaseUser.uid;
    try {
      const batch = writeBatch(db);
      for (const item of history) {
        batch.delete(doc(db, "users", uid, "history", item.id));
      }
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${uid}/history`);
    }
  }, [firebaseUser, history]);

  const handleSubmitSupportReport = useCallback(
    async (payload: {
      category: SupportReportCategory;
      subject: string;
      message: string;
    }) => {
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      const cleanId = `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`.replace(
        /[^a-zA-Z0-9_-]/g,
        ""
      );
      const reportRef = doc(db, "users", uid, "supportReports", cleanId);
      try {
        await setDoc(reportRef, {
          id: cleanId,
          ownerId: uid,
          category: payload.category,
          subject: payload.subject.slice(0, 150),
          message: payload.message.slice(0, 3000),
          appVersion: APP_VERSION,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.CREATE,
          `users/${uid}/supportReports/${cleanId}`
        );
      }
    },
    [firebaseUser]
  );

  const handleDeleteSupportReport = useCallback(
    async (id: string) => {
      if (!firebaseUser) return;
      const uid = firebaseUser.uid;
      try {
        await deleteDoc(doc(db, "users", uid, "supportReports", id));
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.DELETE,
          `users/${uid}/supportReports/${id}`
        );
      }
    },
    [firebaseUser]
  );

  const handleSignOut = useCallback(async () => {
    audio.disconnectAudio();
    await signOut(auth);
  }, [audio]);

  const closeFloatingTeleprompter = useCallback(() => {
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      pipWindowRef.current.close();
    }
    pipWindowRef.current = null;
    setPipContainer(null);
    setIsInlineFloatingOpen(false);
    setDragOffset({ x: 0, y: 0 });
  }, []);

  const openFloatingTeleprompter = useCallback(async () => {
    if (pipContainer || isInlineFloatingOpen) {
      closeFloatingTeleprompter();
      return;
    }

    setFloatingNotice(null);
    const docPip = (
      window as unknown as {
        documentPictureInPicture?: DocumentPictureInPictureApi;
      }
    ).documentPictureInPicture;

    if (docPip && typeof docPip.requestWindow === "function") {
      try {
        const pipWin = await docPip.requestWindow({
          width: 720,
          height: 360,
        });

        document
          .querySelectorAll('link[rel="stylesheet"], style')
          .forEach((node) => {
            pipWin.document.head.appendChild(node.cloneNode(true));
          });

        pipWin.document.title = t("app.pipTitle");
        pipWin.document.body.style.margin = "0";
        pipWin.document.body.style.backgroundColor = "#0B0F17";
        pipWin.document.body.style.overflow = "hidden";

        const mount = pipWin.document.createElement("div");
        mount.style.width = "100vw";
        mount.style.height = "100vh";
        pipWin.document.body.appendChild(mount);

        pipWin.addEventListener("pagehide", () => {
          pipWindowRef.current = null;
          setPipContainer(null);
        });

        pipWindowRef.current = pipWin;
        setPipContainer(mount);
        return;
      } catch {
        setFloatingNotice(t("app.pipFallback"));
      }
    } else {
      setFloatingNotice(t("app.pipUnsupported"));
    }

    setDragOffset({ x: 0, y: 0 });
    setIsInlineFloatingOpen(true);
  }, [closeFloatingTeleprompter, isInlineFloatingOpen, pipContainer, t]);

  useEffect(() => {
    return () => {
      if (pipWindowRef.current && !pipWindowRef.current.closed) {
        pipWindowRef.current.close();
      }
    };
  }, []);

  const handleTestSample = useCallback(() => {
    setLoadedHistoryPreview(null);
    void audio.submitManualQuestion(t("app.sampleQuestion"));
  }, [audio, t]);

  const handleListenAgainWithClear = useCallback(() => {
    setLoadedHistoryPreview(null);
    audio.listenAgain();
  }, [audio]);

  const handleManualSubmitWithClear = useCallback(
    (text: string) => {
      setLoadedHistoryPreview(null);
      void audio.submitManualQuestion(text);
    },
    [audio]
  );

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <p className="text-sm text-slate-600">{t("app.loading")}</p>
      </div>
    );
  }

  if (!firebaseUser) {
    return <LoginGate />;
  }

  const displayedQuestion =
    audio.currentQuestion || loadedHistoryPreview?.questionTranscript || "";
  const displayedAnswer =
    audio.currentAnswer || loadedHistoryPreview?.answerText || "";
  const displayedStage =
    audio.stage === "idle" && loadedHistoryPreview ? "ready" : audio.stage;

  const isFloatingActive = Boolean(pipContainer) || isInlineFloatingOpen;

  const teleprompterElement = (floating: boolean) => (
    <TeleprompterStage
      stage={displayedStage}
      isStreamConnected={audio.isStreamConnected}
      currentQuestion={displayedQuestion}
      currentAnswer={displayedAnswer}
      statusNote={audio.statusNote}
      errorMessage={audio.errorMessage}
      recordingSeconds={audio.recordingSeconds}
      silenceProgress={audio.silenceProgress}
      settings={settings}
      isFloatingMode={floating}
      onUpdateSettings={handleUpdateSettings}
      onListenAgain={handleListenAgainWithClear}
      onAnswerNow={audio.triggerAnswerNow}
      onTogglePause={audio.togglePause}
      onTestSample={handleTestSample}
      onCloseFloating={closeFloatingTeleprompter}
    />
  );

  const handleOverlayDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      originX: dragOffset.x,
      originY: dragOffset.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleOverlayDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    if (!start) return;
    setDragOffset({
      x: start.originX + (e.clientX - start.pointerX),
      y: Math.max(-8, start.originY + (e.clientY - start.pointerY)),
    });
  };

  const handleOverlayDragEnd = () => {
    dragStartRef.current = null;
  };

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: "teleprompter", label: "nav.start" },
    { id: "profiles", label: "nav.profiles" },
    { id: "practice", label: "nav.practice" },
    { id: "history", label: "nav.history" },
    { id: "guide", label: "nav.guide" },
    { id: "pricing", label: "nav.pricing" },
    { id: "help", label: "nav.help" },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Three-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark + Major.Minor Version */}
          <button
            type="button"
            onClick={() => setActiveTab("teleprompter")}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LayarKataLogo size={28} />
            <span>
              LayarKata{" "}
              <span className="font-mono text-xs font-medium text-slate-500 tabular-nums ml-1">
                {APP_VERSION}
              </span>
            </span>
          </button>

          {/* Zone 2: 5 Concise Single-Line Nav Links */}
          <nav
            aria-label={t("app.navLabel")}
            className="hidden md:flex items-center gap-4 lg:gap-7 text-sm font-medium h-full"
          >
            {navItems.map((nav) => {
              const active = activeTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveTab(nav.id)}
                  className={`h-full inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "border-blue-600 text-slate-900"
                      : "border-transparent text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t(nav.label)}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language, Theme, and Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <LangThemeToggle />
            {onlineCount !== null && (
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 whitespace-nowrap"
                title="User yang aktif dalam 3 menit terakhir"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75 animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                </span>
                {onlineCount} online
              </span>
            )}
            <button
              type="button"
              onClick={openFloatingTeleprompter}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isFloatingActive
                  ? "bg-slate-900 text-white hover:bg-slate-800"
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              <PictureInPicture2 className="w-3.5 h-3.5" />
              <span>
                {isFloatingActive ? t("header.popupClose") : t("header.popupOpen")}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Row */}
        <div className="md:hidden border-t border-slate-200 px-4 flex items-center gap-5 overflow-x-auto">
          {navItems.map((nav) => {
            const active = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id)}
                className={`py-2.5 text-xs font-medium border-b-2 whitespace-nowrap shrink-0 ${
                  active
                    ? "border-blue-600 text-slate-900"
                    : "border-transparent text-slate-600"
                }`}
              >
                {t(nav.label)}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-6">
        {floatingNotice && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700">
            <div className="flex flex-wrap items-center gap-2">
              <span>{floatingNotice}</span>
              <a
                href={typeof window !== "undefined" ? window.location.href : "/"}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                {t("app.openNewTabPopup")}
              </a>
            </div>
            <button
              type="button"
              onClick={() => setFloatingNotice(null)}
              className="text-slate-500 hover:text-slate-900 shrink-0"
              aria-label={t("app.closeNotice")}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {activeTab === "teleprompter" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-4">
              <AudioControlPanel
                settings={effectiveSettings}
                stage={audio.stage}
                isStreamConnected={audio.isStreamConnected}
                connectedSourceLabel={audio.connectedSourceLabel}
                errorMessage={audio.errorMessage}
                availableMics={audio.availableMics}
                volumeLevel={audio.volumeLevel}
                waveformBars={audio.waveformBars}
                planTier={planTier}
                activeProfile={activeProfile}
                onUpdateSettings={handleUpdateSettings}
                onChangeSpeakingTone={(tone) => {
                  if (!activeProfile) return;
                  void handleSaveProfile({ ...activeProfile, speakingTone: tone });
                }}
                onOpenPricing={() => setActiveTab("pricing")}
                onRefreshMics={() => void audio.refreshMics()}
                onConnectAudio={(mode) => void audio.connectAndListen(mode)}
                onDisconnectAudio={audio.disconnectAudio}
              />
            </div>

            <div className="lg:col-span-8">
              {pipContainer ? (
                <div className="h-full min-h-[540px] rounded-xl border border-slate-200 bg-white flex flex-col items-center justify-center p-8 text-center">
                  <p className="text-base font-semibold text-slate-900 mb-2">{t("app.pipActiveTitle")}</p>
                  <p className="text-sm text-slate-500 max-w-md leading-relaxed mb-5">{t("app.pipActiveBody")}</p>
                  <button
                    type="button"
                    onClick={closeFloatingTeleprompter}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors"
                  >
                    {t("app.backToWorkspace")}
                  </button>
                </div>
              ) : (
                teleprompterElement(false)
              )}
            </div>
          </div>
        )}

        {activeTab === "profiles" && (
          <ProfileManagerView
            userEmail={firebaseUser.email || ""}
            userName={firebaseUser.displayName || ""}
            planTier={planTier}
            profileLimit={PROFILE_LIMIT_BY_PLAN[planTier]}
            profiles={profiles}
            activeProfileId={activeProfileId}
            onSelectProfile={(id) => void handleSelectProfile(id)}
            onSaveProfile={handleSaveProfile}
            onDeleteProfile={handleDeleteProfile}
            onOpenPricing={() => setActiveTab("pricing")}
            onSignOut={() => void handleSignOut()}
          />
        )}

        {activeTab === "practice" && (
          <PracticeInterviewView
            planTier={planTier}
            activeProfile={activeProfile}
            onOpenPricing={() => setActiveTab("pricing")}
          />
        )}

        {activeTab === "history" && (
          <HistoryView
            history={history}
            onLoadToPrompter={(item) => {
              setLoadedHistoryPreview(item);
              setActiveTab("teleprompter");
            }}
            onDeleteItem={(id) => void handleDeleteHistoryItem(id)}
            onClearAll={() => void handleClearHistory()}
          />
        )}

        {activeTab === "guide" && <GuideView />}

        {activeTab === "pricing" && (
          <SubscriptionView
            currentPlan={accountState?.planTier ?? "basic"}
            weeklyUsedSeconds={accountState?.weeklyUsedSeconds ?? 0}
          />
        )}

        {activeTab === "help" && (
          <HelpView
            appVersion={APP_VERSION}
            reports={supportReports}
            onSubmitReport={handleSubmitSupportReport}
            onDeleteReport={handleDeleteSupportReport}
          />
        )}
      </main>

      {/* Document Picture-in-Picture Portal */}
      {pipContainer && createPortal(teleprompterElement(true), pipContainer)}

      {/* Fallback Center-Top Draggable Floating Teleprompter Overlay */}
      {isInlineFloatingOpen && !pipContainer && (
        <div
          style={{
            transform: `translate(calc(-50% + ${dragOffset.x}px), ${dragOffset.y}px)`,
          }}
          className="fixed top-3 left-1/2 z-50 w-[min(94vw,720px)] h-[360px] shadow-2xl rounded-xl"
        >
          <div
            onPointerDown={handleOverlayDragStart}
            onPointerMove={handleOverlayDragMove}
            onPointerUp={handleOverlayDragEnd}
            title={t("app.dragTitle")}
            className="h-full w-full cursor-move"
          >
            {teleprompterElement(true)}
          </div>
        </div>
      )}
    </div>
  );
}
