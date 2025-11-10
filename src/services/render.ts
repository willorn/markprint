import type { EditorSettings } from '@/types/editor';
import { renderDocument } from './renderer';

export interface RenderOptions {
  html: string;
  settings: EditorSettings;
  previewEl: HTMLElement;
}
export interface RenderResult {
  usedPaged: boolean;
  pages: HTMLElement[];
}

// 使用 pagedjs 进行分页；失败则回退为流式内容
export async function renderPreview(opts: RenderOptions): Promise<RenderResult> {
  const { html, settings, previewEl } = opts;
  const res = await renderDocument({ html, settings, target: previewEl, mode: 'auto' });
  return res;
}
