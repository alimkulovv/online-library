
import axios from 'axios'
import { useAuthStore } from '../store/auth'

export const api = axios.create({
  baseURL: 'https://dummyjson.com',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
})

api.interceptors.request.use(
  (config) => {
    const auth = useAuthStore()

    if (auth.token) {
      config.headers.Authorization = `Bearer ${auth.token}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response) {
      console.log('Ошибка сервера:', error.response.status)
    } else if (error.request) {
      console.log('Сервер не отвечает')
    } else {
      console.log('Ошибка:', error.message)
    }

    return Promise.reject(error)
  }
)
