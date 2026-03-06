export const MessageRole = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system'
}

export function createMessage(role, content) {
  return {
    id: Date.now() + Math.random(),
    role,
    content,
    timestamp: new Date().toISOString()
  }
}
