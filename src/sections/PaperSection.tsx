import { useRef, useState } from 'react'
import { Check, Copy, Download, FileText, Github, Plus } from 'lucide-react'
import { Brand } from '@/components/Header'

const citation = `@article{jia2026multimodal,
  title   = {Multimodal fusion network for micro-displacement measurement via Michelson interferometer},
  author  = {Jia, Zixing and Li, Jiawei and Li, Xin and Kuang, Zheng and Chen, Yuehua and Chen, Ziping and Lin, Xudong},
  journal = {Optics \\& Laser Technology},
  volume  = {201},
  pages   = {115225},
  year    = {2026},
  doi     = {10.1016/j.optlastec.2026.115225}
}`

export function PaperSection({ zh }: { zh: boolean }) {
  const [status, setStatus] = useState<'copy' | 'copied' | 'fallback'>('copy')
  const entry = useRef<HTMLElement>(null)
  const copyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citation)
      setStatus('copied')
      window.setTimeout(() => setStatus('copy'), 2000)
    } catch {
      window.getSelection()?.selectAllChildren(entry.current!)
      setStatus('fallback')
    }
  }

  return (
    <section id="paper" className="paper dark">
      <div className="wrap">
        <p className="kicker">{zh ? '论文与引用' : 'Paper & citation'}</p>
        <h2 lang="en">Multimodal fusion network for micro-displacement measurement via Michelson interferometer</h2>
        <p className="authors"><a href="https://horserunningwild.github.io/" target="_blank" rel="noreferrer">Zixing Jia</a><sup>*</sup>, Jiawei Li<sup>*</sup>, Xin Li<sup>*</sup>, Zheng Kuang, Yuehua Chen, Ziping Chen<sup>†</sup> &amp; Xudong Lin<sup>†</sup></p>
        <p className="credit">{zh ? '* 共同第一作者　† 通讯作者　·　中山大学' : '* Equal contribution　 † Corresponding authors　 ·　 Sun Yat-sen University'}</p>
        <p className="journal">Optics &amp; Laser Technology <strong>201</strong> (2026), 115225</p>
        <div className="actions">
          <a className="pill hot" href={import.meta.env.BASE_URL + 'MFN.pdf'} target="_blank" rel="noreferrer"><FileText size={17}/>{zh ? '阅读论文 PDF' : 'Read the PDF'}</a>
          <a className="pill ghost" href="https://github.com/HorseRunningWild/MFN-for-Micro-displacement-Measurement-" target="_blank" rel="noreferrer"><Github size={17}/>{zh ? '模型代码' : 'Model code'}</a>
          <a className="doi" href="https://doi.org/10.1016/j.optlastec.2026.115225" target="_blank" rel="noreferrer">DOI 10.1016/j.optlastec.2026.115225</a>
        </div>
        <details className="further">
          <summary>{zh ? '引用这篇论文' : 'Cite this paper'}<Plus size={20}/></summary>
          <pre tabIndex={0}><code ref={entry}>{citation}</code></pre>
          <div className="actions citation-actions">
            <button className="pill ghost" type="button" onClick={copyCitation} aria-live="polite">{status === 'copied' ? <Check size={16}/> : <Copy size={16}/>}{status === 'copied' ? (zh ? '已复制' : 'Copied') : status === 'fallback' ? (zh ? '请复制所选文本' : 'Copy selected text') : (zh ? '复制 BibTeX' : 'Copy BibTeX')}</button>
            <a className="pill ghost" download="mfn-2026.bib" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(citation)}><Download size={16}/>{zh ? '下载 .bib' : 'Download .bib'}</a>
          </div>
        </details>
        <footer>
          <Brand/>
          <span>{zh ? '原论文' : 'Article'} © 2026 {zh ? '作者' : 'The Authors'} · <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/" target="_blank" rel="noreferrer">CC BY-NC-ND 4.0</a></span>
          <a href="https://github.com/HorseRunningWild/MFN" target="_blank" rel="noreferrer"><Github size={17}/>{zh ? '网页源码' : 'Page source'}</a>
        </footer>
      </div>
    </section>
  )
}
