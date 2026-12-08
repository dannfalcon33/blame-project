import { useCallback, useState } from 'react'
import { Preloader } from './components/Preloader'
import { SceneBackdrop } from './components/SceneBackdrop'
import { HeroScene } from './scenes/HeroScene'
import { SCENE_WEBM_SLOTS, type SceneId } from './data/mediaSlots'
import type { LanguageCode } from './data/heroData'

export function App() {
  const [activeScene, setActiveScene] = useState<SceneId>('explore')
  const [language, setLanguage] = useState<LanguageCode>('EN')
  const [isVideoReady, setIsVideoReady] = useState(
    () => !SCENE_WEBM_SLOTS.explore.enabled,
  )
  const [isStageStarted, setIsStageStarted] = useState(false)
  const [isHeroRevealed, setIsHeroRevealed] = useState(false)

  const mediaSlot = SCENE_WEBM_SLOTS[activeScene].enabled
    ? SCENE_WEBM_SLOTS[activeScene]
    : SCENE_WEBM_SLOTS.explore

  const handleMediaReady = useCallback(() => {
    setIsVideoReady(true)
  }, [])

  const handlePreloaderComplete = useCallback(() => {
    setIsStageStarted(true)
  }, [])

  const handleHeroReveal = useCallback(() => {
    setIsHeroRevealed(true)
  }, [])

  return (
    <main className="red-sphere-stage" data-active-scene={activeScene}>
      {/* Pantalla de carga inicial con capas de profundidad negro/gris, emblema BLAME! y barra roja */}
      <Preloader
        isVideoReady={isVideoReady}
        onComplete={handlePreloaderComplete}
      />

      {/* Capa 0: Fondo animado WebM (precarga durante el Preloader, arranca al 0s cuando termina y releva a hero-loop.webm) */}
      <SceneBackdrop
        sceneId={mediaSlot.sceneId}
        webmSrc={mediaSlot.enabled ? mediaSlot.expectedWebmPath : undefined}
        loopWebmSrc={mediaSlot.enabled ? mediaSlot.loopWebmPath : undefined}
        posterSrc={mediaSlot.posterPath}
        playbackRate={mediaSlot.playbackRate}
        revealAtSeconds={mediaSlot.revealAtSeconds ?? 0}
        loopStartSeconds={mediaSlot.loopStartSeconds}
        isStarted={isStageStarted}
        onMediaReady={handleMediaReady}
        onRevealCue={handleHeroReveal}
        isActive
      />

      {/* Capa 1: Atmósfera direccional para legibilidad del HUD sobre el WebM */}
      <div className="stage-atmosphere" aria-hidden="true" />

      {/* Capa 2: HUD activo — Coreografía Hero */}
      <div className="stage-hud">
        <HeroScene
          activeScene={activeScene}
          onSelectScene={setActiveScene}
          language={language}
          onSelectLanguage={setLanguage}
          isStageStarted={isStageStarted}
          isHeroRevealed={isHeroRevealed}
        />
      </div>

      {/* Capa 3: Overlay reservado para futuras transiciones entre tarjetas/escenas */}
      <div className="stage-transition-overlay" aria-hidden="true" />
    </main>
  )
}

export default App
