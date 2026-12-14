import { detectInputFormat } from './detect'
import { normalizeInput } from './normalize'
import { parsePlainFlow } from './flow'
import { isPlainHierarchyOutline, parseHierarchyOutline } from './hierarchy'
import { extractNetworkMetadata, isNetworkNodeType, addNetworkTopologyDiagnostics } from './network'
import {
  addIndentationEdge,
  addNeutralBranchDiagnostics,
  isDecisionContext,
  parserDiagnostic,
  provenance,
  takeBranchIndex,
  type NeutralBranchUse,
  type StackEntry,
} from './shared'
import type {
  NodeDraft,
  NodeType,
  NormalizedInput,
  NormalizedLine,
  ParseDraft,
  ParserResult,
  StructuredNodeType,
} from './types'

const STRUCTURED_TYPES = new Set<StructuredNodeType>([
  'system', 'root', 'process', 'decision', 'input', 'sensor', 'action', 'output',
  'page', 'device', 'router', 'switch', 'server', 'modem', 'access-point', 'pc', 'generic',
])

function nodeType(value: StructuredNodeType): NodeType {
  return value
}

function parseTypedNode(
  content: string,
  line: Pick<NormalizedLine, 'number' | 'original' | 'indentWidth' | 'indentUnit'>,
  input: NormalizedInput,
  draft: ParseDraft,
  stack: StackEntry[],
  neutralBranches: NeutralBranchUse[],
): NodeDraft | null {
  const match = content.match(/^\[([a-z-]+)\]\s*(.*?)\s*(?:\|\s*(.+))?$/i)
  if (!match) return null
  const typeValue = match[1].toLowerCase() as StructuredNodeType
  const source = provenance(line, input)
  if (!STRUCTURED_TYPES.has(typeValue)) {
    draft.diagnostics.push(parserDiagnostic('structured', 'error', 'syntax', `Tipe node "${typeValue}" tidak dikenal.`, source, 'Gunakan salah satu tipe yang didukung pada grammar Structured Syntax.'))
    return null
  }

  const label = match[2]?.trim() ?? ''
  const metadataText = match[3] ?? ''
  if (!label && !metadataText) {
    draft.diagnostics.push(parserDiagnostic('structured', 'error', 'syntax', 'Node Structured Syntax memerlukan label.', source, 'Tambahkan label setelah tipe node.'))
    return null
  }

  const metadata: Record<string, string> = {}
  for (const part of metadataText.split(/\s*,\s*/).filter(Boolean)) {
    const pair = part.match(/^([A-Za-z][\w-]*)=(.+)$/)
    if (!pair) {
      draft.diagnostics.push(parserDiagnostic('structured', 'warning', 'syntax', 'Metadata node tidak mengikuti format key=value.', source, 'Tulis metadata sebagai key=value, misalnya ip=192.168.1.1.'))
      continue
    }
    metadata[pair[1]] = pair[2]
  }

  const extracted = label ? extractNetworkMetadata(label) : { label: '', metadata: {} }
  const displayLabel = extracted.label.length > 0 ? extracted.label : label
  const id = `node-${draft.nodes.length + 1}`
  const node: NodeDraft = {
    id,
    label: displayLabel || 'Tanpa label',
    type: nodeType(typeValue),
    typeInferred: false,
    metadata: { ...extracted.metadata, ...metadata },
    source,
  }
  draft.nodes.push(node)

  while (stack.length > 0 && stack[stack.length - 1].indentWidth >= line.indentWidth) {
    stack.pop()
  }
  const parent = stack[stack.length - 1]
  if (parent) {
    addIndentationEdge({
      draft,
      parent,
      targetId: id,
      line,
      input,
      syntaxLabel: 'Structured Syntax',
      neutralBranches,
      networkRelation: isNetworkNodeType(typeValue) || isNetworkNodeType(parent.nodeType),
    })
  }
  stack.push({ id, indentWidth: line.indentWidth, indentUnit: line.indentUnit, nodeType: typeValue, branchCount: 0 })
  return node
}

function parseLabeledEdge(
  content: string,
  line: Pick<NormalizedLine, 'number' | 'original' | 'indentWidth' | 'indentUnit'>,
  input: NormalizedInput,
  draft: ParseDraft,
  stack: StackEntry[],
): boolean {
  const match = content.match(/^--([^>]+)-->(?:\s*\[([a-z-]+)\])?\s*(.+)$/i)
  if (!match) return false
  const source = provenance(line, input)
  const label = match[1].trim()
  const targetType = (match[2] ?? 'generic').toLowerCase() as StructuredNodeType
  const targetLabel = match[3].trim()
  if (!STRUCTURED_TYPES.has(targetType)) {
    draft.diagnostics.push(parserDiagnostic('structured', 'error', 'syntax', `Tipe target "${targetType}" tidak dikenal.`, source, 'Gunakan tipe node yang didukung atau hilangkan tipe target.'))
    return true
  }
  if (!label || !targetLabel) {
    draft.diagnostics.push(parserDiagnostic('structured', 'error', 'syntax', 'Relasi berlabel memerlukan label dan target.', source, 'Gunakan format --Label--> [type] Target.'))
    return true
  }

  while (stack.length > 0 && stack[stack.length - 1].indentWidth >= line.indentWidth) stack.pop()
  const parent = stack[stack.length - 1]
  if (!parent) {
    draft.diagnostics.push(parserDiagnostic('structured', 'error', 'graph-integrity', 'Relasi berlabel tidak memiliki node sumber yang valid.', source, 'Deklarasikan node sumber pada indentasi yang lebih kecil terlebih dahulu.'))
    return true
  }

  const id = `node-${draft.nodes.length + 1}`
  draft.nodes.push({
    id,
    label: targetLabel,
    type: nodeType(targetType),
    typeInferred: false,
    metadata: {},
    source,
  })

  const decisionParent = isDecisionContext(parent)
  if (decisionParent) takeBranchIndex(parent)
  const edgeType = decisionParent
    ? 'branch'
    : /uplink|link|port|wireless|connect|koneksi|trunk/i.test(label)
      ? 'network'
      : 'branch'
  draft.edges.push({
    id: `edge-${draft.edges.length + 1}`,
    sourceNodeId: parent.id,
    targetNodeId: id,
    type: edgeType,
    label,
    explicit: true,
    inferred: false,
    source,
  })
  stack.push({ id, indentWidth: line.indentWidth, indentUnit: line.indentUnit, nodeType: targetType, branchCount: 0 })
  return true
}

function addStructuredDecisionDiagnostics(draft: ParseDraft): void {
  for (const node of draft.nodes.filter((item) => item.type === 'decision')) {
    const branchEdges = draft.edges.filter((edge) => edge.sourceNodeId === node.id && edge.type === 'branch')
    if (branchEdges.length === 0) {
      draft.diagnostics.push(parserDiagnostic('structured', 'warning', 'ambiguity', `Node keputusan "${node.label}" belum memiliki outgoing branch.`, node.source, 'Tambahkan relasi cabang atau ubah tipe node jika bukan keputusan.', [node.id]))
    } else if (branchEdges.length === 1) {
      draft.diagnostics.push(parserDiagnostic('structured', 'warning', 'ambiguity', `Node keputusan "${node.label}" hanya memiliki satu cabang.`, node.source, 'Periksa apakah cabang lain belum ditulis atau gunakan label netral bila struktur memang bercabang.', [node.id], branchEdges.map((edge) => edge.id)))
    }
  }
}

function parseStructured(input: NormalizedInput): ParseDraft {
  const draft: ParseDraft = { nodes: [], edges: [], diagnostics: [...input.diagnostics], supported: true }
  const stack: StackEntry[] = []
  const neutralBranches: NeutralBranchUse[] = []

  for (const line of input.lines) {
    if (line.content.trim().length === 0) continue
    const content = line.content.trim()
    if (/^\[[a-z-]+\]/i.test(content)) {
      parseTypedNode(content, line, input, draft, stack, neutralBranches)
      continue
    }
    if (/^--[^>]+-->/i.test(content)) {
      parseLabeledEdge(content, line, input, draft, stack)
      continue
    }
    draft.diagnostics.push(parserDiagnostic('structured', 'warning', 'unsupported-feature', 'Baris tidak dikenali oleh Structured Syntax parser.', provenance(line, input), 'Gunakan deklarasi [type] Label atau relasi --Label--> [type] Target.'))
  }

  addStructuredDecisionDiagnostics(draft)
  addNeutralBranchDiagnostics(draft, neutralBranches)

  const edgeLines = input.lines.filter((line) => /^--[^>]+-->/i.test(line.content.trim()))
  if (draft.nodes.length === 0) {
    draft.supported = false
    draft.diagnostics.push({
      id: 'structured-empty',
      severity: 'error',
      category: 'syntax',
      message: 'Tidak ada node Structured Syntax yang valid ditemukan.',
      suggestion: 'Mulai dengan deklarasi seperti [system] Nama Sistem.',
      nodeIds: [],
      edgeIds: [],
    })
  } else if (edgeLines.length === 0) {
    draft.diagnostics.push({
      id: 'structured-no-explicit-edges',
      severity: 'info',
      category: 'inference',
      message: 'Relasi berasal dari indentasi dan ditandai sebagai inferred.',
      suggestion: 'Gunakan format --Label--> untuk hubungan yang lebih eksplisit.',
      nodeIds: [],
      edgeIds: [],
    })
  }

  return draft
}

export function parseInput(source: string): ParserResult {
  const normalized = normalizeInput(source)
  const detection = detectInputFormat(normalized)
  const draft = detection.format === 'structured-syntax'
    ? parseStructured(normalized)
    : isPlainHierarchyOutline(normalized)
      ? parseHierarchyOutline(normalized, detection.reasons)
      : parsePlainFlow(normalized, detection.reasons)

  addNetworkTopologyDiagnostics(draft)

  return { format: detection.format, detection, draft }
}
