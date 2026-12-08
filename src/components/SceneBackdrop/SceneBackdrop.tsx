import { useEffect, useRef, useState } from 'react'
import styles from './SceneBackdrop.module.css'

export interface SceneBackdropProps {
  /** Identificador de la escena activa (ej. "explore", "locations", "lore", "about") */
  sceneId: string
  /** Ruta pública al archivo WebM principal en /media/webm/*.webm */
  webmSrc?: string
  /** Clip WebM opcional dedicado solo al bucle continuo (para transición 0ms tras la intro) */
  loopWebmSrc?: string
  /** Imagen poster opcional mientras carga el primer frame del WebM */
  posterSrc?: string
  /** Controla reproducción activa para ahorrar GPU cuando la escena no está visible */
  isActive?: boolean
  /** Cuando es false (mientras corre el preloader), el video se precarga en frame 0 sin iniciar el zoom */
  isStarted?: boolean
  /** Opacidad del video de fondo (0..1) */
  opacity?: number
  /** Velocidad de reproducción del WebM */
  playbackRate?: number
  /** Segundo exacto en el que dispara `onRevealCue` para mostrar los elementos del Hero */
  revealAtSeconds?: number
  /** Segundo desde el que reinicia el bucle en modo de 1 solo video (salta el zoom inicial) */
  loopStartSeconds?: number
  /** Callback ejecutado cuando el WebM está listo para reproducirse (alimenta al Preloader) */
  onMediaReady?: () => void
  /** Callback ejecutado una sola vez al alcanzar `revealAtSeconds` */
  onRevealCue?: () => void
}

export function SceneBackdrop({
  sceneId,
  webmSrc,
  loopWebmSrc,
  posterSrc,
  isActive = true,
  isStarted = true,
  opacity = 1,
  playbackRate = 1,
  revealAtSeconds = 0,
  loopStartSeconds,
  onMediaReady,
  onRevealCue,
}: SceneBackdropProps) {
  const primaryVideoRef = useRef<HTMLVideoElement | null>(null)
  const loopVideoRef = useRef<HTMLVideoElement | null>(null)
  const hasRevealedRef = useRef(false)
  const hasNotifiedReadyRef = useRef(false)
  const onMediaReadyRef = useRef(onMediaReady)
  const onRevealCueRef = useRef(onRevealCue)

  const mediaKey = `${sceneId}:${webmSrc ?? ''}:${loopWebmSrc ?? ''}`
  const [activeLoopKey, setActiveLoopKey] = useState<string | null>(null)
  const [releasedIntroKey, setReleasedIntroKey] = useState<string | null>(null)

  const usingDedicatedLoop = Boolean(loopWebmSrc) && activeLoopKey === mediaKey
  const isIntroReleased = Boolean(loopWebmSrc) && releasedIntroKey === mediaKey

  useEffect(() => {
    onMediaReadyRef.current = onMediaReady
  }, [onMediaReady])

  useEffect(() => {
    onRevealCueRef.current = onRevealCue
  }, [onRevealCue])

  // Efecto 1: precarga solo el video intro para no saturar GPU/RAM en el arranque
  useEffect(() => {
    hasNotifiedReadyRef.current = false
    const primaryVideo = primaryVideoRef.current

    const notifyReadyOnce = () => {
      if (hasNotifiedReadyRef.current) return
      hasNotifiedReadyRef.current = true
      onMediaReadyRef.current?.()
    }

    if (!webmSrc || !primaryVideo) {
      notifyReadyOnce()
      return
    }

    if (primaryVideo.readyState >= 2) {
      notifyReadyOnce()
    }

    const handleReady = () => notifyReadyOnce()
    primaryVideo.addEventListener('loadeddata', handleReady)
    primaryVideo.addEventListener('canplay', handleReady)
    primaryVideo.addEventListener('error', handleReady)

    const safetyTimer = window.setTimeout(notifyReadyOnce, 3000)

    return () => {
      window.clearTimeout(safetyTimer)
      primaryVideo.removeEventListener('loadeddata', handleReady)
      primaryVideo.removeEventListener('canplay', handleReady)
      primaryVideo.removeEventListener('error', handleReady)
    }
  }, [webmSrc])

  // Efecto 2: reproducción sincronizada + precarga diferida del loop + liberación total de VRAM del intro
  useEffect(() => {
    const primaryVideo = primaryVideoRef.current
    const loopVideo = loopVideoRef.current

    if (!isStarted) {
      primaryVideo?.pause()
      loopVideo?.pause()
      return
    }

    hasRevealedRef.current = false

    const fireRevealOnce = () => {
      if (hasRevealedRef.current) return
      hasRevealedRef.current = true
      onRevealCueRef.current?.()
    }

    if (!webmSrc || !primaryVideo) {
      fireRevealOnce()
      return
    }

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (prefersReducedMotion) {
      primaryVideo.pause()
      fireRevealOnce()
      return
    }

    primaryVideo.currentTime = 0
    primaryVideo.playbackRate = playbackRate
    if (loopVideo) {
      loopVideo.playbackRate = playbackRate
    }

    const hasDualVideoLoop = Boolean(loopWebmSrc && loopVideo)
    const hasCustomLoopSegment =
      !hasDualVideoLoop && typeof loopStartSeconds === 'number' && loopStartSeconds > 0

    let rafId: number | null = null
    let handoffTimer: number | null = null
    let switchedToDedicatedLoop = false
    let loopPreloadTriggered = false

    const ensurePlaying = (video: HTMLVideoElement) => {
      if (!isActive || document.hidden) {
        video.pause()
        return
      }
      void video.play().catch(() => {
        fireRevealOnce()
      })
    }

    const startDedicatedLoop = () => {
      if (!hasDualVideoLoop || !loopVideo || switchedToDedicatedLoop) return
      switchedToDedicatedLoop = true
      loopVideo.currentTime = 0
      ensurePlaying(loopVideo)
      setActiveLoopKey(mediaKey)

      // Tras el crossfade (280ms), desmonta el video intro para liberar por completo su decodificador y VRAM
      handoffTimer = window.setTimeout(() => {
        primaryVideo.pause()
        setReleasedIntroKey(mediaKey)
      }, 360)
    }

    const handleEnded = () => {
      fireRevealOnce()

      if (hasDualVideoLoop) {
        startDedicatedLoop()
        return
      }

      if (hasCustomLoopSegment && typeof loopStartSeconds === 'number') {
        const safeStart = Math.min(
          loopStartSeconds,
          Math.max(0, (primaryVideo.duration || loopStartSeconds) - 0.5),
        )
        primaryVideo.currentTime = safeStart
        ensurePlaying(primaryVideo)
      }
    }

    const handleError = () => {
      fireRevealOnce()
    }

    const tick = () => {
      const current = primaryVideo.currentTime
      const duration = primaryVideo.duration

      // Comienza a bufferear hero-loop.webm a mitad del intro para que llegue listo sin cargar 2 videos al arranque
      if (hasDualVideoLoop && loopVideo && !loopPreloadTriggered && current >= 2.5) {
        loopPreloadTriggered = true
        if (loopVideo.readyState < 3) {
          loopVideo.preload = 'auto'
          loopVideo.load()
        }
      }

      if (!hasRevealedRef.current && current >= revealAtSeconds) {
        fireRevealOnce()
      }

      if (Number.isFinite(duration) && duration > 0) {
        if (hasDualVideoLoop && !switchedToDedicatedLoop && current >= duration - 0.32) {
          startDedicatedLoop()
        }

        if (
          hasCustomLoopSegment &&
          typeof loopStartSeconds === 'number' &&
          current >= duration - 0.08
        ) {
          const safeStart = Math.min(loopStartSeconds, Math.max(0, duration - 0.5))
          primaryVideo.currentTime = safeStart
          if (primaryVideo.paused && isActive && !document.hidden) {
            ensurePlaying(primaryVideo)
          }
        }
      }

      if (hasRevealedRef.current && switchedToDedicatedLoop) {
        rafId = null
        return
      }

      rafId = window.requestAnimationFrame(tick)
    }

    const syncVisibility = () => {
      const targetVideo =
        switchedToDedicatedLoop && loopVideo ? loopVideo : primaryVideo
      if (!isActive || document.hidden) {
        primaryVideo.pause()
        loopVideo?.pause()
      } else {
        ensurePlaying(targetVideo)
      }
    }

    const fallbackTimer = window.setTimeout(
      fireRevealOnce,
      Math.max(1500, (revealAtSeconds + 2.5) * 1000),
    )

    primaryVideo.addEventListener('ended', handleEnded)
    primaryVideo.addEventListener('error', handleError)
    document.addEventListener('visibilitychange', syncVisibility)

    syncVisibility()
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.clearTimeout(fallbackTimer)
      if (handoffTimer !== null) {
        window.clearTimeout(handoffTimer)
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      primaryVideo.removeEventListener('ended', handleEnded)
      primaryVideo.removeEventListener('error', handleError)
      document.removeEventListener('visibilitychange', syncVisibility)
      primaryVideo.pause()
      loopVideo?.pause()
    }
  }, [
    isActive,
    isStarted,
    loopStartSeconds,
    loopWebmSrc,
    mediaKey,
    playbackRate,
    revealAtSeconds,
    sceneId,
    webmSrc,
  ])

  const shouldUseNativeLoop =
    !loopWebmSrc && !(typeof loopStartSeconds === 'number' && loopStartSeconds > 0)

  return (
    <div
      className={styles.backdrop}
      data-scene-backdrop={sceneId}
      data-backdrop-status={
        usingDedicatedLoop ? 'webm-looping' : webmSrc ? 'webm-intro' : 'standby'
      }
      aria-hidden="true"
    >
      {webmSrc && !isIntroReleased ? (
        <video
          ref={primaryVideoRef}
          className={styles.video}
          style={{ opacity }}
          muted
          loop={shouldUseNativeLoop}
          playsInline
          preload="auto"
          poster={posterSrc}
        >
          <source src={webmSrc} type="video/webm" />
        </video>
      ) : null}

      {loopWebmSrc ? (
        <video
          ref={loopVideoRef}
          className={`${styles.video} ${styles.loopVideo} ${
            usingDedicatedLoop ? styles.loopVisible : ''
          }`}
          style={{ opacity: usingDedicatedLoop ? opacity : 0 }}
          muted
          loop
          playsInline
          preload="metadata"
        >
          <source src={loopWebmSrc} type="video/webm" />
        </video>
      ) : null}
    </div>
  )
}
