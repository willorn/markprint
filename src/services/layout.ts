import type { EditorSettings, PaperSize } from '@/types/editor';

const PAPER_MM: Record<PaperSize, { wmm: number; hmm: number }> = {
  A4: { wmm: 210, hmm: 297 },
  Letter: { wmm: 216, hmm: 279 },
};

export function resolvePageSizeMm(settings: EditorSettings): { wmm: number; hmm: number } {
  const p = PAPER_MM[settings.paperSize] || PAPER_MM.A4;
  const orient = settings.orientation;
  const wmm = orient === 'landscape' ? p.hmm : p.wmm;
  const hmm = orient === 'landscape' ? p.wmm : p.hmm;
  return { wmm, hmm };
}

export function buildPageCss(settings: EditorSettings): string {
  const { wmm, hmm } = resolvePageSizeMm(settings);
  const margin = Math.max(5, settings.marginMm);
  let boxes = '';
  if (settings.pageNumbering !== 'none') {
    const num = 'counter(page) " / " counter(pages)';
    if (settings.pageNumbering === 'bottom-left') boxes += `@bottom-left{content:${num};}`;
    else if (settings.pageNumbering === 'bottom-right') boxes += `@bottom-right{content:${num};}`;
    else boxes += `@bottom-center{content:${num};}`;
  }
  return `@page{size:${wmm}mm ${hmm}mm;margin:${margin}mm;${boxes}}
.pagedjs_page{width:${wmm}mm;height:${hmm}mm}`;
}

export function applyOrUpdateStyle(id: string, css: string): HTMLStyleElement {
  let el = document.getElementById(id) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = css;
  return el;
}
