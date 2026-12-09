import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { InterferogramCanvas } from '@/components/InterferogramCanvas'
import { generateInterferogram } from '@/lib/interferometry'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const SIZE = 96

export function Hero() {
  const reducedMotion = useReducedMotion()
  const phase = useRef(110)
  const pointer = useRef({ x: 0.5, y: 0.5 })
  const [image, setImage] = useState(() => generateInterferogram({ displacement: 110, noise: 5, contrast: 0.92, size: SIZE }))

  useEffect(() => {
    if (reducedMotion) return
    let frame = 0
    let last = 0
    const animate = (time: number) => {
      if (time - last > 90) {
        phase.current = (phase.current + 1.6) % 950
        const drift = (pointer.current.x - 0.5) * 240
        setImage(generateInterferogram({
          displacement: phase.current + drift,
          noise: 4 + pointer.current.y * 8,
          contrast: 0.92,
          size: SIZE,
        }))
        last = time
      }
      frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [reducedMotion])

  return (
    <section
      id="top"
      className="hero"
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: (event.clientX - bounds.left) / bounds.width, y: (event.clientY - bounds.top) / bounds.height }
        if (reducedMotion) {
          setImage(generateInterferogram({ displacement: pointer.current.x * 900, noise: 5, contrast: 0.92, size: SIZE }))
        }
      }}
    >
      <div className="hero-topline">
        <span>OPTICS &amp; LASER TECHNOLOGY 201</span>
        <span>ARTICLE 115225 / 2026</span>
        <span>MICHELSON INTERFEROMETRY</span>
      </div>

      <div className="hero-title-row">
        <h1 className="hero-logotype">MFN</h1>
        <div className="hero-index">NEURAL<br />OPTICAL<br />METROLOGY</div>
      </div>

      <div className="hero-grid">
        <div className="hero-copy">
          <p className="hero-kicker">MULTIMODAL FUSION NETWORK</p>
          <h2>Motion doesn’t repeat.<br /><em>Fringes do.</em></h2>
          <p className="hero-description">
            A neural architecture for quasi-absolute micro-displacement measurement—resolving single-wavelength ambiguity without another optical channel.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#lab">Run the experiment <ArrowDown size={18} aria-hidden="true" /></a>
            <a className="text-link" href="https://doi.org/10.1016/j.optlastec.2026.115225" target="_blank" rel="noreferrer">
              Read the paper <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-canvas-wrap">
            <InterferogramCanvas data={image} size={SIZE} palette="mono" label="Animated synthetic Michelson interferogram" />
            <div className="canvas-crosshair" aria-hidden="true" />
          </div>
          <div className="hero-visual-caption">
            <span>LIVE SYNTHETIC FRINGES</span>
            <span>POINTER SHIFTS PHASE ↔</span>
          </div>
          <div className="modality-strip" aria-label="Four input representations">
            <span className="panel-orange">RAW</span>
            <span className="panel-yellow">DIFF</span>
            <span className="panel-green">FFT</span>
            <span className="panel-blue">TIME</span>
          </div>
        </div>
      </div>

      <div className="hero-metrics" aria-label="Headline results">
        <div><strong>4.84 <small>± 0.15 nm</small></strong><span>Pretraining RMSE</span></div>
        <div><strong>98.1<small>%</small></strong><span>Order classification</span></div>
        <div><strong>≈10<small> ms</small></strong><span>Inference per frame</span></div>
        <div><strong>~500</strong><span>Real images to adapt</span></div>
      </div>
    </section>
  )
}
