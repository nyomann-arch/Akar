import { parsePlainFlow } from './flow'
import { isPlainHierarchyOutline, parseHierarchyOutline } from './hierarchy'
import { parseStructured } from './structured'
import type {
  DiagramDetection,
  DiagramType,
  FormatDetection,
  InputFormat,
  NormalizedInput,
  ParseDraft,
  ParserId,
} from './types'

export type ParserContext = {
  format: FormatDetection
  diagram: DiagramDetection
}

export type ParserDefinition = {
  id: ParserId
  label: string
  formats: readonly InputFormat[]
  diagramTypes: readonly DiagramType[]
  priority: number
  supports: (input: NormalizedInput, format: InputFormat, diagram: DiagramDetection) => boolean
  parse: (input: NormalizedInput, context: ParserContext) => ParseDraft
}

const ALL_DIAGRAM_TYPES: DiagramType[] = [
  'flow',
  'system-flow',
  'hierarchy',
  'concept',
  'network-topology',
  'generic-outline',
]

export const parserRegistry: readonly ParserDefinition[] = [
  {
    id: 'structured-syntax',
    label: 'Structured Syntax',
    formats: ['structured-syntax'],
    diagramTypes: ALL_DIAGRAM_TYPES,
    priority: 100,
    supports: (_input, format) => format === 'structured-syntax',
    parse: (input) => parseStructured(input),
  },
  {
    id: 'plain-flow',
    label: 'Plain Text Flow',
    formats: ['plain-text'],
    diagramTypes: ['flow', 'system-flow', 'network-topology'],
    priority: 200,
    supports: (input, format) => format === 'plain-text' && !isPlainHierarchyOutline(input),
    parse: (input, context) => parsePlainFlow(input, context.format.reasons),
  },
  {
    id: 'plain-hierarchy',
    label: 'Plain Text Outline',
    formats: ['plain-text', 'unknown'],
    diagramTypes: ['hierarchy', 'concept', 'generic-outline', 'network-topology'],
    priority: 300,
    supports: (input, format) =>
      format === 'unknown' || (format === 'plain-text' && isPlainHierarchyOutline(input)),
    parse: (input, context) =>
      parseHierarchyOutline(
        input,
        context.format.format === 'unknown' ? context.diagram.reasons : context.format.reasons,
        context.diagram.diagramType === 'unknown' ? 'generic-outline' : context.diagram.diagramType,
      ),
  },
]

export function selectParser(
  input: NormalizedInput,
  format: InputFormat,
  diagram: DiagramDetection,
): ParserDefinition {
  const candidates = parserRegistry
    .filter((parser) => parser.supports(input, format, diagram))
    .sort((a, b) => a.priority - b.priority)

  return candidates[0] ?? parserRegistry[parserRegistry.length - 1]
}
