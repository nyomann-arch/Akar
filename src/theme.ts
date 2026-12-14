export type DiagramTheme = 'akar' | 'hutan' | 'senja' | 'monokrom'

export type DiagramThemeOption = {
  id: DiagramTheme
  label: string
  description: string
}

export const DIAGRAM_THEMES: DiagramThemeOption[] = [
  {
    id: 'akar',
    label: 'Akar',
    description: 'Palet biru dan teal bawaan Akar',
  },
  {
    id: 'hutan',
    label: 'Hutan',
    description: 'Palet hijau untuk kesan pertumbuhan',
  },
  {
    id: 'senja',
    label: 'Senja',
    description: 'Palet hangat untuk presentasi',
  },
  {
    id: 'monokrom',
    label: 'Monokrom',
    description: 'Palet netral abu-abu',
  },
]
