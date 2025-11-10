import { describe, it, expect } from 'vitest';
import { buildPageCss } from '@/services/layout';

const base = {
  inputMode: 'md',
  paperSize: 'A4',
  orientation: 'portrait',
  marginMm: 15,
  fontFamily: 'system-ui',
  fontSizePt: 12,
  lineHeight: 1.6,
  pageNumbering: 'bottom-center',
  density: 'compact',
} as const;

describe('layout service', () => {
  it('generates @page with A4 portrait and margins', () => {
    const css = buildPageCss({ ...base });
    expect(css).toContain('@page');
    expect(css).toContain('size:210mm 297mm');
    expect(css).toContain('margin:15mm');
  });

  it('supports Letter landscape and bottom-right page numbering', () => {
    const css = buildPageCss({
      ...base,
      paperSize: 'Letter',
      orientation: 'landscape',
      pageNumbering: 'bottom-right',
    });
    expect(css).toContain('size:279mm 216mm');
    expect(css).toContain('@bottom-right');
  });

  it('min margin safeguard', () => {
    const css = buildPageCss({ ...base, marginMm: 0 });
    expect(css).toContain('margin:5mm');
  });
});
