import { useMemo, useState } from 'react'
import { Navbar } from '../components/site/Navbar'
import { Toolbar } from '../components/toolbar/Toolbar'
import { EditorPanel } from '../components/editor/EditorPanel'
import { CanvasPanel } from '../components/canvas/CanvasPanel'
import { DiagnosticsPanel } from '../components/diagnostics/DiagnosticsPanel'
import { parseInput } from '../parser/parse'
import type { DiagramType } from '../parser/types'

export function App() {
  const [input, setInput] = useState('')
  const [diagramOverride, setDiagramOverride] = useState<DiagramType | null>(null)
  const result = useMemo(
    () => parseInput(input, { diagramType: diagramOverride ?? undefined }),
    [input, diagramOverride],
  )

  return (
    <div className="studio-app">
      <Navbar />
      <main className="studio-main">
        <Toolbar
          format={result.format}
          diagram={result.diagram}
          onDiagramTypeChange={(value) => setDiagramOverride(value === 'auto' ? null : value)}
        />
        <div className="studio-workspace">
          <div className="studio-workspace__column">
            <EditorPanel
              value={input}
              onChange={(value) => {
                setInput(value)
                if (value.trim().length === 0) setDiagramOverride(null)
              }}
              format={result.format}
            />
            {input.trim().length > 0 && <DiagnosticsPanel diagnostics={result.draft.diagnostics} />}
          </div>
          <CanvasPanel hasInput={input.trim().length > 0} nodeCount={result.draft.nodes.length} edgeCount={result.draft.edges.length} />
        </div>
      </main>
    </div>
  )
}
