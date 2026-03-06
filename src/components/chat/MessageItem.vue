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
