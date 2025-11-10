<template>
  <div class="app">
    <header class="app-header">
      <div class="brand">PDF Maker</div>
      <nav class="nav">
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/editor">编辑器</RouterLink>
      </nav>
    </header>
    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 20;
  height: var(--header-h);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 16px;
  border-bottom: 1px solid #eee;
  background: #fff;
}
.brand {
  font-weight: 700;
  letter-spacing: 0.2px;
}
.nav {
  display: flex;
  gap: 16px;
}
.nav a {
  color: inherit;
  text-decoration: none;
  padding: 6px 2px;
}
.nav a.router-link-active {
  color: var(--link);
  font-weight: 600;
  border-bottom: 2px solid var(--link);
}
.app-main {
  height: calc(100vh - var(--header-h));
  overflow: hidden;
  padding: 0 16px;
}
</style>
