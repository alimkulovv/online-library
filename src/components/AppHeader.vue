<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const drawerOpen = ref(false)

const items = computed(() => {
  const list = [
    { key: '/', label: 'Главная' },
    { key: '/catalog', label: 'Каталог' },
  ]
  if (auth.isAuth) list.push({ key: '/library', label: 'Моя библиотека' })
  if (auth.role === 'admin') list.push({ key: '/admin', label: 'Админка' })
  return list
})

// страница книги подсвечивает пункт «Каталог»
const selectedKeys = computed(() => {
  const first = '/' + (route.path.split('/')[1] || '')
  return [first === '/book' ? '/catalog' : first]
})

function go({ key }) {
  router.push(key)
  drawerOpen.value = false
}

function onLogout() {
  auth.logout()
  drawerOpen.value = false
  router.push('/')
}
</script>

<template>
  <a-layout-header class="header">
    <RouterLink to="/" class="brand">📚 Online Library</RouterLink>

    <a-menu
      class="menu desktop"
      theme="dark"
      mode="horizontal"
      :items="items"
      :selected-keys="selectedKeys"
      @click="go"
    />

    <div class="user desktop">
      <template v-if="auth.isAuth">
        <span class="name">{{ auth.user?.firstName || auth.user?.username }}</span>
        <a-button @click="onLogout">Выйти</a-button>
      </template>
      <template v-else>
        <a-button ghost @click="go({ key: '/login' })">Войти</a-button>
        <a-button type="primary" @click="go({ key: '/register' })">Регистрация</a-button>
      </template>
    </div>

    <a-button class="burger mobile" @click="drawerOpen = true">☰</a-button>

    <a-drawer v-model:open="drawerOpen" placement="right" title="Меню" :width="260">
      <a-menu mode="inline" :items="items" :selected-keys="selectedKeys" @click="go" />
      <div class="drawer-user">
        <template v-if="auth.isAuth">
          <p>{{ auth.user?.firstName || auth.user?.username }}</p>
          <a-button block @click="onLogout">Выйти</a-button>
        </template>
        <template v-else>
          <a-button block type="primary" @click="go({ key: '/login' })">Войти</a-button>
          <a-button block style="margin-top: 8px" @click="go({ key: '/register' })">
            Регистрация
          </a-button>
        </template>
      </div>
    </a-drawer>
  </a-layout-header>
</template>

<style scoped>
.header { display: flex; align-items: center; gap: 16px; padding: 0 24px; }
.brand { color: #fff; font-size: 20px; font-weight: 600; white-space: nowrap; }
.menu { flex: 1; min-width: 0; }
.user { display: flex; align-items: center; gap: 12px; margin-left: auto; }
.name { color: #fff; }
.mobile { display: none; margin-left: auto; }
.drawer-user { margin-top: 24px; }

@media (max-width: 768px) {
  .desktop { display: none; }
  .mobile { display: inline-flex; }
  .header { padding: 0 16px; }
}
</style>