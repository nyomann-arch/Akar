import type { FormatDetection, NormalizedInput } from './types'

function meaningfulLines(input: NormalizedInput): string[] {
  return input.lines
    .map((line) => line.content.trim())
    .filter((line) => line.length > 0)
}

export function detectInputFormat(input: NormalizedInput): FormatDetection {
  const lines = meaningfulLines(input)
  const reasons: string[] = []
  const structuredLines = lines.filter((line) => /^\[[a-z-]+\]/i.test(line) || /^--[^>]+-->\s*\[[a-z-]+\]/i.test(line))
  const typedNodes = lines.filter((line) => /^\[[a-z-]+\]\s+.+$/i.test(line))
  const labeledEdges = lines.filter((line) => /^--[^>]+-->\s+\[[a-z-]+\]\s+.+$/i.test(line))
  const plainLines = lines.filter((line) => !/^\[[a-z-]+\]/i.test(line) && !/^--[^>]+-->/i.test(line))
  const networkSignals = plainLines.filter((line) => /\b(router|switch|access[- ]point|server|modem|vlan|ip\s*=|pc)\b/i.test(line))
  const arrows = plainLines.filter((line) => line.includes('->'))
  const decisions = plainLines.filter((line) => /\?\s*$/.test(line))
  const indented = input.lines.some((line, index) => index > 0 && line.indentWidth > 0 && lines.length > 1)

  let structuredScore = 0
  if (structuredLines.length > 0) {
    structuredScore += 70
    reasons.push('Ditemukan deklarasi tipe node atau hubungan berlabel.')
  }
  if (typedNodes.length > 0) {
    structuredScore += Math.min(20, typedNodes.length * 5)
  }
  if (labeledEdges.length > 0) {
    structuredScore += Math.min(20, labeledEdges.length * 8)
    reasons.push('Ditemukan relasi eksplisit dengan label.')
  }

  let plainScore = 0
  if (arrows.length > 0) {
    plainScore += 55
    reasons.push('Ditemukan urutan panah eksplisit.')
  }
  if (decisions.length > 0) {
    plainScore += 25
    reasons.push('Ditemukan kandidat keputusan bercabang.')
  }
  if (indented) {
    plainScore += 20
    reasons.push('Ditemukan indentasi hierarki.')
  }
  if (networkSignals.length > 0) {
    plainScore += 30
    reasons.push('Ditemukan petunjuk perangkat atau metadata jaringan.')
  }

  const format = structuredScore >= 60 && (structuredScore > plainScore || typedNodes.length >= 1 && labeledEdges.length >= 2) ? 'structured-syntax' : plainScore > 0 ? 'plain-text' : 'unknown'
  const score = Math.min(100, Math.max(structuredScore, plainScore, format === 'unknown' ? 0 : 40))

  return { format, score, reasons: reasons.length > 0 ? reasons : ['Belum ada pola input yang cukup jelas.'] }
}
