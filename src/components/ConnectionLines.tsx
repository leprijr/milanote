import { useMemo } from 'react'
import { CanvasElement, Connection, AnchorPosition } from '../types'

interface ConnectionLinesProps {
  elements: CanvasElement[]
  connections: Connection[]
  tempLine: {
    fromX: number
    fromY: number
    toX: number
    toY: number
  } | null
}

function getAnchorOffset(
  el: CanvasElement,
  anchor: AnchorPosition
): { x: number; y: number } {
  const { position, size } = el
  switch (anchor) {
    case 'top':
      return { x: position.x + size.width / 2, y: position.y }
    case 'right':
      return { x: position.x + size.width, y: position.y + size.height / 2 }
    case 'bottom':
      return { x: position.x + size.width / 2, y: position.y + size.height }
    case 'left':
      return { x: position.x, y: position.y + size.height / 2 }
  }
}

function getPath(from: { x: number; y: number }, to: { x: number; y: number }): string {
  const dx = Math.abs(to.x - from.x)
  const dy = Math.abs(to.y - from.y)
  const cx = Math.max(dx * 0.5, 50)
  const cy = Math.max(dy * 0.5, 50)

  return `M ${from.x} ${from.y} C ${from.x + cx} ${from.y}, ${to.x - cx} ${to.y}, ${to.x} ${to.y}`
}

function getArrowHead(to: { x: number; y: number }, angle: number): string {
  const arrowLen = 10
  const arrowAngle = Math.PI / 6
  const x1 = to.x - arrowLen * Math.cos(angle - arrowAngle)
  const y1 = to.y - arrowLen * Math.sin(angle - arrowAngle)
  const x2 = to.x - arrowLen * Math.cos(angle + arrowAngle)
  const y2 = to.y - arrowLen * Math.sin(angle + arrowAngle)
  return `${to.x},${to.y} ${x1},${y1} ${x2},${y2}`
}

interface LineData {
  id: string
  from: { x: number; y: number }
  to: { x: number; y: number }
}

export default function ConnectionLines({
  elements,
  connections,
  tempLine,
}: ConnectionLinesProps) {
  const elementMap = useMemo(() => {
    const map = new Map<string, CanvasElement>()
    elements.forEach((el) => map.set(el.id, el))
    return map
  }, [elements])

  const lines: LineData[] = useMemo(() => {
    return connections
      .map((conn) => {
        const fromEl = elementMap.get(conn.fromId)
        const toEl = elementMap.get(conn.toId)
        if (!fromEl || !toEl) return null
        return {
          id: conn.id,
          from: getAnchorOffset(fromEl, conn.fromAnchor),
          to: getAnchorOffset(toEl, conn.toAnchor),
        }
      })
      .filter((l): l is LineData => l !== null)
  }, [connections, elementMap])

  if (lines.length === 0 && !tempLine) return null

  const padding = 50

  const allPoints = [
    ...lines.flatMap((l) => [l.from, l.to]),
    ...(tempLine ? [{ x: tempLine.fromX, y: tempLine.fromY }, { x: tempLine.toX, y: tempLine.toY }] : []),
  ]

  const minX = Math.min(...allPoints.map((p) => p.x)) - padding
  const minY = Math.min(...allPoints.map((p) => p.y)) - padding
  const maxX = Math.max(...allPoints.map((p) => p.x)) + padding
  const maxY = Math.max(...allPoints.map((p) => p.y)) + padding

  return (
    <svg
      className="absolute pointer-events-none"
      style={{
        left: minX,
        top: minY,
        width: maxX - minX,
        height: maxY - minY,
        zIndex: 9998,
      }}
    >
      {lines.map((line) => {
        const dx = line.to.x - line.from.x
        const dy = line.to.y - line.from.y
        const angle = Math.atan2(dy, dx)

        return (
          <g key={line.id}>
            <path
              d={getPath(
                { x: line.from.x - minX, y: line.from.y - minY },
                { x: line.to.x - minX, y: line.to.y - minY }
              )}
              fill="none"
              stroke="#94a3b8"
              strokeWidth={2}
              strokeLinecap="round"
            />
            <polygon
              points={getArrowHead(
                {
                  x: line.to.x - minX - 4 * Math.cos(angle),
                  y: line.to.y - minY - 4 * Math.sin(angle),
                },
                angle
              )}
              fill="#94a3b8"
            />
          </g>
        )
      })}

      {tempLine && (
        <line
          x1={tempLine.fromX - minX}
          y1={tempLine.fromY - minY}
          x2={tempLine.toX - minX}
          y2={tempLine.toY - minY}
          stroke="#3b82f6"
          strokeWidth={2}
          strokeDasharray="6 3"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}
