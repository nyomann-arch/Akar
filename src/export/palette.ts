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
}

// Nilai mengikuti tokens.css dan diagram-themes.css agar hasil export
// konsisten dengan yang terlihat di canvas.
const THEME_VARS: Record<DiagramTheme, ThemeVars> = {
  akar: {
    nodeSystem: '#64748B',
    nodeProcess: '#3B82F6',
    nodeDecision: '#D69E2E',
    nodeInput: '#0D9488',
    nodeAction: '#16A34A',
    nodePage: '#6366F1',
    nodeDevice: '#0F766E',
    nodeData: '#8B5CF6',
    nodeGeneric: '#64748B',
    edgeExplicit: '#64748B',
    edgeInferred: '#94A3B8',
    atmosphereStart: '#F8FAFE',
    atmosphereEnd: '#EEF3FB',
  },
  hutan: {
    nodeSystem: '#4D7C0F',
    nodeProcess: '#16A34A',
    nodeDecision: '#A16207',
    nodeInput: '#0F766E',
    nodeAction: '#15803D',
    nodePage: '#0E7490',
    nodeDevice: '#166534',
    nodeData: '#6D28D9',
    nodeGeneric: '#57534E',
    edgeExplicit: '#3F6212',
    edgeInferred: '#A3A380',
    atmosphereStart: '#F3F8F0',
    atmosphereEnd: '#E4EFE1',
  },
  senja: {
    nodeSystem: '#78716C',
    nodeProcess: '#B45309',
    nodeDecision: '#C2410C',
    nodeInput: '#0F766E',
    nodeAction: '#15803D',
    nodePage: '#9A3412',
    nodeDevice: '#9A3412',
    nodeData: '#7E22CE',
    nodeGeneric: '#57534E',
    edgeExplicit: '#92400E',
    edgeInferred: '#C9B8A3',
    atmosphereStart: '#FBF6EF',
    atmosphereEnd: '#F4E9DC',
  },
  monokrom: {
    nodeSystem: '#475569',
    nodeProcess: '#334155',
    nodeDecision: '#92400E',
    nodeInput: '#475569',
    nodeAction: '#334155',
    nodePage: '#1E293B',
    nodeDevice: '#334155',
    nodeData: '#334155',
    nodeGeneric: '#64748B',
    edgeExplicit: '#475569',
    edgeInferred: '#94A3B8',
    atmosphereStart: '#F8FAFC',
    atmosphereEnd: '#EDF1F5',
  },
}

export type ExportPalette = {
  surface: string
  surfaceAlt: string
  textPrimary: string
  textSecondary: string
  border: string
  warning: string
  edgeExplicit: string
  edgeInferred: string
  atmosphereStart: string
  atmosphereEnd: string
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
    surfaceAlt: '#EDF2FA',
    textPrimary: '#19263B',
    textSecondary: '#596A82',
    border: '#DCE4F0',
    warning: '#B7791F',
    edgeExplicit: vars.edgeExplicit,
    edgeInferred: vars.edgeInferred,
    atmosphereStart: vars.atmosphereStart,
    atmosphereEnd: vars.atmosphereEnd,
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
