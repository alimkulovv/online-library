<script setup>
import { computed } from 'vue'
import { Button as AButton, Tooltip as ATooltip } from 'ant-design-vue'
import { useLibraryStore } from '../stores/library'


const props = defineProps({ book: { type: Object, required: true } })

const store = useLibraryStore()
const active = computed(() => store.isFavorite(props.book.id))
</script>

<template>
  <a-tooltip :title="active ? 'Remove from my library' : 'Add to my library'">
    <a-button
      shape="circle"
      :type="active ? 'primary' : 'default'"
      :danger="active"
      @click.stop.prevent="store.toggleFavorite(book)"
    >
      {{ active ? '♥' : '♡' }}
    </a-button>
  </a-tooltip>
</template>