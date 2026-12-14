import { createGraphDocument } from './document'
import { edgesFromDraft, nodesFromDraft } from './adapters'
import { validateGraphDocument } from './validate'
import type { ParseDraft, ParserResult } from '../parser/types'
import type { DiagramType, GraphDocument, GraphSourceInfo } from './types'

export type DraftToGraphOptions = {
  diagramType: DiagramType
  sourceInfo?: GraphSourceInfo
  metadata?: GraphDocument['metadata']
}

export function graphFromDraft(draft: ParseDraft, options: DraftToGraphOptions): GraphDocument {
  const graph = createGraphDocument({
    diagramType: options.diagramType,
    nodes: nodesFromDraft(draft),
    edges: edgesFromDraft(draft),
    diagnostics: draft.diagnostics,
    sourceInfo: options.sourceInfo,
    metadata: options.metadata,
  })
  return validateGraphDocument(graph)
}

export function graphFromParseResult(result: ParserResult, diagramType?: DiagramType): GraphDocument {
  const detected = result.diagram.diagramType
  return graphFromDraft(result.draft, {
    diagramType: diagramType ?? (detected === 'unknown' ? 'generic-outline' : detected),
    sourceInfo: { format: result.format },
  })
}
