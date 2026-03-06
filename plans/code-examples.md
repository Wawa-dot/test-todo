# 核心代码实现示例

本文档提供关键模块的精简代码实现示例，遵循最小化原则。

## 1. Composables 实现

### [`useChat.js`](src/composables/useChat.js)

```javascript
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

  const updateLastMessage = (content) => {
    if (messages.value.length > 0) {
      const lastMsg = messages.value[messages.value.length - 1]
      lastMsg.content = content
    }
  }

  const clearMessages = () => {
    messages.value = []
  }

  return {
    messages,
    isGenerating,
    addMessage,
    updateLastMessage,
    clearMessages
  }
}
```

### [`useStreamChat.js`](src/composables/useStreamChat.js)

```javascript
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

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const tokens = parseSSEChunk(chunk)

        for (const token of tokens) {
          if (token) onChunk(token)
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
```

### [`useAutoScroll.js`](src/composables/useAutoScroll.js)

```javascript
import { ref, nextTick } from 'vue'

export function useAutoScroll(containerRef) {
  const isAutoScrollEnabled = ref(true)

  const scrollToBottom = (smooth = true) => {
    nextTick(() => {
      if (!containerRef.value || !isAutoScrollEnabled.value) return

      requestAnimationFrame(() => {
        containerRef.value.scrollTo({
          top: containerRef.value.scrollHeight,
          behavior: smooth ? 'smooth' : 'auto'
        })
      })
    })
  }

  const handleScroll = () => {
    if (!containerRef.value) return

    const { scrollTop, scrollHeight, clientHeight } = containerRef.value
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50

    isAutoScrollEnabled.value = isAtBottom
  }

  return {
    scrollToBottom,
    handleScroll,
    isAutoScrollEnabled
  }
}
```

### [`useVoiceRecorder.js`](src/composables/useVoiceRecorder.js)

```javascript
import { ref } from 'vue'
import RecordRTC from 'recordrtc'

export function useVoiceRecorder() {
  const isRecording = ref(false)
  const recorder = ref(null)
  const audioBlob = ref(null)

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      
      recorder.value = new RecordRTC(stream, {
        type: 'audio',
        mimeType: 'audio/webm'
      })

      recorder.value.startRecording()
      isRecording.value = true
    } catch (error) {
      throw new Error('无法访问麦克风')
    }
  }

  const stopRecording = () => {
    return new Promise((resolve) => {
      if (!recorder.value) {
        resolve(null)
        return
      }

      recorder.value.stopRecording(() => {
        audioBlob.value = recorder.value.getBlob()
        isRecording.value = false
        
        // 停止所有音频轨道
        recorder.value.stream.getTracks().forEach(track => track.stop())
        
        resolve(audioBlob.value)
      })
    })
  }

  return {
    isRecording,
    audioBlob,
    startRecording,
    stopRecording
  }
}
```

## 2. Utils 实现

### [`sseParser.js`](src/utils/sseParser.js)

```javascript
export function parseSSEChunk(chunk) {
  const tokens = []
  const lines = chunk.split('\n')

  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const data = line.slice(6).trim()
      if (data === '[DONE]') break

      try {
        const json = JSON.parse(data)
        const content = json.choices?.[0]?.delta?.content
        if (content) tokens.push(content)
      } catch (e) {
        // 跳过解析错误
      }
    }
  }

  return tokens
}
```

### [`debounce.js`](src/utils/debounce.js)

```javascript
export function debounce(fn, delay) {
  let timer = null
  return function (...args) {
    clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), delay)
  }
}

export function throttle(fn, delay) {
  let last = 0
  return function (...args) {
    const now = Date.now()
    if (now - last >= delay) {
      last = now
      fn.apply(this, args)
    }
  }
}
```

### [`formatters.js`](src/utils/formatters.js)

```javascript
export function formatTimestamp(date) {
  const d = new Date(date)
  return d.toLocaleString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
```

## 3. Types 定义

### [`chat.js`](src/types/chat.js)

```javascript
export const MessageRole = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system'
}

export function createMessage(role, content) {
  return {
    id: Date.now() + Math.random(),
    role,
    content,
    timestamp: new Date().toISOString()
  }
}
```

## 4. Components 实现

### [`MessageList.vue`](src/components/chat/MessageList.vue)

```vue
<script setup>
import { RecycleScroller } from 'vue-virtual-scroller'
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css'
import MessageItem from './MessageItem.vue'
import StreamingIndicator from './StreamingIndicator.vue'

defineProps({
  messages: Array,
  isGenerating: Boolean
})
</script>

<template>
  <div class="message-list">
    <RecycleScroller
      :items="messages"
      :item-size="80"
      key-field="id"
      class="scroller"
    >
      <template #default="{ item }">
        <MessageItem :message="item" />
      </template>
    </RecycleScroller>

    <StreamingIndicator v-if="isGenerating" />
  </div>
</template>

<style scoped>
.message-list {
  flex: 1;
  overflow: hidden;
}

.scroller {
  height: 100%;
}
</style>
```

### [`MessageItem.vue`](src/components/chat/MessageItem.vue)

```vue
<script setup>
import { computed } from 'vue'
import MarkdownIt from 'markdown-it'
import { formatTimestamp } from '../../utils/formatters'

const props = defineProps({
  message: Object
})

const md = new MarkdownIt()

const renderedContent = computed(() => {
  return md.render(props.message.content)
})

const isUser = computed(() => props.message.role === 'user')
</script>

<template>
  <div :class="['message-item', isUser ? 'user' : 'assistant']">
    <div class="message-content" v-html="renderedContent"></div>
    <div class="message-time">{{ formatTimestamp(message.timestamp) }}</div>
  </div>
</template>

<style scoped>
.message-item {
  padding: 16px;
  margin: 8px 0;
}

.user {
  text-align: right;
}

.assistant {
  text-align: left;
}

.message-content {
  display: inline-block;
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 12px;
  word-wrap: break-word;
}

.user .message-content {
  background: #0284c7;
  color: white;
}

.assistant .message-content {
  background: #fff;
  border: 1px solid #e8e8e8;
}

.message-time {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}
</style>
```

### [`ChatInput.vue`](src/components/chat/ChatInput.vue)

```vue
<script setup>
import { ref } from 'vue'

const props = defineProps({
  disabled: Boolean
})

const emit = defineEmits(['send'])

const inputValue = ref('')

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
      :disabled="disabled"
      @keydown="handleKeydown"
    />
    <el-button
      type="primary"
      :disabled="disabled || !inputValue.trim()"
      @click="handleSend"
    >
      发送
    </el-button>
  </div>
</template>

<style scoped>
.chat-input {
  padding: 16px;
  background: #fff;
  border-top: 1px solid #e8e8e8;
}

.el-button {
  margin-top: 8px;
}
</style>
```

### [`VoiceRecorder.vue`](src/components/chat/VoiceRecorder.vue)

```vue
<script setup>
import { useVoiceRecorder } from '../../composables/useVoiceRecorder'
import { ElMessage } from 'element-plus'

const emit = defineEmits(['record-complete'])

const { isRecording, startRecording, stopRecording } = useVoiceRecorder()

const handleMouseDown = async () => {
  try {
    await startRecording()
  } catch (error) {
    ElMessage.error(error.message)
  }
}

const handleMouseUp = async () => {
  const blob = await stopRecording()
  if (blob) {
    emit('record-complete', blob)
  }
}
</script>

<template>
  <div class="voice-recorder">
    <el-button
      circle
      :type="isRecording ? 'danger' : 'primary'"
      @mousedown="handleMouseDown"
      @mouseup="handleMouseUp"
      @touchstart="handleMouseDown"
      @touchend="handleMouseUp"
    >
      <el-icon><Microphone /></el-icon>
    </el-button>
    <span v-if="isRecording" class="recording-text">录音中...</span>
  </div>
</template>

<style scoped>
.voice-recorder {
  display: flex;
  align-items: center;
  gap: 8px;
}

.recording-text {
  color: #f56c6c;
  font-size: 14px;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
</style>
```

### [`StreamingIndicator.vue`](src/components/chat/StreamingIndicator.vue)

```vue
<template>
  <div class="streaming-indicator">
    <div class="dot"></div>
    <div class="dot"></div>
    <div class="dot"></div>
  </div>
</template>

<style scoped>
.streaming-indicator {
  display: flex;
  gap: 4px;
  padding: 16px;
}

.dot {
  width: 8px;
  height: 8px;
  background: #0284c7;
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out;
}

.dot:nth-child(2) {
  animation-delay: 0.2s;
}

.dot:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes bounce {
  0%, 60%, 100% {
    transform: translateY(0);
  }
  30% {
    transform: translateY(-10px);
  }
}
</style>
```

## 5. 主页面集成

### [`AIView.vue`](src/views/AIView.vue) - 重构版

```vue
<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import MessageList from '../components/chat/MessageList.vue'
import ChatInput from '../components/chat/ChatInput.vue'
import VoiceRecorder from '../components/chat/VoiceRecorder.vue'
import { useChat } from '../composables/useChat'
import { useStreamChat } from '../composables/useStreamChat'
import { useAutoScroll } from '../composables/useAutoScroll'

const chatContainer = ref(null)

const { messages, isGenerating, addMessage, updateLastMessage } = useChat()
const { streamChat, stopGeneration } = useStreamChat()
const { scrollToBottom } = useAutoScroll(chatContainer)

// 初始消息
addMessage('assistant', '你好！我是你的AI助手，有什么可以帮助你的吗？')

const handleSend = async (content) => {
  addMessage('user', content)
  isGenerating.value = true

  const apiMessages = messages.value.map(m => ({
    role: m.role,
    content: m.content
  }))

  const aiMessage = addMessage('assistant', '')

  await streamChat(
    apiMessages,
    (token) => {
      aiMessage.content += token
      scrollToBottom()
    },
    () => {
      isGenerating.value = false
      scrollToBottom()
    },
    (error) => {
      isGenerating.value = false
      ElMessage.error('获取回复失败')
      console.error(error)
    }
  )
}

const handleVoiceComplete = (blob) => {
  // TODO: 实现语音转文字
  ElMessage.info('语音功能开发中')
}
</script>

<template>
  <div class="ai-view">
    <div class="chat-container" ref="chatContainer">
      <MessageList :messages="messages" :is-generating="isGenerating" />
    </div>

    <div class="input-area">
      <ChatInput :disabled="isGenerating" @send="handleSend" />
      <VoiceRecorder @record-complete="handleVoiceComplete" />
    </div>
  </div>
</template>

<style scoped>
.ai-view {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chat-container {
  flex: 1;
  overflow: hidden;
}

.input-area {
  display: flex;
  gap: 8px;
  align-items: flex-end;
}
</style>
```

## 6. Vite 配置优化

### [`vite.config.js`](vite.config.js)

```javascript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'element-plus': ['element-plus'],
          'markdown': ['markdown-it'],
          'recorder': ['recordrtc'],
          'virtual-scroller': ['vue-virtual-scroller']
        }
      }
    },
    chunkSizeWarningLimit: 1000
  }
})
```

## 7. 路由懒加载配置

### [`router/index.js`](src/router/index.js) - 更新

```javascript
import { createRouter, createWebHistory } from 'vue-router'
import { defineAsyncComponent } from 'vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/todo',
    name: 'todo',
    component: () => import('../views/TodoView.vue')
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('../views/AboutView.vue')
  },
  {
    path: '/ai',
    name: 'ai',
    component: () => import('../views/AIView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
```

---

## 实现要点总结

1. **最小化原则**：每个模块只包含核心功能，无冗余代码
2. **单一职责**：每个 Composable 和组件职责明确
3. **可组合性**：模块间低耦合，易于组合和复用
4. **性能优先**：虚拟列表、防抖、懒加载等优化内置
5. **错误处理**：关键路径都有错误捕获和用户提示

这些代码示例展示了核心实现逻辑，实际开发时可根据需求调整细节。
