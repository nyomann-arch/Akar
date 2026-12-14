import { cloneDiagnosticSources } from './adapters'
import type { GraphDocument, DiagramType } from './types'
import type { ParseDiagnostic } from '../parser/types'

const ACYCLIC_TYPES = new Set<DiagramType>(['flow', 'system-flow', 'hierarchy', 'concept'])
const NETWORK_TYPES = new Set(['device', 'router', 'switch', 'server', 'modem', 'access-point', 'pc'])

function hasOutgoingEdge(edges: GraphDocument['edges'], nodeId: string): boolean {
  return edges.some((edge) => edge.source === nodeId)
}

function hasIncomingEdge(edges: GraphDocument['edges'], nodeId: string): boolean {
  return edges.some((edge) => edge.target === nodeId)
}

function findCycle(edges: GraphDocument['edges']): string[] | null {
  const adjacency = new Map<string, string[]>()
  for (const edge of edges) {
    const targets = adjacency.get(edge.source) ?? []
    targets.push(edge.target)
    adjacency.set(edge.source, targets)
  }

  const visiting = new Set<string>()
  const visited = new Set<string>()
  const stack: string[] = []

  function visit(nodeId: string): string[] | null {
    if (visiting.has(nodeId)) {
      const start = stack.indexOf(nodeId)
      return [...stack.slice(start), nodeId]
    }
    if (visited.has(nodeId)) return null

    visiting.add(nodeId)
    stack.push(nodeId)
    for (const target of adjacency.get(nodeId) ?? []) {
      const cycle = visit(target)
      if (cycle) return cycle
    }
    stack.pop()
    visiting.delete(nodeId)
    visited.add(nodeId)
    return null
  }

  for (const edge of edges) {
    const cycle = visit(edge.source)
    if (cycle) return cycle
  }
  return null
}

export function validateGraphDocument(document: GraphDocument): GraphDocument {
  const diagnostics: ParseDiagnostic[] = cloneDiagnosticSources(document.diagnostics)
  let diagnosticIndex = 0
  const addDiagnostic = (
    severity: ParseDiagnostic['severity'],
    message: string,
    nodeIds: string[] = [],
    edgeIds: string[] = [],
    suggestion?: string,
  ) => {
    diagnostics.push({
      id: `graph-validation-${diagnosticIndex++}`,
      severity,
      category: 'graph-integrity',
      message,
      suggestion,
      nodeIds,
      edgeIds,
    })
  }

  const nodeIds = new Set<string>()
  const duplicateNodeIds = new Set<string>()
  const edgeIds = new Set<string>()
  const duplicateEdgeIds = new Set<string>()

  for (const node of document.nodes) {
    if (nodeIds.has(node.id)) duplicateNodeIds.add(node.id)
    nodeIds.add(node.id)
  }
  for (const edge of document.edges) {
    if (edgeIds.has(edge.id)) duplicateEdgeIds.add(edge.id)
    edgeIds.add(edge.id)
  }

  if (duplicateNodeIds.size > 0) {
    addDiagnostic(
      'error',
      `ID node tidak unik: ${[...duplicateNodeIds].join(', ')}.`,
      [...duplicateNodeIds],
      [],
      'Gunakan ID unik untuk setiap node dalam satu graph.',
    )
  }
  if (duplicateEdgeIds.size > 0) {
    addDiagnostic(
      'error',
      `ID edge tidak unik: ${[...duplicateEdgeIds].join(', ')}.`,
      [],
      [...duplicateEdgeIds],
      'Gunakan ID unik untuk setiap edge dalam satu graph.',
    )
  }

  const invalidEdges = document.edges.filter((edge) => !nodeIds.has(edge.source) || !nodeIds.has(edge.target))
  if (invalidEdges.length > 0) {
    addDiagnostic(
      'error',
      'Edge menunjuk ke node yang tidak dikenal.',
      [],
      invalidEdges.map((edge) => edge.id),
      'Perbaiki referensi source/target agar sesuai dengan ID node yang ada.',
    )
  }

  const orphanNodes = document.nodes.filter((node) => !hasIncomingEdge(document.edges, node.id) && !hasOutgoingEdge(document.edges, node.id))
  if (document.nodes.length > 1 && orphanNodes.length > 0) {
    addDiagnostic(
      'warning',
      `${orphanNodes.length} node tidak memiliki koneksi.`,
      orphanNodes.map((node) => node.id),
      [],
      'Hubungkan node tersebut atau periksa apakah node memang berdiri sendiri.',
    )
  }

  const roots = document.nodes.filter((node) => !hasIncomingEdge(document.edges, node.id))
  if (document.nodes.length > 1 && roots.length > 1) {
    addDiagnostic(
      'info',
      `${roots.length} root node terdeteksi.`,
      roots.map((node) => node.id),
      [],
      'Multiple roots diperbolehkan, tetapi periksa apakah semua root memang dimaksudkan.',
    )
  }

  const hasCycle = findCycle(document.edges) !== null
  if (hasCycle) {
    if (ACYCLIC_TYPES.has(document.diagramType)) {
      addDiagnostic(
        'error',
        `Graph ${document.diagramType} mengandung cycle.`,
        [],
        [],
        'Periksa kembali relasi atau gunakan diagram family yang mengizinkan cycle.',
      )
    } else if (document.diagramType === 'network-topology') {
      addDiagnostic(
        'info',
        'Cycle terdeteksi pada topologi jaringan.',
        [],
        [],
        'Cycle dapat valid pada network topology; pastikan relasi tidak mengarang koneksi fisik.',
      )
    }
  }

  for (const node of document.nodes.filter((item) => item.nodeType === 'decision')) {
    const outgoing = document.edges.filter((edge) => edge.source === node.id)
    const hasBranchLabel = outgoing.some((edge) => edge.label !== undefined && edge.label.trim().length > 0)
    if (outgoing.length === 0) {
      addDiagnostic(
        'warning',
        `Node keputusan "${node.label}" belum memiliki outgoing branch.`,
        [node.id],
        [],
        'Tambahkan relasi cabang atau ubah tipe node jika bukan keputusan.',
      )
    } else if (outgoing.length === 1) {
      addDiagnostic(
        'warning',
        `Node keputusan "${node.label}" hanya memiliki satu cabang.`,
        [node.id],
        outgoing.map((edge) => edge.id),
        'Periksa apakah cabang lain belum ditulis atau gunakan label netral bila struktur memang bercabang.',
      )
    } else if (!hasBranchLabel) {
      addDiagnostic(
        'info',
        `Node keputusan "${node.label}" memiliki cabang tanpa label eksplisit.`,
        [node.id],
        outgoing.map((edge) => edge.id),
        'Label cabang boleh dibiarkan netral; jangan menganggap label Ya/Tidak tanpa input eksplisit.',
      )
    }
  }

  if (document.diagramType === 'network-topology') {
    const disconnectedNetworkNodes = document.nodes.filter(
      (node) => NETWORK_TYPES.has(node.nodeType) && !hasIncomingEdge(document.edges, node.id) && !hasOutgoingEdge(document.edges, node.id),
    )
    if (disconnectedNetworkNodes.length > 0) {
      addDiagnostic(
        'warning',
        `${disconnectedNetworkNodes.length} perangkat jaringan tidak memiliki koneksi.`,
        disconnectedNetworkNodes.map((node) => node.id),
        [],
        'Tambahkan koneksi eksplisit atau konfirmasi bahwa perangkat memang berdiri sendiri.',
      )
    }
  }

  const inferredEdges = document.edges.filter((edge) => edge.inferred)
  if (inferredEdges.length > 0) {
    addDiagnostic(
      'info',
      `${inferredEdges.length} relasi ditandai sebagai inferred.`,
      [],
      inferredEdges.map((edge) => edge.id),
      'Periksa relasi inferred sebelum menganggapnya sebagai koneksi atau hierarki final.',
    )
  }

  if (document.nodes.length === 0) {
    addDiagnostic(
      'error',
      'Graph kosong; tidak ada node untuk dirender.',
      [],
      [],
      'Masukkan teks atau structured syntax yang menghasilkan minimal satu node.',
    )
  } else if (document.nodes.length === 1 && document.edges.length === 0) {
    addDiagnostic(
      'info',
      'Graph hanya memiliki satu node tanpa relasi.',
      [document.nodes[0].id],
      [],
      'Tambahkan relasi atau node lain jika diagram memerlukan struktur lebih.',
    )
  }

  return { ...document, diagnostics }
}
