import { useCallback, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Preloader } from './components/Preloader'
import { SceneBackdrop, type BackdropMode } from './components/SceneBackdrop'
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

type MountedSceneId = 'explore' | 'locations'

export function App() {
  const hudShellRef = useRef<HTMLDivElement | null>(null)
  const pendingTargetRef = useRef<MountedSceneId | null>(null)

  const [activeScene, setActiveScene] = useState<SceneId>('explore')
  const [mountedScene, setMountedScene] = useState<MountedSceneId>('explore')
  const [language, setLanguage] = useState<LanguageCode>('EN')

  const [isVideoReady, setIsVideoReady] = useState(
    () => !SCENE_WEBM_SLOTS.explore.enabled,
  )
  const [isStageStarted, setIsStageStarted] = useState(false)
  const [isSceneRevealed, setIsSceneRevealed] = useState(false)
  const [isSideNavRevealed, setIsSideNavRevealed] = useState(false)

  const [backdropMode, setBackdropMode] = useState<BackdropMode>('intro')
  const [isSceneExiting, setIsSceneExiting] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)

  const currentMedia = SCENE_WEBM_SLOTS[mountedScene]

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

  // Se dispara a los 4s en Hero y a los 3s en Locations
  const handleSceneRevealCue = useCallback(() => {
    setIsSceneRevealed(true)
  }, [])

  const handleIntroFinished = useCallback(() => {
    setBackdropMode((prev) => (prev === 'intro' ? 'loop' : prev))
  }, [])

  const handleHeroSequenceComplete = useCallback(() => {
    setIsSideNavRevealed(true)
  }, [])

  // Al segundo 1.5s del clip *-end.webm: recoge el contenido de la escena actual
  const handleExitRetractCue = useCallback(() => {
    setIsSceneExiting(true)
  }, [])

  // Al finalizar el clip *-end.webm: monta la escena destino y arranca su *-frame.webm desde 0s
  const handleExitComplete = useCallback(() => {
    const nextScene = pendingTargetRef.current ?? 'explore'
    pendingTargetRef.current = null

    setMountedScene(nextScene)
    setBackdropMode('intro')
    setIsSceneRevealed(false)
    setIsSceneExiting(false)
    setIsTransitioning(false)
  }, [])

  const handleNavigateScene = useCallback(
    (target: SceneId) => {
      if (isTransitioning) return

      // Navegación con ciclo completo *-end.webm -> retracción 1.5s -> nueva escena *-frame.webm
      if (
        (target === 'explore' || target === 'locations') &&
        target !== mountedScene
      ) {
        pendingTargetRef.current = target
        setActiveScene(target)
        setIsTransitioning(true)
        setIsSideNavRevealed(true)
        setBackdropMode('exit')
        return
      }

      // Opciones 03 LORE / 04 ABOUT (actualiza selección mientras se crean sus escenas)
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

      {/* Capa 0: Ciclo genérico de 3 WebM por escena (key={mountedScene} libera 100% VRAM al cambiar) */}
      <SceneBackdrop
        key={mountedScene}
        sceneId={mountedScene}
        mode={backdropMode}
        introWebmSrc={currentMedia.introWebmPath}
        loopWebmSrc={currentMedia.loopWebmPath}
        exitWebmSrc={currentMedia.exitWebmPath}
        posterSrc={currentMedia.posterPath}
        isStarted={isStageStarted}
        revealAtSeconds={currentMedia.revealAtSeconds ?? 3}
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
        <Header />

        <HudLeftRail isScanning={isStageStarted} />

        <div className={styles.stageBody}>
          {mountedScene === 'explore' ? (
            <HeroScene
              isRevealed={isSceneRevealed}
              isExiting={isSceneExiting}
              onNavigateScene={handleNavigateScene}
              onSequenceComplete={handleHeroSequenceComplete}
            />
          ) : (
            <LocationsScene
              isRevealed={isSceneRevealed}
              isExiting={isSceneExiting}
              onBackToExplore={() => handleNavigateScene('explore')}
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

      {/* Capa 3: Overlay reservado para efectos de transición futuros */}
      <div className="stage-transition-overlay" aria-hidden="true" />
    </main>
  )
}

export default App
