<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBooksStore } from '../store/books'
import { useAdminBooksStore } from '../store/adminBooks'
import { useDebounce } from '../composables/useDebounce'
import { PAGE_SIZE } from '../api/openLibrary'
import BookCard from '../components/BookCard.vue'
import AsyncState from '../components/AsyncState.vue'
import CategoryFilter from '../components/CategoryFilter.vue'

const route = useRoute()
const router = useRouter()
const store = useBooksStore()
const adminStore = useAdminBooksStore()

const searchInput = ref(null)

// Текущие фильтры берём из URL — так работают кнопки «назад» и ссылки
const filters = computed(() => ({
  query: route.query.q || '',
  searchBy: route.query.by || 'all',
  category: route.query.category || 'all',
  page: Number(route.query.page) || 1
}))

const searchText = ref(filters.value.query)
const debouncedSearch = useDebounce(searchText, 600)

// Open Library ищет минимум по 3 символам
const tooShort = computed(() => {
  const len = searchText.value.trim().length
  return len > 0 && len < 3
})

function updateQuery(changes) {
  const next = { ...filters.value, ...changes }
  router.push({
    query: {
      q: next.query || undefined,
      by: next.searchBy !== 'all' ? next.searchBy : undefined,
      category: next.category !== 'all' ? next.category : undefined,
      page: next.page > 1 ? next.page : undefined
    }
  })
}

const searchBy = computed({
  get: () => filters.value.searchBy,
  set: (value) => updateQuery({ searchBy: value, page: 1 })
})

const category = computed({
  get: () => filters.value.category,
  set: (value) => updateQuery({ category: value, page: 1 })
})

// Пользователь перестал печатать — обновляем URL
watch(debouncedSearch, (value) => {
  const text = value.trim()
  if (text.length > 0 && text.length < 3) return
  if (text === filters.value.query) return
  updateQuery({ query: text, page: 1 })
})

// URL изменился (поиск, категория, страница, «назад») — загружаем книги
watch(
  filters,
  (value) => {
    // При уходе на другую страницу route меняется раньше, чем компонент удаляется
    if (route.name !== 'catalog') return
    if (value.query !== searchText.value.trim()) searchText.value = value.query
    store.fetchBooks(value)
  },
  { immediate: true }
)

// Enter / кнопка поиска — ищем сразу, не дожидаясь debounce
function onSearch(value) {
  const text = value.trim()
  if (text.length > 0 && text.length < 3) return
  updateQuery({ query: text, page: 1 })
}

function onPageChange(page) {
  updateQuery({ page })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Книги, добавленные администратором — фильтруем локально по тем же условиям
const adminBooks = computed(() => {
  if (filters.value.page > 1) return []
  const text = filters.value.query.toLowerCase()

  return adminStore.books
    .filter((b) => filters.value.category === 'all' || b.category?.toLowerCase() === filters.value.category)
    .filter((b) => {
      if (!text) return true
      const inTitle = b.title.toLowerCase().includes(text)
      const inAuthor = b.author.toLowerCase().includes(text)
      if (filters.value.searchBy === 'title') return inTitle
      if (filters.value.searchBy === 'author') return inAuthor
      return inTitle || inAuthor
    })
    .map((b) => ({ id: b.id, title: b.title, authors: [b.author], cover: b.cover || null, year: null }))
})

const resultTitle = computed(() =>
  filters.value.query || filters.value.category !== 'all' ? 'Результаты поиска' : 'Популярные книги'
)

onMounted(() => {
  searchInput.value?.focus()
})
</script>

<template>
  <div class="catalog">
    <h1 class="catalog__title">Каталог книг</h1>

    <a-card class="catalog__filters">
      <a-input-group compact class="catalog__search">
        <a-select v-model:value="searchBy" style="width: 140px">
          <a-select-option value="all">Везде</a-select-option>
          <a-select-option value="title">По названию</a-select-option>
          <a-select-option value="author">По автору</a-select-option>
        </a-select>
        <a-input-search
          ref="searchInput"
          v-model:value="searchText"
          placeholder="Например: Tolkien или Harry Potter"
          allow-clear
          style="width: calc(100% - 140px)"
          @search="onSearch"
        />
      </a-input-group>
      <div v-if="tooShort" class="catalog__hint">Введите минимум 3 символа</div>

      <CategoryFilter v-model="category" class="catalog__categories" />
    </a-card>

    <section v-if="adminBooks.length" class="catalog__section">
      <h2>Новинки библиотеки</h2>
      <a-row :gutter="[16, 16]">
        <a-col v-for="book in adminBooks" :key="book.id" :xs="24" :sm="12" :md="8" :lg="6">
          <BookCard :book="book" />
        </a-col>
      </a-row>
    </section>

    <section class="catalog__section">
      <div class="catalog__header">
        <h2>{{ resultTitle }}</h2>
        <span v-if="!store.loading && !store.error" class="catalog__count">
          Найдено: {{ store.total.toLocaleString('ru-RU') }}
        </span>
      </div>

      <AsyncState
        :loading="store.loading"
        :error="store.error"
        :empty="store.books.length === 0"
        empty-text="По вашему запросу книг не найдено"
        @retry="store.fetchBooks(filters)"
      >
        <a-row :gutter="[16, 16]">
          <a-col v-for="book in store.books" :key="book.id" :xs="24" :sm="12" :md="8" :lg="6">
            <BookCard :book="book" />
          </a-col>
        </a-row>

        <div v-if="store.totalPages > 1" class="catalog__pagination">
          <a-pagination
            :current="filters.page"
            :total="store.totalForPagination"
            :page-size="PAGE_SIZE"
            :show-size-changer="false"
            @change="onPageChange"
          />
        </div>
      </AsyncState>
    </section>
  </div>
</template>

<style scoped>
.catalog {
  max-width: 1200px;
  margin: 0 auto;
  text-align: left;
}

.catalog__title {
  font-size: 32px;
  margin: 8px 0 16px;
}

.catalog__search {
  display: flex;
}

.catalog__hint {
  color: #faad14;
  margin-top: 6px;
  font-size: 13px;
}

.catalog__categories {
  margin-top: 16px;
}

.catalog__section {
  margin-top: 24px;
}

.catalog__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.catalog__count {
  color: #8c8c8c;
}

.catalog__pagination {
  margin-top: 24px;
  text-align: center;
}
</style>
