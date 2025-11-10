<template>
  <div class="input-panel">
    <label class="row">
      <span>输入格式</span>
      <select v-model="settings.inputMode">
        <option value="md">Markdown</option>
        <option value="txt">TXT</option>
      </select>
    </label>
    <textarea
      v-model="content"
      class="editor"
      :placeholder="placeholder"
      @input="onInput"
    ></textarea>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useEditorStore } from '@/stores/editor.store';

const store = useEditorStore();

const settings = computed({
  get: () => store.settings,
  set: (v) => store.load(v, store.content),
});

const content = computed({
  get: () => store.content,
  set: (v) => store.setContent(v),
});

const placeholder = '在此粘贴 Markdown 或 TXT 内容…';

let timer: number | undefined;
function onInput() {
  // 轻量防抖（同步 v-model 已更新 store）
  if (timer) window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    // future: persist trigger here if needed
  }, 300);
}
</script>

<style scoped>
.row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.row select {
  padding: 6px 8px;
  width: 100%;
}
.row span {
  white-space: nowrap;
}
.editor {
  width: 100%;
  min-height: 280px;
  resize: vertical;
  font-family:
    ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New',
    monospace;
}
</style>
