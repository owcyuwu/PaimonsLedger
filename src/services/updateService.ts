/**
 * Paimon's Ledger App Update Service
 * Checks GitHub Releases for updates, parses platform binaries,
 * and provides one-click tailored download targets for Windows, Android, and Web.
 */

// Both come from the build (see vite.config.ts): the version from package.json, and the
// GitHub repo this build was published from, so releases are found on any account.
export const CURRENT_VERSION: string = __APP_VERSION__;
export const UPDATE_REPO: string = __UPDATE_REPO__;

/** Public Releases page for this build's repo, or null when update checks are off */
export const RELEASES_URL: string | null = UPDATE_REPO ? `https://github.com/${UPDATE_REPO}/releases` : null;

export interface ReleaseAsset {
  id: number;
  name: string;
  browser_download_url: string;
  size: number;
  content_type: string;
  download_count: number;
}

export interface ReleaseInfo {
  tagName: string;
  version: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  body: string;
  assets: ReleaseAsset[];
}

export type PlatformType = 'windows' | 'android' | 'web';

export interface TargetAsset {
  type: 'windows-installer' | 'windows-portable' | 'android-apk' | 'web';
  label: string;
  name: string;
  downloadUrl: string;
  sizeFormatted: string;
  sizeBytes: number;
  isRecommended: boolean;
}

export interface UpdateCheckResult {
  hasUpdate: boolean;
  currentVersion: string;
  latestVersion: string;
  release: ReleaseInfo | null;
  targetAsset: TargetAsset | null;
  allAssets: TargetAsset[];
  lastChecked: string;
  error?: string;
  platform: PlatformType;
}

/**
 * Returns the current platform: 'windows', 'android', or 'web'
 */
export function detectPlatform(): PlatformType {
  if (typeof window === 'undefined') return 'web';
  if ((window as any).electronAPI?.isElectron) return 'windows';
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/windows/i.test(ua)) return 'windows';
  return 'web';
}

/**
 * Formats bytes into a human-readable string (MB / KB)
 */
export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes >= 1048576) {
    return `${(bytes / 1048576).toFixed(1)} MB`;
  }
  return `${(bytes / 1024).toFixed(0)} KB`;
}

/**
 * Compares two semantic version strings (e.g. "v1.2.4" vs "v1.2.5").
 * Returns:
 *   -1 if v1 < v2  (v2 is newer)
 *    0 if v1 === v2
 *    1 if v1 > v2  (v1 is newer)
 */
export function compareSemver(v1: string, v2: string): number {
  const parse = (v: string) =>
    v
      .replace(/^v/i, '')
      .split('-')[0]
      .split('.')
      .map((part) => parseInt(part, 10) || 0);

  const parts1 = parse(v1);
  const parts2 = parse(v2);
  const maxLen = Math.max(parts1.length, parts2.length, 3);

  for (let i = 0; i < maxLen; i++) {
    const a = parts1[i] ?? 0;
    const b = parts2[i] ?? 0;
    if (a < b) return -1;
    if (a > b) return 1;
  }
  return 0;
}

/**
 * Categorizes GitHub release assets into platform targets
 */
export function categorizeAssets(assets: ReleaseAsset[], platform: PlatformType): {
  targetAsset: TargetAsset | null;
  allAssets: TargetAsset[];
} {
  const result: TargetAsset[] = [];

  for (const asset of assets) {
    const lowerName = asset.name.toLowerCase();

    if (lowerName.endsWith('.exe')) {
      if (lowerName.includes('portable')) {
        result.push({
          type: 'windows-portable',
          label: 'Windows 64-bit Portable',
          name: asset.name,
          downloadUrl: asset.browser_download_url,
          sizeFormatted: formatBytes(asset.size),
          sizeBytes: asset.size,
          isRecommended: platform === 'windows' && false,
        });
      } else {
        result.push({
          type: 'windows-installer',
          label: 'Windows Setup Installer (.exe)',
          name: asset.name,
          downloadUrl: asset.browser_download_url,
          sizeFormatted: formatBytes(asset.size),
          sizeBytes: asset.size,
          isRecommended: platform === 'windows',
        });
      }
    } else if (lowerName.endsWith('.apk')) {
      result.push({
        type: 'android-apk',
        label: 'Android Mobile Standalone (.apk)',
        name: asset.name,
        downloadUrl: asset.browser_download_url,
        sizeFormatted: formatBytes(asset.size),
        sizeBytes: asset.size,
        isRecommended: platform === 'android',
      });
    }
  }

  // Determine top recommended asset based on current platform
  let topTarget: TargetAsset | null = null;
  if (platform === 'windows') {
    topTarget =
      result.find((a) => a.type === 'windows-installer') ||
      result.find((a) => a.type === 'windows-portable') ||
      result[0] ||
      null;
  } else if (platform === 'android') {
    topTarget = result.find((a) => a.type === 'android-apk') || result[0] || null;
  } else {
    topTarget = result.find((a) => a.type === 'windows-installer') || result[0] || null;
  }

  return {
    targetAsset: topTarget,
    allAssets: result,
  };
}

/**
 * Checks for updates from GitHub Releases
 * @param force If true, ignores 24-hour cache cooldown and queries GitHub directly
 */
export async function checkForUpdates(force: boolean = false): Promise<UpdateCheckResult> {
  const platform = detectPlatform();
  const repo = UPDATE_REPO;
  const now = new Date().toISOString();

  // Check cached result if not forced
  if (!force) {
    try {
      const cachedTimeStr = localStorage.getItem('genshin_last_update_check_time');
      const cachedResultStr = localStorage.getItem('genshin_update_cache');

      if (cachedTimeStr && cachedResultStr) {
        const elapsedMs = Date.now() - new Date(cachedTimeStr).getTime();
        // 24 hour cache cooldown (86400000 ms)
        if (elapsedMs < 24 * 60 * 60 * 1000) {
          const cached = JSON.parse(cachedResultStr) as UpdateCheckResult;
          return {
            ...cached,
            platform,
            // Re-evaluate hasUpdate in case current version changed
            hasUpdate: compareSemver(CURRENT_VERSION, cached.latestVersion) < 0,
          };
        }
      }
    } catch (e) {
      // Ignore cache parse errors
    }
  }

  try {
    if (!repo) {
      throw new Error('Update checks are not available in this build.');
    }

    let response: Response;
    try {
      response = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        headers: {
          Accept: 'application/vnd.github.v3+json',
        },
      });
    } catch {
      throw new Error("Couldn't reach GitHub. Check your internet connection and try again.");
    }

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('No releases have been published yet. Check back soon!');
      }
      if (response.status === 403 || response.status === 429) {
        throw new Error('Too many update checks right now. Please try again in a little while.');
      }
      throw new Error(`The update check didn't go through (error ${response.status}). Please try again later.`);
    }

    const data = await response.json();
    const rawTag: string = data.tag_name || '';
    const cleanVersion = rawTag.replace(/^v/i, '');

    const releaseInfo: ReleaseInfo = {
      tagName: rawTag,
      version: cleanVersion,
      name: data.name || rawTag,
      publishedAt: data.published_at || now,
      htmlUrl: data.html_url || RELEASES_URL || '',
      body: data.body || '',
      assets: Array.isArray(data.assets)
        ? data.assets.map((a: any) => ({
            id: a.id,
            name: a.name,
            browser_download_url: a.browser_download_url,
            size: a.size,
            content_type: a.content_type,
            download_count: a.download_count || 0,
          }))
        : [],
    };

    const hasUpdate = compareSemver(CURRENT_VERSION, cleanVersion) < 0;
    const { targetAsset, allAssets } = categorizeAssets(releaseInfo.assets, platform);

    const checkResult: UpdateCheckResult = {
      hasUpdate,
      currentVersion: CURRENT_VERSION,
      latestVersion: cleanVersion,
      release: releaseInfo,
      targetAsset,
      allAssets,
      lastChecked: now,
      platform,
    };

    // Cache the successful result
    try {
      localStorage.setItem('genshin_last_update_check_time', now);
      localStorage.setItem('genshin_update_cache', JSON.stringify(checkResult));
    } catch (e) {}

    return checkResult;
  } catch (err: any) {
    const fallbackResult: UpdateCheckResult = {
      hasUpdate: false,
      currentVersion: CURRENT_VERSION,
      latestVersion: CURRENT_VERSION,
      release: null,
      targetAsset: null,
      allAssets: [],
      lastChecked: now,
      error: err.message || "Couldn't check for updates. Please try again later.",
      platform,
    };
    return fallbackResult;
  }
}
