import { useEffect, useRef, useState } from 'react'
import styles from './SceneBackdrop.module.css'

export type BackdropPhase =
  | 'hero-intro'
  | 'hero-loop'
  | 'hero-exit'
  | 'scene-image'

export interface SceneBackdropProps {
  /** Fase actual del fondo de escenario */
  phase: BackdropPhase
  /** Video intro inicial del Hero (10s) */
  introWebmSrc?: string
  /** Video bucle continuo del Hero (5s) */
  loopWebmSrc?: string
  /** Video de salida al abandonar el Hero hacia 02 /LOCATIONS (3s) */
  exitWebmSrc?: string
  /** Imagen estática provisional para la escena destino (ej. background-explore.webp) */
  sceneImageSrc?: string
  /** Poster inicial mientras carga el primer frame */
  posterSrc?: string
  /** Arranca la reproducción cuando termina el Preloader */
  isStarted?: boolean
  /** Segundo del intro en el que aparecen los elementos del Hero */
  revealAtSeconds?: number
  /** Segundo del video de salida en el que se retrae el contenido del Hero (1.5s) */
  exitRetractAtSeconds?: number
  /** Notifica al Preloader que el video intro está listo */
  onMediaReady?: () => void
  /** Notifica al alcanzar `revealAtSeconds` (4s) en el intro */
  onHeroRevealCue?: () => void
  /** Notifica cuando el intro completa su relevo hacia el loop */
  onIntroFinished?: () => void
  /** Notifica en el segundo 1.5s del video de salida para recoger el contenido del Hero */
  onExitRetractCue?: () => void
  /** Notifica cuando termina el video de salida (3s) para entrar en la escena destino */
  onExitComplete?: () => void
}

export function SceneBackdrop({
  phase,
  introWebmSrc,
  loopWebmSrc,
  exitWebmSrc,
  sceneImageSrc,
  posterSrc,
  isStarted = true,
  revealAtSeconds = 4,
  exitRetractAtSeconds = 1.5,
  onMediaReady,
  onHeroRevealCue,
  onIntroFinished,
  onExitRetractCue,
  onExitComplete,
}: SceneBackdropProps) {
  const introVideoRef = useRef<HTMLVideoElement | null>(null)
  const loopVideoRef = useRef<HTMLVideoElement | null>(null)
  const exitVideoRef = useRef<HTMLVideoElement | null>(null)

  const onMediaReadyRef = useRef(onMediaReady)
  const onHeroRevealCueRef = useRef(onHeroRevealCue)
  const onIntroFinishedRef = useRef(onIntroFinished)
  const onExitRetractCueRef = useRef(onExitRetractCue)
  const onExitCompleteRef = useRef(onExitComplete)

  const [introReleased, setIntroReleased] = useState(false)
  const [loopVisible, setLoopVisible] = useState(false)
  const [exitVisible, setExitVisible] = useState(false)

  useEffect(() => {
    onMediaReadyRef.current = onMediaReady
    onHeroRevealCueRef.current = onHeroRevealCue
    onIntroFinishedRef.current = onIntroFinished
    onExitRetractCueRef.current = onExitRetractCue
    onExitCompleteRef.current = onExitComplete
  }, [onMediaReady, onHeroRevealCue, onIntroFinished, onExitRetractCue, onExitComplete])

  // 1. Precarga del video intro para alimentar el Preloader
  useEffect(() => {
    const introVideo = introVideoRef.current
    let notified = false

    const notifyReadyOnce = () => {
      if (notified) return
      notified = true
      onMediaReadyRef.current?.()
    }

    if (!introWebmSrc || !introVideo) {
      notifyReadyOnce()
      return
    }

    if (introVideo.readyState >= 2) {
      notifyReadyOnce()
    }

    introVideo.addEventListener('loadeddata', notifyReadyOnce)
    introVideo.addEventListener('canplay', notifyReadyOnce)
    introVideo.addEventListener('error', notifyReadyOnce)

    const safety = window.setTimeout(notifyReadyOnce, 3000)

    return () => {
      window.clearTimeout(safety)
      introVideo.removeEventListener('loadeddata', notifyReadyOnce)
      introVideo.removeEventListener('canplay', notifyReadyOnce)
      introVideo.removeEventListener('error', notifyReadyOnce)
    }
  }, [introWebmSrc])

  // 2. Fase 'hero-intro': reproduce el intro (0–10s), dispara reveal a los 4s y releva a hero-loop.webm
  useEffect(() => {
    if (phase !== 'hero-intro') return

    const introVideo = introVideoRef.current
    const loopVideo = loopVideoRef.current

    if (!isStarted) {
      introVideo?.pause()
      loopVideo?.pause()
      return
    }

    let revealed = false
    let switched = false
    let loopPreloaded = false
    let rafId: number | null = null
    let releaseTimer: number | null = null

    const fireReveal = () => {
      if (revealed) return
      revealed = true
      onHeroRevealCueRef.current?.()
    }

    if (!introVideo || !introWebmSrc) {
      fireReveal()
      onIntroFinishedRef.current?.()
      return
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReducedMotion) {
      introVideo.pause()
      fireReveal()
      return
    }

    const safePlay = (video: HTMLVideoElement) => {
      if (document.hidden) {
        video.pause()
        return
      }
      void video.play().catch(() => fireReveal())
    }

    const handoffToLoop = () => {
      if (switched) return
      switched = true
      fireReveal()

      if (loopVideo && loopWebmSrc) {
        loopVideo.currentTime = 0
        safePlay(loopVideo)
        setLoopVisible(true)
      }

      releaseTimer = window.setTimeout(() => {
        introVideo.pause()
        setIntroReleased(true)
        onIntroFinishedRef.current?.()
      }, 340)
    }

    const tick = () => {
      const current = introVideo.currentTime
      const duration = introVideo.duration

      // Precarga diferida de hero-loop.webm a los 2.5s
      if (loopVideo && loopWebmSrc && !loopPreloaded && current >= 2.5) {
        loopPreloaded = true
        if (loopVideo.readyState < 3) {
          loopVideo.preload = 'auto'
          loopVideo.load()
        }
      }

      if (!revealed && current >= revealAtSeconds) {
        fireReveal()
      }

      if (Number.isFinite(duration) && duration > 0 && current >= duration - 0.32) {
        handoffToLoop()
      }

      if (revealed && switched) {
        rafId = null
        return
      }

      rafId = window.requestAnimationFrame(tick)
    }

    const syncVisibility = () => {
      if (document.hidden) {
        introVideo.pause()
        loopVideo?.pause()
      } else {
        safePlay(switched && loopVideo ? loopVideo : introVideo)
      }
    }

    introVideo.currentTime = 0
    safePlay(introVideo)

    const fallbackReveal = window.setTimeout(
      fireReveal,
      Math.max(1500, (revealAtSeconds + 2.5) * 1000),
    )

    introVideo.addEventListener('ended', handoffToLoop)
    introVideo.addEventListener('error', fireReveal)
    document.addEventListener('visibilitychange', syncVisibility)
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.clearTimeout(fallbackReveal)
      if (releaseTimer !== null) window.clearTimeout(releaseTimer)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      introVideo.removeEventListener('ended', handoffToLoop)
      introVideo.removeEventListener('error', fireReveal)
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [phase, isStarted, introWebmSrc, loopWebmSrc, revealAtSeconds])

  // 3. Fase 'hero-loop': mantiene hero-loop.webm en bucle nativo y precarga discretamente imagen destino
  useEffect(() => {
    if (phase !== 'hero-loop') return

    const loopVideo = loopVideoRef.current
    const exitVideo = exitVideoRef.current
    exitVideo?.pause()

    // Precarga en segundo plano la imagen de 02 Locations para que aparezca sin parpadeo al final del video de salida
    if (sceneImageSrc) {
      const preloadImg = new Image()
      preloadImg.src = sceneImageSrc
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const syncVisibility = () => {
      if (!loopVideo) return
      if (document.hidden || prefersReducedMotion) {
        loopVideo.pause()
      } else {
        void loopVideo.play().catch(() => {})
      }
    }

    syncVisibility()
    document.addEventListener('visibilitychange', syncVisibility)

    return () => {
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [phase, sceneImageSrc])

  // 4. Fase 'hero-exit': reproduce hero-background-end.webm (3s), retrae HUD a 1.5s y entra a 02 Locations al finalizar
  useEffect(() => {
    if (phase !== 'hero-exit') return

    const exitVideo = exitVideoRef.current
    const loopVideo = loopVideoRef.current

    let retracted = false
    let completed = false
    let rafId: number | null = null
    let pauseLoopTimer: number | null = null

    const fireRetract = () => {
      if (retracted) return
      retracted = true
      onExitRetractCueRef.current?.()
    }

    const fireComplete = () => {
      if (completed) return
      completed = true
      fireRetract()
      onExitCompleteRef.current?.()
    }

    if (!exitVideo || !exitWebmSrc) {
      fireRetract()
      const t = window.setTimeout(fireComplete, 750)
      return () => window.clearTimeout(t)
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (prefersReducedMotion) {
      fireRetract()
      const t = window.setTimeout(fireComplete, 250)
      return () => window.clearTimeout(t)
    }

    exitVideo.currentTime = 0
    void exitVideo.play().catch(() => {
      fireComplete()
    })

    const revealFrame = window.requestAnimationFrame(() => {
      setExitVisible(true)
    })

    // Pausa el loop debajo una vez que el video de salida cubrió el viewport
    pauseLoopTimer = window.setTimeout(() => {
      loopVideo?.pause()
    }, 240)

    const tick = () => {
      const current = exitVideo.currentTime
      const duration = exitVideo.duration

      if (!retracted && current >= exitRetractAtSeconds) {
        fireRetract()
      }

      if (Number.isFinite(duration) && duration > 0 && current >= duration - 0.14) {
        fireComplete()
        rafId = null
        return
      }

      rafId = window.requestAnimationFrame(tick)
    }

    const fallbackRetract = window.setTimeout(
      fireRetract,
      Math.round((exitRetractAtSeconds + 0.6) * 1000),
    )
    const fallbackComplete = window.setTimeout(fireComplete, 4200)

    exitVideo.addEventListener('ended', fireComplete)
    exitVideo.addEventListener('error', fireComplete)
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(revealFrame)
      window.clearTimeout(fallbackRetract)
      window.clearTimeout(fallbackComplete)
      if (pauseLoopTimer !== null) window.clearTimeout(pauseLoopTimer)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      exitVideo.removeEventListener('ended', fireComplete)
      exitVideo.removeEventListener('error', fireComplete)
    }
  }, [phase, exitWebmSrc, exitRetractAtSeconds])

  // 5. Fase 'scene-image': pausa videos de fondo para ahorrar GPU mientras está visible la imagen de 02 Locations
  useEffect(() => {
    if (phase !== 'scene-image') return
    const timer = window.setTimeout(() => {
      loopVideoRef.current?.pause()
      exitVideoRef.current?.pause()
      setExitVisible(false)
    }, 520)

    return () => window.clearTimeout(timer)
  }, [phase])

  const showLoopLayer =
    phase === 'hero-loop' ||
    phase === 'hero-exit' ||
    (phase === 'hero-intro' && loopVisible)
  const showExitLayer = exitVisible
  const showSceneImage = phase === 'scene-image' && Boolean(sceneImageSrc)

  return (
    <div
      className={styles.backdrop}
      data-backdrop-phase={phase}
      aria-hidden="true"
    >
      {/* Capa intro (10s): se desmonta al completar el relevo para liberar VRAM */}
      {introWebmSrc && !introReleased ? (
        <video
          ref={introVideoRef}
          className={styles.media}
          muted
          playsInline
          preload="auto"
          poster={posterSrc}
        >
          <source src={introWebmSrc} type="video/webm" />
        </video>
      ) : null}

      {/* Capa loop continuo del Hero (5s) */}
      {loopWebmSrc ? (
        <video
          ref={loopVideoRef}
          className={`${styles.media} ${styles.loopLayer} ${
            showLoopLayer ? styles.visible : ''
          }`}
          muted
          loop
          playsInline
          preload="metadata"
        >
          <source src={loopWebmSrc} type="video/webm" />
        </video>
      ) : null}

      {/* Capa de salida (3s): el personaje se retira al navegar hacia 02 /LOCATIONS */}
      {exitWebmSrc ? (
        <video
          ref={exitVideoRef}
          className={`${styles.media} ${styles.exitLayer} ${
            showExitLayer ? styles.visibleFast : ''
          }`}
          muted
          playsInline
          preload="metadata"
        >
          <source src={exitWebmSrc} type="video/webm" />
        </video>
      ) : null}

      {/* Capa de imagen de fondo para 02 /LOCATIONS (provisional hasta cargar su WebM) */}
      {sceneImageSrc ? (
        <img
          src={sceneImageSrc}
          alt=""
          className={`${styles.media} ${styles.imageLayer} ${
            showSceneImage ? styles.imageVisible : ''
          }`}
          decoding="async"
        />
      ) : null}
    </div>
  )
}
