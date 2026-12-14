import { LogoMark } from '../site/Logo'

type CanvasPanelProps = {
  hasInput: boolean
}

export function CanvasPanel({ hasInput }: CanvasPanelProps) {
  return (
    <section className="canvas-panel" aria-label="Kanvas diagram">
      <div className="canvas-panel__bar">
        <span className="canvas-panel__label">Diagram</span>
      </div>
      <div className="canvas-panel__viewport">
        {hasInput ? (
          <div className="canvas-pending">
            <div className="canvas-pending__card">
              <p className="canvas-pending__title">Input diterima</p>
              <p className="canvas-pending__text">
                Mesin parsing sedang disiapkan. Diagram akan muncul di sini
                setelah pipeline aktif pada milestone berikutnya.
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
