<template>
  <section class="container editor-page">
    <h2>编辑器</h2>
    <p class="hint">左侧输入 Markdown/TXT，右侧渲染分页预览（失败自动回退为流式内容）。</p>
    <div class="grid">
      <div class="pane left-pane">
        <InputPanel />
        <SettingsPanel class="mt" />
        <div class="mt actions">
          <button class="btn" @click="onPrint">打印 / 导出 PDF</button>
        </div>
      </div>
      <div class="pane right-pane">
        <PreviewPanel />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import InputPanel from '@/components/InputPanel.vue';
import SettingsPanel from '@/components/SettingsPanel.vue';
import PreviewPanel from '@/components/PreviewPanel.vue';
import { usePersist } from '@/composables/usePersist';

function onPrint() {
  window.print();
}

// 启用持久化（加载与防抖保存）
usePersist();
</script>

<style scoped>
.grid{
  display:grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  align-items: start;
}
.pane{
  min-height: 300px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  background: #fafafa;
}
.left-pane{
  overflow: visible; /* 确保下拉不被裁切 */
}
.right-pane{ overflow: auto; max-height: calc(100vh - 180px); padding: 0; border: none; background: transparent; }
.editor-page.container{ max-width: 100%; }
.mt{ margin-top: 12px; }
.hint{ color:#6b7280; }
.btn{ background:#3b82f6; color:#fff; padding:8px 12px; border-radius:8px; border:none; cursor:pointer; }
.btn:hover{ filter:brightness(0.95); }
@media (max-width: 1024px){
  .grid{ grid-template-columns: 1fr; }
  .right-pane{ max-height: none; }
}
@media print{
  .editor-page > h2,
  .editor-page > .hint,
  .editor-page .grid .pane:first-child{ display:none !important; }
}
</style>
