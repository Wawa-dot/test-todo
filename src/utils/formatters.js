export function formatTimestamp(date) {
  const d = new Date(date)
  return d.toLocaleString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
