import { describe, expect, it } from 'vitest'
import { detectInputFormat } from './detect'
import { detectDiagram } from './detection'
import { normalizeInput } from './normalize'
import { parseInput } from './parse'
import { parserRegistry, selectParser } from './registry'
import {
  plainArrowSequence,
  plainConceptOutline,
  plainFlowRafi,
  plainHierarchyDimas,
  plainNetworkAmbiguous,
  plainNetworkTopologyTkj,
  plainSystemFlowSmartTrash,
  structuredValid,
} from './fixtures'

describe('Milestone 6 parser registry', () => {
  it('registers the available syntax parsers', () => {
    expect(parserRegistry.map((parser) => parser.id)).toEqual([
      'structured-syntax',
      'plain-flow',
      'plain-hierarchy',
    ])
  })

  it('selects the flow parser for arrow input and the outline parser for hierarchy input', () => {
    const flowInput = normalizeInput(plainArrowSequence)
    const flowFormat = detectInputFormat(flowInput).format
    const flowDiagram = detectDiagram(flowInput)
    expect(selectParser(flowInput, flowFormat, flowDiagram).id).toBe('plain-flow')

    const outlineInput = normalizeInput(plainHierarchyDimas)
    const outlineFormat = detectInputFormat(outlineInput).format
    const outlineDiagram = detectDiagram(outlineInput)
    expect(selectParser(outlineInput, outlineFormat, outlineDiagram).id).toBe('plain-hierarchy')
  })
})

describe('Milestone 6 auto diagram detection', () => {
  it('detects the RPL flow fixture as flow', () => {
    const result = parseInput(plainFlowRafi)

    expect(result.diagram.mode).toBe('auto')
    expect(result.diagram.diagramType).toBe('flow')
    expect(result.diagram.parserId).toBe('plain-flow')
    expect(result.diagram.reasons.length).toBeGreaterThan(0)
  })

  it('detects Smart Trash Bin as system flow', () => {
    const result = parseInput(plainSystemFlowSmartTrash)

    expect(result.diagram.diagramType).toBe('system-flow')
    expect(result.diagram.parserId).toBe('plain-flow')
    expect(result.diagram.candidates.map((item) => item.diagramType)).toContain('system-flow')
  })

  it('prioritizes Structured Syntax and detects its diagram family', () => {
    const result = parseInput(structuredValid)

    expect(result.format).toBe('structured-syntax')
    expect(result.diagram.parserId).toBe('structured-syntax')
    expect(result.diagram.diagramType).toBe('system-flow')
  })

  it('detects explicit structured network relations as network topology', () => {
    const result = parseInput('[device] ISP Modem | ip=192.168.1.1\n  --uplink--> [router] Router Utama')

    expect(result.format).toBe('structured-syntax')
    expect(result.diagram.diagramType).toBe('network-topology')
    expect(result.diagram.parserId).toBe('structured-syntax')
  })

  it('detects the Dimas outline as hierarchy', () => {
    const result = parseInput(plainHierarchyDimas)

    expect(result.diagram.diagramType).toBe('hierarchy')
    expect(result.diagram.parserId).toBe('plain-hierarchy')
  })

  it('detects the concept outline conservatively as hierarchy', () => {
    const result = parseInput(plainConceptOutline)

    expect(result.diagram.diagramType).toBe('hierarchy')
    expect(result.diagram.ambiguous).toBe(false)
  })

  it('detects TKJ topology through network device, IP, VLAN, and arrow signals', () => {
    const result = parseInput(plainNetworkTopologyTkj)

    expect(result.diagram.diagramType).toBe('network-topology')
    expect(result.diagram.parserId).toBe('plain-flow')
    expect(result.diagram.reasons.join(' ')).toMatch(/perangkat jaringan|alamat IP|VLAN|panah/i)
  })

  it('detects flat network devices as network topology without inventing edges', () => {
    const result = parseInput(plainNetworkAmbiguous)

    expect(result.diagram.diagramType).toBe('network-topology')
    expect(result.diagram.parserId).toBe('plain-hierarchy')
    expect(result.draft.edges).toHaveLength(0)
  })

  it('uses generic outline for minimal information', () => {
    const result = parseInput('Catatan singkat')

    expect(result.diagram.diagramType).toBe('generic-outline')
    expect(result.diagram.parserId).toBe('plain-hierarchy')
    expect(result.draft.nodes).toHaveLength(1)
  })

  it('keeps empty input unknown without producing a diagram family', () => {
    const result = parseInput('  \n\t  ')

    expect(result.diagram.diagramType).toBe('unknown')
    expect(result.diagram.candidates).toHaveLength(0)
    expect(result.draft.supported).toBe(false)
  })
})

describe('Milestone 6 ambiguity and override', () => {
  it('falls back to generic outline when candidates are close and no explicit relation exists', () => {
    const result = parseInput('Smart Bin\n  Router\n  Server')

    expect(result.diagram.ambiguous).toBe(true)
    expect(result.diagram.diagramType).toBe('generic-outline')
    expect(result.diagram.reasons.join(' ')).toContain('outline umum')
    expect(result.diagram.candidates.map((item) => item.diagramType)).toEqual(
      expect.arrayContaining(['network-topology', 'hierarchy', 'generic-outline']),
    )
  })

  it('keeps the top candidate but marks ambiguity when explicit relations exist', () => {
    const result = parseInput('Smart Bin -> Router')

    expect(result.diagram.ambiguous).toBe(true)
    expect(result.diagram.diagramType).toBe('flow')
    expect(result.draft.edges.length).toBeGreaterThan(0)
  })

  it('supports manual diagram type override without losing auto candidates', () => {
    const result = parseInput(plainHierarchyDimas, { diagramType: 'concept' })

    expect(result.diagram.mode).toBe('manual')
    expect(result.diagram.diagramType).toBe('concept')
    expect(result.diagram.reasons[0]).toContain('manual')
    expect(result.diagram.candidates.length).toBeGreaterThan(0)
    expect(result.draft.nodes).toHaveLength(10)
  })
})
