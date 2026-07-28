import { useCallback } from 'react'
import { useBoardStore } from '../store/useBoardStore'
import { Share2, CheckCircle2, Clock } from 'lucide-react'

export default function TopBar() {
  const { getCurrentBoard, updateBoardName, lastSaved } = useBoardStore()
  const board = getCurrentBoard()

  const handleNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (board) {
        updateBoardName(board.id, e.target.value)
      }
    },
    [board, updateBoardName]
  )

  const handleShare = useCallback(() => {
    alert('Link de compartilhamento copiado! (Simulado)')
  }, [])

  const timeSinceSaved = lastSaved
    ? new Date(lastSaved).toLocaleTimeString()
    : '--'

  return (
    <div className="h-12 bg-white border-b border-gray-200 flex items-center px-4 gap-4 shrink-0">
      <input
        value={board?.name ?? 'Meu Quadro'}
        onChange={handleNameChange}
        className="text-sm font-medium text-gray-700 bg-transparent border-none outline-none hover:bg-gray-100 rounded px-2 py-1 focus:bg-white focus:ring-1 focus:ring-blue-400 transition-colors"
      />

      <div className="flex items-center gap-1.5 ml-auto text-xs text-gray-400">
        <CheckCircle2 size={14} className="text-green-500" />
        <span>Salvo às {timeSinceSaved}</span>
      </div>

      <button
        onClick={handleShare}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
      >
        <Share2 size={14} />
        <span>Compartilhar</span>
      </button>
    </div>
  )
}
