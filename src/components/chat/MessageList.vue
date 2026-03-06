<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { RecycleScroller } from 'vue3-virtual-scroller'
import 'vue3-virtual-scroller/dist/vue3-virtual-scroller.css'
import MessageItem from './MessageItem.vue'
import StreamingIndicator from './StreamingIndicator.vue'

const props = defineProps({
  messages: Array,
  isGenerating: Boolean
})

defineExpose({ scrollToBottom })

const scrollContainer = ref(null)
const useVirtual = computed(() => props.messages.length > 50)
const isUserScrolling = ref(false)
let scrollTimeout = null

const handleScroll = () => {
  isUserScrolling.value = true
  clearTimeout(scrollTimeout)
  scrollTimeout = setTimeout(() => {
    const container = scrollContainer.value
    if (container) {
      const { scrollTop, scrollHeight, clientHeight } = container
      isUserScrolling.value = scrollHeight - scrollTop - clientHeight > 100
    }
  }, 150)
}

function scrollToBottom() {
  if (isUserScrolling.value) return
  nextTick(() => {
    const container = scrollContainer.value
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  })
}

watch(() => props.messages.length, () => {
  if (!isUserScrolling.value) scrollToBottom()
})
</script>

<template>
  <div class="message-list" ref="scrollContainer" @scroll="handleScroll">
    <RecycleScroller
      v-if="useVirtual"
      :items="messages"
      :item-size="120"
      key-field="id"
      class="scroller"
    >
      <template #default="{ item }">
        <MessageItem :message="item" />
      </template>
    </RecycleScroller>
    
    <div v-else class="messages-wrapper">
      <MessageItem
        v-for="message in messages"
        :key="message.id"
        :message="message"
      />
    </div>
    
    <StreamingIndicator v-if="isGenerating" />
  </div>
</template>

<style scoped>
.message-list {
  height: 100%;
  overflow-y: auto;
  padding: 20px;
  background: #fafafa;
}

.scroller {
  height: 100%;
}

.messages-wrapper {
  min-height: 100%;
}
</style>
