import { useState } from 'react'
import { ArmDiagram } from '@/components/ArmDiagram'
import { HALF_WAVELENGTH_NM as period, centerBrightness, decomposeDisplacement } from '@/lib/interferometry'

function wave(phase: number) {
  return Array.from({length: 301}, (_, index) => {
    const x = index / 300
    return `${7 + 486*x},${74 - 45 * Math.sin(6 * Math.PI * x + phase)}`
  }).join(' ')
}

const reference = wave(0)
const ticks = [0, 1, 2, 3]

export function PhasePlot({ distance, zh, max, onMove }: {
  distance: number; zh: boolean; max: number; onMove: (nm: number) => void
}) {
  const [mode, setMode] = useState<'arm' | 'waves' | 'phase'>('arm')
  const { kappa } = decomposeDisplacement(distance)
  const x = 7 + 486 * distance / (period * 3)
  const level = centerBrightness(kappa)
  return <div className="phase-plot">
    <div className="plot-modes" role="group" aria-label={zh ? '选择图示' : 'Choose a plot'}>
      <button type="button" aria-pressed={mode === 'arm'} onClick={() => setMode('arm')}>{zh ? '干涉臂' : 'Mirrors'}</button>
      <button type="button" aria-pressed={mode === 'waves'} onClick={() => setMode('waves')}>{zh ? '光波叠加' : 'Light waves'}</button>
      <button type="button" aria-pressed={mode === 'phase'} onClick={() => setMode('phase')}>{zh ? '相位跃变' : 'Phase jumps'}</button>
    </div>
    {mode === 'arm' ? <ArmDiagram brightness={Math.round(level*100)} distance={distance} max={max} zh={zh} onMove={onMove} /> : mode === 'waves' ? <>
      <div className="plot-key"><span>{zh ? '固定镜返回的光' : 'Fixed mirror'}</span><span>{zh ? '移动镜返回的光' : 'Moving mirror'}</span></div>
      <svg viewBox="0 0 500 148" role="img" aria-label={zh ? '两束返回光波的相对位置决定中心亮度。' : 'Two returning waves. Their relative alignment sets the brightness at the center.'}>
        {[29,74,119].map(y => <path key={y} d={`M7 ${y}h486`} stroke="#d8dadd"/>)}
        <polyline points={reference} stroke="#444c59" fill="none" strokeWidth="3.5" />
        <polyline points={wave(kappa * 2 * Math.PI)} stroke="var(--red)" strokeWidth="3" fill="none" strokeDasharray="9 3" />
      </svg>
      <p className="small"><b>{zh ? '中心亮度' : 'Center brightness'} {Math.round(level*100)}%</b> {zh ? '波峰相遇时更亮，波峰遇到波谷时变暗。' : 'Matching peaks make the center bright. A peak meeting a trough makes it dark.'}</p>
    </> : <>
      <div className="plot-key"><span>{zh ? '镜面位移' : 'Mirror travel'}</span><span>{zh ? '条纹读数' : 'Fringe reading'}</span></div>
      <svg role="img" aria-label={zh ? '实际位移持续增加，条纹读数每隔半个波长回到零。' : 'Mirror travel rises steadily. The fringe reading resets every half wavelength.'} viewBox="0 0 500 148">
        {ticks.map(n => <path key={n} d={`M7 ${135-n*40}h486`} stroke="#dee0e2"/>)}
        {ticks.map(n => <path key={n} d={`M${7+162*n} 15v120`} stroke="#d9dadd" strokeDasharray="3 4"/>)}
        <path d="M7 135 493 15" stroke="#444c59" strokeWidth="2.4"/>
        {[7,169,331].map(left => <g key={left}>
          <path d={`M${left} 135l162 -40`} stroke="var(--red)" strokeWidth="2.6"/>
          {left !== 331 && <path d={`M${left+162} 95v40`} stroke="var(--red)" strokeWidth="1.5" strokeDasharray="4 4"/>}
        </g>)}
        <path d={`M${x} 4v140`} stroke="#121418" strokeOpacity=".48" />
        <circle cx={x} cy={135-40*distance/period} r="5.5" fill="#444c59" stroke="white" strokeWidth="2"/>
        <circle cx={x} cy={135-40*kappa} r="5" fill="var(--red)" stroke="white" strokeWidth="2"/>
      </svg>
      <div className="plot-labels">{ticks.map(n => <span key={n}>{n ? (period * n).toFixed(1) : 0}{n===3 && ' nm'}</span>)}</div>
      <p className="small">{zh ? '镜面向前移动时，红色读数每隔 316.5 纳米就回到零。' : 'As travel increases, the red reading resets every 316.5 nm.'}</p>
    </>}
  </div>
}
