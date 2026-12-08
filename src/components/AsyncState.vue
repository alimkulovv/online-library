<script setup>
// Универсальная обёртка для состояний запроса: загрузка / ошибка / пусто / данные.
// Каждое состояние можно переопределить через именованный слот.
defineProps({
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  empty: { type: Boolean, default: false },
  emptyText: { type: String, default: 'Ничего не найдено' }
})

const emit = defineEmits(['retry'])
</script>

<template>
  <div class="async-state">
    <template v-if="loading">
      <slot name="loading">
        <div class="async-state__center">
          <a-spin size="large" tip="Загрузка..." />
        </div>
      </slot>
    </template>

    <template v-else-if="error">
      <slot name="error" :error="error">
        <a-result status="warning" :title="error">
          <template #extra>
            <a-button type="primary" @click="emit('retry')">Повторить</a-button>
          </template>
        </a-result>
      </slot>
    </template>

    <template v-else-if="empty">
      <slot name="empty">
        <a-empty :description="emptyText" class="async-state__center" />
      </slot>
    </template>

    <slot v-else />
  </div>
</template>

<style scoped>
.async-state__center {
  padding: 60px 0;
  text-align: center;
}
</style>
