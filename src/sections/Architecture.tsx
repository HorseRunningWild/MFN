import { useState } from 'react'
import { ArrowDownRight, ScanLine } from 'lucide-react'

const branches = [
  {
    id: 'cnn', number: '01', name: 'Parallel CNNs', color: 'orange', tag: 'LOCAL / 3 × 128 D',
    title: 'Three views of one fringe.',
    text: 'Raw interferograms, frame differences and FFT representations enter separate single-channel convolutional subnetworks. Each preserves modality-specific local structure before fusion.',
    detail: 'Spatial phase · motion patterns · frequency distribution',
  },
  {
    id: 'vit', number: '02', name: 'MobileViT', color: 'yellow', tag: 'GLOBAL / PSEUDO-RGB',
    title: 'Context beyond a local patch.',
    text: 'The three image modalities are stacked as pseudo-RGB input. Transformer self-attention models long-range dependencies and cross-channel interactions that complement the CNN features.',
    detail: 'Global fringe organization · cross-modal context',
  },
  {
    id: 'lstm', number: '03', name: 'Temporal LSTM', color: 'green', tag: 'SEQUENCE / 7 SCALARS',
    title: 'Noise has a history.',
    text: 'A short sliding window of seven scalar descriptors is encoded by an LSTM. This branch activates during fine-tuning and supplies temporal evidence to the order-classification head.',
    detail: 'Noise evolution · order transitions · short-term dynamics',
  },
]

export function Architecture() {
  const [active, setActive] = useState('cnn')
  const selected = branches.find((branch) => branch.id === active) ?? branches[0]

  return (
    <section id="architecture" className="section architecture-section">
      <div className="section-marker">02 / THE ARCHITECTURE</div>
      <div className="architecture-heading">
        <h2>Three branches.<br /><em>Two kinds of knowing.</em></h2>
        <p>Local phase structure, global spatial context and temporal statistics converge into a 640-dimensional multimodal representation—then split into physically distinct outputs.</p>
      </div>

      <div className="branch-tabs" role="tablist" aria-label="MFN feature branches">
        {branches.map((branch) => (
          <button
            key={branch.id}
            type="button"
            role="tab"
            aria-selected={active === branch.id}
            aria-controls="branch-detail"
            className={`branch-tab panel-${branch.color}`}
            onClick={() => setActive(branch.id)}
          >
            <span>{branch.number}</span>
            <strong>{branch.name}</strong>
            <small>{branch.tag}</small>
            <ArrowDownRight size={26} strokeWidth={1.4} aria-hidden="true" />
          </button>
        ))}
      </div>

      <div id="branch-detail" className={`branch-detail detail-${selected.color}`} role="tabpanel">
        <div>
          <span className="branch-detail-tag">{selected.tag}</span>
          <h3>{selected.title}</h3>
        </div>
        <div>
          <p>{selected.text}</p>
          <span className="branch-detail-foot">{selected.detail}</span>
        </div>
      </div>

      <div className="fusion-diagram">
        <div className="fusion-inputs">
          <span className="fusion-orange">CNN</span>
          <span className="fusion-yellow">MobileViT</span>
          <span className="fusion-green">LSTM</span>
        </div>
        <div className="fusion-lines" aria-hidden="true"><i /><i /><i /></div>
        <div className="fusion-core">
          <ScanLine size={34} strokeWidth={1.3} aria-hidden="true" />
          <strong>640 D</strong>
          <span>MULTIMODAL FUSION</span>
        </div>
        <div className="fusion-arrow" aria-hidden="true">→</div>
        <div className="prediction-heads">
          <article>
            <span>HEAD A / REGRESSION</span>
            <strong>0 → λ / 2</strong>
            <p>Continuous fractional displacement from CNN + MobileViT features.</p>
          </article>
          <article>
            <span>HEAD B / CLASSIFICATION</span>
            <strong>{'{−2, −1, 0, 1, 2}'}</strong>
            <p>Discrete interference order from all three feature branches.</p>
          </article>
          <div className="orthogonality-note">
            <span>ORTHOGONALITY REGULARIZER</span>
            <p>A soft constraint penalizes correlation between final hidden representations, encouraging the two heads to separate continuous and discrete cues.</p>
          </div>
        </div>
      </div>

      <div className="training-ledger">
        <article>
          <span>STAGE 01 / SIMULATION</span>
          <h3>Learn the optical prior.</h3>
          <p>About 200,000 simulated interferograms pretrain the CNN + MobileViT displacement pathway. The LSTM and order head remain uninitialized.</p>
        </article>
        <article>
          <span>STAGE 02 / REAL SEQUENCES</span>
          <h3>Adapt with minimal calibration.</h3>
          <p>Roughly 500 real images fine-tune the system. Spatial priors are partially frozen while the LSTM and both prediction heads optimize jointly.</p>
        </article>
        <article className="loss-ledger">
          <span>JOINT OBJECTIVE</span>
          <p><b>L</b> = 1.0 <b>L</b><sub>disp</sub> + 0.5 <b>L</b><sub>order</sub> + 0.05 <b>L</b><sub>orth</sub></p>
          <small>Adam · learning rate 1×10⁻⁴ · weight decay 5×10⁻⁵</small>
        </article>
      </div>
    </section>
  )
}
