<script setup>
import { computed } from 'vue'
import { vFallbackImg } from '../directives/fallbackImg'
import FavoriteButton from './FavoriteButton.vue'

const props = defineProps({
  book: { type: Object, required: true }
})

const authorsText = computed(() =>
  props.book.authors?.length ? props.book.authors.join(', ') : 'Автор неизвестен'
)
</script>

<template>
  <router-link :to="{ name: 'book', params: { id: book.id } }" class="book-card-link">
    <a-card hoverable class="book-card">
      <template #cover>
        <div class="book-card__cover">
          <img
            v-if="book.cover"
            v-fallback-img
            :src="book.cover"
            :alt="book.title"
            loading="lazy"
          />
          <div v-else class="book-card__no-cover">{{ book.title }}</div>
        </div>
      </template>

      <a-card-meta>
        <template #title>
          <span :title="book.title">{{ book.title }}</span>
        </template>
        <template #description>
          <div class="book-card__author" :title="authorsText">{{ authorsText }}</div>
          <div v-if="book.year">{{ book.year }}</div>
        </template>
      </a-card-meta>

      <!-- Слот для кнопок (например, «в избранное»). Клики внутри не открывают страницу книги -->
      <div class="book-card__actions" @click.prevent.stop>
        <slot name="actions" :book="book">
          <FavoriteButton :book="book" />
        </slot>
      </div>
    </a-card>
  </router-link>
</template>

<style scoped>
.book-card-link {
  display: block;
  height: 100%;
}

.book-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.book-card :deep(.ant-card-body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 16px;
}

.book-card__cover {
  height: 260px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.book-card__cover img {
  height: 100%;
  width: 100%;
  object-fit: cover;
}

.book-card__no-cover {
  padding: 16px;
  text-align: center;
  color: #8c8c8c;
  font-size: 16px;
}

.book-card__author {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.book-card__actions {
  margin-top: auto;
  padding-top: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
</style>
