export function parseSSEChunk(buffer) {
  const tokens = []
  const lines = buffer.split('\n')
  let processedLines = 0

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    
    if (!line) {
      processedLines = i + 1
      continue
    }
    
    if (line.startsWith('data: ')) {
      const data = line.slice(6)
      if (data === '[DONE]') {
        processedLines = i + 1
        break
      }

      try {
        const json = JSON.parse(data)
        const content = json.choices?.[0]?.delta?.content
        if (content) {
          tokens.push(content)
        }
        processedLines = i + 1
      } catch (e) {
        // 不完整的JSON，保留在buffer中
        if (i === lines.length - 1) {
          break
        }
      }
    } else {
      processedLines = i + 1
    }
  }

  const remainingBuffer = lines.slice(processedLines).join('\n')
  return { tokens, remainingBuffer }
}
