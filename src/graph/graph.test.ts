import { describe, expect, it } from 'vitest'
import { createGraphDocument } from './document'
import { edgesFromDraft, nodesFromDraft } from './adapters'
import { graphFromDraft, graphFromParseResult } from './from-draft'
import { validateGraphDocument } from './validate'
import { parseInput } from '../parser/parse'
import { plainFlowRafi, plainHierarchy, plainArrowSequence, plainSystemFlowSmartTrash, plainHierarchyDimas, plainNetworkAmbiguous, plainNetworkTopologyTkj, structuredDecisionUnlabeled, structuredValid } from '../parser/fixtures'
import type { GraphDocument } from './types'

function baseDocument(overrides: Partial<GraphDocument> = {}): GraphDocument {
  return createGraphDocument({
    diagramType: 'flow',
    nodes: [
      { id: 'a', label: 'Mulai', nodeType: 'process', typeOrigin: 'explicit', typeInferred: false },
      { id: 'b', label: 'Selesai', nodeType: 'process', typeOrigin: 'explicit', typeInferred: false },
    ],
    edges: [
      { id: 'e1', source: 'a', target: 'b', relationType: 'sequence', explicit: true, inferred: false },
    ],
    ...overrides,
  })
}

describe('graph document model', () => {
  it('stores schema version, diagram type, provenance, and diagnostics', () => {
    const document = graphFromParseResult(parseInput(structuredValid), 'system-flow')

    expect(document.schemaVersion).toBe(1)
    expect(document.diagramType).toBe('system-flow')
    expect(document.sourceInfo.format).toBe('structured-syntax')
    expect(document.nodes[0].source?.line).toBe(1)
    expect(document.nodes[0].sourceLine).toBe(1)
    expect(document.nodes[0].typeOrigin).toBe('explicit')
    expect(document.edges.length).toBeGreaterThan(0)
    expect(document.diagnostics.length).toBeGreaterThan(0)
  })

  it('keeps duplicate labels as distinct nodes with unique ids', () => {
    const document = graphFromParseResult(parseInput('A -> B -> A'), 'flow')

    const labelA = document.nodes.filter((node) => node.label === 'A')
    expect(labelA.length).toBeGreaterThanOrEqual(1)
    const ids = document.nodes.map((node) => node.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('maps draft relations to distinct universal relation types', () => {
    const document = graphFromParseResult(parseInput(plainHierarchy), 'hierarchy')
    const relationTypes = new Set(document.edges.map((edge) => edge.relationType))

    expect(relationTypes.has('contains')).toBe(true)
    expect(document.edges.every((edge) => edge.inferred)).toBe(true)
    expect(document.edges.every((edge) => edge.inferenceReason !== undefined)).toBe(true)
  })

  it('distinguishes explicit and inferred origins', () => {
    const document = graphFromParseResult(parseInput(plainArrowSequence), 'flow')

    expect(document.edges.every((edge) => edge.explicit && !edge.inferred)).toBe(true)
    expect(document.edges.every((edge) => edge.relationType === 'sequence')).toBe(true)
  })
})

describe('graph validator', () => {
  it('reports multiple roots as info without failing', () => {
    const document = baseDocument({
      edges: [],
      nodes: [
        { id: 'a', label: 'Root A', nodeType: 'root', typeOrigin: 'explicit', typeInferred: false },
        { id: 'b', label: 'Root B', nodeType: 'root', typeOrigin: 'explicit', typeInferred: false },
      ],
    })
    const result = validateGraphDocument(document)

    expect(result.diagnostics.some((item) => item.severity === 'info' && item.message.includes('root'))).toBe(true)
    expect(result.diagnostics.some((item) => item.severity === 'error')).toBe(false)
  })

  it('reports missing edge endpoints as errors', () => {
    const document = baseDocument({
      edges: [{ id: 'e1', source: 'a', target: 'missing', relationType: 'sequence', explicit: true, inferred: false }],
    })
    const result = validateGraphDocument(document)

    expect(result.diagnostics.some((item) => item.severity === 'error' && item.edgeIds.includes('e1'))).toBe(true)
  })

  it('reports duplicate node ids as errors', () => {
    const document = baseDocument({
      nodes: [
        { id: 'a', label: 'Satu', nodeType: 'generic', typeOrigin: 'explicit', typeInferred: false },
        { id: 'a', label: 'Dua', nodeType: 'generic', typeOrigin: 'explicit', typeInferred: false },
      ],
      edges: [],
    })
    const result = validateGraphDocument(document)

    expect(result.diagnostics.some((item) => item.severity === 'error' && item.nodeIds.includes('a'))).toBe(true)
  })

  it('reports cycles as errors for acyclic diagram types', () => {
    const document = baseDocument({
      nodes: [
        { id: 'a', label: 'A', nodeType: 'process', typeOrigin: 'explicit', typeInferred: false },
        { id: 'b', label: 'B', nodeType: 'process', typeOrigin: 'explicit', typeInferred: false },
      ],
      edges: [
        { id: 'e1', source: 'a', target: 'b', relationType: 'sequence', explicit: true, inferred: false },
        { id: 'e2', source: 'b', target: 'a', relationType: 'sequence', explicit: true, inferred: false },
      ],
    })
    const result = validateGraphDocument(document)

    expect(result.diagnostics.some((item) => item.severity === 'error' && item.message.includes('cycle'))).toBe(true)
  })

  it('does not treat cycles as errors for network topology', () => {
    const document = baseDocument({
      diagramType: 'network-topology',
      nodes: [
        { id: 'a', label: 'Router', nodeType: 'router', typeOrigin: 'explicit', typeInferred: false },
        { id: 'b', label: 'Switch', nodeType: 'switch', typeOrigin: 'explicit', typeInferred: false },
      ],
      edges: [
        { id: 'e1', source: 'a', target: 'b', relationType: 'connection', explicit: true, inferred: false },
        { id: 'e2', source: 'b', target: 'a', relationType: 'connection', explicit: true, inferred: false },
      ],
    })
    const result = validateGraphDocument(document)

    expect(result.diagnostics.some((item) => item.severity === 'error' && item.message.includes('cycle'))).toBe(false)
  })

  it('warns about orphan nodes', () => {
    const document = baseDocument({
      nodes: [
        { id: 'a', label: 'A', nodeType: 'process', typeOrigin: 'explicit', typeInferred: false },
        { id: 'b', label: 'B', nodeType: 'process', typeOrigin: 'explicit', typeInferred: false },
        { id: 'c', label: 'C', nodeType: 'process', typeOrigin: 'explicit', typeInferred: false },
      ],
      edges: [{ id: 'e1', source: 'a', target: 'b', relationType: 'sequence', explicit: true, inferred: false }],
    })
    const result = validateGraphDocument(document)

    const orphan = result.diagnostics.find((item) => item.severity === 'warning' && item.nodeIds.includes('c'))
    expect(orphan).toBeDefined()
  })

  it('validates decision branches without inventing Ya/Tidak labels', () => {
    const document = baseDocument({
      nodes: [
        { id: 'd', label: 'Cek akun?', nodeType: 'decision', typeOrigin: 'inferred', typeInferred: true },
        { id: 'x', label: 'Dashboard', nodeType: 'page', typeOrigin: 'inferred', typeInferred: true },
        { id: 'y', label: 'Error', nodeType: 'process', typeOrigin: 'inferred', typeInferred: true },
      ],
      edges: [
        { id: 'e1', source: 'd', target: 'x', relationType: 'branch', explicit: true, inferred: false },
        { id: 'e2', source: 'd', target: 'y', relationType: 'branch', explicit: true, inferred: false },
      ],
    })
    const result = validateGraphDocument(document)

    expect(result.diagnostics.some((item) => item.nodeIds.includes('d'))).toBe(true)
    expect(document.edges.every((edge) => edge.label === undefined)).toBe(true)
  })

  it('reports empty graphs', () => {
    const result = validateGraphDocument(baseDocument({ nodes: [], edges: [] }))
    expect(result.diagnostics.some((item) => item.severity === 'error' && item.message.includes('kosong'))).toBe(true)
  })
})

describe('Milestone 4 flow graph output', () => {
  it('validates the RPL user flow fixture as a flow graph', () => {
    const document = graphFromParseResult(parseInput(plainFlowRafi), 'flow')
    const decision = document.nodes.find((node) => node.label === 'Akun valid?')
    const branchEdges = document.edges.filter((edge) => edge.source === decision?.id && edge.relationType === 'branch')

    expect(branchEdges.map((edge) => edge.label)).toEqual(['Ya', 'Tidak'])
    expect(document.nodes.some((node) => node.nodeType === 'page')).toBe(true)
    expect(document.nodes.some((node) => node.nodeType === 'input')).toBe(true)
    expect(document.nodes.some((node) => node.nodeType === 'process')).toBe(true)
    expect(document.diagnostics.some((item) => item.severity === 'error')).toBe(false)
  })

  it('validates the Smart Trash Bin fixture as a system flow graph', () => {
    const document = graphFromParseResult(parseInput(plainSystemFlowSmartTrash), 'system-flow')
    const branchEdges = document.edges.filter((edge) => edge.relationType === 'branch')

    expect(branchEdges.map((edge) => edge.label)).toEqual(['Cabang 1', 'Cabang 2'])
    expect(document.nodes.find((node) => node.label === 'Deteksi jarak tangan?')?.nodeType).toBe('decision')
    expect(document.diagnostics.some((item) => item.severity === 'error')).toBe(false)
  })

  it('validates unlabeled structured decision branches as branch relations', () => {
    const document = graphFromParseResult(parseInput(structuredDecisionUnlabeled), 'system-flow')

    expect(document.edges.filter((edge) => edge.relationType === 'branch')).toHaveLength(2)
    expect(document.edges.every((edge) => edge.inferred)).toBe(true)
    expect(document.diagnostics.some((item) => item.severity === 'error')).toBe(false)
  })
})

describe('Milestone 6 detected diagram type', () => {
  it('uses the auto-detected diagram type when building a graph', () => {
    const document = graphFromParseResult(parseInput(plainNetworkTopologyTkj))

    expect(document.diagramType).toBe('network-topology')
    expect(document.edges.every((edge) => edge.relationType === 'connection')).toBe(true)
  })

  it('keeps manual diagram type override authoritative for graph output', () => {
    const document = graphFromParseResult(parseInput(plainNetworkTopologyTkj, { diagramType: 'hierarchy' }))

    expect(document.diagramType).toBe('hierarchy')
  })
})

describe('draft adapters', () => {
  it('produces graph nodes and edges usable standalone', () => {
    const result = parseInput(plainArrowSequence)
    const nodes = nodesFromDraft(result.draft)
    const edges = edgesFromDraft(result.draft)

    expect(nodes).toHaveLength(4)
    expect(edges).toHaveLength(3)
    expect(edges.every((edge) => edge.source && edge.target && edge.relationType)).toBe(true)
  })

  it('carries draft diagnostics into the graph document', () => {
    const result = parseInput(structuredValid)
    const document = graphFromDraft(result.draft, { diagramType: 'system-flow' })

    expect(document.diagnostics.length).toBeGreaterThanOrEqual(result.draft.diagnostics.length)
  })
})

describe('Milestone 5 hierarchy dan network graph output', () => {
  it('maps the Dimas outline to contains relations', () => {
    const document = graphFromParseResult(parseInput(plainHierarchyDimas), 'hierarchy')

    expect(document.edges).toHaveLength(9)
    expect(document.edges.every((edge) => edge.relationType === 'contains')).toBe(true)
    expect(document.edges.every((edge) => edge.inferred && !edge.explicit)).toBe(true)
    expect(document.diagnostics.some((item) => item.severity === 'error')).toBe(false)
  })

  it('maps TKJ topology edges to connection relations with explicit/inferred flags', () => {
    const document = graphFromParseResult(parseInput(plainNetworkTopologyTkj), 'network-topology')

    expect(document.edges).toHaveLength(6)
    expect(document.edges.every((edge) => edge.relationType === 'connection')).toBe(true)
    expect(document.edges.filter((edge) => edge.explicit)).toHaveLength(2)
    expect(document.edges.filter((edge) => edge.inferred)).toHaveLength(4)
    expect(document.nodes.find((node) => node.label === 'ISP Modem')?.metadata?.ip).toBe('192.168.1.1')
    expect(document.nodes.find((node) => node.label === 'Switch Lab RPL')?.nodeType).toBe('switch')
    expect(document.diagnostics.some((item) => item.severity === 'error')).toBe(false)
  })

  it('warns about unconnected network devices without inventing edges', () => {
    const document = graphFromParseResult(parseInput(plainNetworkAmbiguous), 'network-topology')

    expect(document.edges).toHaveLength(0)
    expect(document.diagnostics.some((item) => item.severity === 'warning' && item.message.includes('perangkat jaringan'))).toBe(true)
  })
})
