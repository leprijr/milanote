import { useCallback, useRef, useEffect } from 'react'
import { TodoContent } from '../../types'
import { useBoardStore } from '../../store/useBoardStore'
import { Plus, Trash2 } from 'lucide-react'

interface TodoCardProps {
  elementId: string
  content: TodoContent
}

export default function TodoCard({ elementId, content }: TodoCardProps) {
  const { addTodoItem, toggleTodoItem, updateTodoText, removeTodoItem, updateElementContent } =
    useBoardStore()
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({})

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, todoId: string) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        addTodoItem(elementId)
      }
    },
    [elementId, addTodoItem]
  )

  const handleTitleChange = useCallback(
    (title: string) => {
      updateElementContent(elementId, { ...content, title })
    },
    [elementId, content, updateElementContent]
  )

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: content.color }}>
      <input
        value={content.title}
        onChange={(e) => handleTitleChange(e.target.value)}
        className="px-3 pt-3 pb-1 text-sm font-semibold bg-transparent outline-none border-none"
        placeholder="Título da lista"
      />
      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
        {content.todos.map((todo) => (
          <div key={todo.id} className="flex items-center gap-2 group">
            <input
              type="checkbox"
              checked={todo.checked}
              onChange={() => toggleTodoItem(elementId, todo.id)}
              className="w-4 h-4 rounded border-gray-300 cursor-pointer flex-shrink-0"
            />
            <input
              ref={(el) => { inputRefs.current[todo.id] = el }}
              value={todo.text}
              onChange={(e) => updateTodoText(elementId, todo.id, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, todo.id)}
              className={`flex-1 bg-transparent outline-none text-sm py-0.5 ${
                todo.checked ? 'line-through text-gray-400' : ''
              }`}
              placeholder="Nova tarefa..."
            />
            <button
              onClick={() => removeTodoItem(elementId, todo.id)}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:text-red-500"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
        <button
          onClick={() => addTodoItem(elementId)}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 mt-1 px-1"
        >
          <Plus size={14} /> Adicionar item
        </button>
      </div>
    </div>
  )
}
