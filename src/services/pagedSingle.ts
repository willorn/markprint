import type { EditorSettings } from '@/types/editor';
import { renderDocument } from './renderer';

export interface PagedResult {
  pages: HTMLElement[];
}

const HOST_ID = 'paged-host';

function ensureHost(): HTMLElement {
  let host = document.getElementById(HOST_ID) as HTMLElement | null;
  if (!host) {
    host = document.createElement('div');
    host.id = HOST_ID;
    host.className = 'paged-host';
    host.style.position = 'absolute';
    host.style.left = '-99999px';
    host.style.top = '-99999px';
    document.body.appendChild(host);
  }
  return host;
}

export async function renderPagedHtml(
  html: string,
  settings: EditorSettings,
): Promise<PagedResult> {
  const host = ensureHost();
  const res = await renderDocument({ html, settings, target: host, mode: 'paged' });
  return { pages: res.pages };
}

// 不再额外增加内容内边距，保证与 @page margin 一致
