<script setup>
import { ref, computed, watch } from 'vue'
import { DynamicScroller, DynamicScrollerItem } from 'vue3-virtual-scroller'
import 'vue3-virtual-scroller/dist/vue3-virtual-scroller.css'
import MessageItem from './MessageItem.vue'
import StreamingIndicator from './StreamingIndicator.vue'
import { useVoiceState } from '../../composables/useVoiceState'
import { useAutoScroll } from '../../composables/useAutoScroll'

const props = defineProps({
  messages: Array,
  isGenerating: Boolean
})

const { voiceState } = useVoiceState()
const scrollContainer = ref(null)
const { scrollToBottom, handleScroll } = useAutoScroll(scrollContainer)

const useVirtual = computed(() => props.messages.length > 50)

defineExpose({ scrollToBottom })

watch(() => props.messages.length, () => scrollToBottom())
</script>

<template>
  <div class="message-list" ref="scrollContainer" @scroll="handleScroll">
    <div v-if="voiceState === 'recording'" class="recording-banner">
      🎤 正在录音...
    </div>
    
    <DynamicScroller
      v-if="useVirtual"
      :items="messages"
      :min-item-size="80"
      key-field="id"
      class="scroller"
    >
      <template #default="{ item, index, active }">
        <DynamicScrollerItem
          :item="item"
          :active="active"
          :data-index="index"
        >
          <MessageItem :message="item" />
          
        </DynamicScrollerItem>
      </template>
    </DynamicScroller>
    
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
  position: relative;
}

.recording-banner {
  position: sticky;
  top: 0;
  z-index: 10;
  background: #ffc107;
  color: #333;
  padding: 8px 16px;
  text-align: center;
  font-size: 14px;
  border-radius: 8px;
  margin-bottom: 12px;
}

.scroller {
  height: 100%;
}

.messages-wrapper {
  min-height: 100%;
}
</style>
