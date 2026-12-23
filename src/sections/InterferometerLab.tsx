import { useEffect, useMemo, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { FrameInspector } from '@/components/FrameInspector'
import { InterferogramCanvas } from '@/components/InterferogramCanvas'
import { generateInterferogram, decomposeDisplacement, HALF_WAVELENGTH_NM as period, WAVELENGTH_NM } from '@/lib/interferometry'
import { PhasePlot } from './Question'
import { PhaseAmbiguity } from './PhaseAmbiguity'

const stops = [0.25, 1.25, 2.25].map(cycles => cycles * period)
const end = 3 * period

export function InterferometerLab({ zh }: { zh: boolean }) {
  const lab = useRef<HTMLDivElement>(null)
  const [distance, setDistance] = useState(stops[1])
  const [playing, setPlaying] = useState(false)
  const { order, fractionalDistance } = decomposeDisplacement(distance)
  const rings = useMemo(() => generateInterferogram({ displacement: distance, noise: 0, contrast: 1, size: 320 }), [distance])
  useEffect(() => {
    if (!playing) return
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false)
    })
    visibility.observe(lab.current!)
    let id = 0
    let previous = 0
    const tick = (now: number) => {
      if (!previous) previous = now
      if (now - previous >= 40) {
        const step = Math.min(6, (now - previous) / 10)
        setDistance(d => d >= end ? 0 : Math.min(end, d + step))
        previous = now
      }
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => {
      visibility.disconnect()
      cancelAnimationFrame(id)
    }
  }, [playing])
  function select(d: number) { setPlaying(false); setDistance(d) }
  return (
    <section className="wrap light-section lab" id="question">
      <div className="section-intro">
        <div>
          <p className="kicker">{zh ? '相位跃变' : 'Phase jumps'}</p>
          <h2>{zh ? <>镜子一直走，<br/><em>条纹却会重来。</em></> : <>The mirror moves.<br/><em>The rings repeat.</em></>}</h2>
        </div>
        <div className="body-copy">
          <p>{zh ? '一面镜子保持不动，另一面镜子前进。光要往返一趟，所以镜面每走半个波长，光程差就增加一个波长。两束光又回到相同的相对位置，条纹也随之重现。' : 'One mirror stays still while the other moves. Light travels to the mirror and back. A half-wavelength step adds a full wavelength to the round trip, bringing the waves back into the same alignment.'}</p>
          <p>{zh ? <>用一圈来表示两束光的相对位置，圈内的读数叫作相位。走满一圈，相位就跳回零。<strong>跳变的是读数，镜子仍在平稳移动。</strong>单看条纹，我们不知道它已经走过了几个完整周期。</> : <>We measure this alignment as an angle called phase. Each time it reaches a full turn, the reading jumps back to zero while the mirror keeps moving. <strong>How many full cycles did we miss?</strong> The rings alone can’t tell us.</>}</p>
        </div>
      </div>
      <div id="lab" ref={lab} className="experiment">
        <figure className="detector">
          <InterferogramCanvas data={rings} size={320} palette="laser" label={zh ? '模拟的同心干涉环' : 'Simulated concentric interference rings'}/>
          <div className="lens-mark" aria-hidden="true"/>
          <figcaption><span>{zh ? '模拟相机' : 'Simulated camera'}</span><span>λ = {WAVELENGTH_NM} nm</span></figcaption>
        </figure>
        <div className="lab-controls">
          <div className="meter">
            <label htmlFor="travel">{zh ? '镜面位移' : 'Mirror travel'}</label>
            <output htmlFor="travel">{distance.toFixed(1)} <small>nm</small></output>
          </div>
          <div className="range-row">
            <button className="round" onClick={() => setPlaying(!playing)} aria-label={playing ? (zh ? '暂停' : 'Pause scan') : (zh ? '连续移动镜面' : 'Scan mirror')} type="button">{playing ? <Pause size={15} fill="currentColor"/> : <Play size={15} fill="currentColor"/>}</button>
            <input id="travel" type="range" min="0" max={end.toFixed(1)} step="0.1" value={distance.toFixed(1)}
              aria-valuetext={distance.toFixed(1)+' nm'} onPointerDown={() => setPlaying(false)}
              onChange={({ currentTarget }) => select(currentTarget.value === currentTarget.max ? end : currentTarget.valueAsNumber)} />
            <button className="round reset" type="button" aria-label={zh ? '回到起点' : 'Reset to zero'} onClick={() => select(0)}><RotateCcw size={18}/></button>
          </div>
          <PhasePlot distance={distance} zh={zh} max={end} onMove={select} />
          <div className="split-value">
            <span><b>{order}</b> {zh ? '个完整周期' : (order === 1 ? 'full cycle' : 'full cycles')}</span>
            <span aria-hidden="true">+</span>
            <span><b>{fractionalDistance.toFixed(1)}</b> {zh ? '纳米余量' : 'nm within the cycle'}</span>
          </div>
        </div>
      </div>
      <div className="same-rings">
        <p>{zh ? <><strong>试着切换这三个位移。</strong>每次多走约 316.5 纳米，条纹完全相同。</> : <><strong>Try these three distances.</strong> Each step adds about 316.5 nm, yet the rings look identical.</>}</p>
        <div className="options">{stops.map(d => <button key={d} type="button" onClick={() => select(d)} aria-pressed={distance === d}>{d.toFixed(1)} nm</button>)}</div>
      </div>
      <PhaseAmbiguity distance={distance} zh={zh} onMove={select}/>
      <FrameInspector displacement={distance} zh={zh}/>
    </section>
  )
}
