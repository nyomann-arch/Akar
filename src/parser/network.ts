import { parserDiagnostic } from './shared'
import type { NodeType, ParseDraft } from './types'

const NETWORK_TYPE_RULES: Array<[RegExp, NodeType]> = [
  [/access[-\s]?point/i, 'access-point'],
  [/\brouter\b/i, 'router'],
  [/\bswitch\b/i, 'switch'],
  [/\bserver\b/i, 'server'],
  [/\bmodem\b/i, 'modem'],
  [/\bpc\b/i, 'pc'],
]

const NETWORK_NODE_TYPES = new Set<NodeType>([
  'device',
  'router',
  'switch',
  'server',
  'modem',
  'access-point',
  'pc',
])

const IPV4_SOURCE = '\\d{1,3}(?:\\.\\d{1,3}){3}'
const IPV4_GLOBAL = new RegExp(`\\b(?:${IPV4_SOURCE})\\b`, 'g')
const VLAN_PATTERN = /\bvlan\b\s*[=:#]?\s*\d{1,4}/i
const NETWORK_DEVICE_SIGNAL = /\b(?:access[-\s]?point|router|switch|server|modem|pc)\b/gi
const IPV4_SIGNAL = new RegExp(`\\b(?:${IPV4_SOURCE})\\b`, 'i')

export function countNetworkDeviceSignals(text: string): number {
  return text.match(NETWORK_DEVICE_SIGNAL)?.length ?? 0
}

export function hasIpAddressSignal(text: string): boolean {
  return IPV4_SIGNAL.test(text)
}

export function hasVlanSignal(text: string): boolean {
  return VLAN_PATTERN.test(text)
}

export function classifyNetworkNode(label: string): NodeType | null {
  for (const [pattern, type] of NETWORK_TYPE_RULES) {
    if (pattern.test(label)) return type
  }
  return null
}

export function isNetworkNodeType(type: NodeType | undefined): boolean {
  return type !== undefined && NETWORK_NODE_TYPES.has(type)
}

function isMetadataParenGroup(inner: string): boolean {
  if (!/\d/.test(inner)) return false
  const stripped = inner
    .replace(/\bip\b/gi, '')
    .replace(/\bvlan\b/gi, '')
    .replace(IPV4_GLOBAL, '')
    .replace(/\d{1,4}/g, '')
    .replace(/[=:#\s,;\-–—]/g, '')
  return stripped.length === 0
}

export function extractNetworkMetadata(label: string): { label: string; metadata: Record<string, string> } {
  const metadata: Record<string, string> = {}

  const ipAssigned = label.match(new RegExp(`\\bip\\s*=\\s*(${IPV4_SOURCE})`, 'i'))
  const ipBare = label.match(new RegExp(`\\b(${IPV4_SOURCE})\\b`))
  const ip = ipAssigned?.[1] ?? ipBare?.[1]
  if (ip) metadata.ip = ip

  const vlan = label.match(/\bvlan\b\s*[=:#]?\s*(\d{1,4})/i)?.[1]
  if (vlan) metadata.vlan = vlan

  if (!ip && !vlan) return { label, metadata }

  let cleaned = label.replace(/\(([^()]*)\)/g, (group, inner: string) =>
    isMetadataParenGroup(inner) ? '' : group,
  )
  cleaned = cleaned
    .replace(new RegExp(`\\bip\\s*=\\s*${IPV4_SOURCE}`, 'gi'), '')
    .replace(new RegExp(`\\bip\\s+${IPV4_SOURCE}`, 'gi'), '')
    .replace(IPV4_GLOBAL, '')
    .replace(VLAN_PATTERN, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[\s\-–—:;|]+$/g, '')
    .trim()

  return { label: cleaned.length > 0 ? cleaned : label, metadata }
}

export function addNetworkTopologyDiagnostics(draft: ParseDraft): void {
  const networkNodes = draft.nodes.filter((node) => isNetworkNodeType(node.type))
  if (networkNodes.length === 0) return

  const connectedIds = new Set(draft.edges.flatMap((edge) => [edge.sourceNodeId, edge.targetNodeId]))
  const isolated = networkNodes.filter((node) => !connectedIds.has(node.id))
  if (isolated.length > 0) {
    draft.diagnostics.push(
      parserDiagnostic(
        'network',
        'warning',
        'graph-integrity',
        `${isolated.length} perangkat jaringan tidak memiliki relasi; hubungan belum dijelaskan.`,
        isolated[0].source,
        'Tambahkan koneksi eksplisit atau konfirmasi bahwa perangkat memang berdiri sendiri.',
        isolated.map((node) => node.id),
      ),
    )
  }

  const metaNodes = networkNodes.filter((node) => Object.keys(node.metadata).length > 0)
  if (metaNodes.length > 0) {
    draft.diagnostics.push(
      parserDiagnostic(
        'network',
        'info',
        'inference',
        `Metadata jaringan (IP/VLAN) dikenali pada ${metaNodes.length} node.`,
        metaNodes[0].source,
        'Periksa metadata IP/VLAN; jangan menganggapnya konfigurasi yang sudah tervalidasi.',
        metaNodes.map((node) => node.id),
      ),
    )
  }
}
