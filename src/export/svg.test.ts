import { describe, expect, it } from 'vitest'
import { createGraphDocument } from '../graph/document'
import { graphFromParseResult } from '../graph/from-draft'
import { parseInput } from '../parser/parse'
import { plainFlowRafi, plainHierarchyDimas, plainNetworkTopologyTkj, plainSystemFlowSmartTrash } from '../parser/fixtures'
import { buildDiagramSvg } from './svg'
import { mixHex, resolvePalette } from './palette'
import type { DiagramTheme } from '../theme'

function graphFromPlain(text: string) {
  return graphFromParseResult(parseInput(text))
}

describe('buildDiagramSvg', () => {
  it('menghasilkan SVG valid dengan node, edge, dan label', () => {
    const graph = graphFromPlain(plainFlowRafi)
    const { svg, width, height, filename } = buildDiagramSvg(graph, 'akar')

    expect(svg.startsWith('<svg')).toBe(true)
    expect(svg.endsWith('</svg>')).toBe(true)
    expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"')
    expect(svg).toContain('viewBox=')
    expect(Number.isFinite(width)).toBe(true)
    expect(Number.isFinite(height)).toBe(true)
    expect(width).toBeGreaterThan(0)
    expect(height).toBeGreaterThan(0)
    expect(filename).toMatch(/^akar-flow-\d{4}-\d{2}-\d{2}\.svg$/)

    // Label node di-wrap per baris; pastikan kata pertama tiap node muncul
    // dan konten teks ter-escape dengan benar.
    for (const node of graph.nodes.slice(0, 5)) {
      const firstWord = node.label.split(/\s+/)[0].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      expect(svg).toContain(firstWord)
    }
    expect(svg).toContain('<text')
    expect(svg).toContain('<marker')
    expect(svg).toContain('marker-end=')
  })

  it('mendukung diagram hierarchy dan network topology', () => {
    for (const [text, typePattern] of [
      [plainHierarchyDimas, 'akar-hierarchy-'],
      [plainNetworkTopologyTkj, 'akar-network-topology-'],
    ] as const) {
      const graph = graphFromPlain(text)
      const { svg, filename } = buildDiagramSvg(graph, 'akar')
      expect(svg).toContain('</svg>')
      expect(filename.startsWith(typePattern)).toBe(true)
    }
  })

  it('mencakup tiga skenario utama dari input sampai export SVG', () => {
    const scenarios = [
      { text: plainFlowRafi, diagramType: 'flow', filenamePrefix: 'akar-flow-' },
      { text: plainNetworkTopologyTkj, diagramType: 'network-topology', filenamePrefix: 'akar-network-topology-' },
      { text: plainSystemFlowSmartTrash, diagramType: 'system-flow', filenamePrefix: 'akar-system-flow-' },
    ] as const

    for (const scenario of scenarios) {
      const result = parseInput(scenario.text)
      expect(result.diagram.diagramType).toBe(scenario.diagramType)
      const graph = graphFromParseResult(result)
      const { svg, width, height, filename } = buildDiagramSvg(graph, 'akar')

      expect(graph.nodes.length).toBeGreaterThan(0)
      expect(graph.edges.length).toBeGreaterThan(0)
      expect(svg).toContain('</svg>')
      expect(svg).toContain('<text')
      expect(filename.startsWith(scenario.filenamePrefix)).toBe(true)
      expect(width).toBeGreaterThan(0)
      expect(height).toBeGreaterThan(0)
    }
  })

  it('menerapkan palet tema yang berbeda', () => {
    const graph = graphFromPlain(plainFlowRafi)
    const akar = buildDiagramSvg(graph, 'akar').svg
    const hutan = buildDiagramSvg(graph, 'hutan').svg
    const monokrom = buildDiagramSvg(graph, 'monokrom').svg
    expect(akar).not.toBe(hutan)
    expect(hutan).not.toBe(monokrom)
  })

  it('menangani graph kosong tanpa error', () => {
    const empty = createGraphDocument({ diagramType: 'flow', nodes: [], sourceInfo: {} })
    const { svg, width, height } = buildDiagramSvg(empty, 'akar')
    expect(svg).toContain('</svg>')
    expect(width).toBeGreaterThan(0)
    expect(height).toBeGreaterThan(0)
  })

  it('meng-escape karakter XML pada label', () => {
    const graph = graphFromParseResult(parseInput('Router & <Switch>\n  └─ PC'))
    const { svg } = buildDiagramSvg(graph, 'akar')
    expect(svg).not.toContain('<Switch>')
    expect(svg).toContain('&amp;')
    expect(svg).toContain('&lt;')
  })
})

describe('palette', () => {
  it('resolvePalette mengembalikan aksen untuk semua jenis node', () => {
    for (const theme of ['akar', 'hutan', 'senja', 'monokrom'] as DiagramTheme[]) {
      const palette = resolvePalette(theme)
      expect(Object.keys(palette.nodeAccents)).toHaveLength(17)
      for (const accent of Object.values(palette.nodeAccents)) {
        expect(accent).toMatch(/^#[0-9A-Fa-f]{6}$/)
      }
    }
  })

  it('mixHex mencampur warna seperti color-mix srgb', () => {
    expect(mixHex('#000000', '#FFFFFF', 0.5)).toBe('#808080')
    expect(mixHex('#FF0000', '#0000FF', 0.25)).toBe('#4000BF')
  })
})
