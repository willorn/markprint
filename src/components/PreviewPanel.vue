<template>
  <div class="preview-panel">
    <div class="toolbar">
      <span v-if="loading">正在渲染…</span>
      <span v-else-if="usedPaged === false" class="warn">已回退为流式内容</span>
      <span v-else class="ok">分页预览</span>
    </div>
    <div v-if="empty" class="empty">请在左侧输入 Markdown 或 TXT 内容</div>
    <div v-else ref="previewRef" class="preview"></div>
  </div>
  
</template>

<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue';
import { useEditorStore } from '@/stores/editor.store';
import { renderMarkdownOrTxt } from '@/services/markdown';
import { renderPreview } from '@/services/render';

const store = useEditorStore();
const previewRef = ref<HTMLDivElement | null>(null);
const loading = ref(false);
const usedPaged = ref<boolean | null>(null);
const empty = computed(() => !store.content || store.content.trim().length === 0);

async function doRender() {
  if (!previewRef.value) return;
  if (empty.value) {
    usedPaged.value = null;
    loading.value = false;
    previewRef.value.innerHTML = '';
    return;
  }
  loading.value = true;
  const { html } = renderMarkdownOrTxt(store.content, store.settings.inputMode);
  const res = await renderPreview({ html, settings: store.settings, previewEl: previewRef.value });
  usedPaged.value = res.usedPaged;
  loading.value = false;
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
.toolbar{ font-size: 12px; color:#6b7280; margin-bottom: 6px; }
.warn{ color:#b45309; }
.ok{ color:#059669; }
.empty{ color:#6b7280; font-size:14px; padding: 16px; background:#f9fafb; border:1px dashed #e5e7eb; border-radius:8px; }
.preview{ min-height: 300px; padding: 0; background: #fff; border-radius: 0; border:none; }
/* 去除 Paged.js 预览容器默认间距与投影 */
:deep(.pagedjs_pages){ padding:0 !important; margin:0 !important; }
:deep(.pagedjs_page){ margin:0 !important; box-shadow:none !important; }
@media print{
  /* Ensure only paged content prints, without container padding/border */
  .toolbar, .empty { display:none !important; }
  .preview{ padding:0 !important; border:none !important; }
}
</style>
