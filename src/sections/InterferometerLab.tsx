import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Pause, Play, RotateCcw, TriangleAlert } from 'lucide-react'
import { InterferogramCanvas } from '@/components/InterferogramCanvas'
import {
  HALF_WAVELENGTH_NM,
  SIMULATION_SIZE,
  WAVELENGTH_NM,
  decomposeDisplacement,
  extractScalarFeatures,
  frameDifference,
  generateInterferogram,
  normalizedFft,
} from '@/lib/interferometry'

const presets = [
  { name: 'Clean phase', displacement: 180, noise: 0, contrast: 0.92 },
  { name: 'Order crossing', displacement: 320, noise: 10, contrast: 0.86 },
  { name: 'Severe noise', displacement: 633, noise: 40, contrast: 0.72 },
]

export function InterferometerLab() {
  const [displacement, setDisplacement] = useState(180)
  const [noise, setNoise] = useState(5)
  const [contrast, setContrast] = useState(0.88)
  const [playing, setPlaying] = useState(false)
  const deferredDisplacement = useDeferredValue(displacement)
  const deferredNoise = useDeferredValue(noise)
  const deferredContrast = useDeferredValue(contrast)

  const simulation = useMemo(() => {
    const current = generateInterferogram({ displacement: deferredDisplacement, noise: deferredNoise, contrast: deferredContrast })
    const previous = generateInterferogram({ displacement: deferredDisplacement - 8, noise: deferredNoise, contrast: deferredContrast, seed: 23 })
    const difference = frameDifference(current, previous)
    const fft = normalizedFft(current)
    const features = extractScalarFeatures(current, fft.spectrum, Math.round(deferredDisplacement / 10))
    return { current, difference, fft: fft.image, features }
  }, [deferredDisplacement, deferredNoise, deferredContrast])

  const decomposition = decomposeDisplacement(deferredDisplacement)

  const history = useMemo(() => Array.from({ length: 8 }, (_, index) => {
    const frame = generateInterferogram({
      displacement: Math.max(0, deferredDisplacement - (7 - index) * 8),
      noise: deferredNoise,
      contrast: deferredContrast,
      seed: 31 + index,
    })
    const mean = frame.reduce((sum, value) => sum + value, 0) / frame.length
    return frame.reduce((sum, value) => sum + (value - mean) ** 2, 0) / frame.length
  }), [deferredDisplacement, deferredNoise, deferredContrast])

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setDisplacement((value) => value >= 945 ? 0 : value + 4)
    }, 140)
    return () => window.clearInterval(timer)
  }, [playing])

  const applyPreset = (preset: typeof presets[number]) => {
    setPlaying(false)
    setDisplacement(preset.displacement)
    setNoise(preset.noise)
    setContrast(preset.contrast)
  }

  const reset = () => {
    setPlaying(false)
    setDisplacement(180)
    setNoise(5)
    setContrast(0.88)
  }

  const maxHistory = Math.max(...history, 0.001)

  return (
    <section id="lab" className="section lab-section">
      <div className="section-marker">03 / THE INTERFEROMETER LAB</div>
      <div className="lab-heading">
        <div>
          <h2>Turn the light.<br /><em>Watch the signal.</em></h2>
        </div>
        <div>
          <p>Adjust displacement, noise and fringe contrast. The three image channels and seven numerical descriptors update from the same synthetic frame.</p>
          <span className="lab-wavelength">He–Ne / λ = {WAVELENGTH_NM} nm</span>
        </div>
      </div>

      <div className="lab-disclaimer" role="note">
        <TriangleAlert size={19} aria-hidden="true" />
        <p><strong>Principle demonstration, not live MFN inference.</strong> Fringes are synthesized from the paper’s optical model; n and κ below are algebraic decompositions of the selected displacement, not network predictions.</p>
      </div>

      <div className="lab-console">
        <div className="lab-controls">
          <div className="control-topline">
            <span>INPUT PARAMETERS</span>
            <button type="button" className="icon-text-button" onClick={reset}><RotateCcw size={15} aria-hidden="true" /> Reset</button>
          </div>

          <label className="range-control">
            <span><b>Displacement</b><output>{deferredDisplacement.toFixed(0)} nm</output></span>
            <input
              aria-label="Displacement in nanometers"
              type="range" min="0" max="949" step="1" value={displacement}
              onChange={(event) => setDisplacement(Number(event.target.value))}
            />
            <small><span>0 nm</span><span>949 nm</span></small>
          </label>

          <label className="range-control">
            <span><b>Noise intensity η</b><output>{deferredNoise.toFixed(0)}</output></span>
            <input
              aria-label="Noise intensity eta"
              type="range" min="0" max="40" step="1" value={noise}
              onChange={(event) => setNoise(Number(event.target.value))}
            />
            <small><span>Clean</span><span>Severe</span></small>
          </label>

          <label className="range-control">
            <span><b>Fringe contrast V</b><output>{deferredContrast.toFixed(2)}</output></span>
            <input
              aria-label="Fringe contrast"
              type="range" min="0.2" max="1" step="0.01" value={contrast}
              onChange={(event) => setContrast(Number(event.target.value))}
            />
            <small><span>0.20</span><span>1.00</span></small>
          </label>

          <button type="button" className="play-button" onClick={() => setPlaying((value) => !value)}>
            {playing ? <Pause size={18} fill="currentColor" aria-hidden="true" /> : <Play size={18} fill="currentColor" aria-hidden="true" />}
            {playing ? 'Pause displacement scan' : 'Play displacement scan'}
          </button>

          <div className="preset-list" aria-label="Simulation presets">
            <span>PRESETS</span>
            {presets.map((preset) => (
              <button key={preset.name} type="button" onClick={() => applyPreset(preset)}>{preset.name}</button>
            ))}
          </div>
        </div>

        <div className="modality-grid">
          <article className="modality modality-raw">
            <div className="modality-title"><span>01 / RAW</span><strong>Spatial phase</strong></div>
            <InterferogramCanvas data={simulation.current} size={SIMULATION_SIZE} palette="mono" label={`Synthetic raw interferogram at ${deferredDisplacement} nanometers and noise ${deferredNoise}`} />
            <p>Gaussian-beam intensity with radial phase terms and mixed degradation.</p>
          </article>
          <article className="modality modality-diff">
            <div className="modality-title"><span>02 / FRAME DIFFERENCE</span><strong>Dynamic change</strong></div>
            <InterferogramCanvas data={simulation.difference} size={SIMULATION_SIZE} palette="green" label="Absolute frame difference against an illustrative previous frame" />
            <p>Absolute difference against a frame 8 nm earlier; contrast-normalized for display.</p>
          </article>
          <article className="modality modality-fft">
            <div className="modality-title"><span>03 / FFT</span><strong>Frequency structure</strong></div>
            <InterferogramCanvas data={simulation.fft} size={SIMULATION_SIZE} palette="blue" label="Centered logarithmic two-dimensional Fourier magnitude spectrum" />
            <p>Centered 2D Fourier magnitude, logarithmically scaled and normalized.</p>
          </article>
        </div>
      </div>

      <div className="readout-grid">
        <div className="displacement-readout">
          <span className="readout-label">DISPLACEMENT DECOMPOSITION</span>
          <div className="readout-equation">
            <div><strong>{decomposition.order}</strong><span>INTEGER n</span></div>
            <b>+</b>
            <div><strong>{decomposition.kappa.toFixed(3)}</strong><span>FRACTION κ</span></div>
            <b>×</b>
            <div><strong>{HALF_WAVELENGTH_NM.toFixed(2)}</strong><span>λ / 2 · NM</span></div>
          </div>
          <p>{decomposition.order} + {decomposition.kappa.toFixed(3)} orders → {decomposition.fractionalDistance.toFixed(2)} nm inside the current order.</p>
          <div className="order-track" aria-label={`Integer order ${decomposition.order}, fractional order ${decomposition.kappa.toFixed(3)}`}>
            {[0, 1, 2].map((order) => <span key={order} className={decomposition.order === order ? 'active' : ''}>{order}</span>)}
            <i style={{ left: `${Math.min(100, (deferredDisplacement / 949) * 100)}%` }} />
          </div>
        </div>

        <div className="numerical-readout">
          <div className="readout-label">NUMERICAL CHANNEL / 7 DESCRIPTORS</div>
          <div className="feature-table" role="table" aria-label="Computed scalar features">
            {simulation.features.map((feature) => (
              <div className="feature-row" role="row" key={feature.symbol} title={feature.description}>
                <span role="cell">{feature.symbol}</span>
                <span role="cell">{feature.name}</span>
                <strong role="cell">{feature.display}</strong>
              </div>
            ))}
          </div>
          <div className="temporal-window">
            <span>INTENSITY VARIANCE / SHORT TEMPORAL WINDOW</span>
            <div className="temporal-bars" aria-label="Recent intensity variance values">
              {Array.from({ length: 8 }, (_, index) => {
                const value = history[index] ?? 0
                return <i key={index} style={{ transform: `scaleY(${Math.max(0.04, value / maxHistory)})` }} title={history[index] === undefined ? 'No frame yet' : `Variance ${value.toFixed(4)}`} />
              })}
            </div>
            <small>Eight illustrative frames ending at the current displacement; the published LSTM consumes a short sequence of all seven descriptors.</small>
          </div>
        </div>
      </div>
    </section>
  )
}
