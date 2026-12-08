<script setup>
import { CATEGORIES } from '../store/books'

const category = defineModel({ type: String, default: 'all' })
</script>

<template>
  <div class="category-filter">
    <a-checkable-tag
      v-for="c in CATEGORIES"
      :key="c.value"
      :checked="category === c.value"
      @change="category = c.value"
    >
      {{ c.label }}
    </a-checkable-tag>
  </div>
</template>

<style scoped>
.category-filter {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 0;
}
</style>
