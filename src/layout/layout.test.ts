import { describe, expect, it } from 'vitest'
import { createGraphDocument } from '../graph/document'
import { graphFromParseResult } from '../graph/from-draft'
import type { GraphEdge, GraphNode, GraphNodeType } from '../graph/types'
import { parseInput } from '../parser/parse'
import { plainArrowSequence, plainFlowRafi, plainHierarchyDimas, plainNetworkTopologyTkj } from '../parser/fixtures'
import { estimateNodeSize, layoutGraphDocument } from './layout'
import { graphToFlowElements } from '../components/canvas/flow-elements'

function node(id: string, label: string, nodeType: GraphNodeType = 'generic', typeInferred = false): GraphNode {
  return {
    id,
    label,
    nodeType,
    typeOrigin: typeInferred ? 'inferred' : 'explicit',
    typeInferred,
  }
}

function edge(id: string, source: string, target: string, relationType: GraphEdge['relationType'] = 'sequence', extra: Partial<GraphEdge> = {}): GraphEdge {
  return {
    id,
    source,
    target,
    relationType,
    explicit: !extra.inferred,
    inferred: extra.inferred ?? false,
    ...extra,
  }
}

function expectFiniteBoxes(boxes: Map<string, { x: number; y: number; width: number; height: number }>) {
  expect(boxes.size).toBeGreaterThan(0)
  for (const box of boxes.values()) {
    expect(Number.isFinite(box.x)).toBe(true)
    expect(Number.isFinite(box.y)).toBe(true)
    expect(Number.isFinite(box.width)).toBe(true)
    expect(Number.isFinite(box.height)).toBe(true)
    expect(box.width).toBeGreaterThan(0)
    expect(box.height).toBeGreaterThan(0)
  }
}

describe('layoutGraphDocument', () => {
  it('uses tree layout untuk hierarchy contains', () => {
    const document = graphFromParseResult(parseInput(plainHierarchyDimas), 'hierarchy')
    const layout = layoutGraphDocument(document)
    const akademik = document.nodes.find((item) => item.label === 'Akademik')
    const matematika = document.nodes.find((item) => item.label === 'Matematika')

    expect(layout.engine).toBe('tree')
    expectFiniteBoxes(layout.boxes)
    expect(layout.boxes.get(akademik?.id ?? '')?.y).toBeLessThan(layout.boxes.get(matematika?.id ?? '')?.y ?? 0)
    expect(layout.height).toBeGreaterThan(0)
  })

  it('uses dagre layout untuk flow sequence', () => {
    const document = graphFromParseResult(parseInput(plainArrowSequence), 'flow')
    const layout = layoutGraphDocument(document)

    expect(layout.engine).toBe('dagre')
    expectFiniteBoxes(layout.boxes)
    for (const graphEdge of document.edges) {
      const source = layout.boxes.get(graphEdge.source)
      const target = layout.boxes.get(graphEdge.target)
      expect(source).toBeDefined()
      expect(target).toBeDefined()
      expect(source!.y).toBeLessThan(target!.y)
    }
  })

  it('merender flow bercabang dari fixture RPL', () => {
    const document = graphFromParseResult(parseInput(plainFlowRafi), 'flow')
    const layout = layoutGraphDocument(document)

    expect(layout.engine).toBe('dagre')
    expect(layout.boxes.size).toBe(document.nodes.length)
    expectFiniteBoxes(layout.boxes)
  })

  it('menangani multiple roots, label panjang, dan cycle yang valid', () => {
    const document = createGraphDocument({
      diagramType: 'network-topology',
      nodes: [
        node('a', 'Router dengan label yang sangat panjang untuk menguji wrapping teks pada node', 'router'),
        node('b', 'Switch'),
        node('c', 'Server'),
        node('d', 'PC siswa'),
        node('e', 'Root kedua yang tidak terhubung'),
      ],
      edges: [
        edge('e1', 'a', 'b', 'connection'),
        edge('e2', 'b', 'c', 'connection'),
        edge('e3', 'c', 'a', 'connection'),
        edge('e4', 'a', 'd', 'connection'),
      ],
    })
    const layout = layoutGraphDocument(document)

    expect(layout.engine).toBe('dagre')
    expect(layout.boxes.size).toBe(document.nodes.length)
    expectFiniteBoxes(layout.boxes)
  })

  it('menyusun diagram besar tanpa posisi invalid', () => {
    const count = 140
    const document = createGraphDocument({
      diagramType: 'flow',
      nodes: Array.from({ length: count }, (_, index) => node(`n${index}`, `Langkah ${index + 1}`, 'process', true)),
      edges: Array.from({ length: count - 1 }, (_, index) => edge(`e${index}`, `n${index}`, `n${index + 1}`)),
    })
    const layout = layoutGraphDocument(document)

    expect(layout.boxes.size).toBe(count)
    expectFiniteBoxes(layout.boxes)
  })
})

describe('estimateNodeSize', () => {
  it('membatasi lebar node dan menambah tinggi untuk label panjang', () => {
    const size = estimateNodeSize(node('long', 'Label '.repeat(30).trim(), 'process', true))
    expect(size.width).toBeLessThanOrEqual(358)
    expect(size.height).toBeGreaterThan(72)
  })
})

describe('graphToFlowElements', () => {
  it('membawa tipe relasi, label, dan gaya inferred ke elemen React Flow', () => {
    const document = graphFromParseResult(parseInput(plainNetworkTopologyTkj), 'network-topology')
    const layout = layoutGraphDocument(document)
    const { nodes, edges } = graphToFlowElements(document, layout)
    const inferredEdge = edges.find((item) => item.data?.inferred)
    const explicitEdge = edges.find((item) => item.data?.explicit && !item.data.inferred)

    expect(nodes).toHaveLength(document.nodes.length)
    expect(edges.length).toBeGreaterThan(0)
    expect(inferredEdge?.data?.relationType).toBe('connection')
    expect(inferredEdge?.style?.strokeDasharray).toBe('7 5')
    expect(explicitEdge?.style?.strokeDasharray).toBeUndefined()
    expect(edges.every((item) => item.markerEnd)).toBe(true)
    expect(edges.every((item) => typeof item.ariaLabel === 'string')).toBe(true)
  })
})
