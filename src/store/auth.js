
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token'))
  const user = ref(JSON.parse(localStorage.getItem('user')) || null)
  const loading = ref(false)
  const error = ref('')

  const isAuth = computed(() => !!token.value)
  const role = computed(() => user.value?.role || null)


async function login(username, password) {
  loading.value = true
  error.value = ''

  try {
    const savedUsers = JSON.parse(
      localStorage.getItem('registeredUsers') || '[]'
    )

    const localUser = savedUsers.find(
      u => u.username.toLowerCase() === username.trim().toLowerCase()
    )

    if (localUser) {
      if (localUser.password !== password) {
        throw new Error('Неверный пароль')
      }

      user.value = {
        id: localUser.id,
        username: localUser.username,
        email: localUser.email,
        role: 'user'
      }

      token.value = `local-${localUser.id}-${Date.now()}`
    } else {
      const res = await api.post('/auth/login', {
        username: username.trim(),
        password: password
      })

      token.value = res.data.accessToken

      user.value = {
        id: res.data.id,
        username: res.data.username,
        firstName: res.data.firstName,
        lastName: res.data.lastName,
        email: res.data.email,
        role: res.data.username === 'emilys' ? 'admin' : 'user'
      }
    }

    localStorage.setItem('token', token.value)
    localStorage.setItem('user', JSON.stringify(user.value))

  } catch (e) {
    token.value = null
    user.value = null

    localStorage.removeItem('token')
    localStorage.removeItem('user')

    error.value = 'Неверный логин или пароль'
    throw e
  } finally {
    loading.value = false
  }
}


  function logout() {
    token.value = null
    user.value = null

    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return {
    token,
    user,
    loading,
    error,
    isAuth,
    role,
    login,
    logout
  }
})
