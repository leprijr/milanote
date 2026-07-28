import { useCallback, useRef, useState } from 'react'
import { useBoardStore } from '../store/useBoardStore'
import { AnchorPosition, ElementType, Position } from '../types'
import CanvasItem from './CanvasItem'
import ConnectionLines from './ConnectionLines'

const CANVAS_WIDTH = 6000
const CANVAS_HEIGHT = 6000

interface CanvasProps {
  activeTool: ElementType | null
}

export default function Canvas({ activeTool }: CanvasProps) {
  const {
    getCurrentBoard,
    addElement,
    selectElement,
    selectedElementId,
    addConnection,
  } = useBoardStore()

  const board = getCurrentBoard()
  const containerRef = useRef<HTMLDivElement>(null)
  const [drawingConnection, setDrawingConnection] = useState<{
    fromId: string
    fromAnchor: AnchorPosition
    fromPos: Position
    currentPos: Position
  } | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const type = e.dataTransfer.getData('text/plain') as ElementType
      if (!type) return

      const container = containerRef.current
      if (!container) return

      const rect = container.getBoundingClientRect()
      const x = e.clientX - rect.left + container.scrollLeft
      const y = e.clientY - rect.top + container.scrollTop

      addElement(type, { x, y })
    },
    [addElement]
  )

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest('[data-no-drag]')) return
      if (e.target === e.currentTarget || (e.target as HTMLElement).closest('.canvas-area')) {
        selectElement(null)
      }
    },
    [selectElement]
  )

  const handleAnchorDragStart = useCallback(
    (elementId: string, anchor: AnchorPosition, e: React.MouseEvent) => {
      const board = getCurrentBoard()
      if (!board) return

      const el = board.elements.find((el) => el.id === elementId)
      if (!el) return

      let ax: number, ay: number
      switch (anchor) {
        case 'top':
          ax = el.position.x + el.size.width / 2
          ay = el.position.y
          break
        case 'right':
          ax = el.position.x + el.size.width
          ay = el.position.y + el.size.height / 2
          break
        case 'bottom':
          ax = el.position.x + el.size.width / 2
          ay = el.position.y + el.size.height
          break
        case 'left':
          ax = el.position.x
          ay = el.position.y + el.size.height / 2
          break
      }

      setDrawingConnection({
        fromId: elementId,
        fromAnchor: anchor,
        fromPos: { x: ax, y: ay },
        currentPos: { x: ax, y: ay },
      })

      const handleMouseMove = (ev: MouseEvent) => {
        const container = containerRef.current
        if (!container) return
        const rect = container.getBoundingClientRect()
        setDrawingConnection((prev) =>
          prev
            ? {
                ...prev,
                currentPos: {
                  x: ev.clientX - rect.left + container.scrollLeft,
                  y: ev.clientY - rect.top + container.scrollTop,
                },
              }
            : null
        )
      }

      const handleMouseUp = (ev: MouseEvent) => {
        const target = document.elementFromPoint(ev.clientX, ev.clientY)
        const anchorEl = target?.closest('[data-anchor-id]')
        if (anchorEl) {
          const toId = anchorEl.getAttribute('data-anchor-element')
          const toAnchor = anchorEl.getAttribute('data-anchor-position') as AnchorPosition
          if (toId && toAnchor && toId !== elementId) {
            addConnection(elementId, toId, anchor, toAnchor)
          }
        }

        setDrawingConnection(null)
        document.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseup', handleMouseUp)
      }

      document.addEventListener('mousemove', handleMouseMove)
      document.addEventListener('mouseup', handleMouseUp)
    },
    [getCurrentBoard, addConnection]
  )

  const handleCanvasMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!activeTool || activeTool === 'select') return
      if ((e.target as HTMLElement).closest('[data-no-drag]')) return

      const container = containerRef.current
      if (!container) return

      const rect = container.getBoundingClientRect()
      const x = e.clientX - rect.left + container.scrollLeft
      const y = e.clientY - rect.top + container.scrollTop

      addElement(activeTool, { x, y })
    },
    [activeTool, addElement]
  )

  if (!board) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100 text-gray-400">
        Nenhum quadro encontrado
      </div>
    )
  }

  const sortedElements = [...board.elements].sort((a, b) => a.zIndex - b.zIndex)

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div
        ref={containerRef}
        className={`flex-1 overflow-auto bg-gray-100 relative ${
          activeTool ? 'cursor-crosshair' : 'cursor-default'
        }`}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleCanvasClick}
        onMouseDown={handleCanvasMouseDown}
      >
        <div
          className="relative canvas-area"
          style={{
            width: CANVAS_WIDTH,
            height: CANVAS_HEIGHT,
            backgroundImage:
              'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        >
          {/* Connection lines SVG */}
          <ConnectionLines
            elements={board.elements}
            connections={board.connections}
            tempLine={
              drawingConnection
                ? {
                    fromX: drawingConnection.fromPos.x,
                    fromY: drawingConnection.fromPos.y,
                    toX: drawingConnection.currentPos.x,
                    toY: drawingConnection.currentPos.y,
                  }
                : null
            }
          />

          {/* Render elements */}
          {sortedElements.map((element) => (
            <CanvasItem
              key={element.id}
              element={element}
              isSelected={selectedElementId === element.id}
              onAnchorDragStart={handleAnchorDragStart}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
