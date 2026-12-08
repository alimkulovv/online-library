<script setup>
import { computed } from 'vue'
import { Select as ASelect } from 'ant-design-vue'
import { useLibraryStore, STATUSES } from '../stores/library'

const props = defineProps({ bookId: { type: String, required: true } })

const store = useLibraryStore()
const options = STATUSES.map(({ value, label }) => ({ value, label }))

const status = computed({
  get: () => store.getStatus(props.bookId),
  set: (value) => store.setStatus(props.bookId, value),
})
</script>

<template>
  <a-select v-model:value="status" :options="options" style="min-width: 150px" />
</template>