import { useEffect, useRef, useState } from 'react'
import { Expand, Pause, Play, SlidersHorizontal, X } from 'lucide-react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import preview from '@/assets/bench-low.webp'

const base = import.meta.env.BASE_URL
const srcSet = base + 'bench-960.webp 960w, ' + base + 'bench-1680.webp 1680w'
const sizes = '(max-width: 860px) 100vw, (min-width: 1550px) 1165px, 75vw'

const stops = [
  { x: 27, y: 71, en: 'Laser', zh: '激光器',
    body: 'A laser sends out a single color of light. Its known wavelength gives us a ruler for tiny movements.',
    cn: '激光器发出单色光。波长已知，就可以把它当作一把测量微小位移的尺子。' },
  { x: 52.5, y: 34, en: 'Beam splitter', zh: '分光棱镜',
    body: 'The prism splits the beam in two. One part travels to a fixed mirror, the other to a mirror we can move.',
    cn: '棱镜把激光一分为二。一束射向固定的镜子，另一束射向可以移动的镜子。' },
  { x: 76, y: 62, en: 'Moving mirror', zh: '移动镜',
    body: 'A piezoelectric ceramic moves this mirror. Light travels to the mirror and back, so a 1 nm step changes its path by 2 nm.',
    cn: '压电陶瓷推动这面镜子。光要往返一次，所以镜子每移动 1 纳米，这一路的光程就改变 2 纳米。' },
  { x: 29, y: 12.5, en: 'Camera', zh: '相机',
    body: 'The beams meet again. Where their waves reinforce each other the camera sees light. Where they cancel, it sees dark rings.',
    cn: '两束返回的光再次叠加。波峰重合的地方亮，波峰与波谷相遇的地方暗。相机记录下这些明暗相间的干涉环。' },
]
const paths = [
  'M 377,431 511,258',
  'M 511,258 672,63 M 511,258 751,421',
  'M 672,63 511,258 M 751,421 511,258',
  'M 511,258 307,118',
]
const altEn = 'Michelson interferometer. A laser at lower left reaches the central prism. Light reflects from a fixed mirror above and a piezo-driven mirror at right, then meets at the camera at upper left.'
const altZh = '迈克尔逊干涉仪。左下方的激光照射中央棱镜，分向上方的固定镜和右侧的压电陶瓷移动镜，反射的光在左上方相机形成条纹。'

export function Hero({ zh }: { zh: boolean }) {
  const [step, setStep] = useState<number | null>(null)
  const [playing, setPlaying] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const reducedMotion = useReducedMotion()
  const dialog = useRef<HTMLDialogElement>(null)
  const photo = useRef<HTMLDivElement>(null)
  const stop = step === null ? null : stops[step]
  useEffect(() => {
    if (!playing || step === null) return
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false)
    })
    visibility.observe(photo.current!)
    const timer = window.setTimeout(() => {
      if (step === stops.length - 1) setPlaying(false)
      else setStep(step + 1)
    }, 5300)
    return () => {
      visibility.disconnect()
      window.clearTimeout(timer)
    }
  }, [playing, step])
  const revealTour = () => {
    const tour = photo.current?.parentElement?.querySelector('.tour')
    if (!tour) return
    if (tour.getBoundingClientRect().bottom > window.innerHeight) {
      tour.scrollIntoView({ block: 'end', behavior: reducedMotion ? 'instant' : 'smooth' })
    }
  }
  const choose = (index: number) => { setPlaying(false); setStep(index); revealTour() }
  const trace = () => {
    if (playing) { setPlaying(false); return }
    if (step === null || step === stops.length - 1) setStep(0)
    setPlaying(true)
    revealTour()
  }
  const label = playing ? (zh ? '暂停演示' : 'Pause tour') :
    step === null ? (zh ? '跟着光走' : 'Trace the beam') :
    step === 3 ? (zh ? '重新演示' : 'Replay tour') : (zh ? '继续演示' : 'Resume tour')
  return (
    <section className="hero" id="top">
      <div className="bench" ref={photo} style={{backgroundImage: `url(${preview})`}}>
        <img className="bench-image" src={base + 'bench-1680.webp'} srcSet={srcSet} sizes={sizes} width="1680" height="1260" fetchPriority="high" alt={zh ? altZh : altEn}/>
        <svg className="beam" viewBox="0 0 1000 750" fill="none" aria-hidden="true">
          {paths.map((path, i) => <g key={i} className={step === i ? 'lit' : ''}>
            <path d={path} className="ray-glow"/><path d={path} className="ray-core" />
            {step === i && playing && !reducedMotion && <path d={path} pathLength="100" className="ray-pulse"/>}
          </g>)}
        </svg>
        {stops.map((item, i) => <button key={item.en} className="pin" style={{ left: item.x + '%', top: item.y + '%' }}
          type="button" aria-pressed={i === step} aria-label={zh ? item.zh : item.en}
          onClick={() => choose(i)}>
          <span className="pin-core"/><span className="pin-label">{zh ? item.zh : item.en}</span>
        </button>)}
      </div>
      <div className="wrap hero-inner">
        <div className="intro">
          <p className="kicker">{zh ? '光学与激光技术' : 'Optics & Laser Technology'} <span>·</span> 2026</p>
          <h1>{zh ? <>镜子究竟<br/><em>移动了多远？</em></> : <>How far did the<br/><em>mirror move?</em></>}</h1>
          <p className="lede">{zh ? '迈克尔逊干涉仪用激光测量镜子的微小移动。可镜子移到不同位置，条纹却会一模一样。我们在实验噪声里找到了区分它们的线索。' : 'A Michelson interferometer uses laser light to measure tiny movements. Different distances can produce identical rings of light. We found a clue in the noise.'}</p>
          <div className="actions">
            <button className="pill hot" type="button" onClick={trace}>{playing ? <Pause size={16} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}{label}</button>
            <a className="pill ghost" href="#lab"><SlidersHorizontal size={17}/>{zh ? '移动镜面' : 'Move the mirror'}</a>
          </div>
        </div>
        <button type="button" className="expand" aria-label={zh ? '查看完整装置图' : 'View the full setup'} title={zh ? '查看完整装置图' : 'View the full setup'} onClick={() => { setExpanded(true); setPlaying(false); dialog.current?.showModal() }}><Expand size={20}/></button>
      </div>
      <div className="tour wrap">
        <div className="tour-title">
          <span className="mini">{zh ? '光路导览' : 'Optical path'}</span>
          <div className="tour-stops">
            {stops.map((item, i) => <button key={item.en} type="button" aria-pressed={i === step} onClick={() => choose(i)}>{zh ? item.zh : item.en}</button>)}
          </div>
        </div>
        <p aria-live="polite">{stop ? (zh ? stop.cn : stop.body) : (zh ? '迈克尔逊干涉仪把一束光分成两路。两束光走过不同的路程，再次汇合时，就形成了明暗相间的干涉环。' : 'The laser beam splits in two. Each beam travels to a mirror and back. The difference in their path lengths determines where they reinforce or cancel each other, forming bright and dark rings.')}</p>
      </div>
      <dialog ref={dialog} className="lightbox" aria-label={zh ? '迈克尔逊干涉仪' : 'Michelson interferometer'} onClick={e => { if(e.target === dialog.current) dialog.current?.close() }}>
        <img src={base + 'bench-1680.webp'} srcSet={srcSet} sizes={sizes} width="1680" height="1260" alt={zh ? altZh : altEn} />
        {expanded && <img className="original" src={base + 'mk_blender.jpg'} alt="" decoding="async" onLoad={e => e.currentTarget.classList.add('ready')}/>}
        <button className="expand" type="button" onClick={() => dialog.current?.close()} aria-label={zh ? '关闭' : 'Close'}><X /></button>
      </dialog>
    </section>
  )
}
