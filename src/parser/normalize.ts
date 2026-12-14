import type { NormalizedInput, NormalizedLine, ParseDiagnostic } from './types'

const diagnosticId = (line: number, code: string) => `normalization-${code}-${line}`

function arrowToken(value: string): string {
  return value.replace(/->|=>|→|➜|⇒|⟶|➔|➡/g, '->')
}

function detectLineEnding(source: string): NormalizedInput['lineEnding'] {
  const crlf = /\r\n/g
  const cr = /\r(?!\n)/g
  const lf = /(?<!\r)\n/g
  const counts = [
    source.match(crlf)?.length ?? 0,
    source.match(cr)?.length ?? 0,
    source.match(lf)?.length ?? 0,
  ]
  const nonZero = counts.filter((count) => count > 0).length
  if (nonZero === 0) return 'lf'
  if (nonZero > 1) return 'mixed'
  return counts[0] > 0 ? 'crlf' : counts[1] > 0 ? 'cr' : 'lf'
}

export function normalizeInput(source: string): NormalizedInput {
  const withoutBom = source.replace(/^\uFEFF/, '')
  const lineEnding = detectLineEnding(withoutBom)
  const normalized = withoutBom.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const rawLines = normalized.split('\n')
  const lines: NormalizedLine[] = []
  const diagnostics: ParseDiagnostic[] = []
  const indentUnits = new Set<'tab' | 'space'>()
  const normalizedContents: string[] = []

  rawLines.forEach((raw, index) => {
    const number = index + 1
    const match = raw.match(/^([ \t]*)(.*)$/)
    const indentation = match?.[1] ?? ''
    let content = match?.[2] ?? raw

    if (indentation.includes('\t')) {
      indentUnits.add('tab')
    }
    if (/[ ]/.test(indentation) && indentation.replace(/ /g, '').length === 0) {
      indentUnits.add('space')
    }

    let listMarker: NormalizedLine['listMarker']
    const bullet = content.match(/^([\-*•])\s+(.+)$/)
    const numbered = content.match(/^(\d+)[.)]\s+(.+)$/)
    if (bullet) {
      listMarker = bullet[1] as '-' | '*' | '•'
      content = bullet[2]
    } else if (numbered) {
      listMarker = 'number'
      content = numbered[2]
    }

    content = arrowToken(content).trimEnd()
    const indentWidth = indentation
      .replace(/\t/g, '    ')
      .length

    lines.push({
      number,
      original: raw,
      content,
      indentation,
      indentWidth,
      indentUnit: indentation.includes('\t') ? 'tab' : 'space',
      listMarker,
    })
    normalizedContents.push(indentation + content)
  })

  const nonEmpty = lines.filter((line) => line.content.trim().length > 0)
  const distinctWidths = new Set(nonEmpty.map((line) => line.indentWidth))
  let indentUnit: NormalizedInput['indentUnit'] = 'space'
  if (indentUnits.size > 1 || (indentUnits.size === 1 && distinctWidths.size > 1 && [...distinctWidths].some((width) => width % 4 !== 0 && width % 2 !== 0))) {
    indentUnit = 'mixed'
    diagnostics.push({
      id: diagnosticId(0, 'mixed-indent'),
      severity: 'warning',
      category: 'ambiguity',
      message: 'Indentasi campur atau tidak konsisten; struktur akan ditafsirkan secara konservatif.',
      suggestion: 'Gunakan tab atau empat spasi yang konsisten untuk setiap level.',
      nodeIds: [],
      edgeIds: [],
    })
  } else if (indentUnits.has('tab')) {
    indentUnit = 'tab'
  }

  return { source, normalized: normalizedContents.join('\n'), lineEnding, lines, indentUnit, diagnostics }
}
