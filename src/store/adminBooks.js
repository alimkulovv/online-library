import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAdminBooksStore = defineStore('adminBooks', () => {
  const books = ref(JSON.parse(localStorage.getItem('adminBooks')) || [])

  function save() {
    localStorage.setItem('adminBooks', JSON.stringify(books.value))
  }

  function addBook(book) {
    books.value.push({ id: 'admin-' + Date.now(), ...book })
    save()
  }

  function removeBook(id) {
    books.value = books.value.filter((b) => b.id !== id)
    save()
  }

  return { books, addBook, removeBook }
})
