import { ref } from 'vue'

export function useVoiceRecorder() {
  const isRecording = ref(false)
  const recognition = ref(null)
  const transcript = ref('')

  const startRecording = () => {
    return new Promise((resolve, reject) => {
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        reject(new Error('浏览器不支持语音识别'))
        return
      }

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognition.value = new SpeechRecognition()
      recognition.value.lang = 'zh-CN'
      recognition.value.continuous = true
      recognition.value.interimResults = false

      recognition.value.onstart = () => {
        isRecording.value = true
        transcript.value = ''
        resolve()
      }

      recognition.value.onresult = (event) => {
        const results = Array.from(event.results)
        transcript.value = results.map(result => result[0].transcript).join('')
      }

      recognition.value.onerror = (event) => {
        isRecording.value = false
        reject(new Error('语音识别失败'))
      }

      recognition.value.start()
    })
  }

  const stopRecording = () => {
    return new Promise((resolve) => {
      if (!recognition.value) {
        resolve('')
        return
      }

      recognition.value.onend = () => {
        isRecording.value = false
        resolve(transcript.value)
      }

      recognition.value.stop()
    })
  }

  return {
    isRecording,
    transcript,
    startRecording,
    stopRecording
  }
}
