import { defineStore } from 'pinia'
import { ref, shallowRef, computed } from 'vue'
import axios from 'axios'
import { searchBooks, getBookDetails, PAGE_SIZE } from '../api/openLibrary'

export const CATEGORIES = [
  { value: 'all', label: 'Все' },
  { value: 'fiction', label: 'Художественная' },
  { value: 'fantasy', label: 'Фэнтези' },
  { value: 'science_fiction', label: 'Фантастика' },
  { value: 'mystery', label: 'Детективы' },
  { value: 'romance', label: 'Романы' },
  { value: 'history', label: 'История' },
  { value: 'science', label: 'Наука' },
  { value: 'biography', label: 'Биографии' },
  { value: 'horror', label: 'Ужасы' },
  { value: 'poetry', label: 'Поэзия' },
  { value: 'children', label: 'Детские' }
]

export const useBooksStore = defineStore('books', () => {
  // shallowRef: список большой, а глубокая реактивность для него не нужна
  const books = shallowRef([])
  const total = ref(0)
  const loading = ref(false)
  const error = ref('')

  // Кэш: при возврате со страницы книги каталог не грузится заново
  const searchCache = new Map()
  const detailsCache = new Map()

  // Чтобы старый (медленный) ответ не перезаписал новый — отменяем прошлый запрос
  let controller = null

  // API Open Library не отдаёт дальше 1000 результатов, ограничиваем пагинацию
  const totalForPagination = computed(() => Math.min(total.value, 1000))
  const totalPages = computed(() => Math.ceil(totalForPagination.value / PAGE_SIZE))

  async function fetchBooks(filters) {
    const key = JSON.stringify(filters)
    controller?.abort()
    controller = null

    if (searchCache.has(key)) {
      const cached = searchCache.get(key)
      books.value = cached.books
      total.value = cached.total
      error.value = ''
      loading.value = false
      return
    }

    const current = new AbortController()
    controller = current

    loading.value = true
    error.value = ''

    try {
      const result = await searchBooks(filters, current.signal)
      if (controller !== current) return
      books.value = result.books
      total.value = result.total
      searchCache.set(key, result)
    } catch (e) {
      if (controller !== current || axios.isCancel(e)) return
      books.value = []
      total.value = 0
      error.value = 'Не удалось загрузить каталог. Проверьте интернет и попробуйте ещё раз.'
    } finally {
      if (controller === current) loading.value = false
    }
  }

  async function fetchBookDetails(id) {
    if (detailsCache.has(id)) return detailsCache.get(id)

    const book = await getBookDetails(id)
    detailsCache.set(id, book)
    return book
  }

  return {
    books,
    total,
    loading,
    error,
    totalForPagination,
    totalPages,
    fetchBooks,
    fetchBookDetails
  }
})
