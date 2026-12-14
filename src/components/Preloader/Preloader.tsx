import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { BlameEmblem } from '../BlameEmblem'
import { DESTINATION_ITEMS } from '../../data/heroData'
import { useLanguage } from '../../i18n'
import styles from './Preloader.module.css'

gsap.registerPlugin(useGSAP)

export interface PreloaderProps {
  /** Indica cuando el video WebM principal ya tiene datos listos para reproducir */
  isVideoReady: boolean
  /** Callback ejecutado cuando el preloader termina su transición de salida */
  onComplete: () => void
}

export function Preloader({ isVideoReady, onComplete }: PreloaderProps) {
  const { t } = useLanguage()
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const barFillRef = useRef<HTMLDivElement | null>(null)
  const progressValueRef = useRef(0)
  const hasExitedRef = useRef(false)
  const onCompleteRef = useRef(onComplete)

  const [fontsReady, setFontsReady] = useState(false)
  const [imagesProgress, setImagesProgress] = useState(0)
  const [minTimePassed, setMinTimePassed] = useState(false)
  const [displayPercent, setDisplayPercent] = useState(0)
  const [isDone, setIsDone] = useState(false)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  // 1. Espera fuentes locales + precarga en segundo plano las 4 imágenes de destinos
  useEffect(() => {
    let cancelled = false

    void document.fonts.ready.then(() => {
      if (!cancelled) setFontsReady(true)
    })

    const urls = DESTINATION_ITEMS.map((item) => item.imageSrc).filter(
      (src): src is string => Boolean(src),
    )

    if (urls.length === 0) {
      queueMicrotask(() => {
        if (!cancelled) setImagesProgress(1)
      })
    } else {
      let loaded = 0
      const markOne = () => {
        loaded += 1
        if (!cancelled) {
          setImagesProgress(loaded / urls.length)
        }
      }

      urls.forEach((src) => {
        const img = new Image()
        img.onload = markOne
        img.onerror = markOne
        img.src = src
      })
    }

    // Duración objetivo ~2s para la pantalla de carga
    const minTimer = window.setTimeout(() => {
      if (!cancelled) setMinTimePassed(true)
    }, 1550)

    // Seguridad máxima por si el navegador retarda el evento del video
    const hardCapTimer = window.setTimeout(() => {
      if (!cancelled) {
        setFontsReady(true)
        setImagesProgress(1)
        setMinTimePassed(true)
      }
    }, 3600)

    return () => {
      cancelled = true
      window.clearTimeout(minTimer)
      window.clearTimeout(hardCapTimer)
    }
  }, [])

  // Progreso ponderado real (fuentes 20% + imágenes 40% + video WebM 40%)
  const rawProgress =
    (fontsReady ? 0.2 : 0) +
    imagesProgress * 0.4 +
    (isVideoReady ? 0.4 : 0)

  const targetProgress = minTimePassed
    ? Math.min(1, Math.max(rawProgress, isVideoReady ? 1 : 0.88))
    : Math.min(0.86, rawProgress * 0.92 + 0.14)

  const readyToExit = minTimePassed && fontsReady && imagesProgress >= 1 && isVideoReady

  // Animación fluida con GSAP de la barra roja + salida limpia al 100%
  useGSAP(
    () => {
      const fillEl = barFillRef.current
      if (!fillEl) return

      const progressState = { value: progressValueRef.current }
      const destination = readyToExit ? 1 : targetProgress

      gsap.to(progressState, {
        value: destination,
        duration: readyToExit ? 0.38 : 0.65,
        ease: 'power2.out',
        overwrite: 'auto',
        onUpdate: () => {
          progressValueRef.current = progressState.value
          const pct = Math.round(progressState.value * 100)
          gsap.set(fillEl, { scaleX: progressState.value })
          setDisplayPercent(pct)
        },
        onComplete: () => {
          if (!readyToExit || hasExitedRef.current || !overlayRef.current) return
          hasExitedRef.current = true

          const exitTl = gsap.timeline({
            onComplete: () => {
              setIsDone(true)
              onCompleteRef.current()
            },
          })

          exitTl
            .to(
              '[data-preloader="core"]',
              {
                autoAlpha: 0,
                scale: 0.97,
                duration: 0.28,
                ease: 'power2.in',
              },
              0.06,
            )
            .to(
              overlayRef.current,
              {
                autoAlpha: 0,
                duration: 0.36,
                ease: 'power2.out',
              },
              0.16,
            )
        },
      })
    },
    { scope: overlayRef, dependencies: [targetProgress, readyToExit] },
  )

  if (isDone) return null

  return (
    <div
      ref={overlayRef}
      className={styles.overlay}
      role="status"
      aria-live="polite"
      aria-label={t.preloader.ariaLabel}
    >
      {/* Centro: Emblema auténtico BLAME! + barra de carga roja */}
      <div className={styles.core} data-preloader="core">
        <div className={styles.emblemWrap}>
          <BlameEmblem size="header" className={styles.emblemLarge} />
        </div>

        <div className={styles.barSection}>
          <div className={styles.barTrack}>
            <div ref={barFillRef} className={styles.barFill}>
              <span className={styles.barTip} />
            </div>
          </div>

          <div className={styles.statusRow}>
            <span className={styles.statusLabel}>{t.preloader.connecting}</span>
            <span className={styles.statusPct}>
              {String(displayPercent).padStart(3, '0')}%
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
