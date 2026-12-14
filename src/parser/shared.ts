import type {
  EdgeDraft,
  NormalizedInput,
  NormalizedLine,
  NodeType,
  ParseDiagnostic,
  ParseDraft,
  SourceProvenance,
} from './types'

export type StackEntry = {
  id: string
  indentWidth: number
  indentUnit: NormalizedLine['indentUnit']
  nodeType?: NodeType
  branchCount?: number
  decisionCandidate?: boolean
}

export type NeutralBranchUse = {
  edgeId: string
  sourceNodeId: string
  label: string
}

export function provenance(
  line: Pick<NormalizedLine, 'number' | 'original'>,
  input: NormalizedInput,
): SourceProvenance {
  const offset = input.lines
    .slice(0, line.number - 1)
    .reduce((total, item) => total + item.original.length + 1, 0)
  return { line: line.number, start: offset, end: offset + line.original.length }
}

export function parserDiagnostic(
  prefix: string,
  severity: ParseDiagnostic['severity'],
  category: ParseDiagnostic['category'],
  message: string,
  source: SourceProvenance,
  suggestion?: string,
  nodeIds: string[] = [],
  edgeIds: string[] = [],
): ParseDiagnostic {
  return {
    id: `${prefix}-${category}-${source.line}-${nodeIds.join('-') || edgeIds.join('-') || 'general'}`,
    severity,
    category,
    message,
    suggestion,
    source,
    nodeIds,
    edgeIds,
  }
}

export function isDecisionContext(entry: StackEntry | undefined): boolean {
  return entry?.nodeType === 'decision' || entry?.decisionCandidate === true
}

export function takeBranchIndex(entry: StackEntry): number {
  const next = (entry.branchCount ?? 0) + 1
  entry.branchCount = next
  return next
}

export function addIndentationEdge(options: {
  draft: ParseDraft
  parent: StackEntry
  targetId: string
  line: Pick<NormalizedLine, 'number' | 'original'>
  input: NormalizedInput
  syntaxLabel: string
  explicitBranchLabel?: string
  neutralBranches?: NeutralBranchUse[]
  networkRelation?: boolean
}): void {
  const source = provenance(options.line, options.input)
  const decisionParent = isDecisionContext(options.parent)
  const edgeId = `edge-${options.draft.edges.length + 1}`
  let type: EdgeDraft['type'] = 'hierarchy'
  let label: string | undefined
  let inferenceReason = `Relasi berasal dari indentasi ${options.syntaxLabel}.`

  if (decisionParent) {
    const branchIndex = takeBranchIndex(options.parent)
    type = 'branch'
    if (options.explicitBranchLabel) {
      label = options.explicitBranchLabel
      inferenceReason = `Relasi cabang berasal dari indentasi ${options.syntaxLabel}; label cabang ditulis eksplisit.`
    } else {
      label = `Cabang ${branchIndex}`
      inferenceReason = `Relasi cabang berasal dari indentasi ${options.syntaxLabel}; label netral digunakan karena pengguna tidak menulis label.`
      options.neutralBranches?.push({
        edgeId,
        sourceNodeId: options.parent.id,
        label,
      })
    }
  } else if (options.networkRelation) {
    type = 'network'
    inferenceReason = `Relasi parent-child dari indentasi ${options.syntaxLabel}; dianggap koneksi provisional karena tidak ada koneksi eksplisit.`
  }

  options.draft.edges.push({
    id: edgeId,
    sourceNodeId: options.parent.id,
    targetNodeId: options.targetId,
    type,
    label,
    explicit: false,
    inferred: true,
    inferenceReason,
    source,
  })
}

export function addNeutralBranchDiagnostics(
  draft: ParseDraft,
  neutralBranches: NeutralBranchUse[],
): void {
  const bySource = new Map<string, NeutralBranchUse[]>()
  for (const item of neutralBranches) {
    const items = bySource.get(item.sourceNodeId) ?? []
    items.push(item)
    bySource.set(item.sourceNodeId, items)
  }

  for (const [sourceNodeId, items] of bySource) {
    const edge = draft.edges.find((item) => item.id === items[0].edgeId)
    if (!edge) continue
    const labels = items.map((item) => item.label).join(', ')
    draft.diagnostics.push(
      parserDiagnostic(
        'parser',
        'info',
        'inference',
        `Cabang tanpa label eksplisit diberi nama netral: ${labels}.`,
        edge.source,
        'Gunakan label eksplisit seperti "Ya: Target" atau --Label--> bila label cabang sudah diketahui.',
        [sourceNodeId],
        items.map((item) => item.edgeId),
      ),
    )
  }
}
