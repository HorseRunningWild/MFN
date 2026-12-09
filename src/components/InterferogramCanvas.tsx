import { useEffect, useRef } from 'react'

type Palette = 'mono' | 'green' | 'blue' | 'yellow'

const palettes: Record<Palette, [number, number, number][]> = {
  mono: [[10, 12, 11], [242, 240, 225]],
  green: [[5, 19, 14], [0, 200, 83]],
  blue: [[7, 12, 27], [41, 121, 255]],
  yellow: [[22, 20, 5], [247, 232, 76]],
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
    const source = document.createElement('canvas')
    source.width = size
    source.height = size
    const sourceContext = source.getContext('2d')
    if (!sourceContext) return
    const image = sourceContext.createImageData(size, size)
    const [low, high] = palettes[palette]
    for (let i = 0; i < data.length; i += 1) {
      const value = Math.min(1, Math.max(0, data[i]))
      const gamma = Math.pow(value, palette === 'mono' ? 0.82 : 1.05)
      image.data[4 * i] = low[0] + (high[0] - low[0]) * gamma
      image.data[4 * i + 1] = low[1] + (high[1] - low[1]) * gamma
      image.data[4 * i + 2] = low[2] + (high[2] - low[2]) * gamma
      image.data[4 * i + 3] = 255
    }
    sourceContext.putImageData(image, 0, 0)
    context.imageSmoothingEnabled = false
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.drawImage(source, 0, 0, canvas.width, canvas.height)
  }, [data, size, palette])

  return (
    <canvas
      ref={canvasRef}
      width={384}
      height={384}
      role="img"
      aria-label={label}
      className={`interferogram-canvas ${className}`}
    />
  )
}
