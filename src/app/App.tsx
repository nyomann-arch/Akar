import { useMemo, useState } from 'react'
import { Navbar } from '../components/site/Navbar'
import { Toolbar } from '../components/toolbar/Toolbar'
import { EditorPanel } from '../components/editor/EditorPanel'
import { CanvasPanel } from '../components/canvas/CanvasPanel'
import { DiagnosticsPanel } from '../components/diagnostics/DiagnosticsPanel'
import { parseInput } from '../parser/parse'

export function App() {
  const [input, setInput] = useState('')
  const result = useMemo(() => parseInput(input), [input])

  return (
    <div className="studio-app">
      <Navbar />
      <main className="studio-main">
        <Toolbar format={result.format} reasons={result.detection.reasons} />
        <div className="studio-workspace">
          <div className="studio-workspace__column">
            <EditorPanel value={input} onChange={setInput} format={result.format} />
            {input.trim().length > 0 && <DiagnosticsPanel diagnostics={result.draft.diagnostics} />}
          </div>
          <CanvasPanel hasInput={input.trim().length > 0} nodeCount={result.draft.nodes.length} edgeCount={result.draft.edges.length} />
        </div>
      </main>
    </div>
  )
}
