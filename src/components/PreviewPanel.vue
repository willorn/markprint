<template>
  <div class="preview-panel">
    <div class="toolbar">
      <span v-if="loading">正在渲染…</span>
      <template v-else>
        <span v-if="usedPaged" class="ok">分页预览</span>
        <div v-if="usedPaged && pageCount > 0" class="pager">
          <button class="pg-btn" :disabled="pageIndex <= 1" @click="prevPage">‹</button>
          <input
            v-model.number="pageIndex"
            class="pg-input"
            type="number"
            :min="1"
            :max="pageCount"
            @change="applyPageVisibility"
          />
          <span class="pg-sep">/ {{ pageCount }}</span>
          <button class="pg-btn" :disabled="pageIndex >= pageCount" @click="nextPage">›</button>
        </div>
      </template>
    </div>
    <div v-if="empty" class="empty">请在左侧输入 Markdown 或 TXT 内容</div>
    <div v-else ref="previewRef" class="preview"></div>
    <div v-if="!empty" class="status">
      <template v-if="usedPaged"> 预览完成 · 共 {{ pageCount }} 页 </template>
      <template v-else> 预览完成 </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch, computed } from 'vue';
import { useEditorStore } from '@/stores/editor.store';
import { usePreviewStore } from '@/stores/preview.store';
import { renderMarkdownOrTxt } from '@/services/markdown';
import { renderPreview } from '@/services/render';

const store = useEditorStore();
const previewStore = usePreviewStore();
const previewRef = ref<HTMLDivElement | null>(null);
const loading = ref(false);
const usedPaged = ref<boolean | null>(null);
const empty = computed(() => !store.content || store.content.trim().length === 0);
const pageCount = ref(0);
const pageIndex = ref(1);
let pageNodes: HTMLElement[] = [];

async function doRender() {
  if (!previewRef.value) return;
  if (empty.value) {
    usedPaged.value = null;
    loading.value = false;
    previewRef.value.innerHTML = '';
    previewStore.reset();
    return;
  }
  loading.value = true;
  const { html } = renderMarkdownOrTxt(store.content, store.settings.inputMode);
  const res = await renderPreview({ html, settings: store.settings, previewEl: previewRef.value });
  usedPaged.value = res.usedPaged;
  if (res.usedPaged) {
    pageNodes = res.pages;
    pageCount.value = pageNodes.length;
    previewStore.setStatus(true, pageCount.value);
    if (pageIndex.value > pageCount.value) pageIndex.value = pageCount.value || 1;
    applyPageVisibility();
  } else {
    pageNodes = [];
    pageCount.value = 0;
    pageIndex.value = 1;
    previewStore.setStatus(false, 0);
  }
  loading.value = false;
}

function applyPageVisibility() {
  if (!usedPaged.value) return;
  const idx = Math.min(Math.max(pageIndex.value, 1), pageCount.value) - 1;
  for (let i = 0; i < pageNodes.length; i++) {
    const el = pageNodes[i];
    el.style.display = i === idx ? 'block' : 'none';
  }
}

function prevPage() {
  if (pageIndex.value > 1) {
    pageIndex.value--;
    applyPageVisibility();
  }
}
function nextPage() {
  if (pageIndex.value < pageCount.value) {
    pageIndex.value++;
    applyPageVisibility();
  }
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
  { deep: true },
);
</script>

<style scoped>
.toolbar {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 6px;
}
.ok {
  color: #059669;
}
.pager {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: 8px;
}
.pg-btn {
  padding: 3px 8px;
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 6px;
  cursor: pointer;
}
.pg-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.pg-input {
  width: 64px;
  padding: 3px 6px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
}
.empty {
  color: #6b7280;
  font-size: 14px;
  padding: 16px;
  background: #f9fafb;
  border: 1px dashed #e5e7eb;
  border-radius: 8px;
}
.preview {
  min-height: 100%;
  padding: 0;
  background: #fff;
  border-radius: 0;
  border: none;
}
/* 去除 Paged.js 预览容器默认间距与投影 */
:deep(.pagedjs_pages) {
  padding: 0 !important;
  margin: 0 !important;
  display: flex;
  flex-direction: column;
  align-items: center;
}
:deep(.pagedjs_page) {
  margin: 0 !important;
  box-shadow: none !important;
}
.status {
  position: sticky;
  bottom: 0;
  background: #fff;
  border-top: 1px solid #e5e7eb;
  color: #6b7280;
  font-size: 12px;
  padding: 6px 8px;
}
@media print {
  /* Ensure only paged content prints, without container padding/border */
  .toolbar,
  .empty,
  .status {
    display: none !important;
  }
  /* 打印时显示所有分页 */
  :deep(.pagedjs_page) {
    display: block !important;
  }
}
</style>
