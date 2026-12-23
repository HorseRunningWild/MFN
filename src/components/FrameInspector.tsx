import { useDeferredValue, useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import { InterferogramCanvas } from './InterferogramCanvas'
import {
  SIMULATION_SIZE,
  extractScalarFeatures,
  frameDifference,
  generateInterferogram,
  normalizedFft,
} from '@/lib/interferometry'
import './frame-inspector.css'

const presets = [
  { en: 'Clean', zh: '清晰', noise: 0, contrast: 96 },
  { en: 'Light noise', zh: '轻微噪声', noise: 6, contrast: 90 },
  { en: 'Heavy noise', zh: '强噪声', noise: 36, contrast: 68 },
]

const featureNames = [
  '归一化帧序号', '平均亮度', '亮度方差', '水平条纹峰数',
  '低频能量占比', '频谱质心偏移', '图像熵',
]

type InspectorProps = { displacement: number; zh: boolean }

export function FrameInspector({ displacement, zh }: InspectorProps) {
  const [open, setOpen] = useState(false)
  const [noise, setNoise] = useState(presets[1].noise)
  const [contrast, setContrast] = useState(presets[1].contrast)

  return (
    <details className="frame-inspector" onToggle={e => setOpen(e.currentTarget.open)}>
      <summary>
        {zh ? '查看模型的图像输入' : 'Explore the image inputs'}
        <Plus aria-hidden="true" size={19} />
      </summary>
      {open && (
        <div className="fi-body">
          <div className="fi-controls">
            <div className="fi-presets" role="group" aria-label={zh ? '图像预设' : 'Image presets'}>
              {presets.map(preset => (
                <button
                  type="button"
                  key={preset.en}
                  aria-pressed={noise === preset.noise && contrast === preset.contrast}
                  onClick={() => { setNoise(preset.noise); setContrast(preset.contrast) }}
                >
                  {zh ? preset.zh : preset.en}
                </button>
              ))}
            </div>
            <label>
              {zh ? '噪声强度' : 'Noise level'} <span>{noise} / 40</span>
              <input type="range" min="0" max="40" value={noise}
                aria-label={zh ? '噪声强度' : 'Noise level'}
                onChange={e => setNoise(e.currentTarget.valueAsNumber)} />
            </label>
            <label>
              {zh ? '条纹对比度' : 'Fringe contrast'} <span>{contrast}%</span>
              <input type="range" min="20" max="100" value={contrast}
                aria-label={zh ? '条纹对比度' : 'Fringe contrast'} aria-valuetext={contrast + '%'}
                onChange={e => setContrast(e.currentTarget.valueAsNumber)} />
            </label>
          </div>
          <FrameViews displacement={displacement} zh={zh} noise={noise} contrast={contrast} />
        </div>
      )}
    </details>
  )
}

function FrameViews({ displacement, zh, noise, contrast }: InspectorProps & { noise: number; contrast: number }) {
  const distance = useDeferredValue(displacement)
  const { current, difference, fft, features } = useMemo(() => {
    const settings = { noise, contrast: contrast / 100 }
    const current = generateInterferogram({ ...settings, displacement: distance })
    const previous = generateInterferogram({ ...settings, displacement: distance - 8, seed: 23 })
    const { image, spectrum } = normalizedFft(current)
    return {
      current,
      difference: frameDifference(current, previous),
      fft: image,
      features: extractScalarFeatures(current, spectrum, 4, 5),
    }
  }, [distance, noise, contrast])

  const views = [
    { data: current, name: zh ? '原图' : 'Camera image',
      caption: zh ? '模拟相机记录的明暗条纹。' : 'The light and dark rings a camera would see.' },
    { data: difference, name: zh ? '帧差' : 'Frame difference',
      caption: zh ? '越亮的地方，相比上一帧变化越大。' : 'Brighter pixels changed more since the previous frame.' },
    { data: fft, name: zh ? '频谱' : 'Spectrum (FFT)',
      caption: zh ? '离中心越远，代表的条纹间距越小。' : 'Closer ring spacing appears farther from the center.' },
  ]

  return (
    <div className="fi-data">
      <div className="fi-views">
        {views.map(({ data, name, caption }) => (
          <figure key={name}>
            <InterferogramCanvas data={data} size={SIMULATION_SIZE} label={name} />
            <figcaption><strong>{name}</strong>{caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="fi-features">
        <strong>{zh ? '这一帧的七个数值' : 'Seven values from this frame'}</strong>
        <dl>
          {features.map((feature, index) => (
            <div key={feature.symbol}>
              <dt>{zh ? featureNames[index] : feature.name}</dt>
              <dd>{feature.display}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="fi-note">
        {zh
          ? '这里展示五帧模拟序列的最后一帧。与上一帧相比，镜面前进了 8 nm。LSTM 读取连续几帧的这七个数值，学习它们随时间的变化。'
          : 'This is the last of five simulated frames. The mirror advanced 8 nm since the previous frame. The LSTM follows how these seven values evolve across frames.'}
      </p>
    </div>
  )
}
