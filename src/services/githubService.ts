import { ReleaseInfo } from '../types/soldev';

interface GitHubAsset {
  name: string;
  browser_download_url: string;
  download_count: number;
  size: number;
}

interface GitHubRelease {
  tag_name: string;
  html_url: string;
  published_at: string;
  assets: GitHubAsset[];
}

interface GitHubRepoMeta {
  stargazers_count: number;
  pushed_at: string;
}

const CACHE_PREFIX = 'aizz_gh_cache_v1_';
const CACHE_TTL_MS = 10 * 60 * 1000;

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

function pickBestWindowsAsset(assets: GitHubAsset[]): GitHubAsset | null {
  if (!assets || assets.length === 0) return null;
  const priorityExt = ['.exe', '.msi', '.zip', '.7z'];
  for (const ext of priorityExt) {
    const match = assets.find((a) => a.name.toLowerCase().endsWith(ext));
    if (match) return match;
  }
  return assets[0];
}

export async function fetchRepoReleaseInfo(repoSlug: string): Promise<ReleaseInfo> {
  const cacheKey = `${CACHE_PREFIX}${repoSlug}`;
  try {
    const cachedRaw = sessionStorage.getItem(cacheKey);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw) as { timestamp: number; data: ReleaseInfo };
      if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
        return cached.data;
      }
    }
  } catch {
    // Ignore storage read errors
  }

  try {
    const [releasesRes, repoRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${repoSlug}/releases?per_page=20`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(`https://api.github.com/repos/${repoSlug}`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
    ]);

    if (!releasesRes.ok) {
      throw new Error(`GitHub releases HTTP ${releasesRes.status}`);
    }

    const releases = (await releasesRes.json()) as GitHubRelease[];
    const repoMeta = repoRes.ok ? ((await repoRes.json()) as GitHubRepoMeta) : null;

    if (!Array.isArray(releases) || releases.length === 0) {
      const noReleaseData: ReleaseInfo = {
        status: 'no-release',
        latestTag: null,
        releaseUrl: `https://github.com/${repoSlug}/releases`,
        assetName: null,
        assetDownloadUrl: null,
        assetSizeLabel: null,
        totalDownloads: 0,
        stars: repoMeta?.stargazers_count ?? null,
        updatedAt: repoMeta?.pushed_at ?? null,
      };
      try {
        sessionStorage.setItem(
          cacheKey,
          JSON.stringify({ timestamp: Date.now(), data: noReleaseData })
        );
      } catch {
        // Ignore storage write errors
      }
      return noReleaseData;
    }

    const latest = releases[0];
    const totalDownloads = releases.reduce((acc, rel) => {
      const relCount = (rel.assets || []).reduce((sum, a) => sum + (a.download_count || 0), 0);
      return acc + relCount;
    }, 0);

    const bestAsset = pickBestWindowsAsset(latest.assets || []);

    const readyData: ReleaseInfo = {
      status: 'ready',
      latestTag: latest.tag_name,
      releaseUrl: latest.html_url,
      assetName: bestAsset?.name ?? null,
      assetDownloadUrl: bestAsset?.browser_download_url ?? latest.html_url,
      assetSizeLabel: bestAsset ? formatBytes(bestAsset.size) : null,
      totalDownloads,
      stars: repoMeta?.stargazers_count ?? null,
      updatedAt: latest.published_at || repoMeta?.pushed_at || null,
    };

    try {
      sessionStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), data: readyData }));
    } catch {
      // Ignore storage write errors
    }

    return readyData;
  } catch {
    return {
      status: 'error',
      latestTag: null,
      releaseUrl: `https://github.com/${repoSlug}/releases`,
      assetName: null,
      assetDownloadUrl: null,
      assetSizeLabel: null,
      totalDownloads: 0,
      stars: null,
      updatedAt: null,
    };
  }
}
