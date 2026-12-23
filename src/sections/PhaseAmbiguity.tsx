import { centerBrightness, decomposeDisplacement, HALF_WAVELENGTH_NM as period } from '@/lib/interferometry'

// A reading just below the wrap should never round up to a whole cycle.
function reading(value: number) {
  const rounded = Number(value.toFixed(3))
  return Math.floor(rounded) > Math.floor(value)
    ? Math.floor(value * 10000) / 10000
    : rounded
}

const ticks = [0, 1, 2, 3]
const xAt = (cycles: number) => 7 + cycles * 162
const yAt = (cycles: number) => 9 + (1 - centerBrightness(cycles)) * 76
const curve = Array.from({ length: 301 }, (_, i) => `${xAt(i/100)},${yAt(i/100)}`).join(' ')

export function PhaseAmbiguity({ distance, zh, onMove }: {
  distance: number; zh: boolean; onMove: (nm: number) => void
}) {
  const { order, kappa } = decomposeDisplacement(distance)
  const cycles = order + kappa
  const brightness = Math.round(100 * centerBrightness(kappa))
  return <>
    <div id="phase" className="phase-equations">
      <div>
        <p className="mini">{zh ? '总相位变化' : 'Total phase change'}</p>
        <math aria-label={zh ? '总相位变化等于四倍圆周率乘镜面位移，再除以波长' : 'Total phase change equals four pi times mirror travel divided by wavelength'}>
          <mrow><mi>Δ</mi><mi>φ</mi></mrow><mo>=</mo><mfrac><mrow><mn>4</mn><mi>π</mi><mi>d</mi></mrow><mi>λ</mi></mfrac>
        </math>
        <span>{reading(2*cycles)}π rad</span>
      </div>
      <div>
        <p className="mini">{zh ? '中心相对亮度' : 'Center brightness'}</p>
        <math aria-label={zh ? '理想中心光强除以最大光强，等于一加相位差的余弦，再除以二' : 'Ideal center intensity divided by its maximum equals one plus the cosine of the phase difference, all divided by two'}>
          <mfrac><mi>I</mi><msub><mi>I</mi><mi>max</mi></msub></mfrac><mo>=</mo>
          <mfrac><mrow><mn>1</mn><mo>+</mo><mi>cos</mi><mo>(</mo><mi>Δ</mi><mi>φ</mi><mo>)</mo></mrow><mn>2</mn></mfrac>
        </math>
        <span>{brightness}%</span>
      </div>
      <div>
        <p className="mini">{zh ? '圈内相位' : 'Wrapped phase'}</p>
        <math aria-label={zh ? '圈内相位等于总相位变化对二倍圆周率取模' : 'Wrapped phase equals total phase change modulo two pi'}>
          <mi>φ</mi><mo>=</mo><mrow><mi>Δ</mi><mi>φ</mi></mrow><mo>mod</mo><mn>2</mn><mi>π</mi>
        </math>
        <span>{reading(2*kappa)}π rad</span>
      </div>
      <div>
        <p className="mini">{zh ? '完整周期与余量' : 'Cycles and fraction'}</p>
        <math aria-label={zh ? '镜面位移等于完整周期数加圈内分数，再乘半个波长' : 'Mirror travel equals the number of whole cycles plus the fractional cycle, times half a wavelength'}>
          <mi>d</mi><mo>=</mo><mrow><mo>(</mo><mi>n</mi><mo>+</mo><mi>κ</mi><mo>)</mo></mrow><mfrac><mi>λ</mi><mn>2</mn></mfrac>
        </math>
        <span>n = {order} &nbsp;·&nbsp; κ = {reading(kappa)}</span>
      </div>
    </div>
    <div className="fitting">
      <div>
        <h3>{zh ? '相位为什么有歧义？' : 'Why is the phase ambiguous?'}</h3>
        <p>{zh ? '镜子前进或后退半个波长，光往返一趟，相位差就增加或减少 2π。亮度取决于余弦值，转一整圈后，亮度又回到原样。' : 'Move the mirror half a wavelength in either direction. The round trip adds or subtracts 2π of phase. Brightness depends on the cosine, which repeats after a full turn.'}</p>
        <math aria-label={zh ? '相位差加上或减去二倍圆周率，余弦值不变' : 'The cosine of the phase difference plus or minus two pi equals the cosine of the phase difference'}>
          <mi>cos</mi><mo>(</mo><mi>Δ</mi><mi>φ</mi><mo>±</mo><mn>2</mn><mi>π</mi><mo>)</mo>
          <mo>=</mo><mi>cos</mi><mo>(</mo><mi>Δ</mi><mi>φ</mi><mo>)</mo>
        </math>
        <figure className="cosine-plot">
          <svg viewBox="0 0 500 94" role="img" aria-label={zh ? '红点表示当前亮度，空心点表示相差整圈的相位，亮度相同。' : 'The filled dot marks the current brightness. Open dots a whole number of cycles away have the same brightness.'}>
            {[9,47,85].map(y => <path key={y} d={`M7 ${y}h486`} stroke="var(--line)"/>)}
            {ticks.map(n => <path key={n} d={`M${xAt(n)} 9v76`} stroke="var(--line)"/>)}
            <polyline points={curve} stroke="#444c59" fill="none" strokeWidth="2.6" />
            <path d={`M7 ${yAt(kappa)}h486`} stroke="var(--red)" strokeDasharray="5 4" strokeWidth="1.6"/>
            {ticks.filter(n => n + kappa <= 3).map(n =>
              <circle key={n} cx={xAt(n + kappa)} cy={yAt(kappa)} r={n===order ? 6 : 5} fill={n===order ? 'var(--red)' : 'white'} stroke="var(--red)" strokeWidth="2"/>
            )}
          </svg>
          <div className="plot-labels">{ticks.map(n => <span key={n}>{n ? `${n*2}π` : 0}</span>)}</div>
          <figcaption>
            <span>Δφ = {reading(2*cycles)}π &nbsp;·&nbsp; <b>{brightness}%</b></span>
            <div className="options">
              <button type="button" disabled={cycles < 1} onClick={() => onMove((cycles - 1)*period)}
                aria-label={zh ? '镜子后退半个波长，相位减 2π' : 'Move the mirror back half a wavelength, minus 2π'}>−2π</button>
              <button type="button" disabled={cycles > 2} onClick={() => onMove((cycles + 1)*period)}
                aria-label={zh ? '镜子前进半个波长，相位加 2π' : 'Move the mirror forward half a wavelength, plus 2π'}>+2π</button>
            </div>
          </figcaption>
        </figure>
        <p>{zh ? <>点击 ±2π，红点左右移动，高度不变。条纹能告诉我们圈内分数 κ = φ/(2π)，却<strong>无法确定完整周期数 <i>n</i></strong>。</> : <>Step by ±2π. The dot moves but its height stays the same. The rings reveal the fraction κ = φ/(2π), yet <strong>the number of full turns <i>n</i> remains unknown.</strong></>}</p>
      </div>
      <div>
        <h3>{zh ? '直接拟合图片呢？' : 'Could we fit the image?'}</h3>
        <p>{zh ? '传统拟合反复调整圆心、对比度和相位等参数，让计算出的条纹逐渐贴近照片。论文中的启发式解析算法（HAA）先用差分进化（DE）做全局搜索，再用 L‑BFGS‑B 局部精修。' : 'An image fit adjusts the center, contrast and phase until the predicted rings match the photo. Our fitting baseline (HAA) searches broadly with differential evolution (DE), then refines the best match with L‑BFGS‑B.'}</p>
        <p>{zh ? <>低噪声下，HAA 的误差能低于 1 纳米。但反复搜索通常<strong>每帧需要数百秒</strong>，强噪声下还可能无法收敛。</> : <>With little noise, HAA can reach sub-nanometer error. The search typically took <strong>hundreds of seconds per frame</strong> in our tests and could fail to converge under heavy noise.</>}</p>
        <math aria-label={zh ? '相差半个波长的镜面位置，光强相同' : 'Intensity repeats when the mirror moves by half a wavelength'}>
          <mrow><mi>I</mi><mo>(</mo><mi>d</mi><mo>)</mo></mrow><mo>=</mo><mi>I</mi><mo>(</mo><mi>d</mi><mo>±</mo><mfrac><mi>λ</mi><mn>2</mn></mfrac><mo>)</mo>
        </math>
        <p>{zh ? <>即使能完美拟合，<strong>相隔半个波长的多个解也同样吻合</strong>。理想情况下，整幅图的每个像素都会重复。</> : <>Even a perfect fit leaves <strong>several equally valid positions</strong>. Half a wavelength apart, the ideal patterns match at every pixel.</>}</p>
      </div>
    </div>
  </>
}
