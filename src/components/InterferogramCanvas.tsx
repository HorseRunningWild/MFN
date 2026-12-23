import { useEffect, useRef } from 'react'

type Palette = 'mono' | 'laser'

const palettes: Record<Palette, [number, number, number][]> = {
  laser: [[12, 9, 11], [255, 48, 27]],
  mono: [[10, 12, 11], [242, 240, 225]],
}

export function InterferogramCanvas({
  data,
  size,
  palette = 'mono',
  label,
  className = '',
}: {
  data: Float32Array
  size: number
  palette?: Palette
  label: string
  className?: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')
    if (!context) return
    const image = context.createImageData(size, size)
    const [low, high] = palettes[palette]
    for (let i = 0; i < data.length; i += 1) {
      const value = Math.min(1, Math.max(0, data[i]))
      const gamma = Math.pow(value, palette === 'laser' ? 0.72 : 0.82)
      const core = palette === 'laser' ? value ** 3 : 0
      image.data[4 * i] = low[0] + (high[0] - low[0]) * gamma
      image.data[4 * i + 1] = low[1] + (high[1] - low[1]) * gamma + core * 115
      image.data[4 * i + 2] = low[2] + (high[2] - low[2]) * gamma + core * 78
      image.data[4 * i + 3] = 255
    }
    context.putImageData(image, 0, 0)
  }, [data, size, palette])

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      role="img"
      aria-label={label}
      className={`interferogram-canvas ${className}`}
    />
  )
}
