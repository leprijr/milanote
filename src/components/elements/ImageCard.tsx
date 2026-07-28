import { useCallback, useRef, useState } from 'react'
import { ImageContent } from '../../types'
import { useBoardStore } from '../../store/useBoardStore'
import { Upload, Link, X } from 'lucide-react'

interface ImageCardProps {
  elementId: string
  content: ImageContent
}

export default function ImageCard({ elementId, content }: ImageCardProps) {
  const updateContent = useBoardStore((s) => s.updateElementContent)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [urlValue, setUrlValue] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const urlInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      const reader = new FileReader()
      reader.onload = (event) => {
        updateContent(elementId, { src: event.target?.result as string, alt: file.name })
      }
      reader.readAsDataURL(file)
    },
    [elementId, updateContent]
  )

  const handleUrlSubmit = useCallback(() => {
    if (urlValue.trim()) {
      updateContent(elementId, { src: urlValue.trim(), alt: '' })
      setUrlValue('')
      setShowUrlInput(false)
    }
  }, [urlValue, elementId, updateContent])

  const handleRemove = useCallback(() => {
    updateContent(elementId, { src: '', alt: '' })
  }, [elementId, updateContent])

  if (content.src) {
    return (
      <div className="relative group h-full">
        <img
          src={content.src}
          alt={content.alt}
          className="w-full h-full object-cover"
        />
        <button
          onClick={handleRemove}
          className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
        >
          <X size={14} />
        </button>
        {content.src.startsWith('data:') && (
          <div className="absolute bottom-2 left-2 text-xs text-white bg-black/50 px-2 py-0.5 rounded">
            {content.alt}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center h-full bg-gray-50 p-4">
      <div className="text-gray-300 mb-3">
        <Upload size={32} />
      </div>
      <p className="text-xs text-gray-400 mb-3 text-center">
        Arraste uma imagem ou clique para fazer upload
      </p>
      <div className="flex gap-2">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1 px-3 py-1.5 bg-gray-200 rounded text-xs hover:bg-gray-300 transition-colors"
        >
          <Upload size={14} /> Upload
        </button>
        <button
          onClick={() => {
            setShowUrlInput(!showUrlInput)
            setTimeout(() => urlInputRef.current?.focus(), 100)
          }}
          className="flex items-center gap-1 px-3 py-1.5 bg-gray-200 rounded text-xs hover:bg-gray-300 transition-colors"
        >
          <Link size={14} /> URL
        </button>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />
      {showUrlInput && (
        <div className="flex gap-1 mt-3 w-full max-w-[200px]">
          <input
            ref={urlInputRef}
            value={urlValue}
            onChange={(e) => setUrlValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
            placeholder="https://..."
            className="flex-1 px-2 py-1 text-xs border rounded outline-none focus:border-blue-400"
          />
          <button
            onClick={handleUrlSubmit}
            className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
          >
            OK
          </button>
        </div>
      )}
    </div>
  )
}
