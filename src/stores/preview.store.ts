import { defineStore } from 'pinia';

export interface PreviewState {
  usedPaged: boolean;
  pageCount: number;
}

export const usePreviewStore = defineStore('preview', {
  state: (): PreviewState => ({
    usedPaged: false,
    pageCount: 0,
  }),
  getters: {
    canPrint: (s) => s.usedPaged && s.pageCount > 0,
  },
  actions: {
    setStatus(usedPaged: boolean, pageCount: number) {
      this.usedPaged = usedPaged;
      this.pageCount = pageCount;
    },
    reset() {
      this.usedPaged = false;
      this.pageCount = 0;
    },
  },
});
