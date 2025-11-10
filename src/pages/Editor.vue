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
          <button class="btn" :disabled="!canPrint || exporting" @click="onPrint">
            {{ exporting ? '导出中…' : '导出 PDF' }}
          </button>
          <span v-if="!canPrint" class="warn">分页失败时将禁用导出</span>
        </div>
      </div>
      <div class="pane right-pane">
        <SinglePreviewPanel />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import InputPanel from '@/components/InputPanel.vue';
import SettingsPanel from '@/components/SettingsPanel.vue';
import SinglePreviewPanel from '@/components/SinglePreviewPanel.vue';
import { usePersist } from '@/composables/usePersist';
import { usePrintHooks } from '@/composables/usePrintHooks';
import { storeToRefs } from 'pinia';
import { usePreviewStore } from '@/stores/preview.store';
import { useEditorStore } from '@/stores/editor.store';
import { watch, onMounted, onUnmounted, ref } from 'vue';
import { renderMarkdownOrTxt } from '@/services/markdown';
import { exportPdfDirect } from '@/services/pdfExport';
const previewStore = usePreviewStore();
const { canPrint } = storeToRefs(previewStore);
const editorStore = useEditorStore();
const exporting = ref(false);

function deriveFilePrefix(content: string): string {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) return 'xxxx';
  const first = lines[0].replace(/^#+\s*/, '').slice(0, 40);
  return first || 'xxxx';
}

async function onPrint() {
  if (!canPrint.value || exporting.value) return;
  exporting.value = true;
  try {
    const rendered = renderMarkdownOrTxt(editorStore.content, editorStore.settings.inputMode);
    await exportPdfDirect({
      html: rendered.html,
      settings: editorStore.settings,
      filePrefix: deriveFilePrefix(editorStore.content),
    });
  } catch (err) {
    console.error('导出 PDF 失败', err);
    window.alert('导出 PDF 失败，请稍后重试');
  } finally {
    exporting.value = false;
  }
}

// 启用持久化（加载与防抖保存）
usePersist();
// 启用打印钩子（用户从浏览器菜单触发打印时也尽量保证分页就绪）
usePrintHooks();

// 页框指示（预览与打印均可见）
const applyGuideClass = (on: boolean) => {
  const el = document.documentElement;
  if (on) el.classList.add('guides-on');
  else el.classList.remove('guides-on');
};
onMounted(() => applyGuideClass(!!editorStore.settings.showGuides));
watch(
  () => editorStore.settings.showGuides,
  (v) => applyGuideClass(!!v),
);
onUnmounted(() => applyGuideClass(false));
</script>

<style scoped>
.editor-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 0;
  flex-wrap: nowrap;
}
.editor-head h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.editor-head .hint {
  font-size: 12px;
  color: #6b7280;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.editor-page {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  align-items: start;
  flex: 1 1 auto;
  min-height: 0;
}
.pane {
  min-height: 300px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 12px;
  background: #fafafa;
}
.left-pane {
  overflow: auto;
  min-height: 0;
}
.right-pane {
  overflow: auto;
  height: 100%;
  min-height: 0;
  padding: 8px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
}
.editor-page.container {
  max-width: 100%;
}
.mt {
  margin-top: 12px;
}
.hint {
  color: #6b7280;
}
.btn {
  background: #3b82f6;
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
}
.btn:hover {
  filter: brightness(0.95);
}
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.warn {
  margin-left: 8px;
  color: #b45309;
  font-size: 12px;
}
.mode {
  margin-right: 8px;
  font-size: 12px;
  color: #374151;
}
@media (max-width: 1024px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .right-pane {
    height: auto;
  }
}
@media print {
  /* 打印时隐藏编辑界面两栏，避免占位导致第一页空白 */
  .editor-page .editor-head,
  .editor-page .grid {
    display: none !important;
  }
  .right-pane {
    height: auto !important;
    overflow: visible !important;
  }
}
</style>
