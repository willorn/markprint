import { marked } from 'marked';
import DOMPurify from 'dompurify';

export interface RenderedHtml {
  html: string;
}

export function renderMarkdownOrTxt(input: string, mode: 'md' | 'txt'): RenderedHtml {
  if (!input) return { html: '' };
  if (mode === 'md') {
    const raw = marked.parse(input);
    const safe = DOMPurify.sanitize(String(raw));
    return { html: safe };
  }
  const esc = input.replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] as string,
  );
  return { html: `<pre>${esc}</pre>` };
}
