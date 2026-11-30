const REPOSITORY = "aizz-SolDev/Phone_ASD";
const RELEASES_URL = `https://api.github.com/repos/${REPOSITORY}/releases?per_page=100`;
const translations = {
  id: {
    releaseChecking: "Memeriksa status rilis Windows…",
    noRelease: "Belum ada rilis publik atau installer Windows resmi.",
    releaseReady: (tag) => `Rilis ${tag} tersedia di GitHub.`,
    releaseNoWindows: (tag) => `Rilis ${tag} tersedia, tetapi belum ada installer Windows.`,
    releaseError: "Status rilis tidak dapat dimuat. Coba lagi nanti atau buka GitHub.",
    downloadEmpty: "Belum ada installer yang diterbitkan. Lihat README untuk instruksi menyiapkan dependency dan membuat build lokal.",
    downloadReady: (name) => `Installer resmi tersedia: ${name}. Unduhan dimulai dari GitHub Releases.`,
    downloadNoWindows: "Rilis publik tersedia, tetapi belum ada aset installer Windows. Lihat repository untuk source code dan panduan build.",
    apiEmpty: "Jumlah unduhan dihitung dari aset GitHub Releases. Belum ada rilis publik saat ini.",
    apiReady: (count) => `Total unduhan aset rilis publik: ${count.toLocaleString("en-US")}.`,
    apiError: "Jumlah unduhan tidak dapat dimuat saat ini. Status rilis mungkin berubah; cek GitHub langsung.",
    usbHint: "Aktifkan USB debugging pada perangkat Android untuk memulai koneksi.",
    wifiHint: "Pasangkan perangkat melalui Wireless debugging atau sambungkan memakai ADB TCP.",
    usbMode: "USB debugging",
    wifiMode: "Wireless debugging",
    screenHome: "Layar utama",
    screenBack: "Layar sebelumnya",
    screenRecent: "Aplikasi terbaru",
    supportToast: "Coming soon — developer masih sanggup dulu 😆",
    demoHome: "Layar utama simulasi.",
    demoBack: "Simulasi kembali ke layar sebelumnya.",
    demoRecent: "Simulasi tampilan aplikasi terbaru."
  },
  en: {
    releaseChecking: "Checking Windows release status…",
    noRelease: "No public release or official Windows installer yet.",
    releaseReady: (tag) => `Release ${tag} is available on GitHub.`,
    releaseNoWindows: (tag) => `Release ${tag} is available, but has no Windows installer.`,
    releaseError: "Release status could not be loaded. Try again later or visit GitHub.",
    downloadEmpty: "No installer has been published yet. See the README for dependency setup and local build instructions.",
    downloadReady: (name) => `Official installer available: ${name}. Download starts from GitHub Releases.`,
    downloadNoWindows: "A public release is available, but it has no Windows installer asset. Visit the repository for source and build instructions.",
    apiEmpty: "Download totals come from GitHub Release assets. There are no public releases yet.",
    apiReady: (count) => `Total downloads from public release assets: ${count.toLocaleString("en-US")}.`,
    apiError: "Download totals could not be loaded. Release status may have changed; check GitHub directly.",
    usbHint: "Enable USB debugging on your Android device to start a connection.",
    wifiHint: "Pair the device with Wireless debugging or connect using ADB TCP.",
    usbMode: "USB debugging",
    wifiMode: "Wireless debugging",
    screenHome: "Home screen",
    screenBack: "Previous screen",
    screenRecent: "Recent apps",
    supportToast: "Coming soon — the developer can manage for now 😆",
    demoHome: "Simulated home screen.",
    demoBack: "Simulated return to the previous screen.",
    demoRecent: "Simulated recent apps view."
  }
};

const releaseStatus = document.querySelector("#releaseStatus");
const releaseApiStatus = document.querySelector("#releaseApiStatus");
const downloadCount = document.querySelector("#downloadCount");
const downloadCountSecondary = document.querySelector("#downloadCountSecondary");
const releaseVersion = document.querySelector("#releaseVersion");
const downloadDetail = document.querySelector("#downloadDetail");
const downloadButton = document.querySelector("#downloadButton");
const demoConnectionStatus = document.querySelector("#demoConnectionStatus");
const demoModeLabel = document.querySelector("#demoModeLabel");
const demoConnectionHint = document.querySelector("#demoConnectionHint");
const demoScreenLabel = document.querySelector("#demoScreenLabel");
const toast = document.querySelector("#supportToast");

let language = document.documentElement.lang === "en" ? "en" : "id";
let activeMode = "usb";
let toastTimeout;
let releaseState = { kind: "loading" };

function t(key, ...args) {
  const value = translations[language][key];
  return typeof value === "function" ? value(...args) : value;
}

function setDownloadDisabled() {
  downloadButton.setAttribute("aria-disabled", "true");
  downloadButton.href = "#download";
  downloadButton.removeAttribute("download");
}

function renderReleaseInfo() {
  const { kind } = releaseState;
  if (kind === "loading") {
    releaseStatus.textContent = t("releaseChecking");
    releaseVersion.textContent = "—";
    downloadDetail.textContent = t("downloadEmpty");
    downloadCount.textContent = "—";
    downloadCountSecondary.textContent = "—";
    releaseApiStatus.textContent = t("apiEmpty");
    return;
  }
  if (kind === "error") {
    releaseStatus.textContent = t("releaseError");
    releaseVersion.textContent = "—";
    downloadDetail.textContent = t("downloadEmpty");
    downloadCount.textContent = "—";
    downloadCountSecondary.textContent = "—";
    releaseApiStatus.textContent = t("apiError");
    return;
  }

  downloadCount.textContent = releaseState.count.toLocaleString("en-US");
  downloadCountSecondary.textContent = releaseState.count.toLocaleString("en-US");
  releaseApiStatus.textContent = releaseState.hasReleases
    ? t("apiReady", releaseState.count)
    : t("apiEmpty");

  if (!releaseState.tag) {
    setDownloadDisabled();
    releaseStatus.textContent = t("noRelease");
    releaseVersion.textContent = "—";
    downloadDetail.textContent = t("downloadEmpty");
    return;
  }

  releaseVersion.textContent = releaseState.tag;
  releaseStatus.textContent = releaseState.windowsAsset
    ? t("releaseReady", releaseState.tag)
    : t("releaseNoWindows", releaseState.tag);
  downloadDetail.textContent = releaseState.windowsAsset
    ? t("downloadReady", releaseState.windowsAsset.name)
    : t("downloadNoWindows");
  if (releaseState.windowsAsset) {
    downloadButton.href = releaseState.windowsAsset.url;
    downloadButton.setAttribute("aria-disabled", "false");
    downloadButton.setAttribute("download", releaseState.windowsAsset.name);
  } else {
    setDownloadDisabled();
  }
}

function renderDemoMode(mode) {
  activeMode = mode === "wifi" ? "wifi" : "usb";
  const isWifi = activeMode === "wifi";
  demoConnectionStatus.textContent = isWifi ? "Wi-Fi" : "USB";
  demoModeLabel.textContent = t(isWifi ? "wifiMode" : "usbMode");
  demoConnectionHint.textContent = t(isWifi ? "wifiHint" : "usbHint");
  document.querySelectorAll("[data-demo-mode]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.demoMode === activeMode));
  });
}

function renderDemoScreen(screen) {
  const labels = {
    home: "screenHome",
    back: "screenBack",
    recent: "screenRecent"
  };
  const messages = {
    home: "demoHome",
    back: "demoBack",
    recent: "demoRecent"
  };
  const selected = labels[screen] ? screen : "home";
  demoScreenLabel.textContent = t(labels[selected]);
  document.querySelector("#demoPhoneScreen").dataset.screen = selected;
  document.querySelector("#demoConnectionHint").textContent =
    selected === "home" ? t(activeMode === "wifi" ? "wifiHint" : "usbHint") : t(messages[selected]);
  document.querySelectorAll("[data-demo-screen]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.demoScreen === selected));
  });
}

function renderReleaseError() {
  releaseState = { kind: "error" };
  setDownloadDisabled();
  renderReleaseInfo();
}

async function loadReleases() {
  try {
    const response = await fetch(RELEASES_URL, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error(`GitHub Releases returned HTTP ${response.status}`);

    const releases = await response.json();
    if (!Array.isArray(releases)) throw new Error("GitHub Releases response was not a list");

    const publicReleases = releases.filter((release) => !release.draft);
    const totalDownloads = publicReleases.reduce((sum, release) => {
      const assets = Array.isArray(release.assets) ? release.assets : [];
      return sum + assets.reduce((assetSum, asset) => assetSum + (Number(asset.download_count) || 0), 0);
    }, 0);
    const latestRelease = publicReleases.find((release) => !release.prerelease);
    let windowsAsset = null;
    if (latestRelease) {
      const assets = Array.isArray(latestRelease.assets) ? latestRelease.assets : [];
      const asset = assets.find((item) =>
        /\.(exe|msi)$/i.test(item.name) ||
        (/(windows|win64|win-x64|win-x86)/i.test(item.name) && /\.(zip|7z)$/i.test(item.name))
      );
      if (asset) {
        const assetUrl = new URL(asset.browser_download_url);
        if (assetUrl.protocol !== "https:" || assetUrl.hostname !== "github.com") {
          throw new Error("Windows release asset URL was not a GitHub HTTPS URL");
        }
        windowsAsset = { name: asset.name, url: assetUrl.href };
      }
    }
    releaseState = {
      kind: "loaded",
      tag: latestRelease ? latestRelease.tag_name : "",
      count: totalDownloads,
      windowsAsset,
      hasReleases: publicReleases.length > 0
    };
    renderReleaseInfo();
  } catch (error) {
    console.error("Unable to load LinkASD release information:", error);
    renderReleaseError();
  }
}

document.querySelectorAll("[data-demo-mode]").forEach((button) => {
  button.addEventListener("click", () => renderDemoMode(button.dataset.demoMode));
});
document.querySelectorAll("[data-demo-screen]").forEach((button) => {
  button.addEventListener("click", () => renderDemoScreen(button.dataset.demoScreen));
});
document.querySelectorAll("[data-support-button]").forEach((button) => {
  button.addEventListener("click", () => {
    toast.textContent = t("supportToast");
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 3600);
  });
});
downloadButton.addEventListener("click", (event) => {
  if (downloadButton.getAttribute("aria-disabled") === "true") event.preventDefault();
});
document.querySelector("#year").textContent = new Date().getFullYear();
document.addEventListener("site-language-change", (event) => {
  language = event.detail.language === "en" ? "en" : "id";
  renderDemoMode(activeMode);
  renderDemoScreen(document.querySelector("#demoPhoneScreen").dataset.screen || "home");
  renderReleaseInfo();
});

renderDemoMode(activeMode);
renderDemoScreen("home");
renderReleaseInfo();
loadReleases();
