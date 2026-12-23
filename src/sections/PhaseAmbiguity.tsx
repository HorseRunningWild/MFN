import { decomposeDisplacement } from '@/lib/interferometry'

// A reading just below the wrap should never round up to a whole cycle.
function reading(value: number) {
  const rounded = Number(value.toFixed(3))
  return Math.floor(rounded) > Math.floor(value)
    ? Math.floor(value * 10000) / 10000
    : rounded
}

export function PhaseAmbiguity({ distance, zh }: { distance: number; zh: boolean }) {
  const { order, kappa } = decomposeDisplacement(distance)
  return <>
    <div className="phase-equations">
      <div>
        <p className="mini">{zh ? '总相位变化' : 'Total phase change'}</p>
        <math aria-label={zh ? '总相位变化等于四倍圆周率乘镜面位移，再除以波长' : 'Total phase change equals four pi times mirror travel divided by wavelength'}>
          <mrow><mi>Δ</mi><mi>φ</mi></mrow><mo>=</mo><mfrac><mrow><mn>4</mn><mi>π</mi><mi>d</mi></mrow><mi>λ</mi></mfrac>
        </math>
        <span>{reading(2*(order+kappa))}π rad</span>
      </div>
      <div>
        <p className="mini">{zh ? '圈内相位' : 'Wrapped phase'}</p>
        <math aria-label={zh ? '圈内相位等于总相位变化对二倍圆周率取模' : 'Wrapped phase equals total phase change modulo two pi'}>
          <mi>φ</mi><mo>=</mo><mrow><mi>Δ</mi><mi>φ</mi></mrow><mo>mod</mo><mn>2</mn><mi>π</mi>
        </math>
        <span>{reading(2*kappa)}π rad</span>
      </div>
      <div>
        <p className="mini">{zh ? '完整周期与余量' : 'Whole and fractional cycles'}</p>
        <math aria-label={zh ? '镜面位移等于完整周期数加圈内分数，再乘半个波长' : 'Mirror travel equals the number of whole cycles plus the fractional cycle, times half a wavelength'}>
          <mi>d</mi><mo>=</mo><mrow><mo>(</mo><mi>n</mi><mo>+</mo><mi>κ</mi><mo>)</mo></mrow><mfrac><mi>λ</mi><mn>2</mn></mfrac>
        </math>
        <span>n = {order} &nbsp;·&nbsp; κ = {reading(kappa)}</span>
      </div>
    </div>
    <div className="fitting">
      <div>
        <h3>{zh ? '相位为什么有歧义？' : 'Why is the phase ambiguous?'}</h3>
        <p>{zh ? <>镜面移动 <i>d</i>，往返光程就改变 2<i>d</i>。每移动半个波长，光程就多出一个波长，条纹的亮暗又回到原样。在理想情况下，每个像素的光强都满足</> : <>Moving the mirror by <i>d</i> changes the round trip by 2<i>d</i>. Every half wavelength of travel brings the same rings back. In the ideal image, the intensity at each pixel repeats.</>}</p>
        <math aria-label={zh ? '相差整数个半波长的镜面位置，光强相同' : 'Intensity is unchanged when the mirror moves by any integer multiple of half a wavelength'}>
          <mrow><mi>I</mi><mo>(</mo><mi>d</mi><mo>)</mo></mrow><mo>=</mo><mi>I</mi><mo>(</mo><mi>d</mi><mo>+</mo><mi>n</mi><mfrac><mi>λ</mi><mn>2</mn></mfrac><mo>)</mo>
        </math>
        <p>{zh ? <>从条纹中可以估计圈内分数 κ = φ/(2π)。即使图像毫无噪声，<strong>单帧条纹也无法确定完整周期数 <i>n</i></strong>。</> : <>The rings reveal the fraction of a turn κ = φ/(2π). Even in a perfectly clean image, <strong>the number of full turns <i>n</i> remains unknown.</strong></>}</p>
      </div>
      <div>
        <h3>{zh ? '直接拟合图片呢？' : 'Could we fit the image?'}</h3>
        <p>{zh ? '传统拟合反复调整圆心、对比度和相位等参数，让计算出的条纹逐渐贴近照片。论文中的启发式解析算法（HAA）先用差分进化（DE）做全局搜索，再用 L‑BFGS‑B 局部精修。' : 'An image fit adjusts the center, contrast and phase until the predicted rings match the photo. Our fitting baseline (HAA) searches broadly with differential evolution (DE), then refines the best match with L‑BFGS‑B.'}</p>
        <p>{zh ? <>低噪声下，HAA 的误差能低于 1 纳米。但反复搜索通常<strong>每帧需要数百秒</strong>，强噪声下还可能无法收敛。即使拟合得很好，相隔半个波长的多个解也同样吻合。</> : <>With little noise, HAA can reach sub-nanometer error. The search typically took <strong>hundreds of seconds per frame</strong> in our tests and could fail to converge under heavy noise. Even a perfect fit leaves multiple positions equally plausible.</>}</p>
      </div>
    </div>
  </>
}
