<template>
  <div class="app">
    <header class="app-header">
      <h1>PDF Maker — Vue3</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/editor">编辑器</RouterLink>
      </nav>
    </header>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
  
</template>

<script setup lang="ts">
</script>

<style scoped>
.app-header { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-bottom: 1px solid #eee; }
nav { display:flex; gap:12px; }
.app-main { padding: 16px; }
a.router-link-active { font-weight: 600; }
</style>

