import type { EditorSettings } from '@/types/editor';

const KEY = 'md-print:settings-v1';

export interface PersistData {
  settings: Partial<EditorSettings>;
  content: string;
}

export function save(data: PersistData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {}
}

export function load(): PersistData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (typeof obj !== 'object' || obj === null) return null;
    return {
      settings: (obj.settings ?? {}) as Partial<EditorSettings>,
      content: String(obj.content ?? '')
    };
  } catch {
    return null;
  }
}

