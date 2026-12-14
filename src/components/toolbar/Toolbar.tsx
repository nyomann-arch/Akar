import { Copy, FileImage, Image as ImageIcon } from 'lucide-react'
import { diagramTypeLabel } from '../../parser/detection'
import type { DiagramDetection, DiagramType, InputFormat } from '../../parser/types'

const DIAGRAM_OPTIONS: DiagramType[] = [
  'flow',
  'system-flow',
  'hierarchy',
  'concept',
  'network-topology',
  'generic-outline',
]

type ToolbarProps = {
  format: InputFormat
  diagram: DiagramDetection
  onDiagramTypeChange: (value: DiagramType | 'auto') => void
}

export function Toolbar({ format, diagram, onDiagramTypeChange }: ToolbarProps) {
  const formatLabel = format === 'structured-syntax' ? 'Structured Syntax' : format === 'plain-text' ? 'Plain Text' : 'Belum terdeteksi'
  const selectValue = diagram.mode === 'manual' && diagram.diagramType !== 'unknown' ? diagram.diagramType : 'auto'
  const alternatives = diagram.mode === 'auto'
    ? diagram.candidates
        .filter((item) => item.diagramType !== diagram.diagramType)
        .slice(0, 3)
        .map((item) => diagramTypeLabel(item.diagramType))
        .join(', ')
    : ''
  const reasonTitle = [diagram.reasons.join(' '), alternatives ? `Alternatif: ${alternatives}.` : ''].filter(Boolean).join(' ')

  return (
    <div className="studio-toolbar" role="toolbar" aria-label="Kontrol studio">
      <div className="studio-toolbar__group">
        <span className="studio-badge">Mode: {diagram.mode === 'manual' ? 'Manual' : 'Otomatis'}</span>
        <span className="studio-badge studio-badge--format">Format: {formatLabel}</span>
        <span className="studio-badge studio-badge--format">Diagram: {diagramTypeLabel(diagram.diagramType)}</span>
        <label className="sr-only" htmlFor="akar-diagram-type">
          Jenis diagram
        </label>
        <select
          id="akar-diagram-type"
          className="studio-control studio-control--select studio-select"
          value={selectValue}
          onChange={(event) => onDiagramTypeChange(event.target.value === 'auto' ? 'auto' : event.target.value as DiagramType)}
        >
          <option value="auto">Otomatis</option>
          {DIAGRAM_OPTIONS.map((type) => (
            <option key={type} value={type}>
              {diagramTypeLabel(type)}
            </option>
          ))}
        </select>
        <span className="studio-detection-reason" title={reasonTitle}>
          {diagram.reasons[0]}
        </span>
      </div>

      <div className="studio-toolbar__divider" aria-hidden="true" />

      <div className="studio-toolbar__group export-actions">
        <button
          type="button"
          className="export-btn export-btn--primary"
          disabled
          title="Export SVG tersedia setelah diagram dibuat"
        >
          <FileImage aria-hidden="true" />
          Export SVG
        </button>
        <button
          type="button"
          className="export-btn export-btn--secondary"
          disabled
          title="Export PNG tersedia setelah diagram dibuat"
        >
          <ImageIcon aria-hidden="true" />
          Export PNG
        </button>
        <button
          type="button"
          className="export-btn export-btn--secondary"
          disabled
          title="Copy Image tersedia setelah diagram dibuat"
        >
          <Copy aria-hidden="true" />
          Copy
        </button>
      </div>
    </div>
  )
}
