import FFT from 'fft.js'

export const WAVELENGTH_NM = 633.017
export const HALF_WAVELENGTH_NM = WAVELENGTH_NM / 2
export const SIMULATION_SIZE = 128

export type SimulationParams = {
  displacement: number
  noise: number
  contrast: number
  seed?: number
  size?: number
}

export type ScalarFeature = {
  name: string
  symbol: string
  value: number
  display: string
  description: string
}

function mulberry32(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(random: () => number) {
  const u = Math.max(random(), 1e-9)
  const v = Math.max(random(), 1e-9)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value))
}

/** Ideal normalized intensity at the camera center, for equal beam amplitudes. */
export function centerBrightness(cycles: number) {
  return (1 + Math.cos(2 * Math.PI * cycles)) / 2
}

/**
 * A compact, deterministic visualization of Eq. 4 and the noise modulation in
 * Eq. 15. It generates illustrative interferograms, not recorded model data.
 */
export function generateInterferogram({
  displacement,
  noise,
  contrast,
  seed = 19,
  size = SIMULATION_SIZE,
}: SimulationParams): Float32Array {
  const image = new Float32Array(size * size)
  const random = mulberry32(seed)
  const eta = noise / 40
  // Reflections double the change in optical path for a given mirror step.
  const phaseOffset = 2 * Math.PI * decomposeDisplacement(displacement).kappa

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const nx = ((x + 0.5) / size - 0.5) * 2
      const ny = ((y + 0.5) / size - 0.5) * 2
      const r2 = nx * nx * 1.18 + ny * ny * 1.18
      const r4 = r2 * r2
      const envelope = Math.exp(-0.85 * r2)
      const phase = phaseOffset + 30 * r2 + 1.15 * r4
      const ideal = 0.5 * envelope * (1 + contrast * Math.cos(phase))

      if (eta === 0) {
        image[y * size + x] = ideal
        continue
      }
      const background = (1 - 0.055 * r2) * (1 + 0.055 * nx - 0.035 * ny)
      const shot = gaussian(random) * 0.18 * Math.sqrt(Math.max(ideal, 0.015))
      const readout = gaussian(random) * 0.14
      const stripe = 0.085 * Math.sin(2 * Math.PI * (ny * 8.5 + 0.1 * Math.sin(nx * 3)))
      const drift = 0.065 * Math.sin(nx * 2.4 + ny * 1.7)
      let value = ideal + eta * (shot + readout + stripe + drift)
      value *= background

      if (random() < 0.004 * eta) value = random() > 0.5 ? 1 : 0
      if (random() < 0.002 * eta) value *= 0.08
      image[y * size + x] = clamp01(value)
    }
  }
  return image
}

export function frameDifference(current: Float32Array, previous: Float32Array) {
  const difference = new Float32Array(current.length)
  let max = 0
  for (let i = 0; i < current.length; i += 1) {
    difference[i] = Math.abs(current[i] - previous[i])
    max = Math.max(max, difference[i])
  }
  if (max > 1e-8) {
    for (let i = 0; i < difference.length; i += 1) difference[i] /= max
  }
  return difference
}

export function normalizedFft(image: Float32Array, size = SIMULATION_SIZE) {
  const fft = new FFT(size)
  const rowInput = fft.createComplexArray()
  const rowOutput = fft.createComplexArray()
  const colInput = fft.createComplexArray()
  const colOutput = fft.createComplexArray()
  const spectrum = new Float32Array(size * size)
  const rowComplex = Array.from({ length: size }, () => fft.createComplexArray())

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      rowInput[2 * x] = image[y * size + x]
      rowInput[2 * x + 1] = 0
    }
    fft.transform(rowOutput, rowInput)
    rowComplex[y] = rowOutput.slice()
  }

  for (let x = 0; x < size; x += 1) {
    for (let y = 0; y < size; y += 1) {
      colInput[2 * y] = rowComplex[y][2 * x]
      colInput[2 * y + 1] = rowComplex[y][2 * x + 1]
    }
    fft.transform(colOutput, colInput)
    for (let y = 0; y < size; y += 1) {
      spectrum[y * size + x] = Math.hypot(colOutput[2 * y], colOutput[2 * y + 1])
    }
  }

  const shifted = new Float32Array(size * size)
  const logged = new Float32Array(size * size)
  let min = Infinity
  let max = -Infinity
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const sx = (x + size / 2) % size
      const sy = (y + size / 2) % size
      const value = Math.log(spectrum[y * size + x] + 1e-4)
      shifted[sy * size + sx] = spectrum[y * size + x]
      logged[sy * size + sx] = value
      min = Math.min(min, value)
      max = Math.max(max, value)
    }
  }
  for (let i = 0; i < logged.length; i += 1) logged[i] = (logged[i] - min) / (max - min || 1)
  return { image: logged, spectrum: shifted }
}

export function extractScalarFeatures(
  image: Float32Array,
  spectrum: Float32Array,
  frameIndex: number,
  totalFrames = 96,
  size = SIMULATION_SIZE,
): ScalarFeature[] {
  const mean = image.reduce((sum, value) => sum + value, 0) / image.length
  const variance = image.reduce((sum, value) => sum + (value - mean) ** 2, 0) / image.length

  const rowProfile = Array.from({ length: size }, (_, y) => {
    let sum = 0
    for (let x = 0; x < size; x += 1) sum += image[y * size + x]
    return sum / size
  })
  let peaks = 0
  for (let y = 1; y < size - 1; y += 1) {
    if (rowProfile[y] > rowProfile[y - 1] && rowProfile[y] > rowProfile[y + 1]) peaks += 1
  }

  const center = size / 2
  let lowEnergy = 0
  let totalEnergy = 0
  let centroidX = 0
  let centroidY = 0
  let centroidWeight = 0
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const magnitude = spectrum[y * size + x]
      const energy = magnitude * magnitude
      const dx = x - center
      const dy = y - center
      totalEnergy += energy
      if (dx * dx + dy * dy < (size / 16) ** 2) lowEnergy += energy
      if (dx * dx + dy * dy > 9) {
        centroidX += x * magnitude
        centroidY += y * magnitude
        centroidWeight += magnitude
      }
    }
  }
  centroidX /= centroidWeight || 1
  centroidY /= centroidWeight || 1
  const centroidDistance = Math.hypot(centroidX - center, centroidY - center)

  const histogram = new Uint32Array(256)
  image.forEach((value) => { histogram[Math.min(255, Math.floor(value * 256))] += 1 })
  let entropy = 0
  histogram.forEach((count) => {
    if (!count) return
    const p = count / image.length
    entropy -= p * Math.log2(p + 1e-12)
  })

  return [
    { name: 'Normalized frame index', symbol: 'f₁', value: frameIndex / (totalFrames - 1), display: (frameIndex / (totalFrames - 1)).toFixed(3), description: 'Position within the illustrative sequence.' },
    { name: 'Mean intensity', symbol: 'f₂', value: mean, display: mean.toFixed(3), description: 'Average detector brightness.' },
    { name: 'Intensity variance', symbol: 'f₃', value: variance, display: variance.toFixed(4), description: 'Contrast and fringe clarity.' },
    { name: 'Horizontal fringe peaks', symbol: 'f₄', value: peaks, display: String(peaks), description: 'Ridge count in the row-averaged profile.' },
    { name: 'Low-frequency energy', symbol: 'f₅', value: lowEnergy / (totalEnergy || 1), display: (lowEnergy / (totalEnergy || 1)).toFixed(3), description: 'Share of spectral energy near DC.' },
    { name: 'Spectral centroid distance', symbol: 'f₆', value: centroidDistance, display: `${centroidDistance.toFixed(2)} px`, description: 'Distance of the spectral center of mass from DC.' },
    { name: 'Image entropy', symbol: 'f₇', value: entropy, display: `${entropy.toFixed(3)} bit`, description: 'Texture complexity from a 256-bin histogram.' },
  ]
}

export function decomposeDisplacement(displacement: number) {
  const order = Math.floor(displacement / HALF_WAVELENGTH_NM + 1e-10)
  const fractionalDistance = Math.max(0, displacement - order * HALF_WAVELENGTH_NM)
  const kappa = fractionalDistance / HALF_WAVELENGTH_NM
  return { order, kappa, fractionalDistance }
}
