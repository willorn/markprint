import type { EditorSettings } from '@/types/editor';
import { buildPageCss, applyOrUpdateStyle } from './layout';

export interface RenderOptions {
  html: string;
  settings: EditorSettings;
  previewEl: HTMLElement;
}

export interface RenderResult { usedPaged: boolean }

// Render with pagedjs; fallback to flow content on failure/unavailable
export async function renderPreview(opts: RenderOptions): Promise<RenderResult> {
  const { html, settings, previewEl } = opts;
  // Inject page CSS
  applyOrUpdateStyle('paged-style', buildPageCss(settings));

  // Prepare content host
  const host = document.createElement('div');
  host.innerHTML = `<div id="content" class="print-content" style="font-family:${settings.fontFamily}; font-size:${settings.fontSizePt}pt; line-height:${settings.lineHeight}; color:#111">${html}</div>`;
  const content = host.firstElementChild as HTMLElement;

  // Clear preview
  previewEl.innerHTML = '';

  // Try pagedjs
  try {
    let Paged: any = (window as any).Paged;
    if (!Paged) {
      // dynamic import to ensure browser env
      await import('pagedjs');
      Paged = (window as any).Paged;
    }
    if (Paged && Paged.Previewer) {
      const previewer = new Paged.Previewer();
      await previewer.preview(content, [], previewEl);
      return { usedPaged: true };
    }
  } catch (e) {
    console.warn('Paged.js render failed, fallback to flow content', e);
  }

  // Fallback: show flow content
  previewEl.appendChild(content);
  return { usedPaged: false };
}
