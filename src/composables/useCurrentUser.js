import { computed } from 'vue'
import { useAuthStore } from '../store/auth'

export function useCurrentUserId() {
  const auth = useAuthStore()
  return computed(() => auth.user?.id ?? 'guest')
}