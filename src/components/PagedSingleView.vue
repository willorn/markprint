<template>
  <div class="single-view">
    <div class="sv-toolbar">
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
        <span v-else class="warn">分页失败，已回退为流式内容（已禁用打印/翻页）</span>
        <div class="zoom">
          <label
            >缩放
            <select v-model="zoomMode" @change="applyPageVisibility">
              <option value="fit-page">适配页面</option>
              <option value="fit-width">适配宽度</option>
              <option value="actual">实际大小</option>
            </select>
          </label>
          <span class="scale">{{ Math.round(scalePct) }}%</span>
        </div>
      </template>
    </div>
    <div ref="viewportRef" class="single-viewport"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, nextTick, ref, watch } from 'vue';
import type { EditorSettings } from '@/types/editor';
import { renderPagedHtml } from '@/services/pagedSingle';
import { usePreviewStore } from '@/stores/preview.store';

const props = defineProps<{ html: string; settings: EditorSettings }>();

const viewportRef = ref<HTMLDivElement | null>(null);
const loading = ref(false);
const usedPaged = ref(false);
const pageCount = ref(0);
const pageIndex = ref(1);
const zoomMode = ref<'fit-page' | 'fit-width' | 'actual'>('fit-page');
let pages: HTMLElement[] = [];
let renderSeq = 0;
let debounceTimer: number | undefined;
let ro: ResizeObserver | null = null;
const scalePct = ref(100);
const previewStore = usePreviewStore();

async function render() {
  const seq = ++renderSeq;
  loading.value = true;
  usedPaged.value = false;
  pageCount.value = 0;
  pageIndex.value = 1;
  previewStore.reset();

  try {
    const res = await renderPagedHtml(props.html, props.settings);
    if (seq !== renderSeq) return;
    pages = res.pages;
    usedPaged.value = pages.length > 0;
    pageCount.value = pages.length;
    previewStore.setStatus(usedPaged.value, pageCount.value);
    pageIndex.value = Math.min(pageIndex.value, pageCount.value) || 1;
    await nextTick();
    applyPageVisibility();
  } catch (e) {
    if (seq !== renderSeq) return;
    // fallback: flow content
    if (viewportRef.value) {
      viewportRef.value.innerHTML = `<div class="print-content" style="font-family:${props.settings.fontFamily}; font-size:${props.settings.fontSizePt}pt; line-height:${props.settings.lineHeight}; color:#111">${props.html}</div>`;
    }
    previewStore.setStatus(false, 0);
  } finally {
    if (seq === renderSeq) loading.value = false;
  }
}

function scheduleRender() {
  if (debounceTimer) window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => {
    render();
  }, 250);
}

function applyPageVisibility() {
  if (!viewportRef.value) return;
  viewportRef.value.innerHTML = '';
  if (!usedPaged.value || pages.length === 0) return;
  const idx = Math.min(Math.max(pageIndex.value, 1), pageCount.value) - 1;
  const clone = pages[idx].cloneNode(true) as HTMLElement;
  clone.classList.add('sv-page');
  // 确保初始为未缩放态，便于后续精准测量与缩放
  clone.style.transform = 'scale(1)';
  clone.style.transformOrigin = 'top left';
  viewportRef.value.appendChild(clone);
  // Apply scale
  applyScale();
}

function applyScale() {
  const vp = viewportRef.value;
  if (!vp) return;
  const target = vp.querySelector('.sv-page') as HTMLElement | null;
  if (!target) return;
  // 以左上角作为缩放基点，避免左侧文字被视觉“吃掉”的错位感
  target.style.transformOrigin = 'top left';
  // 重置为 1 保证测量为自然尺寸（避免上一次缩放影响本次测量）
  target.style.transform = 'scale(1)';
  const rect = target.getBoundingClientRect();
  if (zoomMode.value === 'actual') {
    target.style.transform = 'scale(1)';
    scalePct.value = 100;
    return;
  }
  const containerWidth = Math.max(0, vp.clientWidth - 16); // padding allowance
  const containerHeight = Math.max(0, vp.clientHeight - 16);
  const pageW = rect.width || 1;
  const pageH = rect.height || 1;
  let scale = 1;
  if (zoomMode.value === 'fit-width') {
    scale = containerWidth > 0 ? containerWidth / pageW : 1;
  } else {
    // fit-page：同时适配宽高，最大化利用空间
    const sx = containerWidth > 0 ? containerWidth / pageW : 1;
    const sy = containerHeight > 0 ? containerHeight / pageH : 1;
    scale = Math.min(sx, sy);
  }
  // 设定上限，防止过度放大导致像素感；也避免负无穷/NaN
  if (!isFinite(scale) || scale <= 0) scale = 1;
  scale = Math.min(scale, 2);
  target.style.transform = `scale(${scale})`;
  scalePct.value = scale * 100;
  // 若产生水平滚动，确保左边界在视口内，避免“被裁掉”的观感
  if (vp.scrollLeft > 0) vp.scrollLeft = 0;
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
  render();
  // 监听容器尺寸变化，实时缩放
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(() => applyScale());
    if (viewportRef.value) ro.observe(viewportRef.value);
  }
});
watch(
  () => [props.html, props.settings],
  () => {
    scheduleRender();
  },
  { deep: true },
);
const onResize = () => applyScale();
window.addEventListener('resize', onResize);
onUnmounted(() => {
  window.removeEventListener('resize', onResize);
  if (ro) {
    try {
      if (viewportRef.value) ro.unobserve(viewportRef.value);
    } catch (err) {
      void err;
    }
    ro.disconnect();
    ro = null;
  }
});
</script>

<style scoped>
.single-view {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 100%;
}
.sv-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: #6b7280;
}
.pager {
  display: flex;
  align-items: center;
  gap: 6px;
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
.single-viewport {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 4px;
  background: #fff;
  border-radius: 6px;
}
.sv-page {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  background: #fff;
}
.ok {
  color: #059669;
}
.warn {
  color: #b45309;
}
.zoom {
  display: flex;
  align-items: center;
  gap: 6px;
}
.scale {
  color: #374151;
  font-variant-numeric: tabular-nums;
}
@media print {
  /* Hide single viewport during print; show real host via global rules */
  .single-view {
    display: none !important;
  }
}
</style>
