<template>
  <div class="todo-item">
    <el-checkbox v-model="localDone" @change="onToggle"></el-checkbox>
    <span v-if="!editing" :class="{ done: todo.done }">{{ todo.text }}</span>
    <el-input v-else v-model="editText" size="small" class="edit-input"></el-input>
    <el-button type="text" @click="startEdit" v-if="!editing">编辑</el-button>
    <el-button type="primary" size="small" @click="saveEdit" v-if="editing">保存</el-button>
    <el-button type="danger" @click="onRemove">删除</el-button>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Todo } from '@/types/dataType'

const props = defineProps<{ todo: Todo }>()
const emit = defineEmits<{
  (e: 'remove', id: number): void
  (e: 'toggle', id: number): void
  (e: 'edit', payload: { id: number; text: string }): void
}>()

const editing = ref(false)
const editText = ref('')
const localDone = ref(props.todo.done)

watch(() => props.todo.done, v => (localDone.value = v))

function onToggle() {
  emit('toggle', props.todo.id)
}

function onRemove() {
  emit('remove', props.todo.id)
}

function startEdit() {
  editing.value = true
  editText.value = props.todo.text
}

function saveEdit() {
  emit('edit', { id: props.todo.id, text: editText.value })
  editing.value = false
}
</script>

<style scoped>
.todo-item { display:flex; align-items:center; gap:8px }
.done { text-decoration: line-through; color: #999 }
.edit-input { width: 200px }
</style>
