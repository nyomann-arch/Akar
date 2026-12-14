import { useMemo } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useReactFlow,
  type EdgeTypes,
  type NodeTypes,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import type { GraphDocument } from '../../graph/types'
import { layoutGraphDocument } from '../../layout/layout'
import { AkarEdge } from './AkarEdge'
import { DiagramNode } from './DiagramNode'
import { graphToFlowElements, type AkarFlowNode } from './flow-elements'

const nodeTypes: NodeTypes = {
  system: DiagramNode,
  root: DiagramNode,
  process: DiagramNode,
  decision: DiagramNode,
  input: DiagramNode,
  sensor: DiagramNode,
  action: DiagramNode,
  output: DiagramNode,
  page: DiagramNode,
  device: DiagramNode,
  router: DiagramNode,
  switch: DiagramNode,
  server: DiagramNode,
  modem: DiagramNode,
  'access-point': DiagramNode,
  pc: DiagramNode,
  generic: DiagramNode,
}

const edgeTypes: EdgeTypes = {
  akar: AkarEdge,
}

function graphKey(graph: GraphDocument): string {
  let hash = 0
  const source = [
    graph.diagramType,
    graph.nodes.map((node) => `${node.id}:${node.label}:${node.nodeType}:${node.typeInferred}:${JSON.stringify(node.metadata ?? {})}`).join('|'),
    graph.edges.map((edge) => `${edge.id}:${edge.source}>${edge.target}:${edge.relationType}:${edge.label ?? ''}:${edge.explicit}:${edge.inferred}:${edge.inferenceReason ?? ''}`).join('|'),
  ].join('#')
  for (let index = 0; index < source.length; index += 1) {
    hash = (hash * 31 + source.charCodeAt(index)) >>> 0
  }
  return `${graph.diagramType}-${graph.nodes.length}-${graph.edges.length}-${hash}`
}

function DiagramFlow({ graph }: { graph: GraphDocument }) {
  const layout = useMemo(() => layoutGraphDocument(graph), [graph])
  const elements = useMemo(() => graphToFlowElements(graph, layout), [graph, layout])
  const [nodes, setNodes, onNodesChange] = useNodesState<AkarFlowNode>(elements.nodes)
  const instance = useReactFlow()
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )
  const fitOptions = useMemo(
    () => ({ padding: 0.22, maxZoom: 1.15, duration: reducedMotion ? 0 : 180 }),
    [reducedMotion],
  )

  const handleFitView = () => {
    void instance.fitView(fitOptions)
  }

  const handleResetLayout = () => {
    setNodes(elements.nodes.map((node) => ({ ...node })))
    window.setTimeout(() => {
      void instance.fitView(fitOptions)
    }, 80)
  }

  return (
    <ReactFlow
      nodes={nodes}
      edges={elements.edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodesChange={onNodesChange}
      className="diagram-canvas"
      fitView
      fitViewOptions={fitOptions}
      minZoom={0.2}
      maxZoom={1.8}
      nodesDraggable
      nodesConnectable={false}
      edgesReconnectable={false}
      elementsSelectable={false}
      zoomOnScroll
      panOnDrag
      zoomOnPinch
    >
      <Background variant={BackgroundVariant.Dots} gap={24} size={1.4} patternClassName="diagram-background-pattern" />
      <Controls position="bottom-right" showInteractive={false} fitViewOptions={fitOptions} />
      <Panel position="top-right" className="diagram-canvas__panel">
        <div className="diagram-canvas__controls">
          <button
            type="button"
            className="diagram-canvas__control"
            onClick={handleFitView}
            title="Sesuaikan seluruh diagram ke dalam tampilan"
          >
            Sesuaikan
          </button>
          <button
            type="button"
            className="diagram-canvas__control"
            onClick={handleResetLayout}
            title="Kembalikan posisi node ke hasil layout otomatis"
          >
            Atur ulang
          </button>
        </div>
      </Panel>
    </ReactFlow>
  )
}

export function DiagramCanvas({ graph }: { graph: GraphDocument }) {
  const key = graphKey(graph)
  return (
    <ReactFlowProvider>
      <DiagramFlow key={key} graph={graph} />
    </ReactFlowProvider>
  )
}
