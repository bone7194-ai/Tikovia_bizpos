import toast from 'react-hot-toast';

const CHUNK_RELOAD_KEY = 'tiko_chunk_reload_ts';
const RELOAD_COOLDOWN_MS = 15000;

export function isChunkLoadError(err) {
  const msg = String(err?.message || err || '');
  const name = String(err?.name || '');
  return (
    name === 'ChunkLoadError' ||
    /Failed to fetch dynamically imported module/i.test(msg) ||
    /Importing a module script failed/i.test(msg) ||
    /error loading dynamically imported module/i.test(msg) ||
    /Unable to preload CSS/i.test(msg) ||
    /Loading chunk [\d\w-]+ failed/i.test(msg)
  );
}

/**
 * Wraps dynamic import() calls so transient network hiccups retry once
 * and stale chunks after a new deploy gracefully reload the page.
 */
export async function importWithRetry(importer) {
  try {
    return await importer();
  } catch (firstErr) {
    if (!isChunkLoadError(firstErr)) {
      throw firstErr;
    }

    await new Promise((resolve) => setTimeout(resolve, 350));
    try {
      return await importer();
    } catch (secondErr) {
      if (isChunkLoadError(secondErr) && typeof window !== 'undefined') {
        try {
          const lastReload = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || 0);
          if (!lastReload || Date.now() - lastReload > RELOAD_COOLDOWN_MS) {
            sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
            toast.loading('Hệ thống vừa cập nhật phiên bản mới, đang tự tải lại trang...', { duration: 4000 });
            setTimeout(() => window.location.reload(), 600);
            return new Promise(() => {});
          }
        } catch {}
      }
      throw secondErr;
    }
  }
}

export const loadExportCSV = () => importWithRetry(() => import('./exportCSV'));
export const loadXlsx = () => importWithRetry(() => import('xlsx'));
export const loadXlsxStyle = () => importWithRetry(() => import('xlsx-js-style'));
