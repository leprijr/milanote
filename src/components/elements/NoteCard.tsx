import { useRef, useCallback, useEffect } from 'react'
import { NoteContent } from '../../types'
import { useBoardStore } from '../../store/useBoardStore'

const COLORS = [
  '#fef3c7', '#fecaca', '#fde68a', '#bbf7d0',
  '#bfdbfe', '#e9d5ff', '#fbcfe8', '#e2e8f0',
]

interface NoteCardProps {
  elementId: string
  content: NoteContent
}

export default function NoteCard({ elementId, content }: NoteCardProps) {
  const updateContent = useBoardStore((s) => s.updateElementContent)
  const editorRef = useRef<HTMLDivElement>(null)

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      updateContent(elementId, {
        ...content,
        text: editorRef.current.innerHTML,
      })
    }
  }, [elementId, content, updateContent])

  const handleColorChange = useCallback(
    (color: string) => {
      updateContent(elementId, { ...content, color })
    },
    [elementId, content, updateContent]
  )

  const execCommand = useCallback((command: string, value?: string) => {
    document.execCommand(command, false, value)
    if (editorRef.current) {
      editorRef.current.focus()
    }
  }, [])

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== content.text) {
      editorRef.current.innerHTML = content.text
    }
  }, [])

  return (
    <div className="flex flex-col h-full" style={{ backgroundColor: content.color }}>
      <div className="flex gap-1 px-2 pt-2 pb-1 border-b border-black/10 flex-wrap">
        <button
          onClick={() => execCommand('bold')}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-black/10 text-sm font-bold"
          title="Negrito"
        >
          B
        </button>
        <button
          onClick={() => execCommand('italic')}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-black/10 text-sm italic"
          title="Itálico"
        >
          I
        </button>
        <button
          onClick={() => execCommand('insertUnorderedList')}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-black/10 text-sm"
          title="Lista"
        >
          •≡
        </button>
        <div className="flex gap-0.5 ml-auto">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => handleColorChange(c)}
              className="w-5 h-5 rounded-full border border-black/20 hover:scale-110 transition-transform"
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        className="flex-1 p-3 outline-none text-sm overflow-y-auto whitespace-pre-wrap"
        data-placeholder="Digite sua nota..."
        style={{ fontFamily: 'inherit' }}
      />
    </div>
  )
}
