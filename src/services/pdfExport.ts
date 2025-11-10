import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { EditorSettings } from '@/types/editor';
import { renderDocument } from './renderer';
import { resolvePageSizeMm } from './layout';
import { ensurePagedHost } from './pagedHost';

export interface PdfExportOptions {
  html: string;
  settings: EditorSettings;
  filePrefix?: string;
}

const DEFAULT_PREFIX = 'xxxx';

function formatTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `${date}${time}`;
}

function sanitizePrefix(prefix?: string): string {
  if (!prefix) return DEFAULT_PREFIX;
  const trimmed = prefix.trim().replace(/[\s\\/:"*?<>|]+/g, '-');
  return trimmed || DEFAULT_PREFIX;
}

export function buildPdfFileName(prefix?: string): string {
  return `${sanitizePrefix(prefix)}_${formatTimestamp()}.pdf`;
}

function createSnapshotSandbox(): HTMLDivElement {
  const box = document.createElement('div');
  box.style.position = 'absolute';
  box.style.left = '-99999px';
  box.style.top = '0';
  box.style.width = 'auto';
  box.style.height = 'auto';
  box.style.pointerEvents = 'none';
  box.style.zIndex = '-1';
  document.body.appendChild(box);
  return box;
}

function clonePageForExport(page: HTMLElement): HTMLElement {
  const clone = page.cloneNode(true) as HTMLElement;
  clone.style.margin = '0';
  clone.style.boxShadow = 'none';
  clone.style.transform = 'scale(1)';
  clone.style.transformOrigin = 'top left';
  return clone;
}

async function ensurePagedPages(
  html: string,
  settings: EditorSettings,
): Promise<{ host: HTMLElement; pages: HTMLElement[] }> {
  const host = ensurePagedHost();
  let pages = Array.from(host.querySelectorAll('.pagedjs_page')) as HTMLElement[];
  if (!pages.length) {
    const res = await renderDocument({ html, settings, target: host, mode: 'paged' });
    pages = res.pages;
  }
  return { host, pages };
}

async function capturePage(page: HTMLElement): Promise<HTMLCanvasElement> {
  return html2canvas(page, {
    backgroundColor: '#ffffff',
    scale: 2,
    useCORS: true,
  });
}

export async function exportPdfDirect(opts: PdfExportOptions): Promise<void> {
  const { pages } = await ensurePagedPages(opts.html, opts.settings);
  if (!pages.length) {
    throw new Error('分页失败，无法导出 PDF');
  }
  const sandbox = createSnapshotSandbox();
  try {
    const pageSize = resolvePageSizeMm(opts.settings);
    const jsPdf = new jsPDF({
      orientation: opts.settings.orientation,
      unit: 'mm',
      format: [pageSize.wmm, pageSize.hmm],
      compress: true,
      hotfixes: ['px_scaling'],
    });
    for (let i = 0; i < pages.length; i += 1) {
      sandbox.innerHTML = '';
      const clone = clonePageForExport(pages[i]);
      sandbox.appendChild(clone);
      const canvas = await capturePage(clone);
      const img = canvas.toDataURL('image/png', 1);
      if (i > 0) {
        jsPdf.addPage([pageSize.wmm, pageSize.hmm], opts.settings.orientation);
      }
      jsPdf.addImage(img, 'PNG', 0, 0, pageSize.wmm, pageSize.hmm);
    }
    jsPdf.save(buildPdfFileName(opts.filePrefix));
  } finally {
    sandbox.remove();
  }
}
