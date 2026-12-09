import { useState } from 'react'
import { ArrowUpRight, Github, Menu, X } from 'lucide-react'

const navigation = [
  ['Question', '#question'],
  ['Architecture', '#architecture'],
  ['Live lab', '#lab'],
  ['Evidence', '#evidence'],
  ['Paper', '#paper'],
]

export function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header">
      <a className="brand" href="#top" aria-label="MFN home" onClick={() => setOpen(false)}>
        MFN<span> / 2026</span>
      </a>
      <nav className="desktop-nav" aria-label="Primary navigation">
        {navigation.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <a className="header-repo" href="https://github.com/HorseRunningWild/MFN" target="_blank" rel="noreferrer">
        <Github size={16} aria-hidden="true" /> Repository <ArrowUpRight size={14} aria-hidden="true" />
      </a>
      <button
        className="menu-toggle"
        type="button"
        aria-label={open ? 'Close navigation' : 'Open navigation'}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      {open && (
        <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation">
          {navigation.map(([label, href], index) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              <span>0{index + 1}</span>{label}
            </a>
          ))}
          <a href="https://github.com/HorseRunningWild/MFN" target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
            <span>06</span>GitHub repository
          </a>
        </nav>
      )}
    </header>
  )
}
