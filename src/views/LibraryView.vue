<script setup>
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useLibraryStore, STATUSES } from '../store/library'
import ReadingStatusSelect from '../components/ReadingStatusSelect.vue'

const store = useLibraryStore()
const { books, counts } = storeToRefs(store)

const filter = ref('all')
const visibleBooks = computed(() =>
  filter.value === 'all' ? books.value : books.value.filter((b) => b.status === filter.value),
)

const coverUrl = (book) =>
  book.coverId ? `https://covers.openlibrary.org/b/id/${book.coverId}-M.jpg` : null


function addSample() {
  store.addBook({
    id: 'OL45883W' + Date.now(),
    title: 'Тестовая книга',
    author: 'Тестовый автор',
    coverId: 8231856,
  })
}
</script>

<template>
  <h2>Моя библиотека</h2>

  <a-radio-group v-model:value="filter" button-style="solid" class="filters">
    <a-radio-button value="all">Все ({{ counts.all }})</a-radio-button>
    <a-radio-button v-for="s in STATUSES" :key="s.value" :value="s.value">
      {{ s.label }} ({{ counts[s.value] }})
    </a-radio-button>
  </a-radio-group>

  <a-empty
    v-if="!visibleBooks.length"
    :description="counts.all ? 'Нет книг с таким статусом' : 'Библиотека пока пуста. Добавьте книги из каталога!'"
  >
    <RouterLink v-if="!counts.all" to="/catalog">
      <a-button type="primary">Перейти в каталог</a-button>
    </RouterLink>
    <a-button v-if="!counts.all" style="margin-left: 8px" @click="addSample">
      Тестовая книга (временно)
    </a-button>
  </a-empty>

  <a-row v-else :gutter="[16, 16]">
    <a-col v-for="book in visibleBooks" :key="book.id" :xs="24" :md="12" :xl="8">
      <a-card hoverable>
        <div class="row">
          <img v-if="coverUrl(book)" :src="coverUrl(book)" :alt="book.title" class="cover" />
          <div v-else class="cover placeholder">📖</div>

          <div class="info">
            <h4 class="title">{{ book.title }}</h4>
            <p class="author">{{ book.author }}</p>
            <ReadingStatusSelect :book-id="book.id" />
            <a-popconfirm
              title="Убрать книгу из библиотеки?"
              ok-text="Убрать"
              cancel-text="Отмена"
              @confirm="store.removeBook(book.id)"
            >
              <a-button type="link" danger style="padding: 0; margin-top: 8px">Убрать</a-button>
            </a-popconfirm>
          </div>
        </div>
      </a-card>
    </a-col>
  </a-row>
</template>

<style scoped>
.filters { margin-bottom: 16px; display: flex; flex-wrap: wrap; }
.row { display: flex; gap: 12px; }
.cover { width: 80px; height: 120px; object-fit: cover; border-radius: 6px; background: #eee; flex-shrink: 0; }
.placeholder { display: flex; align-items: center; justify-content: center; font-size: 32px; }
.info { display: flex; flex-direction: column; min-width: 0; }
.title { margin: 0 0 4px; }
.author { margin: 0 0 8px; color: #888; }
</style>