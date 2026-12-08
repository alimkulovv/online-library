<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBooksStore } from '../store/books'
import { useAdminBooksStore } from '../store/adminBooks'
import { useAsync } from '../composables/useAsync'
import AsyncState from '../components/AsyncState.vue'
import { vFallbackImg } from '../directives/fallbackImg'
import FavoriteButton from '../components/FavoriteButton.vue'
import ReadingStatusSelect from '../components/ReadingStatusSelect.vue'
import { useLibraryStore } from '../store/library'

const route = useRoute()
const router = useRouter()
const booksStore = useBooksStore()
const adminStore = useAdminBooksStore()
const library = useLibraryStore()

// Книги админа хранятся локально, остальные — грузим из Open Library
async function loadBook(id) {
  if (id.startsWith('admin-')) {
    const book = adminStore.books.find((b) => b.id === id)
    if (!book) {
      const err = new Error('Book not found')
      err.response = { status: 404 }
      throw err
    }
    return {
      id: book.id,
      title: book.title,
      authors: [book.author],
      cover: book.cover || null,
      description: '',
      subjects: [book.category],
      isLocal: true
    }
  }
  return booksStore.fetchBookDetails(id)
}

const { data: book, loading, error, execute } = useAsync(loadBook, 'Не удалось загрузить книгу')

// Динамический параметр :id — при его смене загружаем другую книгу
watch(
  () => route.params.id,
  (id) => {
    if (id) execute(id)
  },
  { immediate: true }
)

const authorsText = computed(() =>
  book.value?.authors.length ? book.value.authors.join(', ') : 'Неизвестен'
)

function goBack() {
  if (window.history.state?.back) router.back()
  else router.push('/catalog')
}
</script>

<template>
  <div class="book-page">
    <a-button type="link" class="book-page__back" @click="goBack">← Назад</a-button>

    <AsyncState
      :loading="loading"
      :error="error"
      :empty="!book"
      @retry="execute(route.params.id)"
    >
      <template #loading>
        <a-card><a-skeleton active :paragraph="{ rows: 8 }" /></a-card>
      </template>

      <a-card v-if="book">
        <a-row :gutter="[32, 24]">
          <a-col :xs="24" :md="8">
            <div class="book-page__cover">
              <img v-if="book.cover" v-fallback-img :src="book.cover" :alt="book.title" />
              <div v-else class="book-page__no-cover">Нет обложки</div>
            </div>
          </a-col>

          <a-col :xs="24" :md="16">
            <h1 class="book-page__title">{{ book.title }}</h1>

            <a-descriptions :column="1" size="small">
              <a-descriptions-item label="Автор">
                {{ authorsText }}
              </a-descriptions-item>
              <a-descriptions-item v-if="book.year" label="Впервые издана">
                {{ book.year }}
              </a-descriptions-item>
              <a-descriptions-item v-if="book.rating" label="Рейтинг">
                <a-rate :value="book.rating" allow-half disabled />
                <span class="book-page__muted">
                  {{ book.rating }} ({{ book.ratingCount }} оценок)
                </span>
              </a-descriptions-item>
            </a-descriptions>

            <a-space wrap style="margin-top: 16px">
              <FavoriteButton :book="book" />
              <ReadingStatusSelect v-if="library.isFavorite(book.id)" :book-id="book.id" />
            </a-space>

            <a-divider orientation="left">Описание</a-divider>
            <a-typography-paragraph
              v-if="book.description"
              class="book-page__description"
              :ellipsis="{ rows: 8, expandable: true, symbol: 'Читать полностью' }"
              :content="book.description"
            />
            <p v-else class="book-page__muted">Описание отсутствует</p>

            <template v-if="book.subjects?.length">
              <a-divider orientation="left">Темы</a-divider>
              <router-link
                v-for="subject in book.subjects"
                :key="subject"
                :to="{ name: 'catalog', query: { q: subject } }"
              >
                <a-tag class="book-page__tag">{{ subject }}</a-tag>
              </router-link>
            </template>

            <div v-if="book.externalUrl" class="book-page__external">
              <a :href="book.externalUrl" target="_blank" rel="noopener">Открыть на Open Library →</a>
            </div>
          </a-col>
        </a-row>
      </a-card>
    </AsyncState>
  </div>
</template>

<style scoped>
.book-page {
  max-width: 1000px;
  margin: 0 auto;
  text-align: left;
}

.book-page__back {
  padding-left: 0;
  margin-bottom: 12px;
}

.book-page__cover img {
  width: 100%;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.book-page__no-cover {
  height: 360px;
  border-radius: 8px;
  background: #f5f5f5;
  color: #8c8c8c;
  display: flex;
  align-items: center;
  justify-content: center;
}

.book-page__title {
  font-size: 30px;
  margin: 0 0 16px;
  letter-spacing: normal;
}

.book-page__muted {
  color: #8c8c8c;
  margin-left: 8px;
}

.book-page__description {
  white-space: pre-line;
}

.book-page__tag {
  margin-bottom: 8px;
  cursor: pointer;
}

.book-page__external {
  margin-top: 16px;
}
</style>
