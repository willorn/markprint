import { watch } from 'vue';
import { useEditorStore } from '@/stores/editor.store';
import { load as loadPersist, save as savePersist } from '@/services/persist';

export function usePersist() {
  const store = useEditorStore();

  // load on start
  const snapshot = loadPersist();
  if (snapshot) {
    store.load(snapshot.settings || {}, snapshot.content || '');
  }

  // debounced save
  let t: number | undefined;
  const triggerSave = () => {
    if (t) window.clearTimeout(t);
    t = window.setTimeout(() => {
      savePersist({ settings: store.settings, content: store.content });
    }, 300);
  };

  watch(
    () => [store.settings, store.content],
    triggerSave,
    { deep: true }
  );
}

