import { Eraser } from 'lucide-react'
import type { InputFormat } from '../../parser/types'
import type { StudioExample } from '../../examples'

type EditorPanelProps = {
  value: string
  onChange: (value: string) => void
  format: InputFormat
  examples: StudioExample[]
  onLoadExample: (content: string) => void
  onClear: () => void
}

export function EditorPanel({ value, onChange, format, examples, onLoadExample, onClear }: EditorPanelProps) {
  const charCount = value.length
  const lineCount = value.length === 0 ? 0 : value.split('\n').length
  const hasValue = value.trim().length > 0

  return (
    <section className="editor-panel" aria-label="Panel input">
      <header className="editor-panel__header">
        <span className="editor-panel__title">Input</span>
        <span className="editor-panel__badge">
          {format === 'structured-syntax' ? 'Structured Syntax' : format === 'plain-text' ? 'Plain Text' : 'Format belum terdeteksi'}
        </span>
      </header>
      <div className="editor-panel__body">
        <label className="sr-only" htmlFor="akar-input">
          Tulis atau paste ide kamu di sini
        </label>
        <textarea
          id="akar-input"
          className="editor-textarea"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Tulis atau paste ide kamu di sini…"
          spellCheck={false}
        />
        <div className="editor-panel__actions">
          <div className="editor-panel__examples" role="group" aria-label="Contoh input instan">
            {examples.map((example) => (
              <button
                key={example.id}
                type="button"
                className="editor-example"
                title={example.description}
                onClick={() => onLoadExample(example.content)}
              >
                {example.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="editor-clear"
            onClick={onClear}
            disabled={!hasValue}
            title="Kosongkan editor"
          >
            <Eraser aria-hidden="true" />
            Bersihkan
          </button>
        </div>
        <footer className="editor-panel__footer">
          <span className="editor-panel__hint">
            Tempel teks dari catatan atau AI chat, lalu Akar menyusun strukturnya.
          </span>
          <span className="editor-panel__count">
            {charCount} karakter · {lineCount} baris
          </span>
        </footer>
      </div>
    </section>
  )
}
