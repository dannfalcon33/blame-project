import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Preloader } from './components/Preloader'
import { SceneBackdrop, type BackdropPhase } from './components/SceneBackdrop'
import { Header } from './components/Header'
import { HudLeftRail } from './components/HudLeftRail'
import { SideNav } from './components/SideNav'
import { FooterStrip } from './components/FooterStrip'
import { HeroScene } from './scenes/HeroScene'
import { LocationsScene } from './scenes/LocationsScene'
import { createTvTuneTimeline } from './animations/hudChoreography'
import { SCENE_WEBM_SLOTS, type SceneId } from './data/mediaSlots'
import type { LanguageCode } from './data/heroData'
import styles from './App.module.css'

gsap.registerPlugin(useGSAP)

export function App() {
  const hudShellRef = useRef<HTMLDivElement | null>(null)
  const returnTimerRef = useRef<number | null>(null)

  const [activeScene, setActiveScene] = useState<SceneId>('explore')
  const [mountedScene, setMountedScene] = useState<'explore' | 'locations'>('explore')
  const [language, setLanguage] = useState<LanguageCode>('EN')

  const [isVideoReady, setIsVideoReady] = useState(
    () => !SCENE_WEBM_SLOTS.explore.enabled,
  )
  const [isStageStarted, setIsStageStarted] = useState(false)
  const [isHeroRevealed, setIsHeroRevealed] = useState(false)
  const [isSideNavRevealed, setIsSideNavRevealed] = useState(false)

  const [backdropPhase, setBackdropPhase] = useState<BackdropPhase>('hero-intro')
  const [isHeroExiting, setIsHeroExiting] = useState(false)
  const [isLocationsExiting, setIsLocationsExiting] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const exploreMedia = SCENE_WEBM_SLOTS.explore
  const locationsMedia = SCENE_WEBM_SLOTS.locations

  useEffect(() => {
    return () => {
      if (returnTimerRef.current !== null) {
        window.clearTimeout(returnTimerRef.current)
      }
    }
  }, [])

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

  const handleHeroReveal = useCallback(() => {
    setIsHeroRevealed(true)
  }, [])

  const handleIntroFinished = useCallback(() => {
    setBackdropPhase((prev) => (prev === 'hero-intro' ? 'hero-loop' : prev))
  }, [])

  const handleHeroSequenceComplete = useCallback(() => {
    setIsSideNavRevealed(true)
  }, [])

  // Al segundo 1.5s de hero-background-end.webm: recoge Red Sphere a la derecha y resto a la izquierda
  const handleHeroExitRetract = useCallback(() => {
    setIsHeroExiting(true)
  }, [])

  // Al finalizar hero-background-end.webm (3s): muestra fondo de 02 /LOCATIONS y monta LocationsScene
  const handleHeroExitComplete = useCallback(() => {
    setBackdropPhase('scene-image')
    setMountedScene('locations')
    setIsHeroExiting(false)
    setIsTransitioning(false)
  }, [])

  const handleNavigateScene = useCallback(
    (target: SceneId) => {
      if (isTransitioning) return

      // Navegación 01 // EXPLORE -> 02 /LOCATIONS (con hero-background-end.webm 3s y retracción al 1.5s)
      if (target === 'locations' && mountedScene === 'explore') {
        setActiveScene('locations')
        setIsTransitioning(true)
        setIsSideNavRevealed(true)
        setBackdropPhase('hero-exit')
        return
      }

      // Regreso 02 /LOCATIONS -> 01 // EXPLORE
      if (target === 'explore' && mountedScene === 'locations') {
        setActiveScene('explore')
        setIsTransitioning(true)
        setIsLocationsExiting(true)

        if (returnTimerRef.current !== null) {
          window.clearTimeout(returnTimerRef.current)
        }
        returnTimerRef.current = window.setTimeout(() => {
          setBackdropPhase('hero-loop')
          setMountedScene('explore')
          setIsLocationsExiting(false)
          setIsHeroRevealed(true)
          setIsTransitioning(false)
        }, 560)
        return
      }

      // Opciones 03 LORE / 04 ABOUT (actualiza selección del menú mientras se construyen sus escenas)
      setActiveScene(target)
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

      {/* Capa 0: Controlador unificado de fondos (intro WebM -> loop WebM -> exit WebM 3s -> imagen 02 Locations) */}
      <SceneBackdrop
        phase={backdropPhase}
        introWebmSrc={exploreMedia.expectedWebmPath}
        loopWebmSrc={exploreMedia.loopWebmPath}
        exitWebmSrc={exploreMedia.exitWebmPath}
        sceneImageSrc={locationsMedia.backgroundImagePath}
        posterSrc={exploreMedia.posterPath}
        isStarted={isStageStarted}
        revealAtSeconds={exploreMedia.revealAtSeconds ?? 4}
        exitRetractAtSeconds={exploreMedia.exitRetractAtSeconds ?? 1.5}
        onMediaReady={handleMediaReady}
        onHeroRevealCue={handleHeroReveal}
        onIntroFinished={handleIntroFinished}
        onExitRetractCue={handleHeroExitRetract}
        onExitComplete={handleHeroExitComplete}
      />

      {/* Capa 1: Atmósfera direccional de contraste */}
      <div className="stage-atmosphere" aria-hidden="true" />

      {/* Capa 2: Cascarón HUD persistente (Header, LeftRail, SideNav y Footer NO desaparecen al navegar) */}
      <div ref={hudShellRef} className={`stage-hud ${styles.shell}`}>
        <Header />

        <HudLeftRail isScanning={isStageStarted} />

        <div className={styles.stageBody}>
          {mountedScene === 'explore' ? (
            <HeroScene
              isRevealed={isHeroRevealed}
              isExiting={isHeroExiting}
              onNavigateScene={handleNavigateScene}
              onSequenceComplete={handleHeroSequenceComplete}
            />
          ) : (
            <LocationsScene
              isExiting={isLocationsExiting}
              onBackToExplore={() => handleNavigateScene('explore')}
            />
          )}

          {/* Menú lateral derecho persistente anclado sobre el costado derecho */}
          <div className={styles.persistentSideNav}>
            <SideNav
              activeScene={activeScene}
              onSelectScene={handleNavigateScene}
            />
          </div>
        </div>

        <FooterStrip language={language} onSelectLanguage={setLanguage} />
      </div>

      {/* Capa 3: Overlay reservado para efectos de transición futuros */}
      <div className="stage-transition-overlay" aria-hidden="true" />
    </main>
  )
}

export default App
