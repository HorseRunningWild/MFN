import { useEffect, useRef, useState } from 'react'
import { FileText, Menu, X } from 'lucide-react'

export function Brand() {
  return <a className="brand" href="#top" aria-label="MFN"><svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true" fill="none" stroke="#fa5042" strokeWidth="2.5">{[21.5, 17, 12, 6].map(r => <circle key={r} cx="24" cy="24" r={r}/>)}</svg>MFN</a>
}

export function Header({ zh, toggleLanguage }: { zh: boolean; toggleLanguage: () => void }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('top')
  const menu = useRef<HTMLButtonElement>(null)
  const items = [
    ['top', zh ? '实验装置' : 'The setup'],
    ['question', zh ? '相位跃变' : 'Phase jumps'],
    ['architecture', zh ? '模型原理' : 'How MFN works'],
    ['evidence', zh ? '实验结果' : 'Results'],
  ]
  useEffect(() => {
    const anchors = ['top', 'question', 'architecture', 'evidence', 'paper'].map(id => document.getElementById(id)!)
    const update = () => setActive(anchors.filter(el => el.getBoundingClientRect().top <= 125).pop()?.id ?? 'top')
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) { setOpen(false); menu.current?.focus() }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('keydown', close)
    }
  }, [open])
  return (
    <header className="site-header" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
      <div className="wrap header-inner">
        <div className="wordmark" onClick={() => setOpen(false)}><Brand /></div>
        <nav id="sections" className={open ? 'is-open' : ''} aria-label={zh ? '章节' : 'Sections'}>
          {items.map(([href, label]) => <a key={href} href={'#' + href} aria-current={active === href ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
        <div className="header-actions">
          <button type="button" className="language" onClick={toggleLanguage} aria-label={zh ? 'Switch to English' : '切换到中文'}>{zh ? 'EN' : '中文'}</button>
          <a href="#paper" className="pill paper-link" onClick={() => setOpen(false)}><FileText aria-hidden="true" size={16}/>{zh ? '论文' : 'Paper'}</a>
          <button type="button" ref={menu} className="menu-button" aria-label={zh ? '导航菜单' : 'Menu'} aria-controls="sections" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
        </div>
      </div>
    </header>
  )
}
