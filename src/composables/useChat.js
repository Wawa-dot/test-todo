import { ref } from 'vue'
import { createMessage } from '../types/chat'

export function useChat() {
  const messages = ref([])
  const isGenerating = ref(false)

  const addMessage = (role, content) => {
    const message = createMessage(role, content)
    messages.value.push(message)
    return message
  }

  const clearMessages = () => {
    messages.value = []
  }

  return {
    messages,
    isGenerating,
    addMessage,
    clearMessages
  }
}
