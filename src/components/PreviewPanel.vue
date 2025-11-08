<template>
  <div class="preview-panel">
    <div ref="previewRef" class="preview"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useEditorStore } from '@/stores/editor.store';
import { renderMarkdownOrTxt } from '@/services/markdown';
import { renderPreview } from '@/services/render';

const store = useEditorStore();
const previewRef = ref<HTMLDivElement | null>(null);

async function doRender() {
  if (!previewRef.value) return;
  const { html } = renderMarkdownOrTxt(store.content, store.settings.inputMode);
  await renderPreview({ html, settings: store.settings, previewEl: previewRef.value });
}

onMounted(() => {
  doRender();
});

let t: number | undefined;
watch(
  () => [store.content, store.settings],
  () => {
    if (t) window.clearTimeout(t);
    t = window.setTimeout(doRender, 250);
  },
  { deep: true }
);
</script>

<style scoped>
.preview{ min-height: 300px; padding: 8px; background: #fff; border-radius: 6px; }
</style>

