import { ref } from 'vue'

const voiceState = ref('idle') // idle | recording | processing | done

export function useVoiceState() {
  const setState = (state) => {
    voiceState.value = state
  }

  return {
    voiceState,
    setState
  }
}
