import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  Board,
  CanvasElement,
  Connection,
  ElementContent,
  ElementType,
  Position,
  Size,
  TodoItem,
  AnchorPosition,
  SubBoardContent,
  TodoContent,
  generateId,
  defaultSizes,
} from '../types'

interface BoardState {
  boards: Board[]
  currentBoardId: string
  selectedElementId: string | null
  lastSaved: number | null

  getCurrentBoard: () => Board | undefined
  getBoardById: (id: string) => Board | undefined
  getBoardPath: (boardId: string) => Board[]
  getElementById: (id: string) => CanvasElement | undefined

  addElement: (type: ElementType, position: Position, size?: Size) => string
  updateElementPosition: (id: string, position: Position) => void
  updateElementSize: (id: string, size: Size) => void
  updateElementContent: (id: string, content: ElementContent) => void
  removeElement: (id: string) => void
  selectElement: (id: string | null) => void
  bringToFront: (id: string) => void

  addConnection: (fromId: string, toId: string, fromAnchor: AnchorPosition, toAnchor: AnchorPosition) => void
  removeConnection: (id: string) => void

  setCurrentBoard: (id: string) => void
  addBoard: (name: string, parentId: string | null) => string
  updateBoardName: (id: string, name: string) => void

  addTodoItem: (elementId: string) => void
  toggleTodoItem: (elementId: string, todoId: string) => void
  updateTodoText: (elementId: string, todoId: string, text: string) => void
  removeTodoItem: (elementId: string, todoId: string) => void
}

const createDefaultBoard = (): Board => ({
  id: generateId(),
  name: 'Meu Quadro',
  elements: [],
  connections: [],
  parentId: null,
})

export const useBoardStore = create<BoardState>()(
  persist(
    (set, get) => ({
      boards: [createDefaultBoard()],
      currentBoardId: '',
      selectedElementId: null,
      lastSaved: Date.now(),

      getCurrentBoard: () => {
        const { boards, currentBoardId } = get()
        return boards.find((b) => b.id === currentBoardId)
      },

      getBoardById: (id: string) => {
        return get().boards.find((b) => b.id === id)
      },

      getBoardPath: (boardId: string): Board[] => {
        const { boards } = get()
        const path: Board[] = []
        let current = boards.find((b) => b.id === boardId)
        while (current) {
          path.unshift(current)
          current = current.parentId ? boards.find((b) => b.id === current!.parentId) : undefined
        }
        return path
      },

      getElementById: (id: string) => {
        const board = get().getCurrentBoard()
        return board?.elements.find((e) => e.id === id)
      },

      addElement: (type: ElementType, position: Position, size?: Size): string => {
        const board = get().getCurrentBoard()
        if (!board) return ''

        const id = generateId()
        const defaultSize = defaultSizes[type]

        let content: ElementContent
        switch (type) {
          case 'note':
            content = { text: '', color: '#fef3c7' }
            break
          case 'todo':
            content = { todos: [], title: 'Lista de Tarefas', color: '#e0f2fe' }
            break
          case 'image':
            content = { src: '', alt: '' }
            break
          case 'link':
            content = { url: '', title: '' }
            break
          case 'subboard': {
            const newBoardId = get().addBoard('Novo Sub-Quadro', board.id)
            content = { boardId: newBoardId }
            break
          }
          default:
            content = { text: '', color: '#fef3c7' }
        }

        const maxZ = board.elements.reduce((max, el) => Math.max(max, el.zIndex), 0)

        const newElement: CanvasElement = {
          id,
          type,
          position,
          size: size || defaultSize,
          content,
          zIndex: maxZ + 1,
        }

        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id ? { ...b, elements: [...b.elements, newElement] } : b
          ),
          lastSaved: Date.now(),
        }))

        return id
      },

      updateElementPosition: (id: string, position: Position) => {
        const board = get().getCurrentBoard()
        if (!board) return

        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id
              ? {
                  ...b,
                  elements: b.elements.map((el) =>
                    el.id === id ? { ...el, position } : el
                  ),
                }
              : b
          ),
          lastSaved: Date.now(),
        }))
      },

      updateElementSize: (id: string, size: Size) => {
        const board = get().getCurrentBoard()
        if (!board) return

        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id
              ? {
                  ...b,
                  elements: b.elements.map((el) =>
                    el.id === id ? { ...el, size } : el
                  ),
                }
              : b
          ),
          lastSaved: Date.now(),
        }))
      },

      updateElementContent: (id: string, content: ElementContent) => {
        const board = get().getCurrentBoard()
        if (!board) return

        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id
              ? {
                  ...b,
                  elements: b.elements.map((el) =>
                    el.id === id ? { ...el, content } : el
                  ),
                }
              : b
          ),
          lastSaved: Date.now(),
        }))
      },

      removeElement: (id: string) => {
        const board = get().getCurrentBoard()
        if (!board) return

        const element = board.elements.find((e) => e.id === id)
        if (element?.type === 'subboard') {
          const subContent = element.content as SubBoardContent
          set((state) => ({
            boards: state.boards.filter((b) => b.id !== subContent.boardId),
          }))
        }

        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id
              ? {
                  ...b,
                  elements: b.elements.filter((el) => el.id !== id),
                  connections: b.connections.filter(
                    (c) => c.fromId !== id && c.toId !== id
                  ),
                }
              : b
          ),
          selectedElementId:
            get().selectedElementId === id ? null : get().selectedElementId,
          lastSaved: Date.now(),
        }))
      },

      selectElement: (id: string | null) => {
        set({ selectedElementId: id })
      },

      bringToFront: (id: string) => {
        const board = get().getCurrentBoard()
        if (!board) return

        const maxZ = board.elements.reduce((max, el) => Math.max(max, el.zIndex), 0)
        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id
              ? {
                  ...b,
                  elements: b.elements.map((el) =>
                    el.id === id ? { ...el, zIndex: maxZ + 1 } : el
                  ),
                }
              : b
          ),
        }))
      },

      addConnection: (
        fromId: string,
        toId: string,
        fromAnchor: AnchorPosition,
        toAnchor: AnchorPosition
      ) => {
        const board = get().getCurrentBoard()
        if (!board || fromId === toId) return

        const exists = board.connections.some(
          (c) => c.fromId === fromId && c.toId === toId
        )
        if (exists) return

        const connection: Connection = {
          id: generateId(),
          fromId,
          toId,
          fromAnchor,
          toAnchor,
        }

        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id
              ? { ...b, connections: [...b.connections, connection] }
              : b
          ),
          lastSaved: Date.now(),
        }))
      },

      removeConnection: (id: string) => {
        const board = get().getCurrentBoard()
        if (!board) return

        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id
              ? {
                  ...b,
                  connections: b.connections.filter((c) => c.id !== id),
                }
              : b
          ),
          lastSaved: Date.now(),
        }))
      },

      setCurrentBoard: (id: string) => {
        set({ currentBoardId: id, selectedElementId: null })
      },

      addBoard: (name: string, parentId: string | null): string => {
        const id = generateId()
        const newBoard: Board = {
          id,
          name,
          elements: [],
          connections: [],
          parentId,
        }
        set((state) => ({
          boards: [...state.boards, newBoard],
          lastSaved: Date.now(),
        }))
        return id
      },

      updateBoardName: (id: string, name: string) => {
        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === id ? { ...b, name } : b
          ),
          lastSaved: Date.now(),
        }))
      },

      addTodoItem: (elementId: string) => {
        const board = get().getCurrentBoard()
        if (!board) return

        const element = board.elements.find((e) => e.id === elementId)
        if (!element || element.type !== 'todo') return

        const content = element.content as TodoContent
        const newTodo: TodoItem = {
          id: generateId(),
          text: '',
          checked: false,
        }

        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id
              ? {
                  ...b,
                  elements: b.elements.map((el) =>
                    el.id === elementId
                      ? {
                          ...el,
                          content: {
                            ...content,
                            todos: [...content.todos, newTodo],
                          },
                        }
                      : el
                  ),
                }
              : b
          ),
          lastSaved: Date.now(),
        }))
      },

      toggleTodoItem: (elementId: string, todoId: string) => {
        const board = get().getCurrentBoard()
        if (!board) return

        const element = board.elements.find((e) => e.id === elementId)
        if (!element || element.type !== 'todo') return

        const content = element.content as TodoContent

        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id
              ? {
                  ...b,
                  elements: b.elements.map((el) =>
                    el.id === elementId
                      ? {
                          ...el,
                          content: {
                            ...content,
                            todos: content.todos.map((t) =>
                              t.id === todoId
                                ? { ...t, checked: !t.checked }
                                : t
                            ),
                          },
                        }
                      : el
                  ),
                }
              : b
          ),
          lastSaved: Date.now(),
        }))
      },

      updateTodoText: (elementId: string, todoId: string, text: string) => {
        const board = get().getCurrentBoard()
        if (!board) return

        const element = board.elements.find((e) => e.id === elementId)
        if (!element || element.type !== 'todo') return

        const content = element.content as TodoContent

        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id
              ? {
                  ...b,
                  elements: b.elements.map((el) =>
                    el.id === elementId
                      ? {
                          ...el,
                          content: {
                            ...content,
                            todos: content.todos.map((t) =>
                              t.id === todoId ? { ...t, text } : t
                            ),
                          },
                        }
                      : el
                  ),
                }
              : b
          ),
          lastSaved: Date.now(),
        }))
      },

      removeTodoItem: (elementId: string, todoId: string) => {
        const board = get().getCurrentBoard()
        if (!board) return

        const element = board.elements.find((e) => e.id === elementId)
        if (!element || element.type !== 'todo') return

        const content = element.content as TodoContent

        set((state) => ({
          boards: state.boards.map((b) =>
            b.id === board.id
              ? {
                  ...b,
                  elements: b.elements.map((el) =>
                    el.id === elementId
                      ? {
                          ...el,
                          content: {
                            ...content,
                            todos: content.todos.filter(
                              (t) => t.id !== todoId
                            ),
                          },
                        }
                      : el
                  ),
                }
              : b
          ),
          lastSaved: Date.now(),
        }))
      },
    }),
    {
      name: 'milanote-clone-storage',
      onRehydrateStorage: () => (state) => {
        if (state && state.boards.length > 0 && !state.currentBoardId) {
          state.currentBoardId = state.boards[0].id
        }
      },
    }
  )
)
