import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useCurrentUserId } from '../composables/useCurrentUser'

export const STATUSES = [
  { value: 'want', label: 'Хочу прочитать', color: 'blue' },
  { value: 'reading', label: 'Читаю', color: 'orange' },
  { value: 'finished', label: 'Прочитано', color: 'green' },
]

const keyFor = (userId) => `library_${userId}`

function normalizeBook(book) {
  return {
    id: book.id,
    title: book.title,
    authors: Array.isArray(book.authors) ? book.authors : (book.author ? [book.author] : []),
    cover: book.cover || (book.coverId ? `https://covers.openlibrary.org/b/id/${book.coverId}-M.jpg` : null),
    year: book.year || null,
    status: STATUSES.some((s) => s.value === book.status) ? book.status : 'want',
    addedAt: book.addedAt || new Date().toISOString(),
  }
}

function load(userId) {
  try {
    const saved = JSON.parse(localStorage.getItem(keyFor(userId)) || '[]')
    return Array.isArray(saved)
      ? saved.filter((book) => book && typeof book.id === 'string').map(normalizeBook)
      : []
  } catch (e) {
    return []
  }
}

export const useLibraryStore = defineStore('library', () => {
  const userId = useCurrentUserId()
  const books = ref(load(userId.value))

  
  watch(userId, (id) => {
    books.value = load(id)
  }, { flush: 'sync' })

  watch(
    books,
    (value) => {
      try {
        localStorage.setItem(keyFor(userId.value), JSON.stringify(value))
      } catch (e) {
        
      }
    },
    { deep: true, flush: 'sync' },
  )

  const counts = computed(() => ({
    all: books.value.length,
    want: books.value.filter((b) => b.status === 'want').length,
    reading: books.value.filter((b) => b.status === 'reading').length,
    finished: books.value.filter((b) => b.status === 'finished').length,
  }))

  const isFavorite = (id) => books.value.some((b) => b.id === id)
  const getStatus = (id) => books.value.find((b) => b.id === id)?.status ?? null

  function addBook(book, status = 'want') {
    if (isFavorite(book.id)) return
    books.value.unshift(normalizeBook({ ...book, status, addedAt: new Date().toISOString() }))
  }

  function removeBook(id) {
    books.value = books.value.filter((b) => b.id !== id)
  }

  function toggleFavorite(book) {
    if (isFavorite(book.id)) removeBook(book.id)
    else addBook(book)
  }

  function setStatus(id, status) {
    if (!STATUSES.some((s) => s.value === status)) return
    const book = books.value.find((b) => b.id === id)
    if (book) book.status = status
  }

  return { books, counts, isFavorite, getStatus, addBook, removeBook, toggleFavorite, setStatus }
})
