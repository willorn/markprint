<template>
  <div class="settings">
    <div class="grid">
      <label>纸张
        <select v-model="settings.paperSize">
          <option value="A4">A4</option>
          <option value="Letter">Letter</option>
        </select>
      </label>
      <label>方向
        <select v-model="settings.orientation">
          <option value="portrait">纵向</option>
          <option value="landscape">横向</option>
        </select>
      </label>
      <label>边距(mm)
        <input type="number" v-model.number="settings.marginMm" min="5" step="1" />
      </label>
      <label>页码
        <select v-model="settings.pageNumbering">
          <option value="none">不显示</option>
          <option value="bottom-left">底部居左</option>
          <option value="bottom-center">底部居中</option>
          <option value="bottom-right">底部居右</option>
        </select>
      </label>
      <label>字体
        <select v-model="settings.fontFamily">
          <option value="-apple-system, 'PingFang SC', 'Microsoft YaHei', system-ui">系统无衬线</option>
          <option value="'Times New Roman', Times, serif">Times</option>
          <option value="'Courier New', Courier, monospace">Courier</option>
        </select>
      </label>
      <label>字号(pt)
        <input type="number" v-model.number="settings.fontSizePt" min="8" step="1" />
      </label>
      <label>行距
        <input type="number" v-model.number="settings.lineHeight" min="1" step="0.1" />
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useEditorStore } from '@/stores/editor.store';

const store = useEditorStore();
const settings = computed({
  get: () => store.settings,
  set: (v) => store.load(v, store.content)
});
</script>

<style scoped>
.grid{ display:grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; align-items: start; }
label{ display:flex; flex-direction:column; gap:4px; font-size: 13px; min-width: 0; }
select, input{ padding: 6px 8px; width: 100%; min-width: 0; }
@media (max-width: 960px){ .grid{ grid-template-columns: repeat(2, 1fr); } }
</style>
