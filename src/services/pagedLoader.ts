import { PagedLoadError } from './errors'

export async function ensurePaged (): Promise<any> {
  const g = window as any
  if (g.Paged && g.Paged.Previewer) return g.Paged

  // 尝试 ESM 动态导入
  try {
    const mod: any = await import('pagedjs')
    // 兼容多种导出形态：default、命名导出对象、全局
    const candidate = mod?.default || mod || (window as any).Paged
    if (candidate && candidate.Previewer) return candidate
  } catch {
    // ignore; fallback to CDN
  }

  // 回退：外部 CDN（MVP 保障）
  const primary = (import.meta as any).env?.VITE_PAGEDJS_CDN_PRIMARY || 'https://cdn.jsdelivr.net/npm/pagedjs/dist/paged.polyfill.js'
  const fallback = (import.meta as any).env?.VITE_PAGEDJS_CDN_FALLBACK || 'https://unpkg.com/pagedjs/dist/paged.polyfill.js'
  try {
    await injectScriptOnce(primary, 'cdn-pagedjs-primary')
  } catch {
    await injectScriptOnce(fallback, 'cdn-pagedjs-fallback')
  }
  if (g.Paged && g.Paged.Previewer) return g.Paged
  throw new PagedLoadError('CDN_LOAD_FAIL', 'Paged.js 加载失败')
}

function injectScriptOnce (src: string, id: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const d = document
    const existed = d.getElementById(id) as HTMLScriptElement | null
    if (existed) {
      // 已存在同名脚本：若已加载则直接返回，否则等待一次 load/error
      if ((existed as any)._loaded) { resolve(); return }
      const onDone = () => { cleanup(); resolve() }
      const onErr = () => { cleanup(); reject(new Error('script load error: ' + src)) }
      const cleanup = () => {
        existed.removeEventListener('load', onDone)
        existed.removeEventListener('error', onErr)
      }
      existed.addEventListener('load', onDone)
      existed.addEventListener('error', onErr)
      return
    }
    const s = d.createElement('script')
    s.id = id
    s.src = src
    s.async = true
    ;(s as any)._loaded = false
    const timer = window.setTimeout(() => {
      // 超时保护，触发失败以便上层进行回退
      s.remove()
      reject(new Error('script load timeout: ' + src))
    }, 10000)
    s.onload = () => { ;(s as any)._loaded = true; window.clearTimeout(timer); resolve() }
    s.onerror = () => { window.clearTimeout(timer); s.remove(); reject(new Error('script load error: ' + src)) }
    d.head.appendChild(s)
  })
}
