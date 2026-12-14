import {
  countNetworkDeviceSignals,
  hasIpAddressSignal,
  hasVlanSignal,
  isNetworkNodeType,
} from './network'
import type {
  DiagramCandidate,
  DiagramDetection,
  DiagramType,
  NodeType,
  NormalizedInput,
  NormalizedLine,
} from './types'

export const DIAGRAM_TYPE_LABELS: Record<DiagramType, string> = {
  flow: 'Flow',
  'system-flow': 'System Flow',
  hierarchy: 'Hierarchy',
  concept: 'Concept Map',
  'network-topology': 'Network Topology',
  'generic-outline': 'Outline Umum',
}

export function diagramTypeLabel(diagramType: DiagramType | 'unknown'): string {
  return diagramType === 'unknown' ? 'Belum terdeteksi' : DIAGRAM_TYPE_LABELS[diagramType]
}

const AMBIGUITY_MARGIN = 6
const CONSERVATIVE_PRIORITY: DiagramType[] = [
  'generic-outline',
  'hierarchy',
  'concept',
  'network-topology',
  'flow',
  'system-flow',
]

const FLOW_PATTERN = /\b(login|logout|dashboard|register|checkout|payment|bayar|valid|validasi|submit|simpan|hapus|unduh|download|lihat|detail|profil|beranda|mulai|selesai|proses)\b/i
const SYSTEM_PATTERN = /\b(sensor|servo|arduino|esp8266|esp32|iot|smart|perangkat|device|aktuator|motor|led|buzzer|telegram|sampah|bin|mesin|monitor|deteksi|ukur)\b/i
const ACTION_PATTERN = /\b(servo|kirim|tampilkan|lihat|unduh|simpan|hapus|aktifkan|nonaktifkan|jalankan|validasi|hitung|buka|tutup|deteksi)\b/i
const CONCEPT_PATTERN = /\b(konsep|concept|istilah|definisi|peta konsep|mind map)\b/i
const NETWORK_RELATION_PATTERN = /uplink|link|port|wireless|connect|koneksi|trunk|ethernet/i
const STRUCTURED_NODE_PATTERN = /^\[([a-z-]+)\]\s*(.*)$/i
const STRUCTURED_EDGE_PATTERN = /^--([^>]+)-->/i
const BRANCH_LABEL_PATTERN = /^[^:]{1,40}:\s+\S/
const FLOW_NODE_TYPES = new Set(['process', 'decision', 'input', 'action', 'output', 'page'])
const SYSTEM_NODE_TYPES = new Set(['system', 'sensor', 'action', 'output', 'device'])

type DiagramFeatures = {
  meaningfulLines: NormalizedLine[]
  structuredNodeLines: NormalizedLine[]
  structuredEdgeLines: NormalizedLine[]
  structuredEdgeCount: number
  structuredFlowNodeCount: number
  structuredSystemNodeCount: number
  structuredNetworkNodeCount: number
  arrowLines: NormalizedLine[]
  maxArrowSegments: number
  networkArrowLines: number
  decisionLines: NormalizedLine[]
  branchLabelLines: NormalizedLine[]
  pageLines: number
  flowKeywordLines: number
  systemKeywordLines: number
  actionKeywordLines: number
  conceptKeywordLines: number
  networkDeviceSignals: number
  ipSignalLines: number
  vlanSignalLines: number
  networkRelationLabels: number
  hasIndentHierarchy: boolean
  listMarkerLines: number
}

function meaningfulLines(input: NormalizedInput): NormalizedLine[] {
  return input.lines.filter((line) => line.content.trim().length > 0)
}

function structuredNodeType(line: NormalizedLine): string | null {
  return line.content.trim().match(STRUCTURED_NODE_PATTERN)?.[1]?.toLowerCase() ?? null
}

function extractFeatures(input: NormalizedInput): DiagramFeatures {
  const lines = meaningfulLines(input)
  const structuredNodeLines = lines.filter((line) => STRUCTURED_NODE_PATTERN.test(line.content.trim()))
  const structuredEdgeLines = lines.filter((line) => STRUCTURED_EDGE_PATTERN.test(line.content.trim()))
  const arrowLines = lines.filter((line) => line.content.includes('->') && !STRUCTURED_EDGE_PATTERN.test(line.content.trim()))
  const decisionLines = lines.filter((line) => /[?？]\s*$/.test(line.content.trim()))
  const branchLabelLines = lines.filter((line) => BRANCH_LABEL_PATTERN.test(line.content.trim()))

  let structuredFlowNodeCount = 0
  let structuredSystemNodeCount = 0
  let structuredNetworkNodeCount = 0
  for (const line of structuredNodeLines) {
    const type = structuredNodeType(line)
    if (!type) continue
    if (FLOW_NODE_TYPES.has(type)) structuredFlowNodeCount += 1
    if (SYSTEM_NODE_TYPES.has(type)) structuredSystemNodeCount += 1
    if (isNetworkNodeType(type as NodeType)) structuredNetworkNodeCount += 1
  }

  let networkRelationLabels = 0
  for (const line of structuredEdgeLines) {
    const label = line.content.trim().match(STRUCTURED_EDGE_PATTERN)?.[1] ?? ''
    if (NETWORK_RELATION_PATTERN.test(label)) networkRelationLabels += 1
  }

  let hasIndentHierarchy = false
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index].indentWidth > lines[index - 1].indentWidth) {
      hasIndentHierarchy = true
      break
    }
  }

  return {
    meaningfulLines: lines,
    structuredNodeLines,
    structuredEdgeLines,
    structuredEdgeCount: structuredEdgeLines.length,
    structuredFlowNodeCount,
    structuredSystemNodeCount,
    structuredNetworkNodeCount,
    arrowLines,
    maxArrowSegments: Math.max(0, ...arrowLines.map((line) => line.content.split('->').length - 1)),
    networkArrowLines: arrowLines.filter((line) => countNetworkDeviceSignals(line.content) >= 2).length,
    decisionLines,
    branchLabelLines,
    pageLines: lines.filter((line) => line.content.trim().startsWith('/')).length,
    flowKeywordLines: lines.filter((line) => FLOW_PATTERN.test(line.content)).length,
    systemKeywordLines: lines.filter((line) => SYSTEM_PATTERN.test(line.content)).length,
    actionKeywordLines: lines.filter((line) => ACTION_PATTERN.test(line.content)).length,
    conceptKeywordLines: lines.filter((line) => CONCEPT_PATTERN.test(line.content)).length,
    networkDeviceSignals: lines.reduce((total, line) => total + countNetworkDeviceSignals(line.content), 0),
    ipSignalLines: lines.filter((line) => hasIpAddressSignal(line.content)).length,
    vlanSignalLines: lines.filter((line) => hasVlanSignal(line.content)).length,
    networkRelationLabels,
    hasIndentHierarchy,
    listMarkerLines: lines.filter((line) => line.listMarker !== undefined).length,
  }
}

type ScoredCandidate = DiagramCandidate & { priority: number }

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)))
}

function candidate(diagramType: DiagramType, score: number, reasons: string[]): ScoredCandidate {
  return {
    diagramType,
    score: clampScore(score),
    reasons: reasons.slice(0, 3),
    priority: CONSERVATIVE_PRIORITY.indexOf(diagramType),
  }
}

function scoreFlow(f: DiagramFeatures): ScoredCandidate | null {
  let score = 0
  const reasons: string[] = []
  if (f.structuredEdgeCount > 0) {
    score += 14
    reasons.push('Ada relasi Structured Syntax eksplisit.')
  }
  if (f.arrowLines.length > 0) {
    score += 34
    reasons.push('Ada urutan panah eksplisit.')
  }
  if (f.maxArrowSegments >= 3) {
    score += 10
    reasons.push('Rantai panah memiliki beberapa tahap.')
  }
  if (f.decisionLines.length > 0) {
    score += 22
    reasons.push('Ada kandidat keputusan bercabang.')
  }
  if (f.branchLabelLines.length > 0) {
    score += 18
    reasons.push('Ada label cabang eksplisit.')
  }
  if (f.pageLines > 0) {
    score += 12
    reasons.push('Ada kandidat halaman atau route.')
  }
  if (f.flowKeywordLines > 0) {
    score += Math.min(15, f.flowKeywordLines * 5)
    reasons.push('Ada pola kata proses/pengguna.')
  }
  if (f.structuredFlowNodeCount > 0) {
    score += Math.min(15, f.structuredFlowNodeCount * 5)
    reasons.push('Ada tipe node flow yang eksplisit.')
  }
  if (f.hasIndentHierarchy) {
    score += 8
  }
  return score > 0 ? candidate('flow', score, reasons) : null
}

function scoreSystemFlow(f: DiagramFeatures): ScoredCandidate | null {
  let score = 0
  const reasons: string[] = []
  if (f.systemKeywordLines > 0) {
    score += Math.min(30, f.systemKeywordLines * 10)
    reasons.push('Ada petunjuk sensor, perangkat, atau sistem.')
  }
  if (f.actionKeywordLines > 0) {
    score += Math.min(24, f.actionKeywordLines * 8)
    reasons.push('Ada pola aksi atau output sistem.')
  }
  if (f.decisionLines.length > 0) {
    score += 18
    reasons.push('Ada kandidat keputusan sistem.')
  }
  if (f.arrowLines.length > 0) {
    score += 18
    reasons.push('Ada alur panah eksplisit.')
  }
  if (f.structuredSystemNodeCount > 0) {
    score += Math.min(20, f.structuredSystemNodeCount * 5)
    reasons.push('Ada tipe node sistem yang eksplisit.')
  }
  if (f.hasIndentHierarchy) {
    score += 10
  }
  return score > 0 ? candidate('system-flow', score, reasons) : null
}

function scoreNetworkTopology(f: DiagramFeatures): ScoredCandidate | null {
  let score = 0
  const reasons: string[] = []
  if (f.networkDeviceSignals >= 2) {
    score += 15
    reasons.push('Lebih dari satu perangkat jaringan disebutkan.')
  }
  score += Math.min(48, f.networkDeviceSignals * 12)
  if (f.networkDeviceSignals > 0) {
    reasons.push('Ada nama perangkat jaringan.')
  }
  if (f.ipSignalLines > 0) {
    score += 14
    reasons.push('Ada kandidat alamat IP.')
  }
  if (f.vlanSignalLines > 0) {
    score += 14
    reasons.push('Ada metadata VLAN.')
  }
  if (f.networkRelationLabels > 0) {
    score += 18
    reasons.push('Ada label koneksi jaringan eksplisit.')
  }
  if (f.networkArrowLines > 0) {
    score += Math.min(30, f.networkArrowLines * 15)
    reasons.push('Panah menghubungkan kandidat perangkat jaringan.')
  }
  if (f.structuredNetworkNodeCount > 0) {
    score += Math.min(24, f.structuredNetworkNodeCount * 8)
    reasons.push('Ada tipe node jaringan yang eksplisit.')
  }
  if (f.structuredEdgeCount > 0 && f.networkDeviceSignals > 0) {
    score += 8
  }
  if (f.hasIndentHierarchy) {
    score += 6
  }
  if (f.arrowLines.length > 0 && f.networkDeviceSignals === 0) {
    score -= 12
  }
  return score > 0 ? candidate('network-topology', score, reasons) : null
}

function scoreHierarchy(f: DiagramFeatures): ScoredCandidate | null {
  if (!f.hasIndentHierarchy && f.listMarkerLines === 0 && f.structuredNodeLines.length === 0) return null
  let score = 0
  const reasons: string[] = []
  if (f.hasIndentHierarchy) {
    score += 45
    reasons.push('Ada struktur indentasi hierarki.')
  }
  score += Math.min(15, f.meaningfulLines.length)
  if (f.listMarkerLines > 0) {
    score += 8
    reasons.push('Ada daftar poin atau penomoran.')
  }
  if (f.arrowLines.length === 0 && f.decisionLines.length === 0 && f.structuredEdgeCount === 0) {
    score += 10
    reasons.push('Tidak ada pola flow dominan.')
  }
  if (f.structuredNodeLines.length > 0 && f.structuredEdgeCount === 0) {
    score += 10
    reasons.push('Struktur berasal dari deklarasi node bertingkat.')
  }
  if (f.decisionLines.length > 0) score -= 15
  if (f.arrowLines.length > 0) score -= 20
  if (f.networkDeviceSignals > 0) score -= Math.min(20, f.networkDeviceSignals * 5)
  if (f.systemKeywordLines > 0) score -= Math.min(15, f.systemKeywordLines * 5)
  return score > 0 ? candidate('hierarchy', score, reasons) : null
}

function scoreConcept(f: DiagramFeatures): ScoredCandidate | null {
  if (f.conceptKeywordLines === 0) return null
  let score = 0
  const reasons: string[] = []
  score += Math.min(40, f.conceptKeywordLines * 15)
  reasons.push('Ada petunjuk peta konsep atau istilah.')
  if (f.hasIndentHierarchy) {
    score += 20
    reasons.push('Struktur konsep ditata secara hierarki.')
  }
  if (f.listMarkerLines > 0) score += 5
  if (f.meaningfulLines.length > 0) score += Math.min(10, f.meaningfulLines.length)
  if (f.arrowLines.length > 0 || f.decisionLines.length > 0 || f.networkDeviceSignals > 0) score -= 15
  return score > 0 ? candidate('concept', score, reasons) : null
}

function scoreGenericOutline(f: DiagramFeatures): ScoredCandidate | null {
  if (f.meaningfulLines.length === 0) return null
  let score = 25 + Math.min(15, f.meaningfulLines.length)
  const reasons = ['Struktur teks umum dipertahankan sebagai fallback konservatif.']
  if (f.listMarkerLines > 0) score += 5
  if (f.hasIndentHierarchy) score += 5
  return candidate('generic-outline', score, reasons)
}

function scoreCandidates(f: DiagramFeatures): ScoredCandidate[] {
  return [
    scoreFlow(f),
    scoreSystemFlow(f),
    scoreNetworkTopology(f),
    scoreHierarchy(f),
    scoreConcept(f),
    scoreGenericOutline(f),
  ].filter((item): item is ScoredCandidate => item !== null)
    .sort((a, b) => b.score - a.score || a.priority - b.priority)
}

function hasExplicitRelationSyntax(f: DiagramFeatures): boolean {
  return f.arrowLines.length > 0 || f.structuredEdgeCount > 0 || f.networkRelationLabels > 0
}

function toPublicCandidate(item: ScoredCandidate): DiagramCandidate {
  return { diagramType: item.diagramType, score: item.score, reasons: item.reasons }
}

export function detectDiagram(input: NormalizedInput): DiagramDetection {
  const features = extractFeatures(input)
  const candidates = scoreCandidates(features)
  const publicCandidates = candidates.map(toPublicCandidate)

  if (candidates.length === 0) {
    return {
      diagramType: 'unknown',
      mode: 'auto',
      score: 0,
      reasons: ['Belum ada konten yang cukup untuk memilih jenis diagram.'],
      candidates: [],
      ambiguous: false,
      parserId: null,
    }
  }

  const top = candidates[0]
  const second = candidates[1]
  const margin = top.score - (second?.score ?? 0)
  let selected = top
  let ambiguous = false
  let fallbackNote: string | undefined

  if (second && margin <= AMBIGUITY_MARGIN) {
    ambiguous = true
    const fallback = candidates.find((item) => item.diagramType === 'generic-outline')
    if (!hasExplicitRelationSyntax(features) && fallback && fallback.diagramType !== top.diagramType) {
      selected = fallback
      fallbackNote = 'Kecocokan antar kandidat dekat; dipilih outline umum yang lebih konservatif.'
    } else {
      fallbackNote = 'Kecocokan antar kandidat diagram berdekatan; tafsirkan hasil sebagai indikasi, bukan kepastian.'
    }
  }

  const reasons = [
    ...(fallbackNote ? [fallbackNote] : []),
    `Terdeteksi sebagai ${DIAGRAM_TYPE_LABELS[selected.diagramType]}.`,
    ...selected.reasons.slice(0, 2),
  ].slice(0, 3)

  return {
    diagramType: selected.diagramType,
    mode: 'auto',
    score: selected.score,
    reasons: reasons.length > 0 ? reasons : ['Struktur teks dipertahankan tanpa inferensi tambahan.'],
    candidates: publicCandidates,
    ambiguous,
    parserId: null,
  }
}

export function resolveDiagramDetection(
  detection: DiagramDetection,
  override?: DiagramType,
): DiagramDetection {
  if (!override) return detection
  const candidate = detection.candidates.find((item) => item.diagramType === override)
  return {
    ...detection,
    diagramType: override,
    mode: 'manual',
    score: candidate?.score ?? 0,
    reasons: [`Jenis diagram dipilih manual menjadi ${DIAGRAM_TYPE_LABELS[override]}.`],
    ambiguous: false,
  }
}
