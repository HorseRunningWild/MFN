import { useState } from 'react'
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Gauge, Images, Puzzle } from 'lucide-react'

const tabs = [
  { id: 'noise', label: 'Noise + speed', icon: Gauge },
  { id: 'data', label: 'Data efficiency', icon: Images },
  { id: 'ablation', label: 'Ablations', icon: Puzzle },
] as const

type TabId = typeof tabs[number]['id']

const noiseData = [
  { method: 'MFN', value: 16, label: '≈16 nm' },
  { method: 'HAA', value: 100, label: '>100 nm' },
]
const mseData = [
  { method: 'Full MFN', value: 17.8, label: '17.8 nm²' },
  { method: 'Ablate MobileViT', value: 101.5, label: '101.5 nm²' },
]
const accuracyData = [
  { method: 'Full MFN', value: 98.1, label: '98.1%' },
  { method: 'Ablate LSTM', value: 88.9, label: '88.9%' },
]

function ResultBarChart({ data, unit, domain }: { data: { method: string; value: number; label: string }[]; unit: string; domain: [number, number] }) {
  return (
    <div className="result-chart" aria-label={`${unit} comparison: ${data.map((item) => `${item.method} ${item.label}`).join(', ')}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 30, right: 12, left: -12, bottom: 0 }}>
          <XAxis dataKey="method" tick={{ fill: '#f6f6f4', fontSize: 12 }} axisLine={{ stroke: '#62645f' }} tickLine={false} />
          <YAxis domain={domain} tick={{ fill: '#b7bab2', fontSize: 11 }} axisLine={false} tickLine={false} width={48} />
          <Tooltip cursor={{ fill: '#ffffff0a' }} contentStyle={{ background: '#181a18', border: '1px solid #4c4f49', borderRadius: 0, color: '#f6f6f4' }} formatter={(value) => [`${value} ${unit}`, 'Reported value']} />
          <Bar dataKey="value" radius={0} maxBarSize={84}>
            {data.map((entry, index) => <Cell key={entry.method} fill={index === 0 ? '#F7E84C' : '#FF6B35'} />)}
            <LabelList dataKey="label" position="top" fill="#f6f6f4" fontSize={13} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function Evidence() {
  const [active, setActive] = useState<TabId>('noise')

  return (
    <section id="evidence" className="section evidence-section">
      <div className="section-marker">04 / THE EVIDENCE</div>
      <div className="evidence-heading">
        <h2>Precision is useful.<br /><em>Robustness is decisive.</em></h2>
        <p>Three experiments test the claims that matter for deployment: stable accuracy under degradation, fast adaptation with little real data, and a measurable role for each branch.</p>
      </div>

      <div className="evidence-tabs" role="tablist" aria-label="Experimental evidence">
        {tabs.map(({ id, label, icon: Icon }, index) => (
          <button key={id} type="button" role="tab" aria-selected={active === id} aria-controls={`evidence-${id}`} onClick={() => setActive(id)}>
            <span>0{index + 1}</span><Icon size={19} strokeWidth={1.5} aria-hidden="true" />{label}
          </button>
        ))}
      </div>

      {active === 'noise' && (
        <div id="evidence-noise" className="evidence-panel" role="tabpanel">
          <div className="evidence-panel-copy">
            <span className="evidence-tag">MIXED NOISE / η = 40</span>
            <h3>The iterative fit breaks.<br />The forward pass holds.</h3>
            <p>At the highest tested noise intensity, MFN reports an average prediction error of about 16 nm. HAA exceeds 100 nm RMSE as unstable phase fitting takes over.</p>
            <small>HAA is plotted at 100 nm solely to visualize its stated lower bound.</small>
          </div>
          <ResultBarChart data={noiseData} unit="nm RMSE" domain={[0, 120]} />
          <div className="speed-ledger">
            <span>INFERENCE TIME / FRAME</span>
            <div><strong>≈10 ms</strong><p>MFN · one forward pass<br />NVIDIA L40 GPU</p></div>
            <div><strong>10²–10³ s</strong><p>HAA · iterative optimization<br />Typical-to-capped runtime</p></div>
            <p className="speed-note">Over four orders of magnitude reported speedup. HAA runs exceeding 10⁴ s without a valid solution are not assigned a fabricated chart value.</p>
          </div>
        </div>
      )}

      {active === 'data' && (
        <div id="evidence-data" className="evidence-panel data-panel" role="tabpanel">
          <div className="data-hero-number">
            <strong>0.24<small>%</small></strong>
            <span>OF THE PRETRAINING<br />DATA VOLUME</span>
          </div>
          <div className="data-copy">
            <h3>About 500 real frames.<br />Enough to cross the domain gap.</h3>
            <p>Once the fine-tuning set exceeds roughly 5×10² images, validation accuracy reaches 0.9 in fewer than 30 epochs. With more data, convergence drops below 6 epochs and test accuracy stabilizes around 98%.</p>
            <div className="dataset-ratio" aria-label="500 real images compared with 200000 simulated images">
              <span className="dataset-real" />
              <span className="dataset-simulated" />
            </div>
            <div className="dataset-labels"><span>≈500 REAL</span><span>200,000 SIMULATED</span></div>
          </div>
          <div className="data-ledger">
            <div><strong>2.5×10³</strong><span>Fixed test images</span></div>
            <div><strong>&lt;30</strong><span>Epochs to 0.9 validation accuracy</span></div>
            <div><strong>10–15 min</strong><span>Fine-tuning duration</span></div>
          </div>
        </div>
      )}

      {active === 'ablation' && (
        <div id="evidence-ablation" className="evidence-panel ablation-panel" role="tabpanel">
          <div className="ablation-copy">
            <span className="evidence-tag">PRETRAINING ABLATION</span>
            <h3>Global context matters.</h3>
            <p>Removing MobileViT raises final validation MSE from 17.8 to 101.5 nm². Full MFN corresponds to ≈4.22 nm regression precision.</p>
          </div>
          <ResultBarChart data={mseData} unit="nm² MSE" domain={[0, 120]} />
          <div className="ablation-copy">
            <span className="evidence-tag">FINE-TUNING ABLATION</span>
            <h3>Temporal context matters.</h3>
            <p>Removing the LSTM reduces final order-classification accuracy from 98.1% to 88.9%—a 9.2 percentage-point difference.</p>
          </div>
          <ResultBarChart data={accuracyData} unit="% accuracy" domain={[0, 100]} />
          <p className="ablation-note">CNN ablation also produces larger fluctuations and wider error bars; because the paper does not state one final numeric MSE for that run, no bar is invented here.</p>
        </div>
      )}

      <div className="evidence-source">SOURCE CHECK / Main text §4.1–4.3, Figs. 5–7; uncertainty definitions in Supplement §6. The percentage-point difference is recomputed as 98.1 − 88.9 = 9.2. No undigitized curve values are presented as data.</div>
    </section>
  )
}
