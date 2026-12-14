import { useMemo, useState } from 'react'
import { Navbar } from '../components/site/Navbar'
import { Toolbar } from '../components/toolbar/Toolbar'
import { EditorPanel } from '../components/editor/EditorPanel'
import { CanvasPanel } from '../components/canvas/CanvasPanel'
import { DiagnosticsPanel } from '../components/diagnostics/DiagnosticsPanel'
import { parseInput } from '../parser/parse'
import { graphFromParseResult } from '../graph/from-draft'
import type { DiagramType } from '../parser/types'

export function App() {
  const [input, setInput] = useState('')
  const [diagramOverride, setDiagramOverride] = useState<DiagramType | null>(null)
  const hasInput = input.trim().length > 0
  const result = useMemo(
    () => parseInput(input, { diagramType: diagramOverride ?? undefined }),
    [input, diagramOverride],
  )
  const graph = useMemo(
    () => (hasInput ? graphFromParseResult(result) : null),
    [hasInput, result],
  )
  const diagnostics = graph?.diagnostics ?? result.draft.diagnostics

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
            {hasInput && <DiagnosticsPanel diagnostics={diagnostics} />}
          </div>
          <CanvasPanel graph={graph} />
        </div>
      </main>
    </div>
  )
}
