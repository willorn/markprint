export type InputMode = 'md' | 'txt';
export type PaperSize = 'A4' | 'Letter';
export type Orientation = 'portrait' | 'landscape';
export type PageNumbering = 'none' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export interface EditorSettings {
  inputMode: InputMode;
  paperSize: PaperSize;
  orientation: Orientation;
  marginMm: number; // uniform margin
  fontFamily: string;
  fontSizePt: number;
  lineHeight: number;
  pageNumbering: PageNumbering;
}

export interface EditorState {
  content: string;
  settings: EditorSettings;
}

