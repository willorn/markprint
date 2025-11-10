<template>
  <div class="settings">
    <div class="grid">
      <label
        >排版预设
        <div class="row-inline">
          <select v-model="preset">
            <option value="normal">常规</option>
            <option value="compact">紧凑</option>
            <option value="compact-more">更紧凑</option>
            <option value="compact-ultra">极致紧凑</option>
          </select>
          <button class="apply" @click="applyPreset">应用</button>
        </div>
      </label>
      <label
        >纸张
        <select v-model="settings.paperSize">
          <option value="A4">A4</option>
          <option value="Letter">Letter</option>
        </select>
      </label>
      <label
        >方向
        <select v-model="settings.orientation">
          <option value="portrait">纵向</option>
          <option value="landscape">横向</option>
        </select>
      </label>
      <label
        >边距(mm)
        <input v-model.number="settings.marginMm" type="number" min="5" step="1" />
      </label>
      <label
        >边距预设
        <select
          :value="settings.marginMm"
          @change="settings.marginMm = Number(($event.target as HTMLSelectElement).value)"
        >
          <option :value="6">极窄 6mm</option>
          <option :value="8">窄 8mm</option>
          <option :value="10">默认 10mm</option>
          <option :value="12">宽 12mm</option>
          <option :value="15">超宽 15mm</option>
        </select>
      </label>
      <label
        >布局密度
        <select v-model="settings.density">
          <option value="normal">常规</option>
          <option value="compact">紧凑</option>
          <option value="compact-more">更紧凑</option>
          <option value="compact-ultra">极致紧凑</option>
        </select>
      </label>
      <label
        >页码
        <select v-model="settings.pageNumbering">
          <option value="none">不显示</option>
          <option value="bottom-left">底部居左</option>
          <option value="bottom-center">底部居中</option>
          <option value="bottom-right">底部居右</option>
        </select>
      </label>
      <label
        >字体
        <select v-model="settings.fontFamily">
          <option value="-apple-system, 'PingFang SC', 'Microsoft YaHei', system-ui">
            系统无衬线
          </option>
          <option value="'Times New Roman', Times, serif">Times</option>
          <option value="'Courier New', Courier, monospace">Courier</option>
        </select>
      </label>
      <label
        >字号(pt)
        <input v-model.number="settings.fontSizePt" type="number" min="8" step="1" />
      </label>
      <label
        >行距
        <input v-model.number="settings.lineHeight" type="number" min="1" step="0.1" />
      </label>
      <label
        >显示页框
        <input v-model="settings.showGuides" type="checkbox" />
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useEditorStore } from '@/stores/editor.store';
import { getPreset, type PresetKey } from '@/services/presets';

const store = useEditorStore();
const settings = computed({
  get: () => store.settings,
  set: (v) => store.load(v, store.content),
});

const preset = computed<PresetKey>({
  get: () => (store.settings.density as PresetKey) || 'compact',
  set: () => {},
});

function applyPreset() {
  const p = getPreset(preset.value);
  store.load({ ...store.settings, ...p }, store.content);
}
</script>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  align-items: start;
}
label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  min-width: 0;
}
select,
input {
  padding: 6px 8px;
  width: 100%;
  min-width: 0;
}
.row-inline {
  display: flex;
  gap: 6px;
  align-items: center;
}
.apply {
  padding: 6px 10px;
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 6px;
  cursor: pointer;
}
.apply:hover {
  background: #f9fafb;
}
@media (max-width: 960px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
