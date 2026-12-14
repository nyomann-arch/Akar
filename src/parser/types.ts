export type Severity = 'info' | 'warning' | 'error'

export type DiagnosticCategory =
  | 'syntax'
  | 'ambiguity'
  | 'unsupported-feature'
  | 'graph-integrity'
  | 'inference'

export type InputFormat = 'plain-text' | 'structured-syntax' | 'unknown'

export type DiagramType =
  | 'flow'
  | 'system-flow'
  | 'hierarchy'
  | 'concept'
  | 'network-topology'
  | 'generic-outline'

export type ParserId = 'structured-syntax' | 'plain-flow' | 'plain-hierarchy'

export type StructuredNodeType =
  | 'system'
  | 'root'
  | 'process'
  | 'decision'
  | 'input'
  | 'sensor'
  | 'action'
  | 'output'
  | 'page'
  | 'device'
  | 'router'
  | 'switch'
  | 'server'
  | 'modem'
  | 'access-point'
  | 'pc'
  | 'generic'

export type NodeType = StructuredNodeType

export type EdgeType = 'hierarchy' | 'sequence' | 'branch' | 'network'

export type SourceProvenance = {
  line: number
  start: number
  end: number
}

export type ParseDiagnostic = {
  id: string
  severity: Severity
  category: DiagnosticCategory
  message: string
  suggestion?: string
  source?: SourceProvenance
  nodeIds: string[]
  edgeIds: string[]
}

export type NodeDraft = {
  id: string
  label: string
  type: NodeType
  typeInferred: boolean
  metadata: Record<string, string>
  source: SourceProvenance
}

export type EdgeDraft = {
  id: string
  sourceNodeId: string
  targetNodeId: string
  type: EdgeType
  label?: string
  explicit: boolean
  inferred: boolean
  inferenceReason?: string
  source: SourceProvenance
}

export type ParseDraft = {
  nodes: NodeDraft[]
  edges: EdgeDraft[]
  diagnostics: ParseDiagnostic[]
  supported: boolean
}

export type FormatDetection = {
  format: InputFormat
  score: number
  reasons: string[]
}

export type DiagramCandidate = {
  diagramType: DiagramType
  score: number
  reasons: string[]
}

export type DiagramDetection = {
  diagramType: DiagramType | 'unknown'
  mode: 'auto' | 'manual'
  score: number
  reasons: string[]
  candidates: DiagramCandidate[]
  ambiguous: boolean
  parserId: ParserId | null
}

export type ParseOptions = {
  diagramType?: DiagramType
}

export type NormalizedLine = {
  number: number
  original: string
  content: string
  indentation: string
  indentWidth: number
  indentUnit: 'tab' | 'space' | 'mixed'
  listMarker?: '-' | '*' | '•' | 'number'
}

export type NormalizedInput = {
  source: string
  normalized: string
  lineEnding: 'lf' | 'crlf' | 'cr' | 'mixed'
  lines: NormalizedLine[]
  indentUnit: 'tab' | 'space' | 'mixed' | 'inconsistent'
  diagnostics: ParseDiagnostic[]
}

export type ParserResult = {
  format: InputFormat
  detection: FormatDetection
  diagram: DiagramDetection
  draft: ParseDraft
}
