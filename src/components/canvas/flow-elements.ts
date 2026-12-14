import { MarkerType, type Edge, type Node } from '@xyflow/react'
import type { GraphDocument, GraphNode, GraphNodeType, GraphRelationType } from '../../graph/types'
import { estimateNodeSize, uniqueGraphNodes, validGraphEdges } from '../../layout/layout'
import type { LayoutResult } from '../../layout/layout'

export const NODE_TYPE_LABELS: Record<GraphNodeType, string> = {
  system: 'Sistem',
  root: 'Root',
  process: 'Proses',
  decision: 'Keputusan',
  input: 'Input',
  sensor: 'Sensor',
  action: 'Aksi',
  output: 'Output',
  page: 'Halaman',
  device: 'Perangkat',
  router: 'Router',
  switch: 'Switch',
  server: 'Server',
  modem: 'Modem',
  'access-point': 'Access Point',
  pc: 'PC',
  generic: 'Generik',
}

export const RELATION_TYPE_LABELS: Record<GraphRelationType, string> = {
  contains: 'Hierarki',
  sequence: 'Alur',
  branch: 'Cabang',
  connection: 'Koneksi',
  association: 'Asosiasi',
}

export type AkarNodeData = {
  node: GraphNode
}

export type AkarFlowNode = Node<AkarNodeData, GraphNodeType>

export type AkarEdgeData = {
  relationType: GraphRelationType
  relationLabel: string
  label?: string
  explicit: boolean
  inferred: boolean
  inferenceReason?: string
}

export type AkarFlowEdge = Edge<AkarEdgeData, 'akar'>

export function graphToFlowElements(
  graph: GraphDocument,
  layout: LayoutResult,
): { nodes: AkarFlowNode[]; edges: AkarFlowEdge[] } {
  const nodes = uniqueGraphNodes(graph)
  const labelById = new Map(nodes.map((node) => [node.id, node.label]))

  const flowNodes: AkarFlowNode[] = nodes.map((node) => {
    const box = layout.boxes.get(node.id)
    const size = box ?? estimateNodeSize(node)
    return {
      id: node.id,
      type: node.nodeType,
      position: { x: box?.x ?? 0, y: box?.y ?? 0 },
      width: size.width,
      height: size.height,
      style: { width: size.width, height: size.height },
      data: { node },
      draggable: true,
      selectable: false,
      connectable: false,
      focusable: true,
      ariaLabel: `${NODE_TYPE_LABELS[node.nodeType]}: ${node.label}`,
    }
  })

  const seenEdgeIds = new Set<string>()
  const flowEdges: AkarFlowEdge[] = validGraphEdges(graph, nodes)
    .filter((edge) => {
      if (seenEdgeIds.has(edge.id)) return false
      seenEdgeIds.add(edge.id)
      return true
    })
    .map((edge) => {
      const inferred = edge.inferred
      const relationLabel = RELATION_TYPE_LABELS[edge.relationType]
      const sourceLabel = labelById.get(edge.source) ?? edge.source
      const targetLabel = labelById.get(edge.target) ?? edge.target
      return {
        id: edge.id,
        type: 'akar',
        source: edge.source,
        target: edge.target,
        data: {
          relationType: edge.relationType,
          relationLabel,
          label: edge.label,
          explicit: edge.explicit,
          inferred: edge.inferred,
          inferenceReason: edge.inferenceReason,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: inferred ? 'var(--edge-inferred)' : 'var(--edge-explicit)',
          width: 18,
          height: 18,
          strokeWidth: 1.6,
        },
        style: {
          stroke: inferred ? 'var(--edge-inferred)' : 'var(--edge-explicit)',
          strokeWidth: 1.8,
          strokeDasharray: inferred ? '7 5' : undefined,
        },
        className: `diagram-edge diagram-edge--${edge.relationType} ${inferred ? 'diagram-edge--inferred' : 'diagram-edge--explicit'}`,
        ariaLabel: `${relationLabel}: ${sourceLabel} ke ${targetLabel}${edge.label ? `, label ${edge.label}` : ''}${inferred ? ', inferred' : ''}`,
        selectable: false,
        deletable: false,
        reconnectable: false,
        focusable: true,
        interactionWidth: 24,
      }
    })

  return { nodes: flowNodes, edges: flowEdges }
}
