import {
  plainFlowRafi,
  plainNetworkTopologyTkj,
  plainSystemFlowSmartTrash,
} from './parser/fixtures'

export type StudioExample = {
  id: string
  label: string
  description: string
  content: string
}

export const STUDIO_EXAMPLES: StudioExample[] = [
  {
    id: 'rpl',
    label: 'Contoh RPL',
    description: 'Alur aplikasi web siswa (Plain Text)',
    content: plainFlowRafi,
  },
  {
    id: 'tkj',
    label: 'Contoh TKJ',
    description: 'Topologi jaringan laboratorium (Plain Text)',
    content: plainNetworkTopologyTkj,
  },
  {
    id: 'iot',
    label: 'Contoh IoT',
    description: 'System flow smart trash bin (Plain Text)',
    content: plainSystemFlowSmartTrash,
  },
]
