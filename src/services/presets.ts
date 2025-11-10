import type { EditorSettings } from '@/types/editor';

export type PresetKey = 'normal' | 'compact' | 'compact-more' | 'compact-ultra';

const PRESETS: Record<
  PresetKey,
  Pick<EditorSettings, 'density' | 'fontSizePt' | 'lineHeight' | 'marginMm'>
> = {
  normal: { density: 'normal', fontSizePt: 12, lineHeight: 1.6, marginMm: 12 },
  compact: { density: 'compact', fontSizePt: 12, lineHeight: 1.45, marginMm: 10 },
  'compact-more': { density: 'compact-more', fontSizePt: 11, lineHeight: 1.35, marginMm: 8 },
  'compact-ultra': { density: 'compact-ultra', fontSizePt: 10.5, lineHeight: 1.28, marginMm: 6 },
};

export function getPreset(k: PresetKey) {
  return PRESETS[k];
}
