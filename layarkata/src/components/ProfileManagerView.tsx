import React, { useEffect, useRef, useState } from "react";
import { Check, FileUp, LogOut, Plus, Sparkles, Trash2 } from "lucide-react";
import { blobToBase64 } from "../lib/sseClient";
import { auth } from "../lib/firebase";
import { InterviewProfile, PlanTier, SpeakingTone } from "../types/interview";
import { useI18n } from "../lib/i18n";

interface ProfileManagerViewProps {
  userEmail: string;
  userName: string;
  planTier: PlanTier;
  // null berarti tanpa batas (paket Profesional).
  profileLimit: number | null;
  profiles: InterviewProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onSaveProfile: (profile: InterviewProfile) => Promise<void>;
  onDeleteProfile: (id: string) => Promise<void>;
  onOpenPricing: () => void;
  onSignOut: () => void;
}

const TEXT = {
  id: {
    signedInAs: "Masuk sebagai",
    signOut: "Keluar Akun",
    listTitle: "Daftar Profil CV",
    profilesUnlimited: (n: number) => `${n} profil · Tanpa batas`,
    profilesLimited: (n: number, limit: number) => `${n} / ${limit} profil`,
    createProfile: "Buat Profil",
    limitReached: (limit: number, plan: string) =>
      `Batas ${limit} profil di paket ${plan} sudah tercapai. Hapus profil lama atau naik paket untuk menambah profil.`,
    seePricing: "Lihat Paket Harga",
    noPosition: "Belum ada posisi",
    deleteProfile: "Hapus profil",
    newProfileName: "Profil Interview Baru",
    newProfileRole: "Posisi yang Dilamar",
    fileTooBig: "Ukuran file CV maksimal 10 MB.",
    limitError: (limit: number) =>
      `Batas ${limit} profil sudah tercapai. Hapus profil lama atau naik paket dulu.`,
    readingStatus: (name: string) => `AI sedang membaca dan mendeteksi isi ${name}...`,
    unsupported: "Format file belum didukung. Gunakan PDF, gambar (PNG/JPG), atau teks (.txt).",
    signInFirst: "Silakan masuk dengan Google untuk menggunakan fitur AI.",
    extractFail: "Gagal mengekstrak CV dengan AI.",
    readFail: "Terjadi kendala saat membaca CV Anda.",
    extractOk: (name: string) =>
      `CV '${name}' berhasil dideteksi oleh AI dan langsung disimpan ke profil aktif.`,
    autoDetectTitle: "Auto-Deteksi CV / Resume dengan AI",
    autoDetectBody:
      "Unggah file CV (PDF, PNG/JPG, atau TXT) dan AI akan membaca serta mengisi seluruh profil secara otomatis.",
    reading: "Membaca CV...",
    upload: "Unggah & Auto-Deteksi CV",
    lastSource: "Sumber CV terakhir:",
    activeTitle: "Detail Konteks Profil Aktif",
    activeBody:
      "Profil yang dipilih di tab ini otomatis dipakai oleh teleprompter saat menjawab pertanyaan pewawancara.",
    presetName: "Nama Preset Profil",
    presetPlaceholder: "Contoh: Teknik Industri — Time Study",
    position: "Posisi yang Dilamar",
    positionPlaceholder: "Contoh: Industrial Engineer / Process Analyst",
    summaryLabel: "Ringkasan CV, Proyek, & Istilah Keahlian",
    summaryPlaceholder:
      "Unggah CV di atas untuk mengisi otomatis, atau tuliskan pengalaman kerja, proyek relevan, pencapaian, serta keahlian kunci...",
    saved: "Profil tersimpan ke akun Anda",
    saving: "Menyimpan...",
    save: "Simpan Perubahan Profil",
    tones: {
      "santai-profesional": "Santai namun Profesional",
      "formal-eksekutif": "Formal & Terstruktur",
      "ringkas-poin": "Ringkas & Langsung ke Inti",
    },
    planBasic: "Basic",
    planGo: "Go",
  },
  en: {
    signedInAs: "Signed in as",
    signOut: "Sign Out",
    listTitle: "CV Profile List",
    profilesUnlimited: (n: number) => `${n} profiles · Unlimited`,
    profilesLimited: (n: number, limit: number) => `${n} / ${limit} profiles`,
    createProfile: "New Profile",
    limitReached: (limit: number, plan: string) =>
      `The ${limit}-profile limit on the ${plan} plan has been reached. Delete an old profile or upgrade your plan to add more.`,
    seePricing: "See Pricing",
    noPosition: "No position yet",
    deleteProfile: "Delete profile",
    newProfileName: "New Interview Profile",
    newProfileRole: "Target Position",
    fileTooBig: "The CV file size must be 10 MB or less.",
    limitError: (limit: number) =>
      `The ${limit}-profile limit has been reached. Delete an old profile or upgrade your plan first.`,
    readingStatus: (name: string) => `AI is reading and detecting the contents of ${name}...`,
    unsupported: "This file format is not supported yet. Use PDF, image (PNG/JPG), or text (.txt).",
    signInFirst: "Please sign in with Google to use the AI features.",
    extractFail: "Failed to extract the CV with AI.",
    readFail: "Something went wrong while reading your CV.",
    extractOk: (name: string) =>
      `CV '${name}' was detected by AI and saved to the active profile right away.`,
    autoDetectTitle: "Auto-Detect CV / Resume with AI",
    autoDetectBody:
      "Upload a CV file (PDF, PNG/JPG, or TXT) and AI will read it and fill in the whole profile automatically.",
    reading: "Reading CV...",
    upload: "Upload & Auto-Detect CV",
    lastSource: "Last CV source:",
    activeTitle: "Active Profile Context",
    activeBody:
      "The profile selected in this tab is automatically used by the teleprompter when answering the interviewer's questions.",
    presetName: "Profile Preset Name",
    presetPlaceholder: "Example: Industrial Engineering — Time Study",
    position: "Target Position",
    positionPlaceholder: "Example: Industrial Engineer / Process Analyst",
    summaryLabel: "CV Summary, Projects, & Key Skills",
    summaryPlaceholder:
      "Upload a CV above to fill this in automatically, or write your work experience, relevant projects, achievements, and key skills...",
    saved: "Profile saved to your account",
    saving: "Saving...",
    save: "Save Profile Changes",
    tones: {
      "santai-profesional": "Casual yet Professional",
      "formal-eksekutif": "Formal & Structured",
      "ringkas-poin": "Concise & To the Point",
    },
    planBasic: "Basic",
    planGo: "Go",
  },
} as const;

export const ProfileManagerView: React.FC<ProfileManagerViewProps> = ({
  userEmail,
  userName,
  planTier,
  profileLimit,
  profiles,
  activeProfileId,
  onSelectProfile,
  onSaveProfile,
  onDeleteProfile,
  onOpenPricing,
  onSignOut,
}) => {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  const active =
    profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
  const isAtLimit = profileLimit !== null && profiles.length >= profileLimit;
  const quotaLabel =
    profileLimit === null
      ? tx.profilesUnlimited(profiles.length)
      : tx.profilesLimited(profiles.length, profileLimit);

  const [editingId, setEditingId] = useState<string>(active?.id ?? "");
  const [name, setName] = useState(active?.name ?? "");
  const [targetRole, setTargetRole] = useState(active?.targetRole ?? "");
  const [speakingTone, setSpeakingTone] = useState<SpeakingTone>(
    active?.speakingTone ?? "santai-profesional"
  );
  const [backgroundSummary, setBackgroundSummary] = useState(
    active?.backgroundSummary ?? ""
  );
  const [sourceFileName, setSourceFileName] = useState(
    active?.sourceFileName ?? ""
  );

  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractStatus, setExtractStatus] = useState<string | null>(null);
  const [extractError, setExtractError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!active) return;
    setEditingId(active.id);
    setName(active.name);
    setTargetRole(active.targetRole);
    setSpeakingTone(active.speakingTone);
    setBackgroundSummary(active.backgroundSummary);
    setSourceFileName(active.sourceFileName ?? "");
  }, [active]);

  const loadIntoForm = (profile: InterviewProfile) => {
    setEditingId(profile.id);
    setName(profile.name);
    setTargetRole(profile.targetRole);
    setSpeakingTone(profile.speakingTone);
    setBackgroundSummary(profile.backgroundSummary);
    setSourceFileName(profile.sourceFileName ?? "");
    setExtractStatus(null);
    setExtractError(null);
    onSelectProfile(profile.id);
  };

  const handleCreateNew = async () => {
    if (isAtLimit) return;
    const newId = `profile-${Date.now()}`;
    const fresh: InterviewProfile = {
      id: newId,
      name: tx.newProfileName,
      targetRole: tx.newProfileRole,
      speakingTone: "santai-profesional",
      backgroundSummary: "",
      sourceFileName: "",
    };
    await onSaveProfile(fresh);
    loadIntoForm(fresh);
  };

  const handleUploadCV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setExtractError(tx.fileTooBig);
      return;
    }

    const isNewProfile = !profiles.some((p) => p.id === editingId);
    if (isNewProfile && isAtLimit) {
      setExtractError(tx.limitError(profileLimit ?? 0));
      return;
    }

    setIsExtracting(true);
    setExtractError(null);
    setExtractStatus(tx.readingStatus(file.name));

    try {
      const lowerName = file.name.toLowerCase();
      const isText =
        file.type.startsWith("text/") ||
        lowerName.endsWith(".txt") ||
        lowerName.endsWith(".md");

      const payload: Record<string, string> = { fileName: file.name };

      if (isText) {
        payload.rawText = await file.text();
      } else {
        const cleanMime =
          file.type ||
          (lowerName.endsWith(".pdf")
            ? "application/pdf"
            : lowerName.endsWith(".png")
              ? "image/png"
              : "image/jpeg");

        if (
          !["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(
            cleanMime
          )
        ) {
          throw new Error(tx.unsupported);
        }

        payload.fileBase64 = await blobToBase64(file);
        payload.mimeType = cleanMime;
      }

      const user = auth.currentUser;
      if (!user) throw new Error(tx.signInFirst);
      const idToken = await user.getIdToken();

      const resp = await fetch("/api/cv/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(payload),
      });

      const data = (await resp.json()) as {
        error?: string;
        name?: string;
        targetRole?: string;
        backgroundSummary?: string;
        speakingTone?: SpeakingTone;
      };

      if (!resp.ok || data.error) {
        throw new Error(data.error || tx.extractFail);
      }

      const targetId = editingId || `profile-${Date.now()}`;
      const updatedProfile: InterviewProfile = {
        id: targetId,
        name: data.name || `CV — ${file.name}`,
        targetRole: data.targetRole || "Profesional",
        backgroundSummary: data.backgroundSummary || "",
        speakingTone: data.speakingTone || "santai-profesional",
        sourceFileName: file.name,
      };

      setEditingId(updatedProfile.id);
      setName(updatedProfile.name);
      setTargetRole(updatedProfile.targetRole);
      setBackgroundSummary(updatedProfile.backgroundSummary);
      setSpeakingTone(updatedProfile.speakingTone);
      setSourceFileName(file.name);

      await onSaveProfile(updatedProfile);
      onSelectProfile(updatedProfile.id);

      setExtractStatus(tx.extractOk(file.name));
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : tx.readFail);
      setExtractStatus(null);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSaving(true);
    try {
      await onSaveProfile({
        id: editingId || `profile-${Date.now()}`,
        name: name.trim(),
        targetRole: targetRole.trim(),
        speakingTone,
        backgroundSummary: backgroundSummary.trim(),
        sourceFileName: sourceFileName.trim(),
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2200);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Account Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs text-slate-600">
          {tx.signedInAs}{" "}
          <span className="font-semibold text-slate-900">{userName || userEmail}</span>{" "}
          <span aria-hidden="true">·</span> <span>{userEmail}</span>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{tx.signOut}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">{tx.listTitle}</h2>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">{quotaLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleCreateNew()}
              disabled={isAtLimit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{tx.createProfile}</span>
            </button>
          </div>

          {isAtLimit && (
            <div className="px-5 py-3 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] leading-snug text-amber-900">
                {tx.limitReached(profileLimit ?? 0, planTier === "basic" ? tx.planBasic : tx.planGo)}
              </p>
              <button
                type="button"
                onClick={onOpenPricing}
                className="text-[11px] font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                {tx.seePricing}
              </button>
            </div>
          )}

          <div className="divide-y divide-slate-200">
            {profiles.map((profile) => {
              const isSelected = profile.id === editingId;
              return (
                <div
                  key={profile.id}
                  onClick={() => loadIntoForm(profile)}
                  className={`px-5 py-3.5 cursor-pointer transition-colors flex items-start justify-between gap-3 ${
                    isSelected ? "bg-blue-50/60" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{profile.name}</p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {profile.targetRole || tx.noPosition} · {tx.tones[profile.speakingTone]}
                    </p>
                  </div>
                  {profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void onDeleteProfile(profile.id);
                      }}
                      title={tx.deleteProfile}
                      className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Editor + AI CV Upload */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6"
        >
          {/* Auto-Detect CV Box */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>{tx.autoDetectTitle}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">{tx.autoDetectBody}</p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.webp"
                onChange={handleUploadCV}
                className="hidden"
              />

              <button
                type="button"
                disabled={isExtracting}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileUp className="w-3.5 h-3.5" />
                <span>{isExtracting ? tx.reading : tx.upload}</span>
              </button>
            </div>

            {sourceFileName && !extractStatus && (
              <p className="text-xs text-slate-500">
                {tx.lastSource}{" "}
                <span className="font-medium text-slate-700">{sourceFileName}</span>
              </p>
            )}

            {extractStatus && <p className="text-xs font-medium text-emerald-700">{extractStatus}</p>}

            {extractError && <p className="text-xs font-medium text-red-600">{extractError}</p>}
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">{tx.activeTitle}</h3>
              <p className="text-sm text-slate-500 mt-0.5">{tx.activeBody}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                  {tx.presetName}
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={tx.presetPlaceholder}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label htmlFor="profile-role" className="block text-xs font-medium text-slate-700 mb-1.5">
                  {tx.position}
                </label>
                <input
                  id="profile-role"
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder={tx.positionPlaceholder}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-summary" className="block text-xs font-medium text-slate-700 mb-1.5">
                {tx.summaryLabel}
              </label>
              <textarea
                id="profile-summary"
                rows={7}
                value={backgroundSummary}
                onChange={(e) => setBackgroundSummary(e.target.value)}
                placeholder={tx.summaryPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-emerald-700 font-medium">
                {savedNotice ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    <span>{tx.saved}</span>
                  </span>
                ) : (
                  ""
                )}
              </span>

              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-medium transition-colors whitespace-nowrap"
              >
                {isSaving ? tx.saving : tx.save}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
