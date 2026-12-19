import { useCallback, useEffect, useState } from 'react'
import TopNav from './components/TopNav.jsx'
import Hero from './components/Hero.jsx'
import WorksShowcase from './components/WorksShowcase.jsx'
import Arcade from './components/Arcade.jsx'
import ExperienceTimeline from './components/ExperienceTimeline.jsx'
import TechStackSection from './components/TechStackSection.jsx'
import Terminal from './components/Terminal.jsx'
import GitHubTelemetry from './components/GitHubTelemetry.jsx'
import ContactCTA from './components/ContactCTA.jsx'
import ContactModal from './components/ContactModal.jsx'
import ProjectDetail from './components/ProjectDetail.jsx'
import RecruiterView from './components/RecruiterView.jsx'
import CommandPalette from './components/CommandPalette.jsx'
import QuickChat from './components/QuickChat.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import ScrollReveal from './components/ScrollReveal.jsx'
import SectionRail from './components/SectionRail.jsx'
import BackToTop from './components/BackToTop.jsx'
import PhtClock from './components/PhtClock.jsx'
import Preloader from './components/Preloader.jsx'
import { useToast } from './components/Toast.jsx'
import useTheme from './hooks/useTheme.js'
import { copyText } from './lib/clipboard.js'
import { PROFILE } from './data/content.js'

const SECTIONS = ['home', 'work', 'arcade', 'experience', 'stack', 'terminal', 'contact']
const PRELOADER_KEY = 'justine-preloader-seen'

function shouldPlayPreloader() {
  if (typeof window === 'undefined') return false
  try {
    return !sessionStorage.getItem(PRELOADER_KEY)
  } catch {
    return true
  }
}

export default function App() {
  const [showPreloader, setShowPreloader] = useState(shouldPlayPreloader)
  const [active, setActive] = useState('home')
  const [contactOpen, setContactOpen] = useState(false)
  const [recruiterOpen, setRecruiterOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)
  const [skillFilter, setSkillFilter] = useState(null)
  const [arcadeGame, setArcadeGame] = useState(null)
  const { theme, toggleTheme } = useTheme()
  const toast = useToast()

  // Active-state tracking as the page scrolls.
  useEffect(() => {
    const elements = SECTIONS.map((id) => document.getElementById(id)).filter(Boolean)
    if (!elements.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 },
    )
    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  const scrollTo = useCallback((id) => {
    const element = document.getElementById(id)
    if (!element) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    element.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  }, [])

  const handleNavigate = useCallback(
    (id) => {
      setActive(id)
      scrollTo(id)
    },
    [scrollTo],
  )

  const closePreloader = useCallback(() => setShowPreloader(false), [])

  const playGame = useCallback(
    (gameId) => {
      setArcadeGame(gameId)
      handleNavigate('arcade')
    },
    [handleNavigate],
  )

  const copyEmailFromPalette = useCallback(async () => {
    const copied = await copyText(PROFILE.emailAddress)
    toast(copied ? 'Email copied to clipboard' : `Copy blocked — ${PROFILE.emailAddress}`)
  }, [toast])

  // Ctrl / Cmd + K opens the command palette.
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Cards track the pointer for the spotlight border glow.
  useEffect(() => {
    const onPointerMove = (event) => {
      const card = event.target instanceof Element ? event.target.closest('.card-surface') : null
      if (!card) return
      const rect = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`)
      card.style.setProperty('--my', `${event.clientY - rect.top}px`)
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [])

  return (
    <div className="min-h-svh bg-canvas">
      {showPreloader && <Preloader onComplete={closePreloader} />}

      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[95] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-canvas"
      >
        Skip to content
      </a>

      <ScrollProgress />

      <TopNav
        active={active}
        onNavigate={handleNavigate}
        onOpenPalette={() => setPaletteOpen(true)}
        onOpenAts={() => setRecruiterOpen(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenContact={() => setContactOpen(true)}
      />

      <main>
        <Hero onExploreWork={() => handleNavigate('work')} onOpenAts={() => setRecruiterOpen(true)} />

        <div className="mx-auto flex w-full max-w-[1240px] flex-col px-4 pb-20 sm:px-6 lg:px-8">
          <ScrollReveal>
            <WorksShowcase
              onSelectProject={setSelectedProject}
              skillFilter={skillFilter}
              onClearSkill={() => setSkillFilter(null)}
            />
          </ScrollReveal>

          <ScrollReveal>
            <Arcade requestedGame={arcadeGame} onGameHandled={() => setArcadeGame(null)} />
          </ScrollReveal>

          <ScrollReveal>
            <ExperienceTimeline />
          </ScrollReveal>

          <ScrollReveal>
            <TechStackSection
              selectedSkill={skillFilter}
              onSelectSkill={setSkillFilter}
              onSelectProject={setSelectedProject}
              onViewProjects={() => handleNavigate('work')}
              onViewTimeline={() => handleNavigate('experience')}
            />
          </ScrollReveal>

          <Terminal />

          <ScrollReveal>
            <GitHubTelemetry />
          </ScrollReveal>

          <ScrollReveal>
            <ContactCTA />
          </ScrollReveal>

          <footer className="flex flex-col items-center justify-between gap-3 border-t border-line pt-6 pb-20 sm:pb-6 lg:flex-row lg:flex-wrap">
            <p className="font-mono text-sm uppercase tracking-[0.12em] text-muted/85">
              © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.handle}
            </p>
            <PhtClock />
            <p className="font-mono text-sm uppercase tracking-[0.12em] text-muted/85">
              React · Tailwind · Framer Motion
            </p>
          </footer>
        </div>
      </main>

      <SectionRail active={active} onNavigate={handleNavigate} />
      <BackToTop />
      <QuickChat />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
      <ProjectDetail
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onOpenArchive={() => setSelectedProject(null)}
      />
      <RecruiterView open={recruiterOpen} onClose={() => setRecruiterOpen(false)} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={handleNavigate}
        onOpenRecruiter={() => setRecruiterOpen(true)}
        onPlayGame={playGame}
        onCopyEmail={copyEmailFromPalette}
      />
    </div>
  )
}
