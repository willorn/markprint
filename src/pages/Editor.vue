<template>
  <section class="container editor-page">
    <div class="editor-head">
      <h2>编辑器</h2>
      <span class="hint">左侧输入 Markdown/TXT，右侧渲染分页预览（失败自动回退为流式内容）。</span>
    </div>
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
.editor-head{ display:flex; align-items:center; gap:12px; padding:6px 0; flex-wrap:nowrap; }
.editor-head h2{ margin:0; font-size:16px; font-weight:600; }
.editor-head .hint{ font-size:12px; color:#6b7280; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.editor-page{ display:flex; flex-direction: column; height: 100%; }
.grid{
  display:grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  align-items: start;
  flex: 1 1 auto;
  min-height: 0;
}
.pane{
  min-height: 300px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  background: #fafafa;
}
.left-pane{ overflow: auto; min-height: 0; }
.right-pane{
  overflow: auto;
  height: 100%;
  min-height: 0;
  padding: 8px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
}
.editor-page.container{ max-width: 100%; }
.mt{ margin-top: 12px; }
.hint{ color:#6b7280; }
.btn{ background:#3b82f6; color:#fff; padding:8px 12px; border-radius:8px; border:none; cursor:pointer; }
.btn:hover{ filter:brightness(0.95); }
@media (max-width: 1024px){
  .grid{ grid-template-columns: 1fr; }
  .right-pane{ height: auto; }
}
@media print{
  .editor-page .editor-head,
  .editor-page .grid .pane:first-child{ display:none !important; }
  .editor-page .grid{ display:block !important; height:auto !important; }
  .right-pane{ height:auto !important; overflow: visible !important; }
}
</style>
