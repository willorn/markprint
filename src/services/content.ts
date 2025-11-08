import type { EditorSettings } from '@/types/editor'

function densityClass (d: EditorSettings['density']): string {
  if (d === 'compact') return 'compact'
  if (d === 'compact-more') return 'compact-more'
  if (d === 'compact-ultra') return 'compact-ultra'
  return ''
}

export function buildPrintContentHtml (innerHtml: string, settings: EditorSettings): string {
  const cls = densityClass(settings.density)
  const classes = cls ? `print-content ${cls}` : 'print-content'
  const ff = settings.fontFamily
  const fs = settings.fontSizePt
  const lh = settings.lineHeight
  return `<div class=\"${classes}\" style=\"font-family:${ff}; font-size:${fs}pt; line-height:${lh}; color:#111;\">${innerHtml}</div>`
}

