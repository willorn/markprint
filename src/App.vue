<template>
  <div class="app-shell">
    <header class="app-header">
      <RouterLink class="brand" to="/">
        <span class="brand-mark">色</span>
        <span>色觉练习册</span>
      </RouterLink>
      <nav class="nav">
        <RouterLink to="/?view=practice">练习台</RouterLink>
        <RouterLink to="/?view=mistakes">错题本</RouterLink>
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
  min-height: var(--header-h);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 max(18px, calc((100vw - 1180px) / 2));
  border-bottom: 1px solid var(--line);
  background: var(--paper);
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: var(--ink);
  font-weight: 700;
  letter-spacing: 0.2px;
  text-decoration: none;
}
.brand-mark {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border-radius: 8px;
  background: var(--accent);
  color: #fffaf3;
  font-size: 14px;
}
.nav {
  display: flex;
  gap: 16px;
}
.nav a {
  color: var(--muted);
  text-decoration: none;
  padding: 20px 2px 16px;
  font-size: 13px;
  font-weight: 700;
}
.nav a.router-link-active {
  color: var(--accent);
  border-bottom: 2px solid var(--accent);
}
.app-main {
  min-height: calc(100dvh - var(--header-h));
}

@media (max-width: 640px) {
  .app-header {
    padding: 0 14px;
  }

  .brand {
    font-size: 13px;
  }

  .nav {
    gap: 10px;
  }

  .nav a {
    padding: 17px 2px 13px;
    font-size: 12px;
  }
}
</style>
