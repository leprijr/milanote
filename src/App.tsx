import { useState } from 'react'
import { ElementType } from './types'
import TopBar from './components/TopBar'
import Sidebar from './components/Sidebar'
import Breadcrumbs from './components/Breadcrumbs'
import Canvas from './components/Canvas'

export default function App() {
  const [activeTool, setActiveTool] = useState<ElementType | null>(null)

  return (
    <div className="h-screen w-screen flex flex-col bg-gray-100 overflow-hidden">
      <TopBar />
      <Breadcrumbs />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeTool={activeTool}
          onToolSelect={setActiveTool}
        />
        <Canvas activeTool={activeTool} />
      </div>
    </div>
  )
}
