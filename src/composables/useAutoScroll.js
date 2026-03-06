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
