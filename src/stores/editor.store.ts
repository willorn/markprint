import { defineStore } from 'pinia';
import type { EditorState, EditorSettings, InputMode, PageNumbering, PaperSize, Orientation } from '@/types/editor';

const defaultSettings: EditorSettings = {
  inputMode: 'md',
  paperSize: 'A4',
  orientation: 'portrait',
  marginMm: 15,
  fontFamily: "-apple-system, 'PingFang SC', 'Microsoft YaHei', system-ui",
  fontSizePt: 12,
  lineHeight: 1.6,
  pageNumbering: 'bottom-center'
};

export const useEditorStore = defineStore('editor', {
  state: (): EditorState => ({
    content: '',
    settings: { ...defaultSettings }
  }),
  actions: {
    setContent(v: string) {
      this.content = v;
    },
    setSetting<K extends keyof EditorSettings>(key: K, value: EditorSettings[K]) {
      this.settings[key] = value as any;
    },
    load(settings?: Partial<EditorSettings>, content?: string) {
      this.settings = { ...defaultSettings, ...(settings || {}) };
      if (typeof content === 'string') this.content = content;
    }
  }
});

