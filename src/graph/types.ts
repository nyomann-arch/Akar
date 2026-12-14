import type { InputFormat, ParseDiagnostic, SourceProvenance } from '../parser/types'

export type DiagramType =
  | 'flow'
  | 'system-flow'
  | 'hierarchy'
  | 'concept'
  | 'network-topology'
  | 'generic-outline'

export type GraphNodeType =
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

export type GraphRelationType = 'contains' | 'sequence' | 'branch' | 'connection' | 'association'

export type GraphPosition = {
  x: number
  y: number
}

export type GraphNode = {
  id: string
  label: string
  nodeType: GraphNodeType
  metadata?: Record<string, string>
  source?: SourceProvenance
  sourceLine?: number
  typeOrigin: 'explicit' | 'inferred'
  typeInferred: boolean
  position?: GraphPosition
}

export type GraphEdge = {
  id: string
  source: string
  target: string
  relationType: GraphRelationType
  label?: string
  provenance?: SourceProvenance
  sourceLine?: number
  explicit: boolean
  inferred: boolean
  inferenceReason?: string
  legacyType?: 'hierarchy' | 'sequence' | 'branch' | 'network'
}

export type GraphSourceInfo = {
  format?: InputFormat
  lineCount?: number
}

export type GraphMetadata = {
  layout?: Record<string, unknown>
  theme?: Record<string, unknown>
  [key: string]: unknown
}

export type GraphDocument = {
  schemaVersion: 1
  diagramType: DiagramType
  nodes: GraphNode[]
  edges: GraphEdge[]
  diagnostics: ParseDiagnostic[]
  sourceInfo: GraphSourceInfo
  metadata: GraphMetadata
}
