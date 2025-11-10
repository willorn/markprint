import { onMounted, onUnmounted } from 'vue';
import { useEditorStore } from '@/stores/editor.store';
import { renderMarkdownOrTxt } from '@/services/markdown';
import { renderDocument } from '@/services/renderer';

function ensureHost(): HTMLElement {
  const id = 'paged-host';
  let host = document.getElementById(id) as HTMLElement | null;
  if (!host) {
    host = document.createElement('div');
    host.id = id;
    host.style.position = 'absolute';
    host.style.left = '-99999px';
    host.style.top = '-99999px';
    document.body.appendChild(host);
  }
  return host;
}

export function usePrintHooks() {
  const store = useEditorStore();

  async function ensurePagedBeforePrint() {
    try {
      const host = ensureHost();
      const hasPages = host.querySelector('.pagedjs_page');
      if (hasPages) return;
      const { html } = renderMarkdownOrTxt(store.content, store.settings.inputMode);
      await renderDocument({ html, settings: store.settings, target: host, mode: 'paged' });
    } catch (e) {
      // 静默失败，交由 onPrint 逻辑二次校验
    }
  }

  const onBefore = () => {
    void ensurePagedBeforePrint();
  };
  const onAfter = () => {};

  onMounted(() => {
    window.addEventListener('beforeprint', onBefore);
    window.addEventListener('afterprint', onAfter);
  });
  onUnmounted(() => {
    window.removeEventListener('beforeprint', onBefore);
    window.removeEventListener('afterprint', onAfter);
  });
}
