export type ElementType = 'note' | 'todo' | 'image' | 'link' | 'subboard' | 'select'

export type AnchorPosition = 'top' | 'right' | 'bottom' | 'left'

export interface Position {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export interface TodoItem {
  id: string
  text: string
  checked: boolean
}

export interface NoteContent {
  text: string
  color: string
}

export interface TodoContent {
  todos: TodoItem[]
  title: string
  color: string
}

export interface ImageContent {
  src: string
  alt: string
}

export interface LinkContent {
  url: string
  title: string
}

export interface SubBoardContent {
  boardId: string
}

export type ElementContent = NoteContent | TodoContent | ImageContent | LinkContent | SubBoardContent

export interface Connection {
  id: string
  fromId: string
  toId: string
  fromAnchor: AnchorPosition
  toAnchor: AnchorPosition
}

export interface CanvasElement {
  id: string
  type: ElementType
  position: Position
  size: Size
  content: ElementContent
  zIndex: number
}

export interface Board {
  id: string
  name: string
  elements: CanvasElement[]
  connections: Connection[]
  parentId: string | null
}

export interface SidebarItem {
  type: ElementType
  label: string
  icon: string
}

export const SIDEBAR_ITEMS: SidebarItem[] = [
  { type: 'note', label: 'Nota', icon: 'StickyNote' },
  { type: 'todo', label: 'Tarefas', icon: 'CheckSquare' },
  { type: 'image', label: 'Imagem', icon: 'Image' },
  { type: 'link', label: 'Link', icon: 'Link' },
  { type: 'subboard', label: 'Sub-Quadro', icon: 'LayoutDashboard' },
]

export const generateId = (): string =>
  `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`

export const defaultSizes: Record<ElementType, Size> = {
  note: { width: 260, height: 200 },
  todo: { width: 280, height: 220 },
  image: { width: 280, height: 280 },
  link: { width: 280, height: 120 },
  subboard: { width: 260, height: 160 },
  select: { width: 0, height: 0 },
}
