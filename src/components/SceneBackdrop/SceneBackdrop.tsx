import { useEffect, useRef, useState } from 'react'
import styles from './SceneBackdrop.module.css'

export type BackdropMode = 'intro' | 'loop' | 'exit'

export interface SceneBackdropProps {
  /** Identificador de la escena actualmente montada */
  sceneId: string
  /** Fase actual del ciclo: intro -> loop -> exit */
  mode: BackdropMode
  /** Video intro al entrar a la escena */
  introWebmSrc?: string
  /** Video loop continuo de la escena */
  loopWebmSrc?: string
  /** Video de salida al abandonar la escena hacia otra opción del menú */
  exitWebmSrc?: string
  /** Imagen estática provisional para escenas sin WebM todavía (ej. 03 Lore) */
  backgroundImageSrc?: string
  /** Imagen poster instantánea mientras arranca el frame 0 del intro */
  posterSrc?: string
  /** Arranca reproducción (false mientras corre el Preloader inicial) */
  isStarted?: boolean
  /** Segundo exacto del intro en el que aparece la coreografía del contenido */
  revealAtSeconds?: number
  /** Segundo exacto del video de salida en el que se recoge el contenido HUD (1.5s) */
  exitRetractAtSeconds?: number
  /** Notifica al Preloader que el primer video está listo */
  onMediaReady?: () => void
  /** Dispara la aparición coreografiada del contenido al llegar a `revealAtSeconds` */
  onRevealCue?: () => void
  /** Notifica cuando el intro completa el relevo hacia el loop */
  onIntroFinished?: () => void
  /** Dispara la retracción del contenido al segundo `exitRetractAtSeconds` del clip de salida */
  onExitRetractCue?: () => void
  /** Notifica cuando finaliza el clip de salida para cambiar de escena */
  onExitComplete?: () => void
}

/**
 * Controlador genérico de fondos por escena:
 * - Soporta escenas WebM de 3 clips (`intro` -> `loop` -> `exit` personalizado por ruta)
 *   y escenas con imagen estática provisional (`backgroundImageSrc`, ej. 03 Lore).
 */
export function SceneBackdrop({
  sceneId,
  mode,
  introWebmSrc,
  loopWebmSrc,
  exitWebmSrc,
  backgroundImageSrc,
  posterSrc,
  isStarted = true,
  revealAtSeconds = 3,
  exitRetractAtSeconds = 1.5,
  onMediaReady,
  onRevealCue,
  onIntroFinished,
  onExitRetractCue,
  onExitComplete,
}: SceneBackdropProps) {
  const introVideoRef = useRef<HTMLVideoElement | null>(null)
  const loopVideoRef = useRef<HTMLVideoElement | null>(null)
  const exitVideoRef = useRef<HTMLVideoElement | null>(null)

  const onMediaReadyRef = useRef(onMediaReady)
  const onRevealCueRef = useRef(onRevealCue)
  const onIntroFinishedRef = useRef(onIntroFinished)
  const onExitRetractCueRef = useRef(onExitRetractCue)
  const onExitCompleteRef = useRef(onExitComplete)

  const [introReleased, setIntroReleased] = useState(false)
  const [loopVisible, setLoopVisible] = useState(false)
  const [exitVisible, setExitVisible] = useState(false)

  useEffect(() => {
    onMediaReadyRef.current = onMediaReady
    onRevealCueRef.current = onRevealCue
    onIntroFinishedRef.current = onIntroFinished
    onExitRetractCueRef.current = onExitRetractCue
    onExitCompleteRef.current = onExitComplete
  }, [onMediaReady, onRevealCue, onIntroFinished, onExitRetractCue, onExitComplete])

  // 1. Notificación de disponibilidad del intro para el Preloader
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

  // 2. Fase 'intro': reproduce *-frame.webm (o dispara reveal inmediato si es escena de imagen estática)
  useEffect(() => {
    if (mode !== 'intro') return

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
      onRevealCueRef.current?.()
    }

    // Escena con imagen estática (sin video intro, ej. 03 Lore por ahora)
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

      // Precarga diferida del loop a los 2s para no competir con el arranque del intro
      if (loopVideo && loopWebmSrc && !loopPreloaded && current >= 2.0) {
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
  }, [mode, isStarted, introWebmSrc, loopWebmSrc, revealAtSeconds])

  // 3. Fase 'loop': mantiene *-loop.webm corriendo en bucle nativo por hardware
  useEffect(() => {
    if (mode !== 'loop') return

    const loopVideo = loopVideoRef.current
    if (!loopVideo) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const syncVisibility = () => {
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
  }, [mode])

  // 4. Fase 'exit': reproduce el clip de salida específico de la ruta (o transición rápida si no hay clip)
  useEffect(() => {
    if (mode !== 'exit') return

    const exitVideo = exitVideoRef.current
    const introVideo = introVideoRef.current
    const loopVideo = loopVideoRef.current

    let retracted = false
    let completed = false
    let rafId: number | null = null
    let pauseUnderneathTimer: number | null = null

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

    // Escena sin video de salida aún (da tiempo a la retracción GSAP antes de montar la nueva escena)
    if (!exitVideo || !exitWebmSrc) {
      fireRetract()
      const t = window.setTimeout(fireComplete, 560)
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

    pauseUnderneathTimer = window.setTimeout(() => {
      introVideo?.pause()
      loopVideo?.pause()
    }, 240)

    const tick = () => {
      const current = exitVideo.currentTime
      const duration = exitVideo.duration

      if (!retracted && current >= exitRetractAtSeconds) {
        fireRetract()
      }

      if (Number.isFinite(duration) && duration > 0 && current >= duration - 0.16) {
        fireComplete()
        rafId = null
        return
      }

      rafId = window.requestAnimationFrame(tick)
    }

    const fallbackRetract = window.setTimeout(
      fireRetract,
      Math.round((exitRetractAtSeconds + 0.8) * 1000),
    )
    const fallbackComplete = window.setTimeout(fireComplete, 12000)

    exitVideo.addEventListener('ended', fireComplete)
    exitVideo.addEventListener('error', fireComplete)
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(revealFrame)
      window.clearTimeout(fallbackRetract)
      window.clearTimeout(fallbackComplete)
      if (pauseUnderneathTimer !== null) window.clearTimeout(pauseUnderneathTimer)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      exitVideo.removeEventListener('ended', fireComplete)
      exitVideo.removeEventListener('error', fireComplete)
    }
  }, [mode, exitWebmSrc, exitRetractAtSeconds])

  const showLoopLayer = mode === 'loop' || loopVisible
  const showExitLayer = mode === 'exit' && exitVisible

  return (
    <div
      className={styles.backdrop}
      data-scene-backdrop={sceneId}
      data-backdrop-mode={mode}
      aria-hidden="true"
    >
      {/* Escena con imagen estática provisional (ej. 03 Lore -> background-lore.webp) */}
      {!introWebmSrc && backgroundImageSrc ? (
        <img
          src={backgroundImageSrc}
          alt=""
          className={styles.media}
          decoding="async"
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
        />
      ) : null}

      {/* Capa intro WebM: se desmonta al completar el relevo hacia loop para liberar VRAM */}
      {introWebmSrc && !introReleased ? (
        <video
          ref={introVideoRef}
          className={styles.media}
          muted
          playsInline
          preload="auto"
          poster={posterSrc}
          controlsList="nodownload noplaybackrate noremoteplayback"
          disablePictureInPicture
          disableRemotePlayback
          onContextMenu={(e) => e.preventDefault()}
        >
          <source src={introWebmSrc} type="video/webm" />
        </video>
      ) : null}

      {/* Capa loop continuo de la escena */}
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
          controlsList="nodownload noplaybackrate noremoteplayback"
          disablePictureInPicture
          disableRemotePlayback
          onContextMenu={(e) => e.preventDefault()}
        >
          <source src={loopWebmSrc} type="video/webm" />
        </video>
      ) : null}

      {/* Capa de salida montada bajo demanda con key={exitWebmSrc} para soportar clips distintos según el destino */}
      {mode === 'exit' && exitWebmSrc ? (
        <video
          key={exitWebmSrc}
          ref={exitVideoRef}
          src={exitWebmSrc}
          className={`${styles.media} ${styles.exitLayer} ${
            showExitLayer ? styles.visibleFast : ''
          }`}
          muted
          playsInline
          preload="auto"
          controlsList="nodownload noplaybackrate noremoteplayback"
          disablePictureInPicture
          disableRemotePlayback
          onContextMenu={(e) => e.preventDefault()}
        />
      ) : null}
    </div>
  )
}
