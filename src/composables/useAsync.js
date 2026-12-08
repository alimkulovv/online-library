import { ref, shallowRef } from 'vue'

// Общая обёртка для запросов: data + loading + error в одном месте
export function useAsync(fn, errorText = 'Не удалось загрузить данные') {
  const data = shallowRef(null)
  const loading = ref(false)
  const error = ref('')
  let requestId = 0

  async function execute(...args) {
    const current = ++requestId
    loading.value = true
    error.value = ''

    try {
      const result = await fn(...args)
      if (current === requestId) data.value = result
    } catch (e) {
      if (current !== requestId) return
      data.value = null
      error.value = e.response?.status === 404 ? 'Ничего не найдено' : errorText
    } finally {
      if (current === requestId) loading.value = false
    }
  }

  return { data, loading, error, execute }
}
