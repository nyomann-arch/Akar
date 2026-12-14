import type { ComponentType } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import {
  Antenna,
  Boxes,
  Box,
  CircleDot,
  Cpu,
  Diamond,
  FileText,
  HelpCircle,
  Monitor,
  MousePointerClick,
  Network,
  Radio,
  Router,
  Server,
  Waypoints,
  Workflow,
  LogIn,
  LogOut,
} from 'lucide-react'
import type { GraphNodeType } from '../../graph/types'
import { NODE_TYPE_LABELS, type AkarFlowNode } from './flow-elements'

type IconComponent = ComponentType<{ className?: string }>

const NODE_ICONS: Record<GraphNodeType, IconComponent> = {
  system: Boxes,
  root: Network,
  process: Workflow,
  decision: Diamond,
  input: LogIn,
  sensor: Radio,
  action: MousePointerClick,
  output: LogOut,
  page: FileText,
  device: Cpu,
  router: Router,
  switch: Waypoints,
  server: Server,
  modem: CircleDot,
  'access-point': Antenna,
  pc: Monitor,
  generic: Box,
}

function metadataEntries(node: AkarFlowNode['data']['node']): [string, string][] {
  return Object.entries(node.metadata ?? {}).slice(0, 3)
}

function NodeBadges({ node }: { node: AkarFlowNode['data']['node'] }) {
  const metadata = metadataEntries(node)
  if (metadata.length === 0 && !node.typeInferred) return null
  return (
    <span className="diagram-node__badges">
      {metadata.map(([key, value]) => (
        <span key={`${key}-${value}`} className="diagram-node__meta">
          {key}: {value}
        </span>
      ))}
      {node.typeInferred && <span className="diagram-node__inferred">Tipe disimpulkan</span>}
    </span>
  )
}

export function DiagramNode({ data }: NodeProps<AkarFlowNode>) {
  const { node } = data
  const Icon = NODE_ICONS[node.nodeType] ?? HelpCircle
  const typeLabel = NODE_TYPE_LABELS[node.nodeType]
  const className = `diagram-node diagram-node--${node.nodeType}${node.typeInferred ? ' diagram-node--type-inferred' : ''}`
  const ariaLabel = `${typeLabel}: ${node.label}`

  if (node.nodeType === 'decision') {
    return (
      <div className={className} aria-label={ariaLabel}>
        <Handle type="target" position={Position.Top} isConnectable={false} className="diagram-node__handle" />
        <Handle type="source" position={Position.Bottom} isConnectable={false} className="diagram-node__handle" />
        <svg className="diagram-node__decision-shape" viewBox="0 0 220 132" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="110,4 216,66 110,128 4,66" />
        </svg>
        <div className="diagram-node__decision-content">
          <Icon className="diagram-node__decision-icon" aria-hidden="true" />
          <span className="diagram-node__decision-label">{node.label}</span>
          <NodeBadges node={node} />
        </div>
      </div>
    )
  }

  return (
    <div className={className} aria-label={ariaLabel}>
      <Handle type="target" position={Position.Top} isConnectable={false} className="diagram-node__handle" />
      <Handle type="source" position={Position.Bottom} isConnectable={false} className="diagram-node__handle" />
      <span className="diagram-node__icon" aria-hidden="true">
        <Icon />
      </span>
      <span className="diagram-node__body">
        <span className="diagram-node__label">{node.label}</span>
        <NodeBadges node={node} />
      </span>
    </div>
  )
}
