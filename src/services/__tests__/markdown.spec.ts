import { describe, it, expect } from 'vitest';
import { renderMarkdownOrTxt } from '@/services/markdown';

describe('markdown service', () => {
  it('renders markdown to safe html', () => {
    const { html } = renderMarkdownOrTxt('# Title\n\n<script>alert(1)</script>', 'md');
    expect(html).toContain('<h1');
    expect(html).not.toContain('<script>');
  });

  it('renders txt as pre escaped', () => {
    const { html } = renderMarkdownOrTxt('<b>x</b>', 'txt');
    expect(html).toContain('&lt;b&gt;x&lt;/b&gt;');
    expect(html.startsWith('<pre>')).toBe(true);
  });
});

