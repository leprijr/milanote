import { useCallback, useRef, useState, memo } from 'react'
import {
  CanvasElement,
  AnchorPosition,
  NoteContent,
  TodoContent,
  ImageContent,
  LinkContent,
  SubBoardContent,
} from '../types'
import { useBoardStore } from '../store/useBoardStore'
import NoteCard from './elements/NoteCard'
import TodoCard from './elements/TodoCard'
import ImageCard from './elements/ImageCard'
import LinkCard from './elements/LinkCard'
import SubBoardCard from './elements/SubBoardCard'
import { Trash2, GripHorizontal } from 'lucide-react'

interface CanvasItemProps {
  element: CanvasElement
  isSelected: boolean
  onAnchorDragStart: (
    elementId: string,
    anchor: AnchorPosition,
    e: React.MouseEvent
  ) => void
}

const ANCHORS: AnchorPosition[] = ['top', 'right', 'bottom', 'left']

function getAnchorOffset(
  anchor: AnchorPosition,
  width: number,
  height: number
): { x: number; y: number } {
  switch (anchor) {
    case 'top':
      return { x: width / 2, y: 0 }
    case 'right':
      return { x: width, y: height / 2 }
    case 'bottom':
      return { x: width / 2, y: height }
    case 'left':
      return { x: 0, y: height / 2 }
  }
}

function CanvasItem({ element, isSelected, onAnchorDragStart }: CanvasItemProps) {
  const {
    updateElementPosition,
    updateElementSize,
    removeElement,
    selectElement,
    bringToFront,
  } = useBoardStore()

  const [isDragging, setIsDragging] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const dragRef = useRef<{
    startX: number
    startY: number
    startPos: { x: number; y: number }
  } | null>(null)
  const resizeRef = useRef<{
    startX: number
    startY: number
    startSize: { width: number; height: number }
    startPos: { x: number; y: number }
    corner: string
  } | null>(null)

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 0) return
      if ((e.target as HTMLElement).closest('[data-no-drag]')) return

      e.preventDefault()
      e.stopPropagation()

      selectElement(element.id)
      bringToFront(element.id)

      setIsDragging(true)
      dragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        startPos: { ...element.position },
      }

      const handleMouseMove = (ev: MouseEvent) => {
        if (!dragRef.current) return
        const dx = ev.clientX - dragRef.current.startX
        const dy = ev.clientY - dragRef.current.startY
        updateElementPosition(element.id, {
          x: dragRef.current.startPos.x + dx,
          y: dragRef.current.startPos.y + dy,
        })
      }

      const handleMouseUp = () => {
        setIsDragging(false)
        dragRef.current = null
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }

      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    },
    [element.id, element.position, selectElement, bringToFront, updateElementPosition]
  )

  const handleResizeStart = useCallback(
    (e: React.MouseEvent, corner: string) => {
      e.preventDefault()
      e.stopPropagation()

      setIsResizing(true)
      resizeRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        startSize: { ...element.size },
        startPos: { ...element.position },
        corner,
      }

      const handleMouseMove = (ev: MouseEvent) => {
        if (!resizeRef.current) return
        const dx = ev.clientX - resizeRef.current.startX
        const dy = ev.clientY - resizeRef.current.startY
        const { startSize, startPos, corner } = resizeRef.current

        let newWidth = startSize.width
        let newHeight = startSize.height
        let newX = startPos.x
        let newY = startPos.y

        const minW = 150
        const minH = 100

        if (corner.includes('e')) {
          newWidth = Math.max(minW, startSize.width + dx)
        }
        if (corner.includes('w')) {
          newWidth = Math.max(minW, startSize.width - dx)
          newX = startPos.x + startSize.width - newWidth
        }
        if (corner.includes('s')) {
          newHeight = Math.max(minH, startSize.height + dy)
        }
        if (corner.includes('n')) {
          newHeight = Math.max(minH, startSize.height - dy)
          newY = startPos.y + startSize.height - newHeight
        }

        updateElementSize(element.id, { width: newWidth, height: newHeight })
        if (newX !== startPos.x || newY !== startPos.y) {
          updateElementPosition(element.id, { x: newX, y: newY })
        }
      }

      const handleMouseUp = () => {
        setIsResizing(false)
        resizeRef.current = null
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }

      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    },
    [element, updateElementSize, updateElementPosition]
  )

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      removeElement(element.id)
    },
    [element.id, removeElement]
  )

  const renderContent = () => {
    switch (element.type) {
      case 'note':
        return <NoteCard elementId={element.id} content={element.content as NoteContent} />
      case 'todo':
        return <TodoCard elementId={element.id} content={element.content as TodoContent} />
      case 'image':
        return <ImageCard elementId={element.id} content={element.content as ImageContent} />
      case 'link':
        return <LinkCard elementId={element.id} content={element.content as LinkContent} />
      case 'subboard':
        return <SubBoardCard elementId={element.id} content={element.content as SubBoardContent} />
      default:
        return null
    }
  }

  const cursorStyle = isDragging
    ? 'grabbing'
    : isResizing
    ? 'nwse-resize'
    : 'grab'

  const cornerHandles = [
    { corner: 'nw', style: 'top-0 left-0 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize' },
    { corner: 'ne', style: 'top-0 right-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize' },
    { corner: 'sw', style: 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize' },
    { corner: 'se', style: 'bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize' },
  ]

  return (
    <div
      className="absolute group"
      style={{
        left: element.position.x,
        top: element.position.y,
        width: element.size.width,
        height: element.size.height,
        zIndex: element.zIndex,
        cursor: cursorStyle,
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Selection border */}
      {(isSelected || isDragging || isResizing) && (
        <div className="absolute inset-0 border-2 border-blue-500 rounded-lg pointer-events-none" />
      )}

      {/* Content */}
      <div className="w-full h-full rounded-lg shadow-md overflow-hidden bg-white">
        {renderContent()}
      </div>

      {/* Drag handle indicator */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full opacity-0 group-hover:opacity-100 transition-opacity py-1"
        data-no-drag
      >
        <GripHorizontal size={14} className="text-gray-400" />
      </div>

      {/* Delete button */}
      {isSelected && (
        <button
          onClick={handleDelete}
          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors z-50"
          data-no-drag
        >
          <Trash2 size={12} />
        </button>
      )}

      {/* Resize handles */}
      {(isSelected || isResizing) &&
        cornerHandles.map(({ corner, style }) => (
          <div
            key={corner}
            className={`absolute w-3 h-3 bg-white border-2 border-blue-500 rounded-sm ${style}`}
            style={{ zIndex: 60 }}
            onMouseDown={(e) => handleResizeStart(e, corner)}
            data-no-drag
          />
        ))}

      {/* Anchor points for connections */}
      {(isSelected || isResizing || isDragging) &&
        ANCHORS.map((anchor) => {
          const offset = getAnchorOffset(
            anchor,
            element.size.width,
            element.size.height
          )
          return (
            <div
              key={anchor}
              data-anchor-id={`${element.id}-${anchor}`}
              data-anchor-element={element.id}
              data-anchor-position={anchor}
              className="absolute w-3 h-3 bg-blue-400 border-2 border-white rounded-full cursor-crosshair hover:bg-blue-600 hover:scale-125 transition-transform shadow-sm"
              style={{
                left: offset.x,
                top: offset.y,
                transform: 'translate(-50%, -50%)',
                zIndex: 70,
              }}
              onMouseDown={(e) => {
                e.stopPropagation()
                e.preventDefault()
                onAnchorDragStart(element.id, anchor, e)
              }}
              data-no-drag
            />
          )
        })}
    </div>
  )
}

export default memo(CanvasItem)
