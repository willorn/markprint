import { PagedLoadError } from './errors';

export async function ensurePaged(): Promise<any> {
  const g = window as any;
  if (g.Paged && g.Paged.Previewer) return g.Paged;

  // 尝试 ESM 动态导入
  try {
    const mod: any = await import('pagedjs');
    // 兼容多种导出形态：default、命名导出对象、全局
    const candidate = mod?.default || mod || (window as any).Paged;
    if (candidate && candidate.Previewer) return candidate;
  } catch {
    // ignore; fallback to CDN
  }

  // 回退：外部 CDN（可配合 SRI/nonce 提升安全性）
  const envAny = (import.meta as any).env || {};
  const primary =
    envAny.VITE_PAGEDJS_CDN_PRIMARY ||
    'https://cdn.jsdelivr.net/npm/pagedjs/dist/paged.polyfill.js';
  const fallback =
    envAny.VITE_PAGEDJS_CDN_FALLBACK || 'https://unpkg.com/pagedjs/dist/paged.polyfill.js';
  const sriPrimary = envAny.VITE_PAGEDJS_SRI_PRIMARY || '';
  const sriFallback = envAny.VITE_PAGEDJS_SRI_FALLBACK || '';
  const cspNonce = envAny.VITE_CSP_NONCE || '';
  try {
    await injectScriptOnce(primary, 'cdn-pagedjs-primary', {
      integrity: sriPrimary,
      nonce: cspNonce,
    });
  } catch {
    await injectScriptOnce(fallback, 'cdn-pagedjs-fallback', {
      integrity: sriFallback,
      nonce: cspNonce,
    });
  }
  if (g.Paged && g.Paged.Previewer) return g.Paged;
  throw new PagedLoadError('CDN_LOAD_FAIL', 'Paged.js 加载失败');
}

function injectScriptOnce(
  src: string,
  id: string,
  opts?: { integrity?: string; nonce?: string },
): Promise<void> {
  return new Promise((resolve, reject) => {
    const d = document;
    const existed = d.getElementById(id) as HTMLScriptElement | null;
    if (existed) {
      // 已存在同名脚本：若已加载则直接返回，否则等待一次 load/error
      if ((existed as any)._loaded) {
        resolve();
        return;
      }
      const onDone = () => {
        cleanup();
        resolve();
      };
      const onErr = () => {
        cleanup();
        reject(new Error('script load error: ' + src));
      };
      const cleanup = () => {
        existed.removeEventListener('load', onDone);
        existed.removeEventListener('error', onErr);
      };
      existed.addEventListener('load', onDone);
      existed.addEventListener('error', onErr);
      return;
    }
    const s = d.createElement('script');
    s.id = id;
    s.src = src;
    s.async = true;
    if (opts?.integrity) {
      s.integrity = opts.integrity;
      s.crossOrigin = 'anonymous';
    }
    if (opts?.nonce) s.setAttribute('nonce', opts.nonce);
    (s as any)._loaded = false;
    const timer = window.setTimeout(() => {
      // 超时保护，触发失败以便上层进行回退
      s.remove();
      reject(new Error('script load timeout: ' + src));
    }, 10000);
    s.onload = () => {
      (s as any)._loaded = true;
      window.clearTimeout(timer);
      resolve();
    };
    s.onerror = () => {
      window.clearTimeout(timer);
      s.remove();
      reject(new Error('script load error: ' + src));
    };
    d.head.appendChild(s);
  });
}
