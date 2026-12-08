import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '../composables/useAuth'
const routes = [
  { path: '/', name: 'home', component: () => import('../views/HomeView.vue') },
  { path: '/catalog', name: 'catalog', component: () => import('../views/CatalogView.vue') },
  { path: '/book/:id', name: 'book', component: () => import('../views/BookView.vue') },
  { path: '/favorites', name: 'favorites', component: () => import('../views/FavoritesView.vue'), meta: { requiresAuth: true } },
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
  { path: '/register', name: 'register', component: () => import('../views/RegisterView.vue') },
  { path: '/admin', name: 'admin', component: () => import('../views/AdminView.vue'), meta: { requiresAuth: true, roles: ['admin'] } },
    { path: '/library', name: 'library', component: () => import('../views/LibraryView.vue'), meta: { requiresAuth: true } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})


router.beforeEach((to) => {
  const { isAuth, isAdmin } = useAuth()

  if (to.meta.requiresAuth && !isAuth.value) {
    return '/login'
  }

  if (to.meta.roles) {
    const role = isAdmin.value ? 'admin' : 'user'

    if (!to.meta.roles.includes(role)) {
      return '/'
    }
  }
})

export default router
