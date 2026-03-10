<script setup>
import { ref, defineAsyncComponent } from 'vue'
import { ElMessage } from 'element-plus'
import { useChat } from '../composables/useChat'
import { useStreamChat } from '../composables/useStreamChat'

const MessageList = defineAsyncComponent(() => import('../components/chat/MessageList.vue'))
const ChatInput = defineAsyncComponent(() => import('../components/chat/ChatInput.vue'))
const VoiceRecorder = defineAsyncComponent(() => import('../components/chat/VoiceRecorder.vue'))

const messageListRef = ref(null)
const inputText = ref('')

const { messages, isGenerating, addMessage } = useChat()
const { streamChat, stopGeneration } = useStreamChat()

addMessage('assistant', '你好！我是你的AI助手，有什么可以帮助你的吗？')

const handleSend = async (content) => {
  addMessage('user', content)
  isGenerating.value = true

  //   // 2. 准备 API 需要的历史记录
  const apiMessages = messages.value.map(m => ({
    role: m.role,
    content: m.content
  }))

  const aiMessageIndex = messages.value.length
  addMessage('assistant', '')

  await streamChat(
    apiMessages,   // 参数1：消息历史
    (token) => {  // 参数2：onChunk，每收到一个字执行
      messages.value[aiMessageIndex].content += token     // 实时更新 AI 消息内容
      messageListRef.value?.scrollToBottom()             // // 实时滚动到底部
    },
    () => {                                            //  // 参数3：onComplete，流结束执行
      isGenerating.value = false
      messageListRef.value?.scrollToBottom()
    },
    (error) => {                                        // // 参数4：onError，出错执行
      isGenerating.value = false
      ElMessage.error('获取回复失败')
      console.error(error)
    }
  )
}

const handleStop = () => {
  stopGeneration()
  isGenerating.value = false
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
        <ChatInput v-model="inputText" :disabled="isGenerating" :is-generating="isGenerating" @send="handleSend" @stop="handleStop" />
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
