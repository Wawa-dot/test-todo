import { ref } from 'vue'
import type { Todo } from '@/types/dataType'

export function useTodosLocal() {
  const todos = ref<Todo[]>([])

  function addTodo(text: string) {
    todos.value.push({ id: Date.now(), text, done: false, createdAt: Date.now() })
  }

  function toggle(id: number) {
    const t = todos.value.find(i => i.id === id)
    if (t) t.done = !t.done
  }

  function remove(id: number) {
    todos.value = todos.value.filter(i => i.id !== id)
  }

  function clearCompleted() {
    todos.value = todos.value.filter(i => !i.done)
  }

  return { todos, addTodo, toggle, remove, clearCompleted }
}
