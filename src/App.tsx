import { useEffect, useState } from 'react'
import { Header } from '@/components/Header'
import { Hero } from '@/sections/Hero'
import { InterferometerLab } from '@/sections/InterferometerLab'
import { Architecture } from '@/sections/Architecture'
import { Evidence } from '@/sections/Evidence'
import { PaperSection } from '@/sections/PaperSection'

function initialLanguage() {
  const query = new URLSearchParams(location.search).get('lang')
  if (query === 'zh' || query === 'en') return query === 'zh'
  try { return localStorage.getItem('mfn-language') === 'zh' } catch { return false }
}

export default function App() {
  const [zh, setZh] = useState(initialLanguage)
  useEffect(() => {
    document.documentElement.lang = zh ? 'zh-Hans' : 'en'
    document.title = zh ? 'MFN · 用光测量微小位移' : 'MFN · Measuring motion with light'
  }, [zh])
  useEffect(() => {
    // The browser can resolve a deep link before React mounts its target.
    const { hash } = location
    if (!hash) return
    let cancelled = false
    document.fonts.ready.then(() => {
      if (!cancelled && location.hash === hash) {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
      }
    })
    return () => { cancelled = true }
  }, [])
  const toggleLanguage = () => {
    const lang = zh ? 'en' : 'zh'
    try { localStorage.setItem('mfn-language', lang) } catch { /* Storage may be disabled. */ }
    const url = new URL(location.href)
    url.searchParams.set('lang', lang)
    history.replaceState(null, '', url)
    setZh(!zh)
  }
  return (
    <>
      <a className="skip-link" href="#main-content">{zh ? '跳到正文' : 'Skip to content'}</a>
      <Header zh={zh} toggleLanguage={toggleLanguage} />
      <main id="main-content">
        <Hero zh={zh} />
        <InterferometerLab zh={zh} />
        <Architecture zh={zh} />
        <Evidence zh={zh} />
        <PaperSection zh={zh} />
      </main>
    </>
  )
}
