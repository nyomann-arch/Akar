import { detectInputFormat } from './detect'
import { detectDiagram, resolveDiagramDetection } from './detection'
import { normalizeInput } from './normalize'
import { addNetworkTopologyDiagnostics } from './network'
import { selectParser } from './registry'
import type { ParseOptions, ParserResult } from './types'

export function parseInput(source: string, options: ParseOptions = {}): ParserResult {
  const normalized = normalizeInput(source)
  const formatDetection = detectInputFormat(normalized)
  const autoDiagram = detectDiagram(normalized)
  const diagram = resolveDiagramDetection(autoDiagram, options.diagramType)
  const parser = selectParser(normalized, formatDetection.format, diagram)
  const draft = parser.parse(normalized, { format: formatDetection, diagram })

  diagram.parserId = parser.id
  addNetworkTopologyDiagnostics(draft)

  return {
    format: formatDetection.format,
    detection: formatDetection,
    diagram,
    draft,
  }
}
