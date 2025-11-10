<template>
  <section class="container">
    <h2>欢迎使用 PDF Maker（Vue3 方案）</h2>
    <p>本项目已完成基础工程化：Vite + TypeScript + ESLint + Prettier + Pinia + Vue Router。</p>
    <p>下一步将实现：Markdown/TXT 输入 → 分页预览 → 打印/导出（所见即所得）。</p>
    <RouterLink class="btn" to="/editor">前往编辑器</RouterLink>
  </section>
</template>

<script setup lang="ts"></script>

<style scoped>
.btn {
  display: inline-block;
  margin-top: 12px;
  background: #3b82f6;
  color: #fff;
  padding: 8px 12px;
  border-radius: 8px;
}
.btn:hover {
  text-decoration: none;
  filter: brightness(0.95);
}
</style>
