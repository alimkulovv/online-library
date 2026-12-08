<script setup>
import AppHeader from './components/AppHeader.vue'
import AppFooter from './components/AppFooter.vue'

const theme = {
  token: {
    colorPrimary: '#b45309',
    borderRadius: 8,
  },
  components: {
    Layout: { headerBg: '#3b2a20', footerBg: '#3b2a20', bodyBg: '#faf6f0' },
    Menu: { darkItemBg: '#3b2a20', darkItemSelectedBg: '#b45309' },
  },
}
</script>

<template>
  <a-config-provider :theme="theme">
    <a-layout class="app">
      <AppHeader />
      <a-layout-content class="content">
        <router-view />
      </a-layout-content>
      <AppFooter />
    </a-layout>
  </a-config-provider>
</template>

<style>
.app { min-height: 100vh; }
.content { width: 100%; max-width: 1200px; margin: 0 auto; padding: 24px 16px; }
</style>