<template>
  <section class="container editor-page">
    <h2>编辑器（即将实现）</h2>
    <p>目标：左侧 Markdown/TXT 输入，右侧分页预览；上方提供纸张、边距、字体、页码等设置。</p>
    <div class="grid">
      <div class="pane">编辑区（TODO）</div>
      <div class="pane">预览区（TODO）</div>
    </div>
  </section>
</template>

<script setup lang="ts">
// 下一步：实现模块化的 Editor 模块（输入区 + 预览服务 + 打印导出）
</script>

<style scoped>
.grid{ display:grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.pane{ min-height: 300px; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; background: #fafafa; }
</style>

