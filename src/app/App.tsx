import { useMemo, useState } from 'react'
import { Navbar } from '../components/site/Navbar'
import { Toolbar } from '../components/toolbar/Toolbar'
import { EditorPanel } from '../components/editor/EditorPanel'
import { CanvasPanel } from '../components/canvas/CanvasPanel'
import { DiagnosticsPanel } from '../components/diagnostics/DiagnosticsPanel'
import { parseInput } from '../parser/parse'
import { graphFromParseResult } from '../graph/from-draft'
import { copyDiagramImage, exportDiagramPng, exportDiagramSvg, type ExportOutcome } from '../export/actions'
import { STUDIO_EXAMPLES } from '../examples'
import { useDebouncedValue } from './useDebouncedValue'
import type { DiagramTheme } from '../theme'
import type { DiagramType } from '../parser/types'
import type { GraphDocument } from '../graph/types'

const PREVIEW_DEBOUNCE_MS = 200
const MAX_INPUT_LENGTH = 20000

export function App() {
  const [input, setInput] = useState('')
  const [diagramOverride, setDiagramOverride] = useState<DiagramType | null>(null)
  const [diagramTheme, setDiagramTheme] = useState<DiagramTheme>('akar')
  const [exporting, setExporting] = useState(false)
  const [exportStatus, setExportStatus] = useState<ExportOutcome | null>(null)
  const debouncedInput = useDebouncedValue(input, PREVIEW_DEBOUNCE_MS)
  const hasInput = debouncedInput.trim().length > 0
  const inputTooLarge = debouncedInput.length > MAX_INPUT_LENGTH
  const pending = input !== debouncedInput

  const result = useMemo(
    () => parseInput(inputTooLarge ? '' : debouncedInput, { diagramType: diagramOverride ?? undefined }),
    [inputTooLarge, debouncedInput, diagramOverride],
  )
  const graph = useMemo(
    () => (hasInput && !inputTooLarge ? graphFromParseResult(result) : null),
    [hasInput, inputTooLarge, result],
  )
  const diagnostics = graph?.diagnostics ?? result.draft.diagnostics
  const inputError = inputTooLarge
    ? `Input melebihi batas ${MAX_INPUT_LENGTH.toLocaleString('id-ID')} karakter. Coba pendekkan teks atau bagi menjadi beberapa diagram.`
    : undefined
  const canExport = hasInput && !inputTooLarge && !pending && graph !== null && graph.nodes.length > 0

  const runExport = (action: (document: GraphDocument) => ExportOutcome | Promise<ExportOutcome>) => {
    if (!graph || exporting) return
    const document = graph
    setExporting(true)
    setExportStatus(null)
    void Promise.resolve()
      .then(() => action(document))
      .then(setExportStatus)
      .catch((error: unknown) => {
        setExportStatus({
          ok: false,
          message: `Export gagal: ${error instanceof Error ? error.message : String(error)}`,
        })
      })
      .finally(() => setExporting(false))
  }

  const handleLoadExample = (content: string) => {
    if (input.trim().length > 0 && !window.confirm('Ganti isi editor dengan contoh ini?')) return
    setInput(content)
    setDiagramOverride(null)
  }

  const handleClear = () => {
    setInput('')
    setDiagramOverride(null)
  }

  return (
    <div className="studio-app">
      <Navbar />
      <main className="studio-main">
        <Toolbar
          format={result.format}
          diagram={result.diagram}
          pending={pending}
          theme={diagramTheme}
          canExport={canExport}
          exporting={exporting}
          exportStatus={exportStatus}
          onDiagramTypeChange={(value) => setDiagramOverride(value === 'auto' ? null : value)}
          onThemeChange={setDiagramTheme}
          onExportSvg={() => runExport((document) => exportDiagramSvg(document, diagramTheme))}
          onExportPng={() => runExport((document) => exportDiagramPng(document, diagramTheme))}
          onCopyImage={() => runExport((document) => copyDiagramImage(document, diagramTheme))}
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
              examples={STUDIO_EXAMPLES}
              onLoadExample={handleLoadExample}
              onClear={handleClear}
            />
            {hasInput && !inputTooLarge && <DiagnosticsPanel diagnostics={diagnostics} />}
          </div>
          <CanvasPanel graph={graph} theme={diagramTheme} inputError={inputError} />
        </div>
      </main>
    </div>
  )
}
