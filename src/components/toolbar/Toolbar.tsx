import { Copy, FileImage, Image as ImageIcon } from 'lucide-react'

/**
 * Toolbar Studio. Pada Milestone 1 pipeline parsing belum aktif,
 * sehingga kontrol deteksi dan ekspor dinonaktifkan secara eksplisit.
 */
import type { InputFormat } from '../../parser/types'

type ToolbarProps = {
  format: InputFormat
  reasons: string[]
}

export function Toolbar({ format, reasons }: ToolbarProps) {
  const formatLabel = format === 'structured-syntax' ? 'Structured Syntax' : format === 'plain-text' ? 'Plain Text' : 'Belum terdeteksi'

  return (
    <div className="studio-toolbar" role="toolbar" aria-label="Kontrol studio">
      <div className="studio-toolbar__group">
        <span className="studio-badge">Mode: Otomatis</span>
        <span className="studio-badge studio-badge--format">Format: {formatLabel}</span>
        <span className="studio-detection-reason" title={reasons.join(' ')}>
          {reasons[0]}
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
