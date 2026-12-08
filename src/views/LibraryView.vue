<script setup>
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  Row as ARow,
  Col as ACol,
  Card as ACard,
  Empty as AEmpty,
  Button as AButton,
  Popconfirm as APopconfirm,
  RadioGroup as ARadioGroup,
  RadioButton as ARadioButton,
} from 'ant-design-vue'
import { useLibraryStore, STATUSES } from '../stores/library'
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
    id: '/works/OL45883W' + Date.now(),
    title: 'Sample book',
    author: 'Sample author',
    coverId: 8231856,
  })
}
</script>

<template>
  <h2>My library</h2>

  <a-radio-group v-model:value="filter" button-style="solid" style="margin-bottom: 16px">
    <a-radio-button value="all">All ({{ counts.all }})</a-radio-button>
    <a-radio-button v-for="s in STATUSES" :key="s.value" :value="s.value">
      {{ s.label }} ({{ counts[s.value] }})
    </a-radio-button>
  </a-radio-group>

  <a-empty
    v-if="!visibleBooks.length"
    :description="counts.all ? 'No books with this status' : 'Your library is empty. Add books from the catalog!'"
  >
    <a-button v-if="!counts.all" @click="addSample">Add sample book (temp)</a-button>
  </a-empty>

  <a-row v-else :gutter="[16, 16]">
    <a-col v-for="book in visibleBooks" :key="book.id" :xs="24" :sm="12" :lg="8">
      <a-card hoverable class="book">
        <div class="row">
          <img v-if="coverUrl(book)" :src="coverUrl(book)" :alt="book.title" class="cover" />
          <div v-else class="cover placeholder">📖</div>

          <div class="info">
            <h4 class="title">{{ book.title }}</h4>
            <p class="author">{{ book.author }}</p>
            <ReadingStatusSelect :book-id="book.id" />
            <a-popconfirm
              title="Remove from library?"
              ok-text="Remove"
              cancel-text="Cancel"
              @confirm="store.removeBook(book.id)"
            >
              <a-button type="link" danger style="padding: 0; margin-top: 8px">Remove</a-button>
            </a-popconfirm>
          </div>
        </div>
      </a-card>
    </a-col>
  </a-row>
</template>

<style scoped>
.row { display: flex; gap: 12px; }
.cover { width: 80px; height: 120px; object-fit: cover; border-radius: 6px; background: #eee; flex-shrink: 0; }
.placeholder { display: flex; align-items: center; justify-content: center; font-size: 32px; }
.info { display: flex; flex-direction: column; min-width: 0; }
.title { margin: 0 0 4px; }
.author { margin: 0 0 8px; color: #888; }
</style>