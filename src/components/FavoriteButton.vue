<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { useLibraryStore } from '../store/library'
import { useAuthStore } from '../store/auth'

// book: { id, title, author, coverId }
const props = defineProps({ book: { type: Object, required: true } })

const store = useLibraryStore()
const auth = useAuthStore()
const router = useRouter()

const active = computed(() => store.isFavorite(props.book.id))

function onClick() {
  if (!auth.isAuth) {
    message.info('Войдите, чтобы добавить книгу в библиотеку')
    router.push('/login')
    return
  }
  store.toggleFavorite(props.book)
}
</script>

<template>
  <a-tooltip :title="active ? 'Убрать из библиотеки' : 'Добавить в библиотеку'">
    <a-button
      shape="circle"
      :type="active ? 'primary' : 'default'"
      :danger="active"
      @click.stop.prevent="onClick"
    >
      {{ active ? '♥' : '♡' }}
    </a-button>
  </a-tooltip>
</template>