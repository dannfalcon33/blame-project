import { useCallback, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Preloader } from './components/Preloader'
import { SceneBackdrop, type BackdropMode } from './components/SceneBackdrop'
import { Header } from './components/Header'
import { HudLeftRail } from './components/HudLeftRail'
import { SideNav } from './components/SideNav'
import { MobileNavOverlay } from './components/MobileNavOverlay'
import { FooterStrip } from './components/FooterStrip'
import { HeroScene } from './scenes/HeroScene'
import { LocationsScene } from './scenes/LocationsScene'
import { LoreScene } from './scenes/LoreScene'
import { AboutScene } from './scenes/AboutScene'
import { createTvTuneTimeline } from './animations/hudChoreography'
import { SCENE_WEBM_SLOTS, type SceneId } from './data/mediaSlots'
import { useLanguage } from './i18n'
import styles from './App.module.css'

gsap.registerPlugin(useGSAP)

export function App() {
  const hudShellRef = useRef<HTMLDivElement | null>(null)
  const pendingTargetRef = useRef<SceneId | null>(null)

  const [activeScene, setActiveScene] = useState<SceneId>('explore')
  const [mountedScene, setMountedScene] = useState<SceneId>('explore')
  const [exitTargetScene, setExitTargetScene] = useState<SceneId | null>(null)
  const { language, setLanguage } = useLanguage()

  const [isVideoReady, setIsVideoReady] = useState(
    () => !SCENE_WEBM_SLOTS.explore.enabled,
  )
  const [isStageStarted, setIsStageStarted] = useState(false)
  const [isSceneRevealed, setIsSceneRevealed] = useState(false)
  const [isSideNavRevealed, setIsSideNavRevealed] = useState(false)

  const [backdropMode, setBackdropMode] = useState<BackdropMode>('intro')
  const [isSceneExiting, setIsSceneExiting] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const currentMedia = SCENE_WEBM_SLOTS[mountedScene]

  // Resuelve el video de salida específico para la ruta (ej. 02 locations -> 03 lore usa end-to-targets)
  const resolvedExitWebmPath =
    (exitTargetScene && currentMedia.exitWebmByTarget?.[exitTargetScene]) ||
    currentMedia.exitWebmPath

  // 1. Estado oculto inicial del cascarón persistente (Header, Rail, Footer, SideNav)
  useGSAP(
    () => {
      gsap.set(['[data-hud="footer"]', '[data-hud="rail"]'], { autoAlpha: 0 })
      gsap.set('[data-hud="header"]', { autoAlpha: 1 })
      gsap.set('[data-hud="header-item"]', {
        autoAlpha: 0,
        x: -6,
        skewX: 8,
        scaleY: 0.78,
        filter: 'brightness(2.2) contrast(1.6)',
      })
      gsap.set('[data-hud="side-nav"]', { autoAlpha: 1 })
      gsap.set(['[data-hud="side-nav-track"]', '[data-hud="side-nav-item"]'], {
        autoAlpha: 0,
      })
    },
    { scope: hudShellRef },
  )

  // 2. Post-preloader (t = 0s): Footer + Rail izquierdo láser + sintonización TV del Header (permanecen siempre)
  useGSAP(
    () => {
      if (!isStageStarted || !hudShellRef.current) return

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (prefersReducedMotion) {
        gsap.set(
          ['[data-hud="footer"]', '[data-hud="rail"]', '[data-hud="header-item"]'],
          { autoAlpha: 1, x: 0, skewX: 0, scaleY: 1, filter: 'none' },
        )
        return
      }

      const introTl = gsap.timeline()
      introTl.to(
        ['[data-hud="footer"]', '[data-hud="rail"]'],
        {
          autoAlpha: 1,
          duration: 0.45,
          ease: 'power2.out',
        },
        0,
      )

      const headerItems = gsap.utils.toArray<HTMLElement>(
        '[data-hud="header-item"]',
        hudShellRef.current,
      )
      headerItems.forEach((item, index) => {
        introTl.add(createTvTuneTimeline(item), 0.45 + index * 0.52)
      })
    },
    { scope: hudShellRef, dependencies: [isStageStarted] },
  )

  // 3. Último elemento de la secuencia inicial: SideNav aparece uno por uno con efecto TV y queda persistente
  useGSAP(
    () => {
      if (!isSideNavRevealed || !hudShellRef.current) return

      const root = hudShellRef.current
      const sideNavTrack = root.querySelector<HTMLElement>('[data-hud="side-nav-track"]')
      const sideNavItems = gsap.utils.toArray<HTMLElement>('[data-hud="side-nav-item"]', root)

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches
      if (prefersReducedMotion) {
        gsap.set(['[data-hud="side-nav-track"]', '[data-hud="side-nav-item"]'], {
          autoAlpha: 1,
          x: 0,
          filter: 'none',
        })
        return
      }

      const sideNavTl = gsap.timeline()
      if (sideNavTrack) {
        sideNavTl.add(
          createTvTuneTimeline(sideNavTrack, { intensity: 0.65, durationScale: 0.8 }),
          0,
        )
      }
      sideNavItems.forEach((item, index) => {
        sideNavTl.add(
          createTvTuneTimeline(item, { intensity: 0.85, durationScale: 0.85 }),
          0.08 + index * 0.16,
        )
      })
    },
    { scope: hudShellRef, dependencies: [isSideNavRevealed] },
  )

  const handleMediaReady = useCallback(() => {
    setIsVideoReady(true)
  }, [])

  const handlePreloaderComplete = useCallback(() => {
    setIsStageStarted(true)
  }, [])

  // Se dispara a los 4s en Hero, 3s en Locations y 0s en Lore
  const handleSceneRevealCue = useCallback(() => {
    setIsSceneRevealed(true)
  }, [])

  const handleIntroFinished = useCallback(() => {
    setBackdropMode((prev) => (prev === 'intro' ? 'loop' : prev))
  }, [])

  const handleHeroSequenceComplete = useCallback(() => {
    setIsSideNavRevealed(true)
  }, [])

  // Al segundo 1.5s del clip de salida: recoge el contenido de la escena actual
  const handleExitRetractCue = useCallback(() => {
    setIsSceneExiting(true)
  }, [])

  // Al finalizar el clip de salida: monta la escena destino y arranca su fondo desde 0s
  const handleExitComplete = useCallback(() => {
    const nextScene = pendingTargetRef.current ?? 'explore'
    pendingTargetRef.current = null

    setMountedScene(nextScene)
    setExitTargetScene(null)
    setBackdropMode('intro')
    setIsSceneRevealed(false)
    setIsSceneExiting(false)
    setIsTransitioning(false)
  }, [])

  const handleNavigateScene = useCallback(
    (target: SceneId) => {
      if (isTransitioning || target === mountedScene) return

      pendingTargetRef.current = target
      setExitTargetScene(target)
      setActiveScene(target)
      setIsMobileMenuOpen(false)
      setIsTransitioning(true)
      setIsSideNavRevealed(true)
      setBackdropMode('exit')
    },
    [isTransitioning, mountedScene],
  )

  return (
    <main className="red-sphere-stage" data-active-scene={activeScene}>
      {/* Pantalla de carga inicial (~2s) */}
      <Preloader
        isVideoReady={isVideoReady}
        onComplete={handlePreloaderComplete}
      />

      {/* Capa 0: Controlador unificado de fondos (3 WebM o imagen provisional por escena) */}
      <SceneBackdrop
        key={mountedScene}
        sceneId={mountedScene}
        mode={backdropMode}
        introWebmSrc={currentMedia.introWebmPath}
        loopWebmSrc={currentMedia.loopWebmPath}
        exitWebmSrc={resolvedExitWebmPath}
        backgroundImageSrc={currentMedia.backgroundImagePath}
        posterSrc={currentMedia.posterPath}
        isStarted={isStageStarted}
        revealAtSeconds={currentMedia.revealAtSeconds ?? 0}
        exitRetractAtSeconds={currentMedia.exitRetractAtSeconds ?? 1.5}
        onMediaReady={mountedScene === 'explore' ? handleMediaReady : undefined}
        onRevealCue={handleSceneRevealCue}
        onIntroFinished={handleIntroFinished}
        onExitRetractCue={handleExitRetractCue}
        onExitComplete={handleExitComplete}
      />

      {/* Capa 1: Atmósfera direccional de contraste */}
      <div className="stage-atmosphere" aria-hidden="true" />

      {/* Capa 2: Cascarón HUD persistente (Header, LeftRail, SideNav y Footer NO desaparecen al navegar) */}
      <div ref={hudShellRef} className={`stage-hud ${styles.shell}`}>
        <Header
          isMobileMenuOpen={isMobileMenuOpen}
          onToggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)}
        />

        <HudLeftRail isScanning={isStageStarted} />

        <div className={styles.stageBody}>
          {mountedScene === 'explore' ? (
            <HeroScene
              isRevealed={isSceneRevealed}
              isExiting={isSceneExiting}
              onNavigateScene={handleNavigateScene}
              onSequenceComplete={handleHeroSequenceComplete}
            />
          ) : mountedScene === 'locations' ? (
            <LocationsScene
              isRevealed={isSceneRevealed}
              isExiting={isSceneExiting}
              onAboutLore={() => handleNavigateScene('lore')}
              onBackToExplore={() => handleNavigateScene('explore')}
            />
          ) : mountedScene === 'lore' ? (
            <LoreScene
              isRevealed={isSceneRevealed}
              isExiting={isSceneExiting}
              onBackToLocations={() => handleNavigateScene('locations')}
              onGoToAbout={() => handleNavigateScene('about')}
            />
          ) : (
            <AboutScene
              isRevealed={isSceneRevealed}
              isExiting={isSceneExiting}
              onBackToLore={() => handleNavigateScene('lore')}
            />
          )}

          {/* Menú lateral derecho persistente */}
          <div className={styles.persistentSideNav}>
            <SideNav
              activeScene={activeScene}
              onSelectScene={handleNavigateScene}
            />
          </div>
        </div>

        <FooterStrip language={language} onSelectLanguage={setLanguage} />
      </div>

      {/* Menú desplegable a pantalla completa (100%) para responsive <= 1024px */}
      <MobileNavOverlay
        isOpen={isMobileMenuOpen}
        activeScene={activeScene}
        onSelectScene={handleNavigateScene}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Capa 3: Overlay reservado para efectos de transición futuros */}
      <div className="stage-transition-overlay" aria-hidden="true" />
    </main>
  )
}

export default App
