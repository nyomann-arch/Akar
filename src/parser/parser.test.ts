import { describe, expect, it } from 'vitest'
import { detectInputFormat } from './detect'
import { normalizeInput } from './normalize'
import { parseInput } from './parse'
import {
  plainArrowMissingTarget,
  plainArrowSequence,
  plainColonOutsideDecision,
  plainConceptOutline,
  plainFlowQuestionOnly,
  plainFlowRafi,
  plainFlowSingleBranch,
  plainHierarchy,
  plainHierarchyDimas,
  plainNetworkAmbiguous,
  plainNetworkTopologyTkj,
  plainSystemFlowSmartTrash,
  structuredDecisionUnlabeled,
  structuredInvalid,
  structuredValid,
} from './fixtures'

describe('input normalization', () => {
  it('preserves source and normalizes BOM, line endings, bullets, numbers, and arrows', () => {
    const source = '\uFEFFRoot\r\n- Sensor\r\n1. Decision?\r\nStart → Done'
    const result = normalizeInput(source)

    expect(result.source).toBe(source)
    expect(result.normalized).toBe('Root\nSensor\nDecision?\nStart -> Done')
    expect(result.lines[1].listMarker).toBe('-')
    expect(result.lines[2].listMarker).toBe('number')
    expect(result.lines[3].content).toBe('Start -> Done')
    expect(result.lineEnding).toBe('crlf')
  })

  it('normalizes additional arrow variants used by flow input', () => {
    expect(normalizeInput('Mulai => Proses').lines[0].content).toBe('Mulai -> Proses')
    expect(normalizeInput('Mulai ⟶ Proses').lines[0].content).toBe('Mulai -> Proses')
  })

  it('keeps empty lines without assigning content to them', () => {
    const result = normalizeInput('Root\n\n  Child')
    expect(result.lines).toHaveLength(3)
    expect(result.lines[1].content).toBe('')
    expect(result.lines[2].indentWidth).toBe(2)
  })
})

describe('input format detection', () => {
  it('detects typed nodes and labeled relationships', () => {
    const normalized = normalizeInput('[system] Sistem\n  --Ya--> [page] Dashboard')
    expect(detectInputFormat(normalized).format).toBe('structured-syntax')
  })

  it('detects arrow and indentation patterns as plain text', () => {
    const normalized = normalizeInput('Smart Bin\n  Sensor?\nMulai ➜ Proses')
    expect(detectInputFormat(normalized).format).toBe('plain-text')
  })
})

describe('parser fixtures', () => {
  it('parses the valid structured fixture', () => {
    const result = parseInput(structuredValid)
    expect(result.draft.supported).toBe(true)
    expect(result.draft.nodes).toHaveLength(7)
  })

  it('reports the invalid structured fixture', () => {
    const result = parseInput(structuredInvalid)
    expect(result.draft.supported).toBe(false)
    expect(result.draft.diagnostics.some((item) => item.severity === 'error')).toBe(true)
  })

  it('parses the Smart Trash Bin system flow with neutral branch labels', () => {
    const result = parseInput(plainSystemFlowSmartTrash)
    expect(result.format).toBe('plain-text')
    expect(result.draft.edges.filter((edge) => edge.type === 'hierarchy')).toHaveLength(4)
    expect(result.draft.edges.filter((edge) => edge.type === 'branch').map((edge) => edge.label)).toEqual(['Cabang 1', 'Cabang 2'])
    expect(result.draft.edges.every((edge) => edge.inferred)).toBe(true)
    expect(result.draft.diagnostics.some((item) => item.message.includes('nama netral'))).toBe(true)
  })

  it('keeps plainHierarchy as a regression alias for the Smart Trash fixture', () => {
    const result = parseInput(plainHierarchy)
    expect(result.draft.nodes).toHaveLength(7)
    expect(result.draft.edges).toHaveLength(6)
  })

  it('parses the arrow sequence fixture', () => {
    const result = parseInput(plainArrowSequence)
    expect(result.format).toBe('plain-text')
    expect(result.draft.nodes).toHaveLength(4)
    expect(result.draft.edges.filter((edge) => edge.type === 'sequence')).toHaveLength(3)
  })
})

describe('structured syntax foundation', () => {
  it('parses typed hierarchy and marks indentation relationships as inferred', () => {
    const result = parseInput('[system] Smart Trash Bin\n  [sensor] Sensor Ultrasonik\n    [decision] Deteksi jarak tangan?\n      [action] Servo Terbuka')

    expect(result.format).toBe('structured-syntax')
    expect(result.draft.nodes).toHaveLength(4)
    expect(result.draft.edges).toHaveLength(3)
    expect(result.draft.edges.every((edge) => edge.inferred)).toBe(true)
    expect(result.draft.nodes[0].source.line).toBe(1)
  })

  it('parses siblings at the same indentation as siblings, not nested chains', () => {
    const result = parseInput('[system] Root\n  [process] Pertama\n  [process] Kedua')
    const first = result.draft.nodes.find((node) => node.label === 'Pertama')
    const second = result.draft.nodes.find((node) => node.label === 'Kedua')

    expect(result.draft.edges).toHaveLength(2)
    expect(result.draft.edges.every((edge) => edge.sourceNodeId === 'node-1')).toBe(true)
    expect(result.draft.edges.map((edge) => edge.targetNodeId)).toEqual([first?.id, second?.id])
  })

  it('uses neutral branch labels for unlabeled structured decision children', () => {
    const result = parseInput(structuredDecisionUnlabeled)
    const branchEdges = result.draft.edges.filter((edge) => edge.type === 'branch')

    expect(branchEdges.map((edge) => edge.label)).toEqual(['Cabang 1', 'Cabang 2'])
    expect(branchEdges.every((edge) => edge.inferred && !edge.explicit)).toBe(true)
    expect(result.draft.diagnostics.some((item) => item.message.includes('nama netral'))).toBe(true)
  })

  it('parses explicit labeled relationships and network relation types', () => {
    const result = parseInput('[device] ISP Modem\n  --uplink--> [router] Router Utama\n    --link--> [switch] Switch Lab | vlan=10')

    expect(result.draft.nodes).toHaveLength(3)
    expect(result.draft.edges.filter((edge) => edge.explicit)).toHaveLength(2)
    expect(result.draft.edges.filter((edge) => edge.label)).toHaveLength(2)
    expect(result.draft.edges.map((edge) => edge.label)).toEqual(expect.arrayContaining(['uplink', 'link']))
    expect(result.draft.edges.filter((edge) => edge.type === 'network').length).toBeGreaterThan(0)
  })

  it('reports invalid types and relationships without a valid source', () => {
    const result = parseInput('  --Ya--> [unknown] Target')

    expect(result.draft.supported).toBe(false)
    expect(result.draft.diagnostics.some((item) => item.severity === 'error')).toBe(true)
  })
})

describe('plain text foundation', () => {
  it('parses arrow chains and hierarchy while preserving inferred relations', () => {
    const result = parseInput('Mulai -> Login -> Dashboard\nSistem\n  Sensor')

    expect(result.format).toBe('plain-text')
    expect(result.draft.nodes.length).toBeGreaterThanOrEqual(4)
    expect(result.draft.edges.some((edge) => edge.type === 'sequence' && edge.explicit)).toBe(true)
    expect(result.draft.edges.some((edge) => edge.type === 'hierarchy' && edge.inferred)).toBe(true)
  })

  it('does not split arrow delimiters inside quotes', () => {
    const result = parseInput('Proses "tahan -> lama" -> Selesai')

    expect(result.draft.nodes).toHaveLength(2)
    expect(result.draft.nodes[0].label).toBe('Proses "tahan -> lama"')
    expect(result.draft.edges).toHaveLength(1)
    expect(result.draft.edges[0].type).toBe('sequence')
  })

  it('warns about unlabeled decision branches without inventing Ya/Tidak', () => {
    const result = parseInput('Akun valid?\n  Dashboard\n  Pesan error')
    const decision = result.draft.nodes.find((node) => node.label === 'Akun valid?')
    const branchEdges = result.draft.edges.filter((edge) => edge.type === 'branch')

    expect(decision?.type).toBe('decision')
    expect(branchEdges.map((edge) => edge.label)).toEqual(['Cabang 1', 'Cabang 2'])
    expect(branchEdges.every((edge) => edge.label !== 'Ya' && edge.label !== 'Tidak')).toBe(true)
    expect(result.draft.diagnostics.some((item) => item.message.includes('nama netral'))).toBe(true)
  })
})

describe('Milestone 4 flow parser', () => {
  it('parses the RPL user flow fixture with explicit branch labels and node types', () => {
    const result = parseInput(plainFlowRafi)
    const decision = result.draft.nodes.find((node) => node.label === 'Akun valid?')
    const branchEdges = result.draft.edges.filter((edge) => edge.sourceNodeId === decision?.id && edge.type === 'branch')

    expect(result.format).toBe('plain-text')
    expect(decision?.type).toBe('decision')
    expect(branchEdges.map((edge) => edge.label)).toEqual(['Ya', 'Tidak'])
    expect(result.draft.nodes.some((node) => node.label === '/login' && node.type === 'page')).toBe(true)
    expect(result.draft.nodes.some((node) => node.label === 'Masukkan email' && node.type === 'input')).toBe(true)
    expect(result.draft.nodes.some((node) => node.label === 'Lihat nilai' && node.type === 'action')).toBe(true)
    expect(result.draft.nodes.some((node) => node.type === 'process')).toBe(true)
  })

  it('classifies Smart Trash Bin nodes for system flow', () => {
    const result = parseInput(plainSystemFlowSmartTrash)
    const byLabel = new Map(result.draft.nodes.map((node) => [node.label, node.type]))

    expect(byLabel.get('Deteksi jarak tangan?')).toBe('decision')
    expect(byLabel.get('Sensor Ultrasonik')).toBe('input')
    expect(byLabel.get('Servo Terbuka')).toBe('action')
    expect(byLabel.get('Kirim Notifikasi Telegram')).toBe('action')
    expect(byLabel.get('Smart Trash Bin')).toBe('generic')
  })

  it('warns when a decision has only one branch', () => {
    const result = parseInput(plainFlowSingleBranch)

    expect(result.draft.diagnostics.some((item) => item.severity === 'warning' && item.message.includes('satu cabang'))).toBe(true)
  })

  it('does not classify a question mark without branch context as a decision', () => {
    const result = parseInput(plainFlowQuestionOnly)
    const node = result.draft.nodes[0]

    expect(node.type).not.toBe('decision')
    expect(result.draft.diagnostics.some((item) => item.category === 'ambiguity')).toBe(true)
  })

  it('reports empty arrow segments without dropping the valid chain', () => {
    const result = parseInput(plainArrowMissingTarget)

    expect(result.draft.nodes.map((node) => node.label)).toEqual(['Mulai', 'Selesai'])
    expect(result.draft.edges.filter((edge) => edge.type === 'sequence')).toHaveLength(1)
    expect(result.draft.diagnostics.some((item) => item.severity === 'warning' && item.category === 'syntax')).toBe(true)
  })

  it('keeps colon text as a label when the parent is not a decision', () => {
    const result = parseInput(plainColonOutsideDecision)

    expect(result.draft.nodes[0].label).toBe('Catatan: periksa login')
    expect(result.draft.edges.every((edge) => edge.label === undefined)).toBe(true)
  })
})

describe('Milestone 5 hierarchy, concept, dan network parser', () => {
  it('parses the Dimas outline fixture as inferred hierarchy', () => {
    const result = parseInput(plainHierarchyDimas)

    expect(result.format).toBe('plain-text')
    expect(result.draft.nodes).toHaveLength(10)
    expect(result.draft.edges).toHaveLength(9)
    expect(result.draft.edges.every((edge) => edge.type === 'hierarchy')).toBe(true)
    expect(result.draft.edges.every((edge) => edge.inferred && !edge.explicit)).toBe(true)
    expect(result.draft.diagnostics.some((item) => item.message.includes('hierarki/konsep'))).toBe(true)
  })

  it('parses the concept outline fixture without inventing relations', () => {
    const result = parseInput(plainConceptOutline)
    const root = result.draft.nodes.find((node) => node.label === 'Sistem Akar')

    expect(result.draft.nodes).toHaveLength(10)
    expect(result.draft.edges).toHaveLength(9)
    expect(result.draft.edges.every((edge) => edge.sourceNodeId === root?.id || edge.type === 'hierarchy')).toBe(true)
    expect(result.draft.edges.every((edge) => edge.inferred)).toBe(true)
  })

  it('classifies TKJ network devices and extracts IP/VLAN metadata', () => {
    const result = parseInput(plainNetworkTopologyTkj)
    const byLabel = new Map(result.draft.nodes.map((node) => [node.label, node]))

    expect(byLabel.get('ISP Modem')?.type).toBe('modem')
    expect(byLabel.get('ISP Modem')?.metadata.ip).toBe('192.168.1.1')
    expect(byLabel.get('Router MikroTik Utama')?.type).toBe('router')
    expect(byLabel.get('Switch Lab RPL')?.type).toBe('switch')
    expect(byLabel.get('Switch Lab RPL')?.metadata.vlan).toBe('10')
    expect(byLabel.get('Switch Lab TKJ')?.metadata.vlan).toBe('20')
    expect(byLabel.get('PC Siswa')?.type).toBe('pc')
    expect(byLabel.get('Server Lokal')?.type).toBe('server')
    expect(byLabel.get('Access Point Asrama')?.type).toBe('access-point')
  })

  it('distinguishes explicit network connections from inferred parent-child relations', () => {
    const result = parseInput(plainNetworkTopologyTkj)
    const explicitEdges = result.draft.edges.filter((edge) => edge.explicit)
    const inferredEdges = result.draft.edges.filter((edge) => edge.inferred)

    expect(result.draft.edges).toHaveLength(6)
    expect(result.draft.edges.every((edge) => edge.type === 'network')).toBe(true)
    expect(explicitEdges).toHaveLength(2)
    expect(explicitEdges.every((edge) => !edge.inferred)).toBe(true)
    expect(inferredEdges).toHaveLength(4)
    expect(inferredEdges.every((edge) => edge.inferenceReason?.includes('provisional'))).toBe(true)
  })

  it('does not invent port, subnet, gateway, or physical connections', () => {
    const result = parseInput(plainNetworkTopologyTkj)
    const metadataKeys = result.draft.nodes.flatMap((node) => Object.keys(node.metadata))

    expect(metadataKeys.every((key) => key === 'ip' || key === 'vlan')).toBe(true)
    expect(metadataKeys).not.toContain('port')
    expect(metadataKeys).not.toContain('subnet')
    expect(metadataKeys).not.toContain('gateway')
  })

  it('does not fabricate connections for ambiguous flat network input', () => {
    const result = parseInput(plainNetworkAmbiguous)

    expect(result.draft.nodes.map((node) => node.type)).toEqual(['router', 'switch', 'server'])
    expect(result.draft.edges).toHaveLength(0)
    expect(result.draft.diagnostics.some((item) => item.severity === 'warning' && item.message.includes('perangkat jaringan'))).toBe(true)
  })

  it('keeps non-network arrow chains as sequence edges', () => {
    const result = parseInput(plainArrowSequence)

    expect(result.draft.edges.every((edge) => edge.type === 'sequence')).toBe(true)
  })
})
