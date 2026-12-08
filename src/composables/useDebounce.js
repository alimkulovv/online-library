import { ref, watch, onBeforeUnmount } from 'vue'

// Возвращает копию source, которая обновляется только через delay мс
// после того, как пользователь перестал печатать. Меньше лишних запросов к API.
export function useDebounce(source, delay = 500) {
  const debounced = ref(source.value)
  let timer = null

  watch(source, (value) => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })

  onBeforeUnmount(() => clearTimeout(timer))

  return debounced
}
