import { useState } from 'react'
import { ArrowUpRight, Check, Copy, Download, Github } from 'lucide-react'

const citation = `@article{jia2026multimodal,
  title   = {Multimodal fusion network for micro-displacement measurement via Michelson interferometer},
  author  = {Jia, Zixing and Li, Jiawei and Li, Xin and Kuang, Zheng and Chen, Yuehua and Chen, Ziping and Lin, Xudong},
  journal = {Optics \\& Laser Technology},
  volume  = {201},
  pages   = {115225},
  year    = {2026},
  doi     = {10.1016/j.optlastec.2026.115225}
}`

export function PaperSection() {
  const [copyStatus, setCopyStatus] = useState('Copy BibTeX')

  const copyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citation)
      setCopyStatus('Copied')
      window.setTimeout(() => setCopyStatus('Copy BibTeX'), 1800)
    } catch {
      setCopyStatus('Select text to copy')
    }
  }

  const downloadCitation = () => {
    const url = URL.createObjectURL(new Blob([citation], { type: 'text/plain;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'mfn-2026.bib'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section id="paper" className="section paper-section">
      <div className="section-marker">05 / THE PAPER</div>
      <div className="paper-grid">
        <div className="paper-main">
          <span className="paper-venue">FULL LENGTH ARTICLE / OPEN ACCESS</span>
          <h2>Multimodal fusion network for micro-displacement measurement via Michelson interferometer</h2>
          <p className="paper-authors">Zixing Jia<sup>1</sup>, Jiawei Li<sup>1</sup>, Xin Li<sup>1</sup>, Zheng Kuang, Yuehua Chen, Ziping Chen &amp; Xudong Lin</p>
          <p className="paper-equal"><sup>1</sup> These authors contributed equally.</p>
          <div className="paper-affiliations">
            <p>School of Physics and Astronomy, Sun Yat-sen University</p>
            <p>TianQin Research Center for Guangdong Gravitational Physics · Frontiers Science Center for TianQin · Gravitational Wave Research Center of CNSA</p>
          </div>
          <div className="paper-actions">
            <a className="button button-primary" href="https://doi.org/10.1016/j.optlastec.2026.115225" target="_blank" rel="noreferrer">Read at DOI <ArrowUpRight size={17} aria-hidden="true" /></a>
            <a className="button button-outline" href="https://github.com/HorseRunningWild/MFN" target="_blank" rel="noreferrer"><Github size={17} aria-hidden="true" /> Source repository</a>
          </div>
          <div className="publication-ledger">
            <div><span>JOURNAL</span><strong>Optics &amp; Laser Technology</strong></div>
            <div><span>VOLUME / ARTICLE</span><strong>201 / 115225</strong></div>
            <div><span>PUBLISHED</span><strong>2 April 2026</strong></div>
            <div><span>LICENSE</span><strong>CC BY-NC-ND 4.0</strong></div>
          </div>
        </div>

        <aside className="limits-panel">
          <span>BOUNDARIES / NOT CLAIMS</span>
          <h3>What still limits the measurement.</h3>
          <ul>
            <li><strong>Calibration.</strong> Voltage–displacement calibration primarily limits displacement-head accuracy during fine-tuning.</li>
            <li><strong>Range.</strong> Experiments focus on 0–2 μm; larger displacements may require different parameters and optimization.</li>
            <li><strong>Physical noise.</strong> Sensor dynamics, actuator hysteresis, mounting and synchronization contribute to system uncertainty.</li>
            <li><strong>Availability.</strong> The paper states that data will be made available upon request.</li>
          </ul>
        </aside>
      </div>

      <div className="citation-block">
        <div className="citation-heading">
          <div><span>CITE THE WORK</span><h3>One measurement. One reference.</h3></div>
          <div className="citation-actions">
            <button type="button" onClick={copyCitation}>{copyStatus === 'Copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copyStatus}</button>
            <button type="button" onClick={downloadCitation}><Download size={16} aria-hidden="true" />Download .bib</button>
          </div>
        </div>
        <pre tabIndex={0}><code>{citation}</code></pre>
      </div>

      <footer className="site-footer">
        <div className="footer-mark">MFN</div>
        <div>
          <p>Research project page for the 2026 MFN publication.</p>
          <p>Interactive optical visualizations are generated locally in your browser.</p>
        </div>
        <div className="footer-links">
          <a href="#top">Back to top ↑</a>
          <a href="https://github.com/HorseRunningWild/MFN" target="_blank" rel="noreferrer">GitHub ↗</a>
          <a href="https://doi.org/10.1016/j.optlastec.2026.115225" target="_blank" rel="noreferrer">DOI ↗</a>
        </div>
      </footer>
    </section>
  )
}
