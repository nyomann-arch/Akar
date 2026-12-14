import {
  addIndentationEdge,
  addNeutralBranchDiagnostics,
  isDecisionContext,
  parserDiagnostic,
  provenance,
  type NeutralBranchUse,
  type StackEntry,
} from './shared'
import { classifyNetworkNode, extractNetworkMetadata, isNetworkNodeType } from './network'
import type {
  NodeDraft,
  NodeType,
  NormalizedInput,
  NormalizedLine,
  ParseDraft,
} from './types'

export type PlainNodeRecord = {
  node: NodeDraft
  decisionCandidate: boolean
}

type ArrowParts = {
  segments: string[]
}

type QuoteState = "'" | '"' | '`' | null

function inferPlainType(label: string): NodeType {
  const value = label.toLowerCase()
  if (value.startsWith('/')) return 'page'
  if (/sensor|input|deteksi|baca|kamera|scan|barcode|masukkan/.test(value)) return 'input'
  if (/servo|kirim|tampilkan|lihat|unduh|simpan|hapus|aktifkan|nonaktifkan|jalankan|validasi|hitung|masuk|keluar|buka|tutup/.test(value)) return 'action'
  if (/output|hasil|pesan|error|notif|laporan|ringkasan|struk|receipt/.test(value)) return 'output'
  const networkType = classifyNetworkNode(value)
  if (networkType) return networkType
  return 'generic'
}

function isDecisionCandidate(label: string): boolean {
  return /[?？]$/.test(label.trim())
}

function openingQuote(text: string, index: number): QuoteState {
  const char = text[index]
  if (char === '"' || char === '“') return '"'
  if (char === '`') return '`'
  if (char === '‘') return "'"
  if (char === "'") {
    const previous = text[index - 1]
    const next = text[index + 1]
    const previousOk = index === 0 || previous === undefined || /[\s([{\-–—]/.test(previous)
    const nextOk = next !== undefined && !/\s/.test(next)
    return previousOk && nextOk ? "'" : null
  }
  return null
}

function closesQuote(quote: Exclude<QuoteState, null>, char: string): boolean {
  if (quote === '"') return char === '"' || char === '”'
  if (quote === "'") return char === "'" || char === '’'
  return char === '`'
}

function splitArrowChain(content: string): ArrowParts | null {
  let quote: QuoteState = null
  let current = ''
  const segments: string[] = []
  let hasArrow = false

  for (let index = 0; index < content.length; index += 1) {
    const char = content[index]

    if (quote) {
      current += char
      if (closesQuote(quote, char)) quote = null
      continue
    }

    const opened = openingQuote(content, index)
    if (opened) {
      quote = opened
      current += char
      continue
    }

    if (content.startsWith('->', index)) {
      hasArrow = true
      segments.push(current)
      current = ''
      index += 1
      continue
    }

    current += char
  }

  segments.push(current)
  return hasArrow ? { segments } : null
}

function parseBranchPrefix(content: string): { label?: string; target: string } {
  const match = content.match(/^([^:]{1,40}):\s*(.+)$/)
  if (!match) return { target: content }
  const label = match[1].trim()
  if (!label || label.includes('->')) return { target: content }
  return { label, target: match[2].trim() }
}

export function createPlainNode(
  label: string,
  line: NormalizedLine,
  input: NormalizedInput,
  draft: ParseDraft,
  records: PlainNodeRecord[] = [],
): NodeDraft {
  const source = provenance(line, input)
  const extracted = extractNetworkMetadata(label)
  const displayLabel = extracted.label.length > 0 ? extracted.label : label
  const node: NodeDraft = {
    id: `node-${draft.nodes.length + 1}`,
    label: displayLabel,
    type: inferPlainType(displayLabel),
    typeInferred: true,
    metadata: extracted.metadata,
    source,
  }
  draft.nodes.push(node)
  records.push({ node, decisionCandidate: isDecisionCandidate(displayLabel) })
  draft.diagnostics.push(
    parserDiagnostic(
      'plain-flow',
      'info',
      'inference',
      `Tipe node "${displayLabel}" disimpulkan secara heuristik.`,
      source,
      'Periksa apakah tipe node sudah sesuai dengan maksud input.',
      [node.id],
    ),
  )
  return node
}

function addDecisionDiagnostics(
  draft: ParseDraft,
  records: PlainNodeRecord[],
): void {
  for (const record of records) {
    if (!record.decisionCandidate) continue
    const outgoing = draft.edges.filter((edge) => edge.sourceNodeId === record.node.id)
    const branchEdges = outgoing.filter((edge) => edge.type === 'branch')

    if (branchEdges.length === 0) {
      record.node.type = inferPlainType(record.node.label)
      draft.diagnostics.push(
        parserDiagnostic(
          'plain-flow',
          'warning',
          'ambiguity',
          `Label "${record.node.label}" memiliki tanda tanya, tetapi tidak ada cabang yang terdeteksi.`,
          record.node.source,
          'Tambahkan anak cabang di bawah node atau hapus tanda tanya jika ini bukan keputusan.',
          [record.node.id],
        ),
      )
      continue
    }

    record.node.type = 'decision'
    if (branchEdges.length === 1) {
      draft.diagnostics.push(
        parserDiagnostic(
          'plain-flow',
          'warning',
          'ambiguity',
          `Node keputusan "${record.node.label}" hanya memiliki satu cabang.`,
          record.node.source,
          'Periksa apakah cabang lain belum ditulis atau gunakan label netral bila struktur memang bercabang.',
          [record.node.id],
          branchEdges.map((edge) => edge.id),
        ),
      )
    }
  }
}

export function parsePlainFlow(input: NormalizedInput, detectionReasons: string[]): ParseDraft {
  const draft: ParseDraft = { nodes: [], edges: [], diagnostics: [...input.diagnostics], supported: true }
  const records: PlainNodeRecord[] = []
  const recordById = new Map<string, PlainNodeRecord>()
  const stack: StackEntry[] = []
  const neutralBranches: NeutralBranchUse[] = []

  for (const line of input.lines) {
    if (line.content.trim().length === 0) continue
    const content = line.content.trim()
    if (!content) continue
    const source = provenance(line, input)

    while (stack.length > 0 && stack[stack.length - 1].indentWidth >= line.indentWidth) {
      stack.pop()
    }
    const parentEntry = stack[stack.length - 1]
    const decisionParent = isDecisionContext(parentEntry)
    const arrow = splitArrowChain(content)

    if (arrow) {
      const emptySegments = arrow.segments.filter((segment) => segment.trim().length === 0).length
      if (emptySegments > 0) {
        draft.diagnostics.push(
          parserDiagnostic(
            'plain-flow',
            'warning',
            'syntax',
            'Ada segmen panah yang kosong atau tidak memiliki sumber/tujuan.',
            source,
            'Tulis urutan sebagai Label -> Label -> Label tanpa panah ganda.',
          ),
        )
      }

      const labels = arrow.segments.map((segment) => segment.trim()).filter(Boolean)
      if (labels.length === 0) {
        draft.diagnostics.push(
          parserDiagnostic(
            'plain-flow',
            'warning',
            'syntax',
            'Panah tidak memiliki label node yang valid.',
            source,
            'Tulis urutan sebagai Label -> Label -> Label.',
          ),
        )
        continue
      }

      const chainIds: string[] = []
      const chainNodeIds = new Map<string, string>()
      let explicitBranchLabel: string | undefined

      for (const [index, rawLabel] of labels.entries()) {
        let label = rawLabel
        if (index === 0 && decisionParent) {
          const parsed = parseBranchPrefix(rawLabel)
          label = parsed.target
          explicitBranchLabel = parsed.label
        }
        if (!label) continue

        const key = label.toLowerCase()
        let nodeId = chainNodeIds.get(key)
        if (!nodeId) {
          const node = createPlainNode(label, line, input, draft, records)
          nodeId = node.id
          chainNodeIds.set(key, nodeId)
          recordById.set(nodeId, records[records.length - 1])
        }
        chainIds.push(nodeId)
      }

      if (chainIds.length === 0) continue

      if (parentEntry) {
        const firstRecord = recordById.get(chainIds[0])
        addIndentationEdge({
          draft,
          parent: parentEntry,
          targetId: chainIds[0],
          line,
          input,
          syntaxLabel: 'Plain Text',
          explicitBranchLabel,
          neutralBranches,
          networkRelation:
            isNetworkNodeType(parentEntry.nodeType) || isNetworkNodeType(firstRecord?.node.type),
        })
      }

      for (let index = 1; index < chainIds.length; index += 1) {
        const sourceNodeId = chainIds[index - 1]
        const targetNodeId = chainIds[index]
        if (sourceNodeId === targetNodeId) continue
        const sourceType = recordById.get(sourceNodeId)?.node.type
        const targetType = recordById.get(targetNodeId)?.node.type
        draft.edges.push({
          id: `edge-${draft.edges.length + 1}`,
          sourceNodeId,
          targetNodeId,
          type: isNetworkNodeType(sourceType) || isNetworkNodeType(targetType) ? 'network' : 'sequence',
          explicit: true,
          inferred: false,
          source,
        })
      }

      const lastId = chainIds[chainIds.length - 1]
      const lastRecord = recordById.get(lastId)
      stack.push({
        id: lastId,
        indentWidth: line.indentWidth,
        indentUnit: line.indentUnit,
        nodeType: lastRecord?.node.type,
        decisionCandidate: lastRecord?.decisionCandidate ?? false,
        branchCount: 0,
      })
      continue
    }

    let label = content
    let explicitBranchLabel: string | undefined
    if (decisionParent) {
      const parsed = parseBranchPrefix(content)
      label = parsed.target
      explicitBranchLabel = parsed.label
    }

    const node = createPlainNode(label, line, input, draft, records)
    recordById.set(node.id, records[records.length - 1])

    if (parentEntry) {
      addIndentationEdge({
        draft,
        parent: parentEntry,
        targetId: node.id,
        line,
        input,
        syntaxLabel: 'Plain Text',
        explicitBranchLabel,
        neutralBranches,
        networkRelation: isNetworkNodeType(parentEntry.nodeType) || isNetworkNodeType(node.type),
      })
    }

    stack.push({
      id: node.id,
      indentWidth: line.indentWidth,
      indentUnit: line.indentUnit,
      nodeType: node.type,
      decisionCandidate: isDecisionCandidate(label),
      branchCount: 0,
    })
  }

  addDecisionDiagnostics(draft, records)

  const hasFlowStructure = draft.edges.some((edge) => edge.type === 'sequence' || edge.type === 'branch')
  if (hasFlowStructure) {
    const connectedNodeIds = new Set(draft.edges.flatMap((edge) => [edge.sourceNodeId, edge.targetNodeId]))
    const incomingNodeIds = new Set(draft.edges.map((edge) => edge.targetNodeId))
    const outgoingFlowNodeIds = new Set(
      draft.edges
        .filter((edge) => edge.type === 'sequence' || edge.type === 'branch')
        .map((edge) => edge.sourceNodeId),
    )

    for (const record of records) {
      if (record.node.type !== 'generic' || record.decisionCandidate) continue
      if (!connectedNodeIds.has(record.node.id)) continue
      if (incomingNodeIds.has(record.node.id) || outgoingFlowNodeIds.has(record.node.id)) {
        record.node.type = 'process'
      }
    }
  }

  addNeutralBranchDiagnostics(draft, neutralBranches)

  if (draft.nodes.length === 0) {
    draft.supported = false
    draft.diagnostics.push({
      id: 'plain-empty',
      severity: 'error',
      category: 'syntax',
      message: 'Tidak ada konten teks yang dapat diurai.',
      suggestion: 'Masukkan catatan, daftar poin, atau Structured Syntax.',
      nodeIds: [],
      edgeIds: [],
    })
  } else if (input.lines.some((line) => line.content.includes('->') || /[?？]\s*$/.test(line.content))) {
    draft.diagnostics.push({
      id: 'plain-detected-pattern',
      severity: 'info',
      category: 'inference',
      message: 'Format input dikenali sebagai Plain Text.',
      suggestion: detectionReasons.join(' '),
      nodeIds: [],
      edgeIds: [],
    })
  }

  return draft
}
