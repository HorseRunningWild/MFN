import { Header } from '@/components/Header'
import { Hero } from '@/sections/Hero'
import { Question } from '@/sections/Question'
import { Architecture } from '@/sections/Architecture'
import { InterferometerLab } from '@/sections/InterferometerLab'
import { Evidence } from '@/sections/Evidence'
import { PaperSection } from '@/sections/PaperSection'

export default function App() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <div className="vertical-mission" aria-hidden="true">DISPLACEMENT · PHASE · ORDER · DISPLACEMENT · PHASE · ORDER</div>
      <main id="main-content">
        <Hero />
        <Question />
        <Architecture />
        <InterferometerLab />
        <Evidence />
        <PaperSection />
      </main>
    </div>
  )
}
