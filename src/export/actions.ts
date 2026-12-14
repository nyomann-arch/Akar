import type { GraphDocument } from '../graph/types'
import type { DiagramTheme } from '../theme'
import { buildDiagramSvg } from './svg'

export type ExportOutcome = {
  ok: boolean
  message: string
}

const PNG_TARGET_LONG_EDGE = 3200
const PNG_MAX_SCALE = 3

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

async function svgToPngBlob(svg: string, width: number, height: number): Promise<Blob> {
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  try {
    const image = new Image()
    image.decoding = 'async'
    const loaded = new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('Gambar SVG tidak dapat dirender oleh browser.'))
    })
    image.src = url
    await loaded

    const scale = Math.min(PNG_MAX_SCALE, Math.max(0.5, PNG_TARGET_LONG_EDGE / Math.max(width, height)))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas tidak tersedia untuk rasterisasi PNG.')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)

    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!png) throw new Error('Rasterisasi PNG gagal menghasilkan gambar.')
    return png
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function exportDiagramSvg(graph: GraphDocument, theme: DiagramTheme): ExportOutcome {
  try {
    const { svg, filename } = buildDiagramSvg(graph, theme)
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), filename)
    return { ok: true, message: `SVG diunduh: ${filename}` }
  } catch (error) {
    return { ok: false, message: `Export SVG gagal: ${errorMessage(error)}` }
  }
}

export async function exportDiagramPng(graph: GraphDocument, theme: DiagramTheme): Promise<ExportOutcome> {
  try {
    const { svg, width, height, filename } = buildDiagramSvg(graph, theme)
    const baseName = filename.replace(/\.svg$/, '')
    const png = await svgToPngBlob(svg, width, height)
    downloadBlob(png, `${baseName}.png`)
    return { ok: true, message: `PNG diunduh: ${baseName}.png` }
  } catch (error) {
    return { ok: false, message: `Export PNG gagal: ${errorMessage(error)}` }
  }
}

export async function copyDiagramImage(graph: GraphDocument, theme: DiagramTheme): Promise<ExportOutcome> {
  const clipboardSupported =
    typeof navigator !== 'undefined' &&
    'clipboard' in navigator &&
    typeof ClipboardItem !== 'undefined' &&
    typeof navigator.clipboard.write === 'function'

  if (!clipboardSupported) {
    const fallback = await exportDiagramPng(graph, theme)
    return {
      ok: fallback.ok,
      message: fallback.ok
        ? `${fallback.message} Browser tidak mendukung Copy Image, jadi PNG diunduh sebagai gantinya.`
        : fallback.message,
    }
  }

  try {
    const { svg, width, height } = buildDiagramSvg(graph, theme)
    const png = await svgToPngBlob(svg, width, height)
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
    return { ok: true, message: 'Diagram disalin sebagai gambar.' }
  } catch (error) {
    const fallback = await exportDiagramPng(graph, theme)
    return {
      ok: fallback.ok,
      message: fallback.ok
        ? `Gagal menyalin gambar (${errorMessage(error)}). PNG diunduh sebagai gantinya.`
        : `Gagal menyalin gambar: ${errorMessage(error)}`,
    }
  }
}
