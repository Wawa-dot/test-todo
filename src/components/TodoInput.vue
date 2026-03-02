<template>
  <el-input v-model="text" @keyup.enter="submit" placeholder="新增待办">
    <template #append>
      <el-button @click="submit">添加</el-button>
    </template>
  </el-input>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const emit = defineEmits<{
  (e: 'add', text: string): void
}>()

const text = ref('')
function submit() {
  if (!text.value.trim()) return
  emit('add', text.value.trim())
  text.value = ''
}
</script>

<style scoped></style>
