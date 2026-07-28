import { useCallback } from 'react'
import {
  StickyNote,
  CheckSquare,
  Image,
  Link,
  LayoutDashboard,
  MousePointer2,
} from 'lucide-react'
import { SIDEBAR_ITEMS, ElementType } from '../types'

const iconMap: Record<string, React.ElementType> = {
  StickyNote,
  CheckSquare,
  Image,
  Link,
  LayoutDashboard,
}

interface SidebarProps {
  activeTool: ElementType | null
  onToolSelect: (type: ElementType | null) => void
}

export default function Sidebar({ activeTool, onToolSelect }: SidebarProps) {
  const handleDragStart = useCallback(
    (e: React.DragEvent, type: ElementType) => {
      e.dataTransfer.setData('text/plain', type)
      e.dataTransfer.effectAllowed = 'copy'
      const ghost = document.createElement('div')
      ghost.style.width = '120px'
      ghost.style.height = '80px'
      ghost.style.background = 'white'
      ghost.style.border = '2px solid #3b82f6'
      ghost.style.borderRadius = '8px'
      ghost.style.position = 'absolute'
      ghost.style.top = '-1000px'
      document.body.appendChild(ghost)
      e.dataTransfer.setDragImage(ghost, 60, 40)
      setTimeout(() => document.body.removeChild(ghost), 0)
    },
    []
  )

  return (
    <div className="w-14 bg-gray-900 flex flex-col items-center py-3 gap-1 shrink-0">
      <button
        onClick={() => onToolSelect(activeTool === 'select' ? null : 'select')}
        className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${
          activeTool === 'select' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
        }`}
        title="Selecionar"
      >
        <MousePointer2 size={18} />
      </button>

      <div className="w-8 h-px bg-gray-700 my-1" />

      {SIDEBAR_ITEMS.map((item) => {
        const Icon = iconMap[item.icon]
        const isActive = activeTool === item.type

        return (
          <div
            key={item.type}
            draggable
            onDragStart={(e) => handleDragStart(e, item.type)}
            onClick={() => onToolSelect(isActive ? null : item.type)}
            className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors cursor-grab active:cursor-grabbing ${
              isActive
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
            title={`${item.label} (arraste para o canvas)`}
          >
            {Icon && <Icon size={18} />}
          </div>
        )
      })}
    </div>
  )
}
