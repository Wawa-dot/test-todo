import { ref, nextTick } from 'vue'

export function useAutoScroll(containerRef) {

  const isAutoScrollEnabled = ref(true)

  const scrollToBottom = (smooth = true) => {
    nextTick(() => {
      // 没有容器 → 不滚   ； 禁止自动滚 → 不滚
      if (!containerRef.value || !isAutoScrollEnabled.value) return
      // 在浏览器下一帧执行
      requestAnimationFrame(() => {
        containerRef.value.scrollTo({
          top: containerRef.value.scrollHeight,
          behavior: smooth ? 'smooth' : 'auto'
        })
      })
    })
  }

  // 判断用户是不是在底部
  const handleScroll = () => {

    if (!containerRef.value) return

// scrollTop	已经滚动的距离
// scrollHeight	内容总高度
// clientHeight	可视高度
    const { scrollTop, scrollHeight, clientHeight } = containerRef.value
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 50
    //如果用户在底部 ，即没有查看历史消息：允许自动滚动
    isAutoScrollEnabled.value = isAtBottom
  }

  return {
    scrollToBottom,
    handleScroll,
    isAutoScrollEnabled
  }
}
