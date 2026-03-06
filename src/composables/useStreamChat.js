import { ref } from 'vue'
import { parseSSEChunk } from '../utils/sseParser'

export function useStreamChat() {
  const abortController = ref(null)

  const streamChat = async (messages, onChunk, onComplete, onError) => {
    abortController.value = new AbortController()

    try {
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
        signal: abortController.value.signal
      })

      if (!response.ok) throw new Error('请求失败')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        console.log('Buffer:', buffer)
        const { tokens, remainingBuffer } = parseSSEChunk(buffer)
        console.log('Tokens:', tokens)
        buffer = remainingBuffer

        for (const token of tokens) {
          if (token) {
            console.log('Calling onChunk with:', token)
            onChunk(token)
          }
        }
      }

      onComplete()
    } catch (error) {
      if (error.name !== 'AbortError') {
        onError(error)
      }
    }
  }

  const stopGeneration = () => {
    if (abortController.value) {
      abortController.value.abort()
    }
  }

  return {
    streamChat,
    stopGeneration
  }
}
