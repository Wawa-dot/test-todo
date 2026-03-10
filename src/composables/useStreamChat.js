import { ref } from 'vue'
import { parseSSEChunk } from '../utils/sseParser'

export function useStreamChat() {
  const abortController = ref(null)
// // 参数1: messages    - 消息历史（数组）
  // 参数2: onChunk      - 收到 token 时的回调（函数）
  // 参数3: onComplete   - 完成时的回调（函数）
  // 参数4: onError      - 出错时的回调（函数）

  //  把值给了这个回调函数，后面要用的时候，再去   定义这个 回调函数（用箭头函数）  内部的执行逻辑，   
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
      const decoder = new TextDecoder()     // TextDecoder('utf-8', { stream: true })
      let buffer = ''    // SSE 缓冲区

      while (true) {
        const { done, value } = await reader.read()   // 拿到读取器之后，等待读取
        if (done) break

        buffer += decoder.decode(value, { stream: true })  // // Step 1: TextDecoder 解码（内部拼接）
        console.log('Buffer:', buffer)
        const { tokens, remainingBuffer } = parseSSEChunk(buffer)   // // Step 2: 尝试解析 SSE, parseSSEChunk 按 \n\n 分割：
        console.log('Tokens:', tokens)
        buffer = remainingBuffer     // // 存下不完整的，等下次

        for (const token of tokens) {
          if (token) {
            console.log('Calling onChunk with:', token)
            onChunk(token)    // // 调用回调onChunk，更新 Vue 的 ref，显示到页面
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
