import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Briefcase, Command, FolderGit2, Gamepad2, Home, Layers, Mail, Menu } from 'lucide-react'
import Sidebar, { SidebarBody } from './components/Sidebar.jsx'
import Hero from './components/Hero.jsx'
import StackBar from './components/StackBar.jsx'
import FeaturedProjects from './components/cards/FeaturedProjects.jsx'
import AboutCard from './components/cards/AboutCard.jsx'
import GitHubCard from './components/cards/GitHubCard.jsx'
import CredentialsCard from './components/cards/CredentialsCard.jsx'
import WhatIBuild from './components/cards/WhatIBuild.jsx'
import BuildLog from './components/cards/BuildLog.jsx'
import ProjectsDrawer from './components/ProjectsDrawer.jsx'
import ProjectDetail from './components/ProjectDetail.jsx'
import ContactModal from './components/ContactModal.jsx'
import WorksShowcase from './components/WorksShowcase.jsx'
import HardwareLab from './components/HardwareLab.jsx'
import Arcade from './components/Arcade.jsx'
import TechStackSection from './components/TechStackSection.jsx'
import ExperienceTimeline from './components/ExperienceTimeline.jsx'
import ContactCTA from './components/ContactCTA.jsx'
import RecruiterView from './components/RecruiterView.jsx'
import CommandPalette from './components/CommandPalette.jsx'
import { useToast } from './components/Toast.jsx'
import useDialog from './hooks/useDialog.js'
import { copyText } from './lib/clipboard.js'
import { NAV_ITEMS, PROFILE } from './data/content.js'
import { ProfileImage, VerifiedCheck } from './components/ui.jsx'

const SECTIONS = ['home', 'projects', 'arcade', 'github', 'stack', 'about', 'experience', 'contact']

const BOTTOM_ICONS = { home: Home, folder: FolderGit2, gamepad: Gamepad2, briefcase: Briefcase, layers: Layers, mail: Mail }

export default function App() {
  const [active, setActive] = useState('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [recruiterOpen, setRecruiterOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)
  const [skillFilter, setSkillFilter] = useState(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [arcadeGame, setArcadeGame] = useState('gridguard')
  const [projectsGroup, setProjectsGroup] = useState('All')
  const toast = useToast()
  const reduce = useReducedMotion()
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const menuRef = useDialog(menuOpen, closeMenu)

  // Active-state tracking as the dashboard scrolls.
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
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 },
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
    (item) => {
      setMenuOpen(false)
      setActive(item.id)
      // Let the mobile drawer finish sliding before scrolling.
      window.setTimeout(() => scrollTo(item.id), menuOpen ? 180 : 0)
    },
    [menuOpen, scrollTo],
  )

  const openProjects = useCallback(() => {
    setActive('projects')
    setDrawerOpen(true)
  }, [])

  const openContact = useCallback(() => {
    setActive('contact')
    setContactOpen(true)
  }, [])

  const openProjectDetail = useCallback((project) => {
    setSelectedProject(project)
  }, [])

  const closeProjectDetail = useCallback(() => {
    setSelectedProject(null)
  }, [])

  const openArchiveFromDetail = useCallback(() => {
    setSelectedProject(null)
    setDrawerOpen(true)
  }, [])

  const handleSelectSkill = useCallback((name) => {
    setSkillFilter(name)
  }, [])

  const handleViewSkillProjects = useCallback(() => {
    scrollTo('projects')
  }, [scrollTo])

  const handleViewTimeline = useCallback(() => {
    scrollTo('experience')
  }, [scrollTo])

  const syncActiveFromScroll = useCallback(() => {
    const anchor = window.innerHeight * 0.35
    let current = 'home'
    SECTIONS.forEach((id) => {
      const element = document.getElementById(id)
      if (element && element.getBoundingClientRect().top <= anchor) current = id
    })
    setActive(current)
  }, [])

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false)
    syncActiveFromScroll()
  }, [syncActiveFromScroll])

  const closeContact = useCallback(() => {
    setContactOpen(false)
    syncActiveFromScroll()
  }, [syncActiveFromScroll])

  const closeRecruiter = useCallback(() => setRecruiterOpen(false), [])

  const exploreProjects = useCallback(() => {
    setSkillFilter(null)
    setProjectsGroup('Live Deployed')
    handleNavigate({ id: 'projects' })
  }, [handleNavigate])
  const playArcade = useCallback(() => handleNavigate({ id: 'arcade' }), [handleNavigate])

  const playGame = useCallback(
    (gameId) => {
      setArcadeGame(gameId)
      handleNavigate({ id: 'arcade' })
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
      <a
        href="#dashboard"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <Sidebar active={active} onNavigate={handleNavigate} onOpenPalette={() => setPaletteOpen(true)} />

      {/* Mobile / tablet header */}
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <ProfileImage
              alt={`Portrait of ${PROFILE.name}`}
              width="36"
              height="36"
              className="h-9 w-9 rounded-full border border-line object-cover"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <p className="truncate text-[16px] font-extrabold leading-none tracking-[-0.02em] text-ink">
                  {PROFILE.name}
                </p>
                <VerifiedCheck className="h-3.5 w-3.5" />
              </div>
              <p className="mt-1 truncate font-mono text-[13.5px] leading-none text-muted">{PROFILE.handle}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-2.5 font-mono text-[13px] font-semibold text-ink transition hover:border-accent/50 hover:text-accent"
            >
              <Command className="h-3.5 w-3.5" /> K
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-ink transition hover:border-ink/25"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main id="dashboard" className="lg:pl-[270px]">
                  <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-4 pb-24 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pb-10">
          <Hero
            onContact={openContact}
            onOpenRecruiter={() => setRecruiterOpen(true)}
            onExploreProjects={exploreProjects}
            onPlayArcade={playArcade}
            onOpenPalette={() => setPaletteOpen(true)}
          />

          <StackBar />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[minmax(0,44fr)_minmax(0,28fr)_minmax(0,28fr)] lg:gap-5">
            <FeaturedProjects
              onOpenProjects={openProjects}
              onSelectProject={openProjectDetail}
              className="md:col-span-2 lg:col-span-1"
            />
            <AboutCard />
            <GitHubCard onSelectProject={openProjectDetail} />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[minmax(0,28fr)_minmax(0,36fr)_minmax(0,36fr)] lg:gap-5">
            <CredentialsCard />
            <WhatIBuild onOpenProjects={openProjects} />
            <BuildLog className="md:col-span-2 lg:col-span-1" />
          </div>

          <WorksShowcase
            onSelectProject={openProjectDetail}
            skillFilter={skillFilter}
            onClearSkill={() => setSkillFilter(null)}
            group={projectsGroup}
            onGroupChange={setProjectsGroup}
          />

          <HardwareLab />

          <Arcade requestedGame={arcadeGame} onGameHandled={() => setArcadeGame(null)} />

          <TechStackSection
            selectedSkill={skillFilter}
            onSelectSkill={handleSelectSkill}
            onSelectProject={openProjectDetail}
            onViewProjects={handleViewSkillProjects}
            onViewTimeline={handleViewTimeline}
          />

          <ExperienceTimeline />

          <ContactCTA />

          <footer className="mt-1 flex flex-col items-center justify-between gap-2 border-t border-line pt-5 sm:flex-row">
            <p className="font-mono text-[13px] uppercase tracking-[0.12em] text-muted/70">
              © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.handle}
            </p>
            <p className="font-mono text-[13px] uppercase tracking-[0.12em] text-muted/60">
              React · Tailwind · Framer Motion
            </p>
          </footer>
        </div>
      </main>

      {/* Mobile / tablet slide-out menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="menu-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-50 bg-ink/25 backdrop-blur-[3px] lg:hidden"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menuOpen && (
          <motion.aside
            key="menu-panel"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            tabIndex={-1}
            initial={reduce ? { opacity: 0 } : { x: '-100%' }}
            animate={reduce ? { opacity: 1 } : { x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: '-100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            className="fixed inset-y-0 left-0 z-50 w-[286px] max-w-[86vw] overflow-y-auto border-r border-line bg-canvas shadow-[24px_0_60px_-30px_rgba(15,23,42,0.3)] focus:outline-none lg:hidden"
          >
            <SidebarBody
              active={active}
              onNavigate={handleNavigate}
              onClose={closeMenu}
              onOpenPalette={() => {
                setMenuOpen(false)
                setPaletteOpen(true)
              }}
            />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Section navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/95 backdrop-blur-md lg:hidden print:hidden"
      >
        <ul className="mx-auto flex max-w-[560px] items-stretch justify-between px-2 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1">
          {NAV_ITEMS.map((item) => {
            const Icon = BOTTOM_ICONS[item.icon]
            const isActive = active === item.id
            return (
              <li key={item.id} className="flex-1">
                <button
                  type="button"
                  onClick={() => handleNavigate(item)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`flex w-full flex-col items-center gap-1 rounded-[10px] px-1 py-1.5 text-[13px] font-semibold transition-colors ${
                    isActive ? 'text-accent' : 'text-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-[17px] w-[17px]" strokeWidth={isActive ? 2.3 : 1.8} />
                  <span className="leading-none">{item.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <ProjectsDrawer open={drawerOpen} onClose={closeDrawer} onSelectProject={openProjectDetail} />
      <ProjectDetail
        project={selectedProject}
        onClose={closeProjectDetail}
        onOpenArchive={openArchiveFromDetail}
      />
      <ContactModal open={contactOpen} onClose={closeContact} />
      <RecruiterView open={recruiterOpen} onClose={closeRecruiter} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={(id) => handleNavigate({ id })}
        onOpenRecruiter={() => setRecruiterOpen(true)}
        onPlayGame={playGame}
        onCopyEmail={copyEmailFromPalette}
      />
    </div>
  )
}
