import { useCallback, useState } from 'react'
import { LinkContent } from '../../types'
import { useBoardStore } from '../../store/useBoardStore'
import { ExternalLink, Edit2 } from 'lucide-react'

interface LinkCardProps {
  elementId: string
  content: LinkContent
}

export default function LinkCard({ elementId, content }: LinkCardProps) {
  const updateContent = useBoardStore((s) => s.updateElementContent)
  const [editing, setEditing] = useState(!content.url)

  const handleSubmit = useCallback(() => {
    if (content.url.trim()) {
      let url = content.url.trim()
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url
      }
      const title =
        content.title || url.replace(/^https?:\/\//, '').split('/')[0]
      updateContent(elementId, { url, title })
      setEditing(false)
    }
  }, [content.url, content.title, elementId, updateContent])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        handleSubmit()
      }
    },
    [handleSubmit]
  )

  const getFaviconUrl = (url: string) => {
    try {
      const hostname = new URL(url).hostname
      return `https://www.google.com/s2/favicons?domain=${hostname}&sz=32`
    } catch {
      return null
    }
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-2 p-3 bg-white h-full">
        <p className="text-xs text-gray-500 font-medium">Adicionar Link</p>
        <input
          value={content.url}
          onChange={(e) => updateContent(elementId, { ...content, url: e.target.value })}
          onKeyDown={handleKeyDown}
          placeholder="https://..."
          className="flex-1 px-2 py-1.5 text-sm border rounded outline-none focus:border-blue-400"
          autoFocus
        />
        <div className="flex gap-1">
          <input
            value={content.title}
            onChange={(e) => updateContent(elementId, { ...content, title: e.target.value })}
            placeholder="Título (opcional)"
            className="flex-1 px-2 py-1 text-xs border rounded outline-none focus:border-blue-400"
          />
          <button
            onClick={handleSubmit}
            className="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
          >
            OK
          </button>
        </div>
      </div>
    )
  }

  return (
    <a
      href={content.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 bg-white h-full hover:bg-gray-50 transition-colors group"
    >
      {getFaviconUrl(content.url) && (
        <img
          src={getFaviconUrl(content.url)!}
          alt=""
          className="w-8 h-8 rounded"
        />
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">
          {content.title}
        </p>
        <p className="text-xs text-gray-400 truncate">{content.url}</p>
      </div>
      <div className="flex gap-1">
        <ExternalLink size={14} className="text-gray-300" />
        <button
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            setEditing(true)
          }}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Edit2 size={14} className="text-gray-400 hover:text-gray-600" />
        </button>
      </div>
    </a>
  )
}
