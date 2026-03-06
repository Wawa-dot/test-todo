<script setup>
import { ref, defineAsyncComponent } from 'vue'
import { ElMessage } from 'element-plus'
import { useChat } from '../composables/useChat'
import { useStreamChat } from '../composables/useStreamChat'
import { useVoiceRecorder } from '../composables/useVoiceRecorder'

const MessageList = defineAsyncComponent(() => import('../components/chat/MessageList.vue'))
const ChatInput = defineAsyncComponent(() => import('../components/chat/ChatInput.vue'))
const VoiceRecorder = defineAsyncComponent(() => import('../components/chat/VoiceRecorder.vue'))

const messageListRef = ref(null)
const inputText = ref('')

const { messages, isGenerating, addMessage } = useChat()
const { streamChat } = useStreamChat()
const { isRecording } = useVoiceRecorder()

addMessage('assistant', '你好！我是你的AI助手，有什么可以帮助你的吗？')

const handleSend = async (content) => {
  addMessage('user', content)
  isGenerating.value = true

  const apiMessages = messages.value.map(m => ({
    role: m.role,
    content: m.content
  }))

  const aiMessageIndex = messages.value.length
  addMessage('assistant', '')

  await streamChat(
    apiMessages,
    (token) => {
      messages.value[aiMessageIndex].content += token
      messageListRef.value?.scrollToBottom()
    },
    () => {
      isGenerating.value = false
      messageListRef.value?.scrollToBottom()
    },
    (error) => {
      isGenerating.value = false
      ElMessage.error('获取回复失败')
      console.error(error)
    }
  )
}

const handleVoiceComplete = (text) => {
  inputText.value = text
}
</script>

<template>
  <div class="ai-view">
    <Suspense>
      <MessageList ref="messageListRef" :messages="messages" :is-generating="isGenerating" />
    </Suspense>

    <div class="input-area">
      <Suspense>
        <ChatInput v-model="inputText" :disabled="isGenerating" :is-recording="isRecording" @send="handleSend" />
      </Suspense>
      <Suspense>
        <VoiceRecorder @record-complete="handleVoiceComplete" />
      </Suspense>
    </div>
  </div>
</template>

<style scoped>
.ai-view {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.input-area {
  display: flex;
  gap: 8px;
  align-items: flex-end;
}

.input-area :deep(.chat-input) {
  flex: 1;
}
</style>
