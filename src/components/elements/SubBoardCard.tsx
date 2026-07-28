import { useCallback } from 'react'
import { SubBoardContent } from '../../types'
import { useBoardStore } from '../../store/useBoardStore'
import { LayoutDashboard, ChevronRight } from 'lucide-react'

interface SubBoardCardProps {
  elementId: string
  content: SubBoardContent
}

export default function SubBoardCard({ elementId, content }: SubBoardCardProps) {
  const { getBoardById, updateBoardName, setCurrentBoard } = useBoardStore()
  const subBoard = getBoardById(content.boardId)

  const handleDoubleClick = useCallback(() => {
    setCurrentBoard(content.boardId)
  }, [content.boardId, setCurrentBoard])

  const handleNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      updateBoardName(content.boardId, e.target.value)
    },
    [content.boardId, updateBoardName]
  )

  const elementCount = subBoard?.elements.length ?? 0

  return (
    <div
      className="flex flex-col h-full bg-white border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 transition-colors group"
      onDoubleClick={handleDoubleClick}
    >
      <div className="flex-1 flex flex-col items-center justify-center p-4 gap-2">
        <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
          <LayoutDashboard size={24} className="text-blue-500" />
        </div>
        <input
          value={subBoard?.name ?? 'Sub-Quadro'}
          onChange={handleNameChange}
          onClick={(e) => e.stopPropagation()}
          className="text-sm font-medium text-center bg-transparent outline-none border-none w-full hover:bg-gray-50 rounded px-2 py-0.5"
        />
        <p className="text-xs text-gray-400">
          {elementCount} {elementCount === 1 ? 'elemento' : 'elementos'}
        </p>
      </div>
      <div className="px-3 py-2 border-t border-dashed border-gray-200 flex items-center justify-between text-xs text-gray-400 group-hover:text-blue-500 transition-colors">
        <span>Abrir quadro</span>
        <ChevronRight size={14} />
      </div>
    </div>
  )
}
