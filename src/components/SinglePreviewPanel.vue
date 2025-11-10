<template>
  <div class="preview-panel">
    <div v-if="empty" class="empty">请在左侧输入 Markdown 或 TXT 内容</div>
    <PagedSingleView v-else :html="html" :settings="store.settings" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useEditorStore } from '@/stores/editor.store';
import { renderMarkdownOrTxt } from '@/services/markdown';
import PagedSingleView from '@/components/PagedSingleView.vue';

const store = useEditorStore();

const empty = computed(() => !store.content || store.content.trim().length === 0);

const html = computed(() => {
  if (empty.value) return '';
  const res = renderMarkdownOrTxt(store.content, store.settings.inputMode);
  return res.html;
});
</script>

<style scoped>
.empty {
  color: #6b7280;
  font-size: 14px;
  padding: 16px;
  background: #f9fafb;
  border: 1px dashed #e5e7eb;
  border-radius: 8px;
}
</style>
