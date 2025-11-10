import type { EditorSettings } from '@/types/editor';
import { buildPageCss, applyOrUpdateStyle } from './layout';
import { ensurePaged } from './pagedLoader';
import { buildPrintContentHtml } from './content';

export interface RenderResult {
  usedPaged: boolean;
  pages: HTMLElement[];
}

export interface RenderOptions {
  html: string;
  settings: EditorSettings;
  target: HTMLElement;
  mode?: 'auto' | 'paged' | 'flow';
}

function buildContentNode(html: string, settings: EditorSettings): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = buildPrintContentHtml(html, settings);
  return host.firstElementChild as HTMLElement;
}

async function renderWithPaged(content: HTMLElement, target: HTMLElement): Promise<HTMLElement[]> {
  const Paged = await ensurePaged();
  const previewer = new Paged.Previewer();
  await previewer.preview(content, [], target);
  const pages = Array.from(target.querySelectorAll('.pagedjs_page')) as HTMLElement[];
  return pages;
}

// 统一渲染入口：注入 @page 样式，优先使用 Paged.js，失败回退为流式
export async function renderDocument(opts: RenderOptions): Promise<RenderResult> {
  const { html, settings, target } = opts;
  const mode = opts.mode || 'auto';

  // 注入分页样式
  applyOrUpdateStyle('paged-style', buildPageCss(settings));

  // 清空目标
  target.innerHTML = '';

  if (mode === 'flow') {
    const node = buildContentNode(html, settings);
    target.appendChild(node);
    return { usedPaged: false, pages: [] };
  }

  const content = buildContentNode(html, settings);
  try {
    const pages = await renderWithPaged(content, target);
    return { usedPaged: true, pages };
  } catch (e) {
    if (mode === 'paged') throw e;
    // 回退：流式内容
    target.innerHTML = '';
    target.appendChild(content);
    return { usedPaged: false, pages: [] };
  }
}
