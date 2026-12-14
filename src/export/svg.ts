import { getSmoothStepPath, Position } from '@xyflow/react'
import type { GraphDocument, GraphEdge, GraphNode, GraphRelationType } from '../graph/types'
import { estimateNodeSize, layoutGraphDocument, uniqueGraphNodes, validGraphEdges, type LayoutBox } from '../layout/layout'
import { RELATION_TYPE_LABELS } from '../components/canvas/flow-elements'
import type { DiagramTheme } from '../theme'
import { NODE_ICON_NODES, type SvgIconNode } from './icons'
import { mixHex, resolvePalette, type ExportPalette } from './palette'

export type TextMeasurer = (text: string, font: string) => number

export type DiagramSvg = {
  svg: string
  width: number
  height: number
  filename: string
}

const EXPORT_PADDING = 48
const FONT_STACK = "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
const FONT_LABEL = `600 14px ${FONT_STACK}`
const FONT_BADGE = `500 12px ${FONT_STACK}`
const FONT_EDGE_KIND = `700 12px ${FONT_STACK}`
const FONT_EDGE_TEXT = `600 12px ${FONT_STACK}`

const LABEL_LINE_HEIGHT = 19
const LABEL_BASELINE = 14
const BADGE_HEIGHT = 20
const MAX_LABEL_LINES = 5
const MAX_DECISION_LINES = 3
const MAX_BADGE_ROWS = 2

let sharedContext: CanvasRenderingContext2D | null | undefined

function estimateWidth(text: string, font: string): number {
  const sizeMatch = /([\d.]+)px/.exec(font)
  const size = sizeMatch ? Number(sizeMatch[1]) : 14
  let units = 0
  for (const char of text) {
    units += char === ' ' ? 0.28 : /[ilI.,;:'’|!]/.test(char) ? 0.32 : /[mwMW@#%&]/.test(char) ? 0.85 : /[A-Z0-9]/.test(char) ? 0.68 : 0.55
  }
  return units * size
}

function browserMeasurer(): TextMeasurer {
  if (sharedContext === undefined) {
    sharedContext = null
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas')
      sharedContext = canvas.getContext('2d')
    }
  }
  return (text, font) => {
    if (sharedContext) {
      sharedContext.font = font
      return sharedContext.measureText(text).width
    }
    return estimateWidth(text, font)
  }
}

export function createTextMeasurer(): TextMeasurer {
  return browserMeasurer()
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function fontSizeOf(font: string): number {
  const match = /([\d.]+)px/.exec(font)
  return match ? Number(match[1]) : 14
}

function wrapText(text: string, maxWidth: number, font: string, measure: TextMeasurer): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  if (words.length === 0) return ['']
  const lines: string[] = []
  let current = ''

  const pushWord = (word: string) => {
    if (current && measure(`${current} ${word}`, font) <= maxWidth) {
      current = `${current} ${word}`
      return
    }
    if (current) {
      lines.push(current)
      current = ''
    }
    if (measure(word, font) <= maxWidth) {
      current = word
      return
    }
    // Kata terlalu panjang: potong per karakter.
    let chunk = ''
    for (const char of word) {
      if (chunk && measure(chunk + char, font) > maxWidth) {
        lines.push(chunk)
        chunk = char
      } else {
        chunk += char
      }
    }
    current = chunk
  }

  for (const word of words) pushWord(word)
  if (current) lines.push(current)
  return lines
}

function clampLines(lines: string[], maxLines: number, font: string, measure: TextMeasurer, maxWidth: number): string[] {
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  let trimmed = `${kept[maxLines - 1].trimEnd()}…`
  while (trimmed.length > 1 && measure(trimmed, font) > maxWidth) {
    trimmed = `${trimmed.slice(0, -2)}…`
  }
  kept[maxLines - 1] = trimmed
  return kept
}

function textAttrs(font: string, fill: string, weight?: number, letterSpacing?: number, anchor?: string): string {
  const parts = [
    `font-family="${FONT_STACK}"`,
    `font-size="${fontSizeOf(font)}"`,
    `fill="${fill}"`,
  ]
  if (weight !== undefined) parts.push(`font-weight="${weight}"`)
  if (letterSpacing !== undefined) parts.push(`letter-spacing="${letterSpacing}"`)
  if (anchor) parts.push(`text-anchor="${anchor}"`)
  return parts.join(' ')
}

function iconMarkup(nodes: SvgIconNode[], color: string): string {
  const shapes = nodes
    .map(([tag, attrs]) => {
      const attrString = Object.entries(attrs)
        .filter(([key]) => key !== 'key')
        .map(([key, value]) => ` ${key}="${escapeXml(String(value))}"`)
        .join('')
      return `<${tag}${attrString}/>`
    })
    .join('')
  return `<g fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes}</g>`
}

type Box = LayoutBox

function nodeBox(layout: ReturnType<typeof layoutGraphDocument>, node: GraphNode): Box {
  const box = layout.boxes.get(node.id)
  if (box) return box
  const size = estimateNodeSize(node)
  return { id: node.id, x: 0, y: 0, ...size }
}

function pillWidth(text: string, font: string, measure: TextMeasurer): number {
  return measure(text, font) + 16
}

function packBadges(
  labels: { text: string; kind: 'meta' | 'inferred' }[],
  maxWidth: number,
  measure: TextMeasurer,
): { text: string; kind: 'meta' | 'inferred' }[][] {
  const rows: { text: string; kind: 'meta' | 'inferred' }[][] = []
  let row: { text: string; kind: 'meta' | 'inferred' }[] = []
  let rowWidth = 0
  for (const item of labels) {
    if (rows.length >= MAX_BADGE_ROWS) break
    const width = pillWidth(item.text, FONT_BADGE, measure)
    const gap = row.length > 0 ? 4 : 0
    if (row.length > 0 && rowWidth + gap + width > maxWidth) {
      rows.push(row)
      row = []
      rowWidth = 0
    }
    row.push(item)
    rowWidth += (row.length > 1 ? 4 : 0) + width
  }
  if (row.length > 0 && rows.length < MAX_BADGE_ROWS) rows.push(row)
  return rows.slice(0, MAX_BADGE_ROWS)
}

function badgeFill(kind: 'meta' | 'inferred', palette: ExportPalette): { fill: string; stroke: string; color: string } {
  if (kind === 'inferred') {
    return {
      fill: mixHex(palette.warning, palette.surface, 0.1),
      stroke: mixHex(palette.warning, palette.border, 0.45),
      color: palette.warning,
    }
  }
  return { fill: palette.surfaceAlt, stroke: palette.border, color: palette.textSecondary }
}

function renderBadgeRows(
  rows: { text: string; kind: 'meta' | 'inferred' }[][],
  originX: number,
  originY: number,
  align: 'start' | 'center',
  maxWidth: number,
  palette: ExportPalette,
  measure: TextMeasurer,
): string {
  const parts: string[] = []
  rows.forEach((row, rowIndex) => {
    const widths = row.map((item) => pillWidth(item.text, FONT_BADGE, measure))
    const rowWidth = widths.reduce((total, width) => total + width, 0) + (row.length - 1) * 4
    let cursor = align === 'center' ? originX + (maxWidth - rowWidth) / 2 : originX
    const y = originY + rowIndex * (BADGE_HEIGHT + 4)
    row.forEach((item, index) => {
      const width = widths[index]
      const colors = badgeFill(item.kind, palette)
      parts.push(
        `<rect x="${round(cursor)}" y="${round(y)}" width="${round(width)}" height="${BADGE_HEIGHT}" rx="10" fill="${colors.fill}" stroke="${colors.stroke}" stroke-width="1"/>`,
        `<text ${textAttrs(FONT_BADGE, colors.color, 500)} x="${round(cursor + width / 2)}" y="${round(y + 14)}" text-anchor="middle">${escapeXml(item.text)}</text>`,
      )
      cursor += width + 4
    })
  })
  return parts.join('')
}

function renderStandardNode(
  node: GraphNode,
  box: Box,
  clipId: string,
  palette: ExportPalette,
  measure: TextMeasurer,
): string {
  const accent = palette.nodeAccents[node.nodeType] ?? palette.nodeAccents.generic
  const borderColor = mixHex(accent, palette.border, 0.45)
  const { x, y, width: w, height: h } = box

  const bodyX = x + 60
  const bodyWidth = Math.max(40, w - 72)
  const labelLines = clampLines(
    wrapText(node.label.trim() || 'Tanpa label', bodyWidth, FONT_LABEL, measure),
    MAX_LABEL_LINES,
    FONT_LABEL,
    measure,
    bodyWidth,
  )

  const badges: { text: string; kind: 'meta' | 'inferred' }[] = []
  for (const [key, value] of Object.entries(node.metadata ?? {}).slice(0, 3)) {
    badges.push({ text: `${key}: ${value}`, kind: 'meta' })
  }
  if (node.typeInferred) badges.push({ text: 'Tipe disimpulkan', kind: 'inferred' })
  const badgeRows = badges.length > 0 ? packBadges(badges, bodyWidth, measure) : []

  const contentHeight = labelLines.length * LABEL_LINE_HEIGHT + (badgeRows.length > 0 ? 4 + badgeRows.length * (BADGE_HEIGHT + 4) - 4 : 0)
  const blockTop = y + (h - contentHeight) / 2

  const iconX = x + 12
  const iconY = y + (h - 36) / 2
  const iconScale = 19 / 24
  const iconNodes = NODE_ICON_NODES[node.nodeType] ?? NODE_ICON_NODES.generic

  const labelMarkup = labelLines
    .map((line, index) => {
      const baseline = blockTop + LABEL_BASELINE + index * LABEL_LINE_HEIGHT
      return `<text ${textAttrs(FONT_LABEL, palette.textPrimary, 600)} x="${round(bodyX)}" y="${round(baseline)}">${escapeXml(line)}</text>`
    })
    .join('')

  const badgeTop = blockTop + labelLines.length * LABEL_LINE_HEIGHT + 4
  const badgeMarkup = badgeRows.length > 0
    ? renderBadgeRows(badgeRows, bodyX, badgeTop, 'start', bodyWidth, palette, measure)
    : ''

  return [
    `<clipPath id="${clipId}"><rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="12"/></clipPath>`,
    `<g filter="url(#akar-node-shadow)">`,
    `<g clip-path="url(#${clipId})">`,
    `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" fill="${palette.surface}"/>`,
    `<rect x="${round(x)}" y="${round(y)}" width="4" height="${round(h)}" fill="${accent}"/>`,
    `</g>`,
    `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="12" fill="none" stroke="${borderColor}" stroke-width="1"/>`,
    `<rect x="${round(iconX)}" y="${round(iconY)}" width="36" height="36" rx="8" fill="${mixHex(accent, palette.surface, 0.13)}"/>`,
    `<g transform="translate(${round(iconX + 8.5)} ${round(iconY + 8.5)}) scale(${iconScale})">${iconMarkup(iconNodes, accent)}</g>`,
    labelMarkup,
    badgeMarkup,
    `</g>`,
  ].join('')
}

function renderDecisionNode(
  node: GraphNode,
  box: Box,
  palette: ExportPalette,
  measure: TextMeasurer,
): string {
  const accent = palette.nodeAccents.decision
  const { x, y, width: w, height: h } = box
  const cx = x + w / 2
  const contentWidth = Math.max(40, w - 84)

  const labelLines = clampLines(
    wrapText(node.label.trim() || 'Tanpa label', contentWidth, FONT_LABEL, measure),
    MAX_DECISION_LINES,
    FONT_LABEL,
    measure,
    contentWidth,
  )

  const badges: { text: string; kind: 'meta' | 'inferred' }[] = []
  for (const [key, value] of Object.entries(node.metadata ?? {}).slice(0, 3)) {
    badges.push({ text: `${key}: ${value}`, kind: 'meta' })
  }
  if (node.typeInferred) badges.push({ text: 'Tipe disimpulkan', kind: 'inferred' })
  const badgeRows = badges.length > 0 ? packBadges(badges, contentWidth, measure) : []

  const iconSize = 18
  const iconMarkupSvg = iconMarkup(NODE_ICON_NODES.decision, accent)
  const contentHeight =
    iconSize +
    4 +
    labelLines.length * LABEL_LINE_HEIGHT +
    (badgeRows.length > 0 ? 4 + badgeRows.length * (BADGE_HEIGHT + 4) - 4 : 0)
  const blockTop = y + (h - contentHeight) / 2

  const points = [
    `${round(cx)},${round(y + h * 0.03)}`,
    `${round(x + w * 0.982)},${round(y + h * 0.5)}`,
    `${round(cx)},${round(y + h * 0.97)}`,
    `${round(x + w * 0.018)},${round(y + h * 0.5)}`,
  ].join(' ')

  const labelTop = blockTop + iconSize + 4
  const labelMarkup = labelLines
    .map((line, index) => {
      const baseline = labelTop + LABEL_BASELINE + index * LABEL_LINE_HEIGHT
      return `<text ${textAttrs(FONT_LABEL, palette.textPrimary, 600, undefined, 'middle')} x="${round(cx)}" y="${round(baseline)}">${escapeXml(line)}</text>`
    })
    .join('')

  const badgeTop = labelTop + labelLines.length * LABEL_LINE_HEIGHT + 4
  const badgeMarkup = badgeRows.length > 0
    ? renderBadgeRows(badgeRows, x + 42, badgeTop, 'center', contentWidth, palette, measure)
    : ''

  return [
    `<g filter="url(#akar-node-shadow)">`,
    `<polygon points="${points}" fill="${mixHex(accent, palette.surface, 0.16)}" stroke="${accent}" stroke-width="2" stroke-linejoin="round"/>`,
    `<g transform="translate(${round(cx - iconSize / 2)} ${round(blockTop)}) scale(${iconSize / 24})">${iconMarkupSvg}</g>`,
    labelMarkup,
    badgeMarkup,
    `</g>`,
  ].join('')
}

function shouldShowEdgeLabel(edge: GraphEdge): boolean {
  const relationType: GraphRelationType | undefined = edge.relationType
  return Boolean(
    edge.label ||
      (edge.inferred && relationType !== 'contains') ||
      (!edge.inferred && relationType !== undefined && relationType !== 'sequence' && relationType !== 'contains'),
  )
}

function renderEdgeLabel(
  edge: GraphEdge,
  x: number,
  y: number,
  palette: ExportPalette,
  measure: TextMeasurer,
): string {
  const relationLabel = RELATION_TYPE_LABELS[edge.relationType] ?? 'Relasi'
  const kindText = `${relationLabel}${edge.inferred ? ' · inferred' : ''}`.toUpperCase()
  const kindWidth = measure(kindText, FONT_EDGE_KIND) + kindText.length * 0.6
  const textLines = edge.label
    ? wrapText(edge.label, 214, FONT_EDGE_TEXT, measure).slice(0, 2)
    : []
  const textWidth = textLines.reduce((max, line) => Math.max(max, measure(line, FONT_EDGE_TEXT)), 0)

  const boxWidth = Math.min(230, Math.max(kindWidth, textWidth) + 16)
  const kindHeight = 15
  const textHeight = textLines.length > 0 ? textLines.length * 15 + 2 : 0
  const boxHeight = 8 + kindHeight + textHeight
  const left = x - boxWidth / 2
  const top = y - boxHeight / 2

  const parts = [
    `<rect x="${round(left)}" y="${round(top)}" width="${round(boxWidth)}" height="${round(boxHeight)}" rx="8" fill="${palette.surface}" stroke="${palette.border}" stroke-width="1"/>`,
    `<text ${textAttrs(FONT_EDGE_KIND, edge.inferred ? palette.warning : palette.textSecondary, 700, 0.6, 'middle')} x="${round(x)}" y="${round(top + 4 + 11)}">${escapeXml(kindText)}</text>`,
  ]
  textLines.forEach((line, index) => {
    parts.push(
      `<text ${textAttrs(FONT_EDGE_TEXT, palette.textPrimary, 600, undefined, 'middle')} x="${round(x)}" y="${round(top + 4 + kindHeight + 2 + 12 + index * 15)}">${escapeXml(line)}</text>`,
    )
  })
  return parts.join('')
}

function renderEdge(
  edge: GraphEdge,
  sourceBox: Box,
  targetBox: Box,
  palette: ExportPalette,
  measure: TextMeasurer,
): string {
  const sourceX = sourceBox.x + sourceBox.width / 2
  const sourceY = sourceBox.y + sourceBox.height
  const targetX = targetBox.x + targetBox.width / 2
  const targetY = targetBox.y

  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition: Position.Bottom,
    targetX,
    targetY,
    targetPosition: Position.Top,
    borderRadius: 14,
    offset: 30,
  })

  const stroke = edge.inferred ? palette.edgeInferred : palette.edgeExplicit
  const markerId = edge.inferred ? 'akar-marker-inferred' : 'akar-marker-explicit'
  const parts = [
    `<path d="${path}" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${edge.inferred ? ' stroke-dasharray="7 5"' : ''} marker-end="url(#${markerId})"/>`,
  ]
  if (shouldShowEdgeLabel(edge)) {
    parts.push(renderEdgeLabel(edge, labelX, labelY, palette, measure))
  }
  return parts.join('')
}

function renderDefs(palette: ExportPalette): string {
  const arrow = (id: string, color: string) =>
    `<marker id="${id}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M 1 1 L 9 5 L 1 9 z" fill="${color}"/></marker>`
  return [
    `<defs>`,
    `<linearGradient id="akar-bg" x1="0" y1="0" x2="0.6" y2="1">`,
    `<stop offset="0" stop-color="${palette.atmosphereStart}"/>`,
    `<stop offset="1" stop-color="${palette.atmosphereEnd}"/>`,
    `</linearGradient>`,
    `<pattern id="akar-dots" width="24" height="24" patternUnits="userSpaceOnUse">`,
    `<circle cx="1.4" cy="1.4" r="1.4" fill="${palette.border}"/>`,
    `</pattern>`,
    arrow('akar-marker-explicit', palette.edgeExplicit),
    arrow('akar-marker-inferred', palette.edgeInferred),
    `<filter id="akar-node-shadow" x="-30%" y="-30%" width="160%" height="160%">`,
    `<feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#19263B" flood-opacity="0.08"/>`,
    `</filter>`,
    `</defs>`,
  ].join('')
}

function filenameFor(graph: GraphDocument): string {
  const date = new Date().toISOString().slice(0, 10)
  return `akar-${graph.diagramType}-${date}`
}

export function buildDiagramSvg(
  graph: GraphDocument,
  theme: DiagramTheme,
  measure: TextMeasurer = createTextMeasurer(),
): DiagramSvg {
  const palette = resolvePalette(theme)
  const layout = layoutGraphDocument(graph)
  const nodes = uniqueGraphNodes(graph)
  const boxes = new Map(nodes.map((node) => [node.id, nodeBox(layout, node)]))

  const seenEdgeIds = new Set<string>()
  const edges = validGraphEdges(graph, nodes).filter((edge) => {
    if (seenEdgeIds.has(edge.id)) return false
    seenEdgeIds.add(edge.id)
    return true
  })

  let minX = Number.POSITIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY
  for (const box of boxes.values()) {
    minX = Math.min(minX, box.x)
    minY = Math.min(minY, box.y)
    maxX = Math.max(maxX, box.x + box.width)
    maxY = Math.max(maxY, box.y + box.height)
  }
  if (!Number.isFinite(minX)) {
    minX = 0
    minY = 0
    maxX = 1
    maxY = 1
  }

  const viewX = minX - EXPORT_PADDING
  const viewY = minY - EXPORT_PADDING
  const viewWidth = maxX - minX + EXPORT_PADDING * 2
  const viewHeight = maxY - minY + EXPORT_PADDING * 2

  const edgeMarkup = edges
    .map((edge) => {
      const source = boxes.get(edge.source)
      const target = boxes.get(edge.target)
      if (!source || !target) return ''
      return renderEdge(edge, source, target, palette, measure)
    })
    .join('')

  const nodeMarkup = nodes
    .map((node, index) => {
      const box = boxes.get(node.id)
      if (!box) return ''
      return node.nodeType === 'decision'
        ? renderDecisionNode(node, box, palette, measure)
        : renderStandardNode(node, box, `akar-clip-${index}`, palette, measure)
    })
    .join('')

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${round(viewWidth)}" height="${round(viewHeight)}" viewBox="${round(viewX)} ${round(viewY)} ${round(viewWidth)} ${round(viewHeight)}">`,
    renderDefs(palette),
    `<rect x="${round(viewX)}" y="${round(viewY)}" width="${round(viewWidth)}" height="${round(viewHeight)}" fill="url(#akar-bg)"/>`,
    `<rect x="${round(viewX)}" y="${round(viewY)}" width="${round(viewWidth)}" height="${round(viewHeight)}" fill="url(#akar-dots)"/>`,
    `<g>`,
    edgeMarkup,
    `</g>`,
    `<g>`,
    nodeMarkup,
    `</g>`,
    `</svg>`,
  ].join('')

  return {
    svg,
    width: viewWidth,
    height: viewHeight,
    filename: `${filenameFor(graph)}.svg`,
  }
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}
