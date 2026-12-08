import { ref, shallowRef } from 'vue'

// Общая обёртка для запросов: data + loading + error в одном месте
export function useAsync(fn, errorText = 'Не удалось загрузить данные') {
  const data = shallowRef(null)
  const loading = ref(false)
  const error = ref('')

  async function execute(...args) {
    loading.value = true
    error.value = ''

    try {
      data.value = await fn(...args)
    } catch (e) {
      data.value = null
      error.value = e.response?.status === 404 ? 'Ничего не найдено' : errorText
    } finally {
      loading.value = false
    }
  }

  return { data, loading, error, execute }
}
