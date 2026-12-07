<script setup>
import { useAuthStore } from './store/auth'

const auth = useAuthStore()
</script>

<template>
  <a-layout>
    <a-layout-header style="display: flex; align-items: center; justify-content: space-between;">
      <router-link to="/" style="color: white; font-size: 20px;">
        Online Library
      </router-link>

      <div style="display: flex; align-items: center; gap: 20px;">
        <router-link to="/catalog">Каталог</router-link>

        <template v-if="auth.isAuth">
          <span style="color: white;">
            {{ auth.user?.firstName || auth.user?.username }}!
          </span>

          <router-link v-if="auth.role === 'admin'" to="/admin">
            Админка
          </router-link>

          <a-button @click="auth.logout()">
            Выйти
          </a-button>
        </template>

        <template v-else>
          <router-link to="/login">Войти</router-link>
          <router-link to="/register">Регистрация</router-link>
        </template>
      </div>
    </a-layout-header>

    <a-layout-content style="padding: 24px;">
      <router-view />
    </a-layout-content>
  </a-layout>
</template>
