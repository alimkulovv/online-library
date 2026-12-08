<script setup>
const year = new Date().getFullYear()
</script>

<template>
  <a-layout-footer class="footer">
    <div class="inner">
      <span>📚 Online Library — учебный проект</span>
      <nav class="links">
        <RouterLink to="/">Главная</RouterLink>
        <RouterLink to="/catalog">Каталог</RouterLink>
      </nav>
      <span>© {{ year }}</span>
    </div>
  </a-layout-footer>
</template>

<style scoped>
.footer { color: #e8dccb; text-align: center; }
.inner { display: flex; flex-wrap: wrap; gap: 12px 24px; justify-content: center; align-items: center; }
.links { display: flex; gap: 16px; }
.links a { color: #e8dccb; }
</style>