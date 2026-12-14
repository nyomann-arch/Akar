import { LogoMark } from '../site/Logo'
import { diagramTypeLabel } from '../../parser/detection'
import type { GraphDocument } from '../../graph/types'
import { DiagramCanvas } from './DiagramCanvas'

type CanvasPanelProps = {
  graph: GraphDocument | null
}

export function CanvasPanel({ graph }: CanvasPanelProps) {
  const nodeIds = new Set(graph?.nodes.map((node) => node.id) ?? [])
  const nodeCount = nodeIds.size
  const edgeCount = graph?.edges.filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target)).length ?? 0
  const firstError = graph?.diagnostics.find((item) => item.severity === 'error')

  return (
    <section className="canvas-panel" aria-label="Kanvas diagram">
      <div className="canvas-panel__bar">
        <span className="canvas-panel__label">Diagram</span>
        {graph && nodeCount > 0 && (
          <span className="canvas-panel__meta">
            {diagramTypeLabel(graph.diagramType)} · {nodeCount} node · {edgeCount} relasi
          </span>
        )}
      </div>
      <div className="canvas-panel__viewport">
        {!graph ? (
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
        ) : nodeCount === 0 ? (
          <div className="canvas-error">
            <div className="canvas-error__card">
              <p className="canvas-error__title">Diagram belum dapat dibuat</p>
              <p className="canvas-error__text">
                {firstError?.message ?? 'Parser tidak menghasilkan node yang dapat dirender.'}
              </p>
              {firstError?.suggestion && (
                <p className="canvas-error__text">{firstError.suggestion}</p>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="sr-only">
              Diagram {diagramTypeLabel(graph.diagramType)} dengan {nodeCount} node dan {edgeCount} relasi.
            </p>
            <DiagramCanvas graph={graph} />
          </>
        )}
      </div>
    </section>
  )
}
