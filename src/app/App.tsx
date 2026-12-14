import { useState } from 'react'
import { Navbar } from '../components/site/Navbar'
import { Toolbar } from '../components/toolbar/Toolbar'
import { EditorPanel } from '../components/editor/EditorPanel'
import { CanvasPanel } from '../components/canvas/CanvasPanel'

export function App() {
  const [input, setInput] = useState('')

  return (
    <div className="studio-app">
      <Navbar />
      <main className="studio-main">
        <Toolbar />
        <div className="studio-workspace">
          <EditorPanel value={input} onChange={setInput} />
          <CanvasPanel hasInput={input.trim().length > 0} />
        </div>
      </main>
    </div>
  )
}
