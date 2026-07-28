import { useBoardStore } from '../store/useBoardStore'
import { ChevronRight, LayoutDashboard } from 'lucide-react'

export default function Breadcrumbs() {
  const { currentBoardId, getBoardPath, setCurrentBoard } = useBoardStore()
  const path = getBoardPath(currentBoardId)

  if (path.length <= 1) return null

  return (
    <div className="flex items-center gap-1 px-4 py-2 bg-white/80 backdrop-blur-sm border-b border-gray-200 text-sm shrink-0">
      <LayoutDashboard size={14} className="text-gray-400" />
      {path.map((board, index) => (
        <div key={board.id} className="flex items-center gap-1">
          {index > 0 && <ChevronRight size={14} className="text-gray-300" />}
          <button
            onClick={() => setCurrentBoard(board.id)}
            className={`hover:text-blue-600 transition-colors ${
              index === path.length - 1
                ? 'text-gray-800 font-medium'
                : 'text-gray-500'
            }`}
          >
            {board.name}
          </button>
        </div>
      ))}
    </div>
  )
}
