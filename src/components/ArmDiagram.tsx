import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { HALF_WAVELENGTH_NM as period } from '@/lib/interferometry'

type Props = {
  distance: number
  brightness: number
  max: number
  onMove: (nm: number) => void
  zh: boolean
}

// Distances on the rail are magnified. Separate the outward and return rays
// slightly so the two passes remain visible, even on a phone.
const origin = 193
const span = 264
const pitch = span / (3 * period)
const ticks = ['0', 'λ/2', 'λ', '3λ/2']

export function ArmDiagram({ distance, brightness, max, onMove, zh }: Props) {
  const drag = useRef<{ pointer: number; offset: number } | null>(null)
  const x = origin + distance * pitch
  const clamp = (nm: number) => Math.max(0, Math.min(max, nm))

  function position(event: PointerEvent<SVGGElement>) {
    const matrix = event.currentTarget.getScreenCTM()!
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()).x
  }
  function start(event: PointerEvent<SVGGElement>) {
    if (event.button !== 0 || drag.current) return
    event.currentTarget.focus({ preventScroll: true })
    event.currentTarget.setPointerCapture(event.pointerId)
    const pointerX = position(event)
    const offset = event.target instanceof Element && event.target.closest('.mirror-grip') ? pointerX - x : 0
    drag.current = { pointer: event.pointerId, offset }
    onMove(clamp((pointerX - offset - origin) / pitch))
  }
  function move(event: PointerEvent<SVGGElement>) {
    if (drag.current?.pointer !== event.pointerId) return
    onMove(clamp((position(event) - drag.current.offset - origin) / pitch))
  }
  function stop(event: PointerEvent<SVGGElement>) {
    if (drag.current?.pointer === event.pointerId) drag.current = null
  }
  function adjust(event: KeyboardEvent<SVGGElement>) {
    const step = event.shiftKey ? 10 : 1
    const keys: Record<string, number> = {
      ArrowLeft: distance - step, ArrowRight: distance + step,
      ArrowDown: distance - step, ArrowUp: distance + step,
      PageDown: distance - period, PageUp: distance + period,
      Home: 0, End: max,
    }
    if (!Object.hasOwn(keys, event.key)) return
    event.preventDefault()
    onMove(clamp(keys[event.key]))
  }

  return <>
    <svg className="arm-diagram" viewBox="0 0 500 208" role="group"
      aria-label={zh ? '迈克尔逊干涉仪俯视图。激光经分光镜分为两路，在镜面反射后重合，进入相机。' : 'Michelson interferometer, top view. The laser splits into two beams. Both reflect back and recombine at the camera.'}>
      <g aria-hidden="true">
        {/* Laser, fixed mirror and camera */}
        <rect x="6" y="84" width="48" height="26" rx="5" fill="#343c48"/>
        <path d="M54 90h6v14h-6" fill="#808894"/>
        <circle cx="18" cy="97" r="3" fill="#ff7666"/>
        <rect x="83" y="34" width="68" height="9" rx="3" fill="#414956"/>
        <path d="M84 44h66" stroke="#96a7bb" strokeWidth="4"/>
        <rect x="87" y="177" width="60" height="23" rx="4" fill="#414956"/>
        <rect x="96" y="171" width="42" height="7" rx="2" fill="#929fae"/>
        <path d="M105 171h24" stroke="var(--red)" strokeWidth="3"/>

        {/* Beam splitter at 45 degrees. The return beams both reach the sensor. */}
        <path d={`M60 97H${x}v12H111v62 M123 97V46h-12v125`} fill="none" stroke="var(--laser)" strokeOpacity=".14" strokeWidth="9"/>
        <path d={`M60 97H${x}v12H111v62 M123 97V46h-12v63`} fill="none" stroke="var(--red)" strokeWidth="2"/>
        <path d="M83 97l-8-4v8z M123 60l-4 8h8z M111 79l-4-8h8z M111 151l-4-8h8z" fill="var(--red)"/>
        <path d={`M${(x+123)/2} 97l-9-5v10z M${(x+111)/2} 109l9-5v10z`} fill="var(--red)"/>
        <path d="M95 125l44-44" stroke="#627e96" strokeWidth="6" strokeLinecap="round" opacity=".72"/>
        <path d="M97 123l40-40" stroke="#d6eeff" strokeWidth="2" strokeLinecap="round"/>

        <text x="117" y="22" textAnchor="middle">{zh ? '固定镜' : 'Fixed mirror'}</text>
        <text x="31" y="133" textAnchor="middle">{zh ? '激光' : 'Laser'}</text>
        <text x="76" y="196" textAnchor="end">{zh ? '相机' : 'Camera'}</text>
        <path d="M139 81l18-25h8" stroke="#90989e" fill="none"/>
        <text x="172" y="61">{zh ? '分光镜' : 'Splitter'}</text>

        {/* A half wavelength of travel is one cycle. */}
        <path d={`M${origin} 156h${span}`} stroke="#acb1b7" strokeWidth="2"/>
        {ticks.map((t,i) => <g key={t} transform={`translate(${origin+i*span/3} 156)`}>
          <path d="M0 -5v11" stroke="#808892" strokeWidth="1.5"/>
          <text x="0" y="34" textAnchor="middle">{t}</text>
        </g>)}
        <path d={`M${origin} 156H${x}`} stroke="var(--red)" strokeWidth="2.5"/>
        <circle cx={x} cy="156" r="4.5" fill="var(--red)"/>
        <text x="373" y="44" textAnchor="middle" fill="var(--red)" fontWeight="600">{zh ? '← 拖动镜面 →' : '← Drag mirror →'}</text>
      </g>
      <g className="mirror-rail" role="slider" tabIndex={0} aria-label={zh ? '移动镜位移' : 'Moving mirror displacement'}
        aria-valuemin={0} aria-valuemax={max} aria-valuenow={distance} aria-valuetext={distance.toFixed(1)+' nm'}
        onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}
        onLostPointerCapture={stop} onKeyDown={adjust}>
        <rect x="177" y="65" width="319" height="124" fill="transparent"/>
        <g className="mirror-grip" transform={`translate(${x} 103)`}>
          <rect x="-27" y="-43" width="70" height="88" fill="transparent"/>
          <path d="M0 31V50" stroke="var(--red)" strokeDasharray="3 3" strokeWidth="1.6"/>
          <rect className="mirror-face" y="-34" width="33" height="68" rx="8" fill="var(--red)"/>
          <path d="M0 -32v64" stroke="#ff998e" strokeWidth="4"/>
          <path d="M7 0h19M13 -6l-6 6 6 6M20 -6l6 6-6 6" stroke="#fff" strokeLinecap="round" strokeWidth="2.5"/>
        </g>
      </g>
    </svg>
    <p className="small arm-readout">
      <span>{zh ? '光程差变化' : 'Path change'} <b>2d = {(2*distance).toFixed(1)} nm</b></span>
      <span>{zh ? '中心亮度' : 'Center brightness'} <b>{brightness}%</b></span>
    </p>
  </>
}
