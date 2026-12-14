import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, type EdgeProps } from '@xyflow/react'
import type { AkarFlowEdge } from './flow-elements'

export function AkarEdge(props: EdgeProps<AkarFlowEdge>) {
  const {
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    markerStart,
    markerEnd,
    style,
    data,
    interactionWidth,
  } = props

  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 14,
    offset: 30,
  })

  const relationLabel = data?.relationLabel ?? 'Relasi'
  const relationType = data?.relationType
  const label = data?.label
  const inferred = data?.inferred ?? false
  const showLabel = Boolean(
    label ||
      (inferred && relationType !== 'contains') ||
      (!inferred && relationType !== undefined && relationType !== 'sequence' && relationType !== 'contains'),
  )

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerStart={markerStart}
        markerEnd={markerEnd}
        style={style}
        interactionWidth={interactionWidth ?? 24}
      />
      {showLabel && (
        <EdgeLabelRenderer>
          <div
            className={`diagram-edge-label${inferred ? ' diagram-edge-label--inferred' : ''}`}
            style={{
              position: 'absolute',
              pointerEvents: 'none',
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
          >
            <span className="diagram-edge-label__kind">
              {relationLabel}
              {inferred ? ' · inferred' : ''}
            </span>
            {label ? <span className="diagram-edge-label__text">{label}</span> : null}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  )
}
