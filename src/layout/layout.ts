import {
  graphlib,
  layout as dagreLayout,
  type EdgeLabel,
  type GraphLabel,
  type NodeLabel,
} from '@dagrejs/dagre'
import type { GraphDocument, GraphEdge, GraphNode } from '../graph/types'

export type LayoutBox = {
  id: string
  x: number
  y: number
  width: number
  height: number
}

export type LayoutResult = {
  engine: 'dagre' | 'tree'
  boxes: Map<string, LayoutBox>
  width: number
  height: number
}

type LayoutGraphInput = Pick<GraphDocument, 'diagramType' | 'nodes' | 'edges'>

const MIN_NODE_WIDTH = 184
const MAX_NODE_WIDTH = 340
const NODE_GAP_X = 56
const NODE_GAP_Y = 72
const ROOT_GAP = 120
const COMPONENT_GAP = 128
const MARGIN = 32
const DAGRE_NODE_SEP = 56
const DAGRE_RANK_SEP = 96
const DAGRE_MARGIN = 24
const MAX_COMPONENT_ROW_WIDTH = 1680

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function uniqueGraphNodes(document: LayoutGraphInput): GraphNode[] {
  const seen = new Set<string>()
  return document.nodes.filter((node) => {
    if (seen.has(node.id)) return false
    seen.add(node.id)
    return true
  })
}

export function validGraphEdges(document: LayoutGraphInput, nodes: GraphNode[]): GraphEdge[] {
  const nodeIds = new Set(nodes.map((node) => node.id))
  return document.edges.filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target))
}

export function estimateNodeSize(node: Pick<GraphNode, 'label' | 'nodeType' | 'metadata' | 'typeInferred'>): { width: number; height: number } {
  const label = node.label.trim().length > 0 ? node.label : 'Tanpa label'
  const longestWord = Math.max(4, ...label.split(/\s+/).map((word) => word.length))
  const metadataCount = Object.keys(node.metadata ?? {}).length
  const width = clamp(48 + longestWord * 7.6, MIN_NODE_WIDTH, MAX_NODE_WIDTH) + (node.nodeType === 'decision' ? 18 : 0)
  const charsPerLine = Math.max(14, Math.floor((width - 78) / 7.4))
  const labelLines = Math.max(1, Math.ceil(label.length / charsPerLine))
  const metaLines = metadataCount === 0 ? 0 : metadataCount > 2 ? 2 : 1
  const inferredLines = node.typeInferred ? 1 : 0
  const height = clamp(
    66 + (labelLines - 1) * 18 + metaLines * 20 + inferredLines * 18 + (node.nodeType === 'decision' ? 16 : 0),
    72,
    220,
  )
  return { width: Math.round(width), height: Math.round(height) }
}

function orderIndex(nodes: GraphNode[]): Map<string, number> {
  return new Map(nodes.map((node, index) => [node.id, index]))
}

function boxesFromSizes(nodes: GraphNode[], sizes: Map<string, { width: number; height: number }>): Map<string, LayoutBox> {
  return new Map(
    nodes.map((node) => {
      const size = sizes.get(node.id) ?? { width: MIN_NODE_WIDTH, height: 72 }
      return [node.id, { id: node.id, x: 0, y: 0, ...size }]
    }),
  )
}

function componentBoxes(
  componentNodes: GraphNode[],
  componentEdges: GraphEdge[],
  sizes: Map<string, { width: number; height: number }>,
): Map<string, LayoutBox> {
  if (componentNodes.length === 1) {
    const node = componentNodes[0]
    const size = sizes.get(node.id) ?? { width: MIN_NODE_WIDTH, height: 72 }
    return new Map([[node.id, { id: node.id, x: 0, y: 0, ...size }]])
  }

  const graph = new graphlib.Graph<GraphLabel, NodeLabel, EdgeLabel>()
  graph.setGraph({
    rankdir: 'TB',
    nodesep: DAGRE_NODE_SEP,
    ranksep: DAGRE_RANK_SEP,
    marginx: DAGRE_MARGIN,
    marginy: DAGRE_MARGIN,
    acyclicer: 'greedy',
  })
  graph.setDefaultEdgeLabel(() => ({}))

  for (const node of componentNodes) {
    const size = sizes.get(node.id) ?? { width: MIN_NODE_WIDTH, height: 72 }
    graph.setNode(node.id, { width: size.width, height: size.height })
  }
  for (const edge of componentEdges) {
    if (edge.source === edge.target || !graph.hasNode(edge.source) || !graph.hasNode(edge.target)) continue
    if (!graph.hasEdge(edge.source, edge.target)) graph.setEdge(edge.source, edge.target)
  }

  try {
    dagreLayout(graph)
  } catch {
    return fallbackComponentBoxes(componentNodes, sizes)
  }

  const boxes = new Map<string, LayoutBox>()
  let minX = Number.POSITIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  for (const node of componentNodes) {
    const size = sizes.get(node.id) ?? { width: MIN_NODE_WIDTH, height: 72 }
    const positioned = graph.node(node.id) as NodeLabel | undefined
    const x = (positioned?.x ?? size.width / 2) - size.width / 2
    const y = (positioned?.y ?? size.height / 2) - size.height / 2
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    boxes.set(node.id, { id: node.id, x, y, ...size })
  }

  for (const box of boxes.values()) {
    box.x -= minX
    box.y -= minY
  }
  return boxes
}

function fallbackComponentBoxes(
  nodes: GraphNode[],
  sizes: Map<string, { width: number; height: number }>,
): Map<string, LayoutBox> {
  let x = 0
  let y = 0
  let rowHeight = 0
  const boxes = new Map<string, LayoutBox>()
  for (const node of nodes) {
    const size = sizes.get(node.id) ?? { width: MIN_NODE_WIDTH, height: 72 }
    if (x > 0 && x + size.width > MAX_COMPONENT_ROW_WIDTH) {
      x = 0
      y += rowHeight + NODE_GAP_Y
      rowHeight = 0
    }
    boxes.set(node.id, { id: node.id, x, y, ...size })
    x += size.width + NODE_GAP_X
    rowHeight = Math.max(rowHeight, size.height)
  }
  return boxes
}

function findComponents(nodes: GraphNode[], edges: GraphEdge[]): GraphNode[][] {
  const adjacency = new Map<string, string[]>()
  for (const node of nodes) adjacency.set(node.id, [])
  for (const edge of edges) {
    if (edge.source === edge.target) continue
    adjacency.get(edge.source)?.push(edge.target)
    adjacency.get(edge.target)?.push(edge.source)
  }

  const visited = new Set<string>()
  const components: GraphNode[][] = []
  const nodeById = new Map(nodes.map((node) => [node.id, node]))

  for (const node of nodes) {
    if (visited.has(node.id)) continue
    const component: GraphNode[] = []
    const queue = [node.id]
    visited.add(node.id)
    for (let head = 0; head < queue.length; head += 1) {
      const id = queue[head]
      const current = nodeById.get(id)
      if (current) component.push(current)
      for (const next of adjacency.get(id) ?? []) {
        if (visited.has(next)) continue
        visited.add(next)
        queue.push(next)
      }
    }
    components.push(component)
  }
  return components
}

function dagreLayoutBoxes(nodes: GraphNode[], edges: GraphEdge[], sizes: Map<string, { width: number; height: number }>): Map<string, LayoutBox> {
  const order = orderIndex(nodes)
  const components = findComponents(nodes, edges)
    .map((componentNodes) => {
      const ids = new Set(componentNodes.map((node) => node.id))
      const componentEdges = edges.filter((edge) => ids.has(edge.source) && ids.has(edge.target))
      const boxes = componentBoxes(componentNodes, componentEdges, sizes)
      let width = 0
      let height = 0
      for (const box of boxes.values()) {
        width = Math.max(width, box.x + box.width)
        height = Math.max(height, box.y + box.height)
      }
      return {
        nodes: componentNodes,
        boxes,
        width,
        height,
        order: Math.min(...componentNodes.map((node) => order.get(node.id) ?? 0)),
      }
    })
    .sort((a, b) => a.order - b.order)

  const result = new Map<string, LayoutBox>()
  let cursorX = MARGIN
  let rowY = MARGIN
  let rowHeight = 0

  for (const component of components) {
    if (cursorX > MARGIN && cursorX + component.width > MARGIN + MAX_COMPONENT_ROW_WIDTH) {
      cursorX = MARGIN
      rowY += rowHeight + COMPONENT_GAP
      rowHeight = 0
    }
    for (const box of component.boxes.values()) {
      result.set(box.id, { ...box, x: box.x + cursorX, y: box.y + rowY })
    }
    cursorX += component.width + COMPONENT_GAP
    rowHeight = Math.max(rowHeight, component.height)
  }

  return result
}

function shouldUseTreeLayout(edges: GraphEdge[]): boolean {
  return edges.length > 0 && edges.every((edge) => edge.relationType === 'contains')
}

function treeLayoutBoxes(nodes: GraphNode[], edges: GraphEdge[], sizes: Map<string, { width: number; height: number }>): Map<string, LayoutBox> {
  const order = orderIndex(nodes)
  const parentByChild = new Map<string, string>()
  const childrenByParent = new Map<string, string[]>()

  for (const node of nodes) childrenByParent.set(node.id, [])
  for (const edge of edges) {
    if (edge.source === edge.target) continue
    if (parentByChild.has(edge.target)) continue
    parentByChild.set(edge.target, edge.source)
    childrenByParent.get(edge.source)?.push(edge.target)
  }
  for (const children of childrenByParent.values()) {
    children.sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0))
  }

  const subtreeWidth = new Map<string, number>()
  const widthVisiting = new Set<string>()
  const widthOf = (id: string): number => {
    const cached = subtreeWidth.get(id)
    if (cached !== undefined) return cached
    if (widthVisiting.has(id)) return sizes.get(id)?.width ?? MIN_NODE_WIDTH

    widthVisiting.add(id)
    const ownWidth = sizes.get(id)?.width ?? MIN_NODE_WIDTH
    const children = childrenByParent.get(id) ?? []
    const childrenWidth = children.reduce((total, child) => total + widthOf(child), 0) + Math.max(0, children.length - 1) * NODE_GAP_X
    const width = Math.max(ownWidth, childrenWidth)
    widthVisiting.delete(id)
    subtreeWidth.set(id, width)
    return width
  }

  const boxes = boxesFromSizes(nodes, sizes)
  const placed = new Set<string>()
  const depthById = new Map<string, number>()
  const placing = new Set<string>()

  const place = (id: string, left: number, depth: number): void => {
    if (placed.has(id) || placing.has(id)) return
    placing.add(id)
    const box = boxes.get(id)
    if (!box) {
      placing.delete(id)
      return
    }

    const width = widthOf(id)
    box.x = left + (width - box.width) / 2
    depthById.set(id, depth)
    placed.add(id)

    const children = childrenByParent.get(id) ?? []
    const childrenWidth = children.reduce((total, child) => total + widthOf(child), 0) + Math.max(0, children.length - 1) * NODE_GAP_X
    let childLeft = left + (width - childrenWidth) / 2
    for (const child of children) {
      const childWidth = widthOf(child)
      place(child, childLeft, depth + 1)
      childLeft += childWidth + NODE_GAP_X
    }
    placing.delete(id)
  }

  const roots = nodes.filter((node) => !parentByChild.has(node.id))
  const rootCandidates = roots.length > 0 ? roots : nodes.slice(0, 1)
  let cursorX = MARGIN
  for (const root of rootCandidates) {
    const width = widthOf(root.id)
    place(root.id, cursorX, 0)
    cursorX += width + ROOT_GAP
  }
  for (const node of nodes) {
    if (placed.has(node.id)) continue
    const width = widthOf(node.id)
    place(node.id, cursorX, 0)
    cursorX += width + ROOT_GAP
  }

  const maxHeightByDepth = new Map<number, number>()
  for (const node of nodes) {
    const depth = depthById.get(node.id) ?? 0
    const height = sizes.get(node.id)?.height ?? 72
    maxHeightByDepth.set(depth, Math.max(maxHeightByDepth.get(depth) ?? 0, height))
  }
  const levelY = new Map<number, number>()
  let y = MARGIN
  for (let depth = 0; depth <= Math.max(0, ...depthById.values()); depth += 1) {
    levelY.set(depth, y)
    y += (maxHeightByDepth.get(depth) ?? 0) + NODE_GAP_Y
  }
  for (const node of nodes) {
    const box = boxes.get(node.id)
    if (box) box.y = levelY.get(depthById.get(node.id) ?? 0) ?? MARGIN
  }

  return boxes
}

function resultFromBoxes(engine: LayoutResult['engine'], boxes: Map<string, LayoutBox>): LayoutResult {
  let width = 0
  let height = 0
  for (const box of boxes.values()) {
    width = Math.max(width, box.x + box.width)
    height = Math.max(height, box.y + box.height)
  }
  return { engine, boxes, width, height }
}

export function layoutGraphDocument(document: LayoutGraphInput): LayoutResult {
  const nodes = uniqueGraphNodes(document)
  const sizes = new Map(nodes.map((node) => [node.id, estimateNodeSize(node)]))
  const edges = validGraphEdges(document, nodes)

  if (nodes.length === 0) {
    return { engine: 'dagre', boxes: new Map(), width: 0, height: 0 }
  }

  if (shouldUseTreeLayout(edges)) {
    return resultFromBoxes('tree', treeLayoutBoxes(nodes, edges, sizes))
  }
  return resultFromBoxes('dagre', dagreLayoutBoxes(nodes, edges, sizes))
}
