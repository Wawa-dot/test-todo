<script setup>
import { ref, watch } from 'vue'
import { debounce } from '../../utils/debounce'

const props = defineProps({
  disabled: Boolean,
  isRecording: Boolean,
  modelValue: String
})

const emit = defineEmits(['send', 'input', 'update:modelValue'])

const inputValue = ref('')

watch(() => props.modelValue, (newVal) => {
  if (newVal !== undefined) {
    inputValue.value = newVal
  }
})

const debouncedInput = debounce((value) => {
  emit('input', value)
}, 300)

watch(inputValue, (newVal) => {
  debouncedInput(newVal)
  emit('update:modelValue', newVal)
})

const handleSend = () => {
  if (!inputValue.value.trim() || props.disabled) return
  
  emit('send', inputValue.value.trim())
  inputValue.value = ''
}

const handleKeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    handleSend()
  }
}
</script>

<template>
  <div class="chat-input">
    <el-input
      v-model="inputValue"
      type="textarea"
      :rows="3"
      placeholder="输入消息..."
      :disabled="disabled || isRecording"
      @keydown="handleKeydown"
    />
    <el-button
      type="primary"
      :disabled="disabled || isRecording || !inputValue.trim()"
      @click="handleSend"
    >
      发送
    </el-button>
  </div>
</template>

<style scoped>
.chat-input {
  display: flex;
  gap: 10px;
  align-items: flex-end;

  padding: 12px;
  background: #fff;
  border-radius: 12px;

  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.chat-input :deep(.el-textarea__inner) {
  border: none;
  box-shadow: none;
}

.el-button {
  height: 40px;
  border-radius: 8px;
}
</style>
