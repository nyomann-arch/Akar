import { Copy, FileImage, Image as ImageIcon } from 'lucide-react'

/**
 * Toolbar Studio. Pada Milestone 1 pipeline parsing belum aktif,
 * sehingga kontrol deteksi dan ekspor dinonaktifkan secara eksplisit.
 */
export function Toolbar() {
  return (
    <div className="studio-toolbar" role="toolbar" aria-label="Kontrol studio">
      <div className="studio-toolbar__group">
        <span className="studio-badge">Mode: Otomatis</span>
        <select
          className="studio-control studio-control--select"
          disabled
          aria-label="Jenis diagram"
          title="Deteksi diagram akan aktif setelah pipeline parsing tersedia"
          defaultValue=""
        >
          <option value="" disabled>
            Diagram: belum terdeteksi
          </option>
        </select>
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
