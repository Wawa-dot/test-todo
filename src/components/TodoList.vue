<template>
  <div>
    <div v-if="!todos || todos.length===0">暂无待办</div>
    <div v-else>
      <TodoItem
        v-for="t in todos"
        :key="t.id"
        :todo="t"
        @remove="$emit('remove', $event)"
        @toggle="$emit('toggle', $event)"
        @edit="onEdit"
      />
    </div>
    <div style="margin-top:8px">
      <el-button type="danger" size="small" @click="$emit('clear')">清除已完成</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Todo } from '@/types/dataType'
import TodoItem from './TodoItem.vue'

const props = defineProps<{ todos: Todo[] }>()
const emit = defineEmits<{
  (e: 'remove', id: number): void
  (e: 'toggle', id: number): void
  (e: 'edit', payload: { id: number; text: string }): void
  (e: 'clear'): void
}>()

function onEdit(payload: { id: number; text: string }) {
  emit('edit', payload)
}
</script>

<style scoped></style>
