import type { DiagramTheme } from '../theme'
import type { GraphNodeType } from '../graph/types'

type ThemeVars = {
  nodeSystem: string
  nodeProcess: string
  nodeDecision: string
  nodeInput: string
  nodeAction: string
  nodePage: string
  nodeDevice: string
  nodeData: string
  nodeGeneric: string
  edgeExplicit: string
  edgeInferred: string
  atmosphereStart: string
  atmosphereEnd: string
  canvasDot: string
}

// Nilai mengikuti tokens.css dan diagram-themes.css agar hasil export
// konsisten dengan yang terlihat di canvas.
const THEME_VARS: Record<DiagramTheme, ThemeVars> = {
  akar: {
    nodeSystem: '#191C1D',
    nodeProcess: '#2D6953',
    nodeDecision: '#92400E',
    nodeInput: '#00524B',
    nodeAction: '#2D6953',
    nodePage: '#BE123C',
    nodeDevice: '#495057',
    nodeData: '#00524B',
    nodeGeneric: '#6C757D',
    edgeExplicit: '#94A39D',
    edgeInferred: '#7C8B86',
    atmosphereStart: '#141A18',
    atmosphereEnd: '#1F2624',
    canvasDot: '#2D3834',
  },
  hutan: {
    nodeSystem: '#1F2937',
    nodeProcess: '#16A34A',
    nodeDecision: '#A16207',
    nodeInput: '#0F766E',
    nodeAction: '#15803D',
    nodePage: '#0E7490',
    nodeDevice: '#166534',
    nodeData: '#6D28D9',
    nodeGeneric: '#57534E',
    edgeExplicit: '#8FB8A8',
    edgeInferred: '#A3A380',
    atmosphereStart: '#0F1D17',
    atmosphereEnd: '#173026',
    canvasDot: '#254638',
  },
  senja: {
    nodeSystem: '#44403C',
    nodeProcess: '#B45309',
    nodeDecision: '#C2410C',
    nodeInput: '#0F766E',
    nodeAction: '#15803D',
    nodePage: '#9A3412',
    nodeDevice: '#9A3412',
    nodeData: '#7E22CE',
    nodeGeneric: '#57534E',
    edgeExplicit: '#C9A0A8',
    edgeInferred: '#C9B8A3',
    atmosphereStart: '#1D1518',
    atmosphereEnd: '#2B1C22',
    canvasDot: '#442C33',
  },
  monokrom: {
    nodeSystem: '#334155',
    nodeProcess: '#475569',
    nodeDecision: '#92400E',
    nodeInput: '#475569',
    nodeAction: '#334155',
    nodePage: '#1E293B',
    nodeDevice: '#334155',
    nodeData: '#334155',
    nodeGeneric: '#6C757D',
    edgeExplicit: '#9AA1A6',
    edgeInferred: '#8B939B',
    atmosphereStart: '#18191B',
    atmosphereEnd: '#24272B',
    canvasDot: '#33363B',
  },
}

export type ExportPalette = {
  surface: string
  surfaceAlt: string
  textPrimary: string
  textSecondary: string
  border: string
  warning: string
  warningBg: string
  warningBorder: string
  edgeExplicit: string
  edgeInferred: string
  atmosphereStart: string
  atmosphereEnd: string
  canvasDot: string
  nodeAccents: Record<GraphNodeType, string>
}

const NODE_ACCENT_KEY: Record<GraphNodeType, keyof ThemeVars> = {
  system: 'nodeSystem',
  root: 'nodeSystem',
  process: 'nodeProcess',
  decision: 'nodeDecision',
  input: 'nodeInput',
  sensor: 'nodeInput',
  action: 'nodeAction',
  output: 'nodeAction',
  page: 'nodePage',
  device: 'nodeDevice',
  router: 'nodeDevice',
  switch: 'nodeDevice',
  server: 'nodeData',
  modem: 'nodeDevice',
  'access-point': 'nodeDevice',
  pc: 'nodeInput',
  generic: 'nodeGeneric',
}

export function resolvePalette(theme: DiagramTheme): ExportPalette {
  const vars = THEME_VARS[theme]
  const nodeAccents = {} as Record<GraphNodeType, string>
  for (const nodeType of Object.keys(NODE_ACCENT_KEY) as GraphNodeType[]) {
    nodeAccents[nodeType] = vars[NODE_ACCENT_KEY[nodeType]]
  }
  return {
    surface: '#FFFFFF',
    surfaceAlt: '#F3F4F5',
    textPrimary: '#191C1D',
    textSecondary: '#495057',
    border: '#D8DCDF',
    warning: '#92400E',
    warningBg: '#FEF3C7',
    warningBorder: '#D97706',
    edgeExplicit: vars.edgeExplicit,
    edgeInferred: vars.edgeInferred,
    atmosphereStart: vars.atmosphereStart,
    atmosphereEnd: vars.atmosphereEnd,
    canvasDot: vars.canvasDot,
    nodeAccents,
  }
}

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '')
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16),
  ]
}

// Setara color-mix(in srgb, a weight%, b) untuk warna hex.
export function mixHex(a: string, b: string, weightA: number): string {
  const [ar, ag, ab] = hexToRgb(a)
  const [br, bg, bb] = hexToRgb(b)
  const w = weightA
  const to = (x: number, y: number) => Math.round(x * w + y * (1 - w))
  const channel = (x: number) => x.toString(16).padStart(2, '0').toUpperCase()
  return `#${channel(to(ar, br))}${channel(to(ag, bg))}${channel(to(ab, bb))}`
}
