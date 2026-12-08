import { computed } from 'vue'
export function useCurrentUserId() {
  return computed(() => 'guest')
}