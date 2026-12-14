import { LogoMark } from '../site/Logo'

type CanvasPanelProps = {
  hasInput: boolean
  nodeCount: number
  edgeCount: number
}

export function CanvasPanel({ hasInput, nodeCount, edgeCount }: CanvasPanelProps) {
  return (
    <section className="canvas-panel" aria-label="Kanvas diagram">
      <div className="canvas-panel__bar">
        <span className="canvas-panel__label">Diagram</span>
      </div>
      <div className="canvas-panel__viewport">
        {hasInput ? (
          <div className="canvas-pending">
            <div className="canvas-pending__card">
              <p className="canvas-pending__title">Struktur sementara siap</p>
              <p className="canvas-pending__text">
                {nodeCount} node dan {edgeCount} relasi ditemukan. Renderer dan
                layout visual akan diaktifkan setelah graph model tersambung ke canvas.
              </p>
            </div>
          </div>
        ) : (
          <div className="canvas-empty">
            <LogoMark className="canvas-empty__mark" />
            <p className="canvas-empty__title">
              Paste ide kamu. Akar akan menumbuhkan strukturnya.
            </p>
            <p className="canvas-empty__text">
              Tulis atau tempel teks di panel Input — bisa berupa catatan
              biasa, daftar poin, atau structured syntax.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
