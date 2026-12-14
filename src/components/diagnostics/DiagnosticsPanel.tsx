import { AlertTriangle, Info } from 'lucide-react'
import type { ParseDiagnostic } from '../../parser/types'

const labels: Record<ParseDiagnostic['severity'], string> = {
  info: 'Info',
  warning: 'Perhatian',
  error: 'Error',
}

export function DiagnosticsPanel({ diagnostics }: { diagnostics: ParseDiagnostic[] }) {
  if (diagnostics.length === 0) return null

  return (
    <section className="diagnostics-panel" aria-label="Hasil parsing">
      <header className="diagnostics-panel__header">
        <span>Diagnosis input</span>
        <span>{diagnostics.length} catatan</span>
      </header>
      <div className="diagnostics-panel__list">
        {diagnostics.map((item) => {
          const Icon = item.severity === 'info' ? Info : AlertTriangle
          return (
            <article key={item.id} className={`diagnostic diagnostic--${item.severity}`}>
              <Icon aria-hidden="true" />
              <div className="diagnostic__body">
                <p className="diagnostic__title">
                  {labels[item.severity]} · Baris {item.source?.line ?? '-'}
                </p>
                <p className="diagnostic__detail">{item.message}</p>
                {item.suggestion && <p className="diagnostic__detail">{item.suggestion}</p>}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
