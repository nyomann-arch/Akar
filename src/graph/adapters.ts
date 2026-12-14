import { relationForLegacyType } from './document'
import type { ParseDiagnostic, ParseDraft } from '../parser/types'
import type { GraphEdge, GraphNode } from './types'

function nodeFromDraft(node: ParseDraft['nodes'][number]): GraphNode {
  return {
    id: node.id,
    label: node.label,
    nodeType: node.type,
    metadata: { ...node.metadata },
    source: node.source,
    sourceLine: node.source.line,
    typeOrigin: node.typeInferred ? 'inferred' : 'explicit',
    typeInferred: node.typeInferred,
  }
}

function edgeFromDraft(edge: ParseDraft['edges'][number]): GraphEdge {
  return {
    id: edge.id,
    source: edge.sourceNodeId,
    target: edge.targetNodeId,
    relationType: relationForLegacyType(edge.type),
    label: edge.label,
    provenance: edge.source,
    sourceLine: edge.source.line,
    explicit: edge.explicit,
    inferred: edge.inferred,
    inferenceReason: edge.inferenceReason,
    legacyType: edge.type,
  }
}

export function nodesFromDraft(draft: ParseDraft): GraphNode[] {
  return draft.nodes.map(nodeFromDraft)
}

export function edgesFromDraft(draft: ParseDraft): GraphEdge[] {
  return draft.edges.map(edgeFromDraft)
}

export function cloneDiagnosticSources(diagnostics: ParseDiagnostic[]): ParseDiagnostic[] {
  return diagnostics.map((diagnostic) => ({ ...diagnostic, nodeIds: [...diagnostic.nodeIds], edgeIds: [...diagnostic.edgeIds] }))
}
