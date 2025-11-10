import type { EditorSettings } from '@/types/editor';

function densityClass(d: EditorSettings['density']): string {
  if (d === 'compact') return 'compact';
  if (d === 'compact-more') return 'compact-more';
  if (d === 'compact-ultra') return 'compact-ultra';
  return '';
}

// HTML 属性与内联样式的安全转义（避免提前闭合或注入）
function escapeHtmlAttr(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildPrintContentHtml(innerHtml: string, settings: EditorSettings): string {
  const cls = densityClass(settings.density);
  const classes = cls ? `print-content ${cls}` : 'print-content';
  const ff = escapeHtmlAttr(String(settings.fontFamily));
  const fs = Number.isFinite(settings.fontSizePt) ? settings.fontSizePt : 12;
  const lh = Number.isFinite(settings.lineHeight) ? settings.lineHeight : 1.6;
  // 使用标准引号而非反斜杠转义，避免 HTML 解析歧义
  return `<div class="${classes}" style="font-family:${ff}; font-size:${fs}pt; line-height:${lh}; color:#111;">${innerHtml}</div>`;
}
