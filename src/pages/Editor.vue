<template>
  <section class="container editor-page">
    <h2>编辑器</h2>
    <p class="hint">左侧输入 Markdown/TXT，右侧渲染分页预览（失败自动回退为流式内容）。</p>
    <div class="grid">
      <div class="pane">
        <InputPanel />
        <SettingsPanel class="mt" />
        <div class="mt actions">
          <button class="btn" @click="onPrint">打印 / 导出 PDF</button>
        </div>
      </div>
      <div class="pane">
        <PreviewPanel />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import InputPanel from '@/components/InputPanel.vue';
import SettingsPanel from '@/components/SettingsPanel.vue';
import PreviewPanel from '@/components/PreviewPanel.vue';

function onPrint() {
  window.print();
}
</script>

<style scoped>
.grid{ display:grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.pane{ min-height: 300px; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; background: #fafafa; }
.mt{ margin-top: 12px; }
.hint{ color:#6b7280; }
.btn{ background:#3b82f6; color:#fff; padding:8px 12px; border-radius:8px; border:none; cursor:pointer; }
.btn:hover{ filter:brightness(0.95); }
@media print{
  .editor-page .grid .pane:first-child{ display:none; }
}
</style>
