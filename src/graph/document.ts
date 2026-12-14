import type {
  GraphDocument,
  GraphEdge,
  GraphMetadata,
  GraphNode,
  GraphRelationType,
  GraphSourceInfo,
  DiagramType,
} from './types'
import type { ParseDiagnostic } from '../parser/types'

export type GraphNodeInput = Omit<GraphNode, 'metadata'> & {
  metadata?: Record<string, string>
}

export type GraphEdgeInput = Omit<GraphEdge, 'label' | 'inferenceReason' | 'legacyType'> & {
  label?: string
  inferenceReason?: string
  legacyType?: GraphEdge['legacyType']
}

export type CreateGraphDocumentOptions = {
  schemaVersion?: 1
  diagramType: DiagramType
  nodes: GraphNodeInput[]
  edges?: GraphEdgeInput[]
  diagnostics?: ParseDiagnostic[]
  sourceInfo?: GraphSourceInfo
  metadata?: GraphMetadata
}

function normalizeNode(node: GraphNodeInput): GraphNode {
  return {
    ...node,
    metadata: { ...node.metadata },
    sourceLine: node.sourceLine ?? node.source?.line,
  }
}

function normalizeEdge(edge: GraphEdgeInput): GraphEdge {
  return {
    ...edge,
    sourceLine: edge.sourceLine ?? edge.provenance?.line,
  }
}

export function createGraphDocument(options: CreateGraphDocumentOptions): GraphDocument {
  return {
    schemaVersion: options.schemaVersion ?? 1,
    diagramType: options.diagramType,
    nodes: options.nodes.map(normalizeNode),
    edges: (options.edges ?? []).map(normalizeEdge),
    diagnostics: [...(options.diagnostics ?? [])],
    sourceInfo: { ...options.sourceInfo },
    metadata: { ...(options.metadata ?? {}) },
  }
}

export function relationForLegacyType(type: GraphEdge['legacyType']): GraphRelationType {
  switch (type) {
    case 'hierarchy':
      return 'contains'
    case 'sequence':
      return 'sequence'
    case 'branch':
      return 'branch'
    case 'network':
      return 'connection'
    default:
      return 'association'
  }
}
