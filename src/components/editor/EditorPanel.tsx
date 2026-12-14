type EditorPanelProps = {
  value: string
  onChange: (value: string) => void
}

export function EditorPanel({ value, onChange }: EditorPanelProps) {
  const charCount = value.length
  const lineCount = value.length === 0 ? 0 : value.split('\n').length

  return (
    <section className="editor-panel" aria-label="Panel input">
      <header className="editor-panel__header">
        <span className="editor-panel__title">Input</span>
        <span className="editor-panel__badge">Plain Text / Structured Syntax</span>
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
