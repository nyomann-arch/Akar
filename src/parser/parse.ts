import { detectInputFormat } from './detect'
import { normalizeInput } from './normalize'
import type {
  NodeDraft,
  NodeType,
  NormalizedInput,
  NormalizedLine,
  ParseDiagnostic,
  ParseDraft,
  ParserResult,
  SourceProvenance,
  StructuredNodeType,
} from './types'

const STRUCTURED_TYPES = new Set<StructuredNodeType>([
  'system', 'root', 'process', 'decision', 'input', 'sensor', 'action', 'output',
  'page', 'device', 'router', 'switch', 'server', 'modem', 'access-point', 'pc', 'generic',
])

type StackEntry = {
  id: string
  indentWidth: number
  indentUnit: NormalizedLine['indentUnit']
}

function provenance(line: Pick<NormalizedLine, 'number' | 'original'>, input: NormalizedInput): SourceProvenance {
  const offset = input.lines.slice(0, line.number - 1).reduce((total, item) => total + item.original.length + 1, 0)
  return { line: line.number, start: offset, end: offset + line.original.length }
}

function diagnostic(
  severity: ParseDiagnostic['severity'],
  category: ParseDiagnostic['category'],
  message: string,
  source: SourceProvenance,
  suggestion?: string,
  nodeIds: string[] = [],
  edgeIds: string[] = [],
): ParseDiagnostic {
  return {
    id: `structured-${category}-${source.line}-${nodeIds.join('-') || edgeIds.join('-') || 'general'}`,
    severity,
    category,
    message,
    suggestion,
    source,
    nodeIds,
    edgeIds,
  }
}

function nodeType(value: StructuredNodeType): NodeType {
  return value
}

function parseTypedNode(
  content: string,
  line: Pick<NormalizedLine, 'number' | 'original' | 'indentWidth' | 'indentUnit'>,
  input: NormalizedInput,
  draft: ParseDraft,
  stack: StackEntry[],
): NodeDraft | null {
  const match = content.match(/^\[([a-z-]+)\]\s*(.*?)\s*(?:\|\s*(.+))?$/i)
  if (!match) return null
  const typeValue = match[1].toLowerCase() as StructuredNodeType
  const source = provenance(line, input)
  if (!STRUCTURED_TYPES.has(typeValue)) {
    draft.diagnostics.push(diagnostic('error', 'syntax', `Tipe node "${typeValue}" tidak dikenal.`, source, 'Gunakan salah satu tipe yang didukung pada grammar Structured Syntax.', [], []))
    return null
  }

  const label = match[2]?.trim() ?? ''
  const metadataText = match[3] ?? ''
  if (!label && !metadataText) {
    draft.diagnostics.push(diagnostic('error', 'syntax', 'Node Structured Syntax memerlukan label.', source, 'Tambahkan label setelah tipe node.'))
    return null
  }

  const metadata: Record<string, string> = {}
  for (const part of metadataText.split(/\s*,\s*/).filter(Boolean)) {
    const pair = part.match(/^([A-Za-z][\w-]*)=(.+)$/)
    if (!pair) {
      draft.diagnostics.push(diagnostic('warning', 'syntax', 'Metadata node tidak mengikuti format key=value.', source, 'Tulis metadata sebagai key=value, misalnya ip=192.168.1.1.'))
      continue
    }
    metadata[pair[1]] = pair[2]
  }

  const id = `node-${draft.nodes.length + 1}`
  const node: NodeDraft = {
    id,
    label: label || 'Tanpa label',
    type: nodeType(typeValue),
    typeInferred: false,
    metadata,
    source,
  }
  draft.nodes.push(node)

  while (stack.length > 0 && (stack[stack.length - 1].indentWidth > line.indentWidth || (stack[stack.length - 1].indentUnit !== line.indentUnit && stack[stack.length - 1].indentWidth >= line.indentWidth))) {
    stack.pop()
  }
  const parent = stack[stack.length - 1]
  if (parent) {
    draft.edges.push({
      id: `edge-${draft.edges.length + 1}`,
      sourceNodeId: parent.id,
      targetNodeId: id,
      type: 'hierarchy',
      explicit: false,
      inferred: true,
      inferenceReason: 'Relasi berasal dari indentasi pada Structured Syntax.',
      source,
    })
  }
  stack.push({ id, indentWidth: line.indentWidth, indentUnit: line.indentUnit })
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
    draft.diagnostics.push(diagnostic('error', 'syntax', `Tipe target "${targetType}" tidak dikenal.`, source, 'Gunakan tipe node yang didukung atau hilangkan tipe target.'))
    return true
  }
  if (!label || !targetLabel) {
    draft.diagnostics.push(diagnostic('error', 'syntax', 'Relasi berlabel memerlukan label dan target.', source, 'Gunakan format --Label--> [type] Target.'))
    return true
  }

  while (stack.length > 0 && stack[stack.length - 1].indentWidth >= line.indentWidth) stack.pop()
  const parent = stack[stack.length - 1]
  if (!parent) {
    draft.diagnostics.push(diagnostic('error', 'graph-integrity', 'Relasi berlabel tidak memiliki node sumber yang valid.', source, 'Deklarasikan node sumber pada indentasi yang lebih kecil terlebih dahulu.'))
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
  draft.edges.push({
    id: `edge-${draft.edges.length + 1}`,
    sourceNodeId: parent.id,
    targetNodeId: id,
    type: /uplink|link|port|wireless/i.test(label) ? 'network' : 'branch',
    label,
    explicit: true,
    inferred: false,
    source,
  })
  stack.push({ id, indentWidth: line.indentWidth, indentUnit: line.indentUnit })
  return true
}

function parseStructured(input: NormalizedInput): ParseDraft {
  const draft: ParseDraft = { nodes: [], edges: [], diagnostics: [...input.diagnostics], supported: true }
  const stack: StackEntry[] = []

  for (const line of input.lines) {
    if (line.content.trim().length === 0) continue
    const content = line.content.trim()
    if (/^\[[a-z-]+\]/i.test(content)) {
      parseTypedNode(content, line, input, draft, stack)
      continue
    }
    if (/^--[^>]+-->/i.test(content)) {
      parseLabeledEdge(content, line, input, draft, stack)
      continue
    }
    draft.diagnostics.push(diagnostic('warning', 'unsupported-feature', 'Baris tidak dikenali oleh Structured Syntax parser.', provenance(line, input), 'Gunakan deklarasi [type] Label atau relasi --Label--> [type] Target.', [], []))
  }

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
      message: 'Relasi hierarki berasal dari indentasi dan ditandai sebagai inferred.',
      suggestion: 'Gunakan format --Label--> untuk hubungan yang lebih eksplisit.',
      nodeIds: [],
      edgeIds: [],
    })
  }

  return draft
}

function inferPlainType(label: string): { type: NodeType; inferred: boolean } {
  const value = label.toLowerCase()
  if (/sensor|input|deteksi/.test(value)) return { type: 'input', inferred: true }
  if (/servo|kirim|tampilkan|aktifkan/.test(value)) return { type: 'action', inferred: true }
  if (/router|switch|access[- ]point|server|modem|\bpc\b|vlan|\bip\b/.test(value)) return { type: 'device', inferred: true }
  if (value.startsWith('/')) return { type: 'page', inferred: true }
  if (value.endsWith('?')) return { type: 'decision', inferred: true }
  return { type: 'generic', inferred: true }
}

function parsePlain(input: NormalizedInput, detectionReasons: string[]): ParseDraft {
  const draft: ParseDraft = { nodes: [], edges: [], diagnostics: [...input.diagnostics], supported: true }
  const nodeIds = new Map<string, string>()
  const stack: StackEntry[] = []

  for (const line of input.lines) {
    if (line.content.trim().length === 0) continue
    const content = line.content.trim()
    if (!content) continue
    const source = provenance(line, input)

    if (content.includes('->')) {
      const parts = content.split('->').map((part) => part.trim()).filter(Boolean)
      if (parts.length === 0) {
        draft.diagnostics.push(diagnostic('warning', 'syntax', 'Panah tidak memiliki label node yang valid.', source, 'Tulis urutan sebagai Label -> Label -> Label.'))
        continue
      }
      let previousId: string | undefined
      for (const label of parts) {
        const key = label.toLowerCase()
        let id = nodeIds.get(key)
        if (!id) {
          id = `node-${draft.nodes.length + 1}`
          const inferred = inferPlainType(label)
          draft.nodes.push({ id, label, type: inferred.type, typeInferred: inferred.inferred, metadata: {}, source })
          nodeIds.set(key, id)
          draft.diagnostics.push({
            id: `inference-type-${id}`,
            severity: 'info',
            category: 'inference',
            message: `Tipe node "${label}" disimpulkan dari pola kata.`,
            suggestion: 'Periksa apakah tipe node sudah sesuai.',
            source,
            nodeIds: [id],
            edgeIds: [],
          })
        }
        if (previousId && previousId !== id) {
          draft.edges.push({
            id: `edge-${draft.edges.length + 1}`,
            sourceNodeId: previousId,
            targetNodeId: id,
            type: 'sequence',
            explicit: true,
            inferred: false,
            source,
          })
        }
        previousId = id
      }
      continue
    }

    const inferred = inferPlainType(content)
    const id = `node-${draft.nodes.length + 1}`
    draft.nodes.push({ id, label: content, type: inferred.type, typeInferred: inferred.inferred, metadata: {}, source })
    draft.diagnostics.push({
      id: `inference-type-${id}`,
      severity: 'info',
      category: 'inference',
      message: `Tipe node "${content}" disimpulkan dari pola kata.`,
      suggestion: 'Periksa apakah tipe node sudah sesuai.',
      source,
      nodeIds: [id],
      edgeIds: [],
    })

    while (stack.length > 0 && stack[stack.length - 1].indentWidth >= line.indentWidth) stack.pop()
    const parent = stack[stack.length - 1]
    if (parent) {
      draft.edges.push({
        id: `edge-${draft.edges.length + 1}`,
        sourceNodeId: parent.id,
        targetNodeId: id,
        type: 'hierarchy',
        explicit: false,
        inferred: true,
        inferenceReason: 'Relasi berasal dari indentasi Plain Text.',
        source,
      })
    }
    stack.push({ id, indentWidth: line.indentWidth, indentUnit: line.indentUnit })

    if (content.endsWith('?')) {
      draft.diagnostics.push({
        id: `decision-branch-${id}`,
        severity: 'warning',
        category: 'ambiguity',
        message: 'Node kandidat keputusan memiliki cabang yang belum dilabeli.',
        suggestion: 'Tambahkan label eksplisit seperti "Ya: ..." atau gunakan Structured Syntax untuk hasil yang presisi.',
        source,
        nodeIds: [id],
        edgeIds: [],
      })
    }
  }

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
  } else if (input.lines.some((line) => /->/.test(line.content) || /\?\s*$/.test(line.content))) {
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

export function parseInput(source: string): ParserResult {
  const normalized = normalizeInput(source)
  const detection = detectInputFormat(normalized)
  const draft = detection.format === 'structured-syntax'
    ? parseStructured(normalized)
    : parsePlain(normalized, detection.reasons)

  return { format: detection.format, detection, draft }
}
