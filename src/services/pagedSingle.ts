import type { EditorSettings } from '@/types/editor';
import { renderDocument } from './renderer';
import { ensurePagedHost } from './pagedHost';

export interface PagedResult {
  pages: HTMLElement[];
}

export async function renderPagedHtml(
  html: string,
  settings: EditorSettings,
): Promise<PagedResult> {
  const host = ensurePagedHost();
  const res = await renderDocument({ html, settings, target: host, mode: 'paged' });
  return { pages: res.pages };
}

// 不再额外增加内容内边距，保证与 @page margin 一致
