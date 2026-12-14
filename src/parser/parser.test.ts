import { describe, expect, it } from 'vitest'
import { detectInputFormat } from './detect'
import { normalizeInput } from './normalize'
import { parseInput } from './parse'
import { plainArrowSequence, plainHierarchy, structuredInvalid, structuredValid } from './fixtures'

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

  it('parses the plain hierarchy fixture conservatively', () => {
    const result = parseInput(plainHierarchy)
    expect(result.format).toBe('plain-text')
    expect(result.draft.edges.filter((edge) => edge.type === 'hierarchy' && edge.inferred)).toHaveLength(6)
    expect(result.draft.edges.every((edge) => edge.label === undefined)).toBe(true)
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

  it('warns about unlabeled decision branches without inventing Ya/Tidak', () => {
    const result = parseInput('Akun valid?\n  Dashboard\n  Pesan error')

    expect(result.draft.nodes.some((node) => node.label === 'Dashboard')).toBe(true)
    expect(result.draft.edges.every((edge) => edge.label === undefined)).toBe(true)
    expect(result.draft.diagnostics.some((item) => item.category === 'ambiguity')).toBe(true)
  })
})
