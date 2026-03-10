<script setup>
import { Microphone } from '@element-plus/icons-vue'
import { useVoiceRecorder } from '../../composables/useVoiceRecorder'
import { useVoiceState } from '../../composables/useVoiceState'
import { ElMessage } from 'element-plus'

const emit = defineEmits(['record-complete'])

const { isRecording, startRecording, stopRecording } = useVoiceRecorder()
const { setState } = useVoiceState()

const handleClick = async () => {
  if (isRecording.value) {
    setState('processing')
    const text = await stopRecording()
    if (text) {
      emit('record-complete', text)
      setState('done')
      setTimeout(() => setState('idle'), 500)
    } else {
      setState('idle')
    }
  } else {
    try {
      await startRecording()
      setState('recording')
    } catch (error) {
      ElMessage.error(error.message)
      setState('idle')
    }
  }
}
</script>

<template>
  <div class="voice-recorder">
    <el-button
      circle
      :type="isRecording ? 'danger' : 'primary'"
      @click="handleClick"
    >
      <el-icon><Microphone /></el-icon>
    </el-button>
    <span v-if="isRecording" class="recording-text">点击停止</span>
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
