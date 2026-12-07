
import { computed } from 'vue'
import { useAuthStore } from '../store/auth'

export function useAuth() {
  const auth = useAuthStore()

  const isAuth = computed(() => auth.isAuth)

  const isAdmin = computed(() => auth.role === 'admin')

  const currentUser = computed(() => auth.user)

  function logout() {
    auth.logout()
  }

  return {
    auth,
    isAuth,
    isAdmin,
    currentUser,
    logout
  }
}
