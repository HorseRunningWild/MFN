import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { InterferogramCanvas } from '@/components/InterferogramCanvas'
import { HALF_WAVELENGTH_NM as period, generateInterferogram } from '@/lib/interferometry'

const sequenceSize = 128
const fraction = period / 4
const frames = [0, 1, 2, 3, 4]
const data = [
  { name: 'A', order: 0, color: '#ffc19e' },
  { name: 'B', order: 1, color: '#80d6df' },
]
function sequence(order: number, disturbed: boolean) {
  // A toy settling profile. Both sequences advance a quarter-cycle modulo 2π.
  // The longer step has a larger transient contrast loss by construction.
  return frames.map(i => {
    const transient = [0, .67, 1, .58, .34][i] * (order === 0 ? .2 : 1)
    const strength = disturbed ? transient : 0
    const image = generateInterferogram({
      displacement: i * (order * period + fraction),
      noise: disturbed ? 3 + 9 * strength : 0,
      contrast: .96 - .55 * strength, seed: 101 + i, size: sequenceSize,
    })
    const mean = image.reduce((sum, x) => sum + x, 0) / image.length
    const variance = image.reduce((sum, x) => sum + (x - mean) ** 2, 0) / image.length
    return { image, variance }
  })
}

export function Architecture({ zh }: { zh: boolean }) {
  const [disturbed, setDisturbed] = useState(true)
  const [motion, setMotion] = useState(1)
  const sequences = useMemo(() => data.map(d => sequence(d.order, disturbed)), [disturbed])
  const max = Math.max(...sequences.flat().map(f => f.variance))
  const min = Math.min(...sequences.flat().map(f => f.variance))
  const y = (v: number) => 106 - (v - min) * 88 / (max - min || 1)
  return (
    <section id="architecture" className="dark model">
      <div className="wrap">
        <div className="section-intro">
          <div>
            <p className="kicker">{zh ? '多模态融合网络 · MFN' : 'Multimodal Fusion Network'}</p>
            <h2>{zh ? <>噪声里藏着<br/><em>缺失的圈数。</em></> : <>A clue hidden<br/><em>in the noise.</em></>}</h2>
          </div>
          <div className="body-copy">
            <p>{zh ? '我们用压电陶瓷（PZT）推动镜子。它的响应与之前的运动有关，条纹中也会出现细微的扰动。它们原本让条纹更难拟合，但其中随运动规律变化的部分，恰好透露了镜子是怎么动的。' : 'A piezoelectric ceramic (PZT) moves the mirror. Its response depends on its recent motion. Small disturbances make the rings harder to measure, but some vary predictably with that motion.'}</p>
            <p>{zh ? <><strong>这些变化能帮我们数圈吗？</strong>我们让一种能记住前几帧信息的神经网络（LSTM）学习这些变化与完整周期数之间的关系。</> : <><strong>Could those disturbances help us count cycles?</strong> We trained a neural network with short-term memory, an LSTM, to learn how changes across a few frames relate to the missing count.</>}</p>
          </div>
        </div>
        <div className="history">
          <div className="history-header">
            <div>
              <span className="mini">{zh ? '五帧模拟序列' : 'Five simulated frames'}</span>
              <h3>{zh ? '两种步长，逐帧对比' : 'Two ways to move the mirror'}</h3>
            </div>
            <div className="options invert" role="group" aria-label={zh ? '设置模拟条件' : 'Simulation conditions'}>
              <button type="button" onClick={() => setDisturbed(false)} aria-pressed={!disturbed}>{zh ? '理想光路' : 'Ideal optics'}</button>
              <button type="button" onClick={() => setDisturbed(true)} aria-pressed={disturbed}>{zh ? '加入装置扰动' : 'With disturbance'}</button>
            </div>
          </div>
          <div className="history-content">
            <div className="sequences">
              {data.map(({ name, order }, row) => <div key={name} className="strip">
                <div className="strip-label"><b>{name}</b><span>{(fraction + order * period).toFixed(1)} nm<small>{zh ? '每步' : 'per step'}</small></span></div>
                {sequences[row].map(({ image }, i) => <InterferogramCanvas key={i} size={sequenceSize} data={image} label={zh ? `序列 ${name} 的第 ${i+1} 帧` : `Sequence ${name}, frame ${i+1}`}/>)}
              </div>)}
            </div>
            <div className="trace">
              <div className="trace-title"><span>{zh ? '亮度方差' : 'Intensity variance'}</span><div><span>A</span><span>B</span></div></div>
              <svg viewBox="0 0 328 126" role="img" aria-label={disturbed ? (zh ? '两条方差曲线分开。' : 'The two variance traces separate.') : (zh ? '两条方差曲线完全重合。' : 'The two variance traces coincide.')}>
                {[18,62,106].map(v => <path key={v} d={`M10 ${v}h308`} stroke="#ffffff23"/>)}
                {data.map(({ name,color }, idx) => <g key={name}>
                  <polyline points={sequences[idx].map(({variance}, i) => (10 + 77*i)+','+y(variance)).join(' ')} fill="none" stroke={color} strokeDasharray={idx===1 ? '6 5' : undefined} strokeWidth={idx===0 ? 2.8 : 2.2}/>
                  {sequences[idx].map(({variance},i) => <circle key={i} cx={10+77*i} cy={y(variance)} r={idx===0 ? 5 : 3.5} fill={color}/>)}
                </g>)}
              </svg>
              <div className="trace-times"><span>{zh ? '第 1 帧' : 'Frame 1'}</span><span>{zh ? '第 5 帧' : 'Frame 5'}</span></div>
            </div>
          </div>
          <p className="history-caption" aria-live="polite">{disturbed
            ? (zh ? '加入与移动相关的扰动后，两组条纹的明暗反差随时间发生了不同的变化。亮度方差曲线记录了这种差别。' : 'A motion-dependent disturbance changes the contrast of the rings. The two histories now separate when we track how much pixel brightness varies within each frame.')
            : (zh ? '每一步，B 都比 A 多走一个完整周期。理想条件下，两组画面逐帧相同，亮度方差曲线也完全重合。' : 'B moves one extra cycle at every step. With ideal optics, each pair of frames looks identical and the two traces overlap exactly.')}</p>
        </div>
        <p className="model-note">{zh ? '这是原理示意。我们给两种运动设定了不同的对比度变化，再从图中计算亮度方差。下方例子用设定的步长演算，实验准确率见结果部分。' : 'In this illustration we prescribe different changes in contrast and compute variance from the resulting images. The examples below use known steps. Measured model accuracy follows in Results.'}</p>
        <div className="two-questions">
          <div className="solve-copy">
            <h3>{zh ? '把位移拆成两个问题' : 'One distance, two questions'}</h3>
            <p>{zh ? '图像能告诉我们一个周期内走了多远。要知道额外走过多少个完整周期，也就是跃变阶数，MFN 会把图像和最近 2 至 5 帧的统计变化结合起来。' : 'The rings reveal the distance within a cycle. To estimate the number of whole cycles, called the order, MFN combines image features with the history of the last two to five frames.'}</p>
            <div className="options invert" role="group" aria-label={zh ? '选择运动示例' : 'Choose a motion example'}>
              {data.map(({ name,order }) => <button key={name} type="button" onClick={() => setMotion(order)} aria-pressed={motion === order}>{zh ? '运动' : 'Motion'} {name}</button>)}
            </div>
          </div>
          <div className="solution" aria-live="polite">
            <div><p>{zh ? '一个周期内走了多远？' : 'How far within a cycle?'}<small>{zh ? '图像分支 · 回归' : 'Image features · Regression'}</small></p><strong>{fraction.toFixed(1)} <small>nm</small></strong></div>
            <div><p>{zh ? '多走了几个完整周期？' : 'How many whole cycles?'}<small>{zh ? '图像分支 + LSTM · 分类' : 'Image features + LSTM · Classification'}</small></p><strong>{motion} <small>× {period.toFixed(1)} nm</small></strong></div>
            <div><p>{zh ? '每步位移' : 'Distance per step'}</p><strong>{(fraction+motion*period).toFixed(1)} <small>nm</small></strong></div>
          </div>
        </div>
        <details className="further">
          <summary>{zh ? '查看网络结构与训练方法' : 'Inside the network and training process'}<Plus size={20}/></summary>
          <div className="network-detail">
            <div><h4>{zh ? '图像特征' : 'Image features'}</h4><p>{zh ? '三个卷积神经网络分别处理原始条纹、相邻帧的绝对差值和频谱。MobileViT 把三者放在一起，寻找整幅图像中的联系。回归头用这两路特征估计一个周期内的位移。' : 'Three convolutional networks each read one view of a frame — the rings, the absolute difference from the previous frame, or the Fourier spectrum. MobileViT reads all three views together. The regression head uses both image branches to estimate the distance within one cycle.'}</p></div>
            <div><h4>{zh ? '时间信息' : 'Temporal features'}</h4><p>{zh ? '长短期记忆网络（LSTM）读取连续 2 至 5 帧的七项统计量，包括亮度方差和图像熵。分类头把这一路与图像特征结合，从 −2、−1、0、1、2 中选出带符号的阶数。' : 'A long short-term memory network (LSTM) follows seven descriptors per frame, including intensity variance and image entropy. The order head combines this history with both image branches and selects a signed order from −2, −1, 0, 1 or 2.'}</p></div>
            <div><h4>{zh ? '先模拟，再微调' : 'From simulation to the lab'}</h4><p>{zh ? '先用约 20 万张模拟干涉图预训练图像分支。再用真实序列微调，启用 LSTM 和分类头。两个预测头的隐藏特征受到正交约束，减少重复信息。' : 'About 200,000 simulated images teach the image branches fine displacement. Fine-tuning on real sequences activates the LSTM and order head. A soft orthogonality constraint discourages the two heads from learning redundant features.'}</p></div>
          </div>
        </details>
      </div>
    </section>
  )
}
