import { addIndentationEdge, type StackEntry } from './shared'
import { createPlainNode } from './flow'
import { isNetworkNodeType } from './network'
import type { DiagramType, NormalizedInput, ParseDraft } from './types'

/**
 * Outline hierarki/konsep: input plain text tanpa panah dan tanpa kandidat
 * keputusan. Relasi parent-child dari indentasi selalu ditandai inferred;
 * bila salah satu sisi adalah perangkat jaringan, relasi dicatat sebagai
 * koneksi provisional (bukan koneksi fisik yang diverifikasi).
 */
export function isPlainHierarchyOutline(input: NormalizedInput): boolean {
  const meaningful = input.lines.filter((line) => line.content.trim().length > 0)
  if (meaningful.length === 0) return false
  return meaningful.every(
    (line) => !line.content.includes('->') && !/[?？]\s*$/.test(line.content),
  )
}

export function parseHierarchyOutline(
  input: NormalizedInput,
  detectionReasons: string[],
  diagramType: DiagramType = 'hierarchy',
): ParseDraft {
  const draft: ParseDraft = { nodes: [], edges: [], diagnostics: [...input.diagnostics], supported: true }
  const stack: StackEntry[] = []

  for (const line of input.lines) {
    const content = line.content.trim()
    if (!content) continue

    while (stack.length > 0 && stack[stack.length - 1].indentWidth >= line.indentWidth) {
      stack.pop()
    }
    const parent = stack[stack.length - 1]
    const node = createPlainNode(content, line, input, draft)

    if (parent) {
      addIndentationEdge({
        draft,
        parent,
        targetId: node.id,
        line,
        input,
        syntaxLabel: 'Plain Text',
        networkRelation: isNetworkNodeType(parent.nodeType) || isNetworkNodeType(node.type),
      })
    }

    stack.push({
      id: node.id,
      indentWidth: line.indentWidth,
      indentUnit: line.indentUnit,
      nodeType: node.type,
      branchCount: 0,
    })
  }

  if (draft.nodes.length === 0) {
    draft.supported = false
    draft.diagnostics.push({
      id: 'hierarchy-empty',
      severity: 'error',
      category: 'syntax',
      message: 'Tidak ada konten teks yang dapat diurai.',
      suggestion: 'Masukkan catatan, daftar poin, atau Structured Syntax.',
      nodeIds: [],
      edgeIds: [],
    })
  } else {
    const familyLabel =
      diagramType === 'concept'
        ? 'peta konsep'
        : diagramType === 'network-topology'
          ? 'outline topologi jaringan'
          : diagramType === 'generic-outline'
            ? 'outline umum'
            : 'outline hierarki/konsep'
    draft.diagnostics.push({
      id: 'hierarchy-outline-detected',
      severity: 'info',
      category: 'inference',
      message: `Format input dikenali sebagai ${familyLabel}.`,
      suggestion: detectionReasons.join(' '),
      nodeIds: [],
      edgeIds: [],
    })
  }

  return draft
}
