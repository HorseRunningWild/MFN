import { ArrowDown, IterationCcw, Network } from 'lucide-react'

export function Question() {
  return (
    <section id="question" className="section question-section">
      <div className="section-marker">01 / THE AMBIGUITY</div>
      <div className="question-heading">
        <h2>A phase gives you<br />a fraction. <em>Not the<br />whole distance.</em></h2>
        <div className="question-intro">
          <p>
            Single-wavelength Michelson interferometry is extraordinarily sensitive. But once displacement exceeds half a wavelength, the interference signal becomes non-unique.
          </p>
          <p>
            MFN separates the measurement into two different questions: <strong>which integer order?</strong> and <strong>where inside that order?</strong>
          </p>
          <a className="text-link" href="#lab">See the decomposition <ArrowDown size={17} aria-hidden="true" /></a>
        </div>
      </div>

      <div className="equation-stage" aria-label="Displacement equals half wavelength times integer order plus fractional order">
        <div className="equation-main">
          <span>ΔL</span><span>=</span><span className="fraction"><i>λ</i><i>2</i></span><span>( n + κ )</span>
        </div>
        <div className="equation-labels">
          <div><strong>n</strong><span>INTEGER ORDER</span><p>A discrete classification problem.</p></div>
          <div><strong>κ</strong><span>FRACTIONAL ORDER</span><p>A continuous regression problem.</p></div>
          <div><strong>λ / 2</strong><span>633.02 / 2 nm</span><p>The physical scale in this experiment.</p></div>
        </div>
      </div>

      <div className="route-comparison">
        <article className="route-old">
          <IterationCcw size={30} strokeWidth={1.4} aria-hidden="true" />
          <span className="route-label">CONVENTIONAL / HAA</span>
          <h3>Fit. Refine. Repeat.</h3>
          <p>Differential evolution performs global search, then L-BFGS-B refines parameters. Severe noise can destabilize convergence and inflate runtime.</p>
          <div className="route-flow"><span>IMAGE</span><b>→</b><span>GLOBAL SEARCH</span><b>→</b><span>LOCAL FIT</span></div>
        </article>
        <article className="route-new">
          <Network size={30} strokeWidth={1.4} aria-hidden="true" />
          <span className="route-label">PROPOSED / MFN</span>
          <h3>Two heads. One measurement.</h3>
          <p>A single forward pass fuses complementary observables, then predicts sub-λ/2 displacement and integer order through separate heads.</p>
          <div className="route-flow"><span>IMAGE + TIME</span><b>→</b><span>FUSION</span><b>→</b><span>n + κ</span></div>
        </article>
      </div>
    </section>
  )
}
