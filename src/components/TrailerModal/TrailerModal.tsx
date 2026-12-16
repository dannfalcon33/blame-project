import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HudButton } from '../HudButton'
import { createTvTuneTimeline } from '../../animations/hudChoreography'
import { useLanguage } from '../../i18n'
import { isValidYouTubeVideoId } from '../../security/antiCloneGuard'
import styles from './TrailerModal.module.css'

gsap.registerPlugin(useGSAP)

export interface TrailerModalProps {
  isOpen: boolean
  /** ID de video de YouTube para cargar vía YouTube IFrame API en una fase posterior (vacío por ahora) */
  youtubeVideoId?: string
  onClose: () => void
}

interface BoxSize {
  width: number
  height: number
}

function buildModalChamferPath(
  w: number,
  h: number,
  inset: number,
  cut: number,
): { path: string; perimeter: number } {
  const x0 = inset
  const y0 = inset
  const x1 = Math.max(inset + 4, w - inset)
  const y1 = Math.max(inset + 4, h - inset)
  const c = Math.min(cut, (x1 - x0) * 0.14, (y1 - y0) * 0.14)

  const path = [
    `M ${x0 + c} ${y0}`,
    `L ${x1 - c} ${y0}`,
    `L ${x1} ${y0 + c}`,
    `L ${x1} ${y1 - c}`,
    `L ${x1 - c} ${y1}`,
    `L ${x0 + c} ${y1}`,
    `L ${x0} ${y1 - c}`,
    `L ${x0} ${y0 + c}`,
    'Z',
  ].join(' ')

  const straight = 2 * (x1 - x0 - 2 * c) + 2 * (y1 - y0 - 2 * c)
  const diagonals = 4 * Math.SQRT2 * c
  const perimeter = Math.max(100, Math.round(straight + diagonals))

  return { path, perimeter }
}

/**
 * Modal holográfico de tráiler (abierto desde "WATCH TRAILER" en 01 // EXPLORE):
 * - Preparado para montar el reproductor de YouTube API (`youtubeVideoId`) en fase posterior.
 * - Por ahora muestra el contenedor 16:9 en standby sin video.
 */
export function TrailerModal({
  isOpen,
  youtubeVideoId,
  onClose,
}: TrailerModalProps) {
  const { t } = useLanguage()
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const isClosingRef = useRef(false)
  const glowFilterId = useId()
  const [size, setSize] = useState<BoxSize>({ width: 920, height: 590 })

  const handleAnimatedClose = useCallback(() => {
    if (isClosingRef.current) return
    isClosingRef.current = true

    const dialog = dialogRef.current
    const overlay = overlayRef.current

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (prefersReducedMotion || !dialog || !overlay) {
      isClosingRef.current = false
      onClose()
      return
    }

    const closeTl = gsap.timeline({
      onComplete: () => {
        isClosingRef.current = false
        onClose()
      },
    })

    closeTl
      .to(dialog, {
        autoAlpha: 0.35,
        filter: 'brightness(2.2) contrast(1.6)',
        duration: 0.05,
        ease: 'steps(1)',
      })
      .to(dialog, {
        autoAlpha: 0.9,
        scaleY: 0.72,
        duration: 0.05,
        ease: 'steps(1)',
      })
      .to(dialog, {
        autoAlpha: 0,
        scaleY: 0.03,
        scaleX: 0.94,
        duration: 0.16,
        ease: 'power3.in',
      })
      .to(
        overlay,
        {
          autoAlpha: 0,
          duration: 0.16,
          ease: 'power2.out',
        },
        '-=0.08',
      )
  }, [onClose])

  // Medición sin deformación de transform (offsetWidth / offsetHeight)
  useEffect(() => {
    if (!isOpen) return
    const el = dialogRef.current
    if (!el) return

    const measure = () => {
      const w = el.offsetWidth
      const h = el.offsetHeight
      if (w > 0 && h > 0) {
        setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }))
      }
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    isClosingRef.current = false

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleAnimatedClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, handleAnimatedClose])

  // Apertura tipo holograma parpadeante idéntica al resto de modales
  useGSAP(
    () => {
      if (!isOpen || !overlayRef.current || !dialogRef.current) return

      const overlay = overlayRef.current
      const dialog = dialogRef.current
      const headerEl = dialog.querySelector<HTMLElement>('[data-trailer="header"]')
      const stageEl = dialog.querySelector<HTMLElement>('[data-trailer="stage"]')
      const closeWrap = dialog.querySelector<HTMLElement>('[data-trailer="close-wrap"]')

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      const animatedEls = [headerEl, stageEl, closeWrap].filter(
        (el): el is HTMLElement => el !== null,
      )

      if (prefersReducedMotion) {
        gsap.set([overlay, dialog, ...animatedEls], {
          autoAlpha: 1,
          scaleX: 1,
          scaleY: 1,
          x: 0,
          y: 0,
          filter: 'none',
        })
        return
      }

      gsap.set(overlay, { autoAlpha: 0 })
      gsap.set(dialog, {
        autoAlpha: 0,
        scaleX: 0.92,
        scaleY: 0.04,
        transformOrigin: 'center center',
        filter: 'brightness(2.6) contrast(1.8)',
      })
      if (animatedEls.length > 0) {
        gsap.set(animatedEls, { autoAlpha: 0 })
      }

      const tl = gsap.timeline()

      tl.to(overlay, {
        autoAlpha: 1,
        duration: 0.2,
        ease: 'power2.out',
      })
        .to(
          dialog,
          {
            autoAlpha: 0.88,
            scaleX: 1,
            scaleY: 1.03,
            duration: 0.14,
            ease: 'power3.out',
          },
          0.04,
        )
        .to(dialog, {
          autoAlpha: 0.16,
          skewX: -3.5,
          scaleY: 0.96,
          duration: 0.045,
          ease: 'steps(1)',
        })
        .to(dialog, {
          autoAlpha: 0.94,
          skewX: 2.5,
          scaleY: 1.01,
          filter: 'brightness(1.7) contrast(1.35)',
          duration: 0.05,
          ease: 'steps(1)',
        })
        .to(dialog, {
          autoAlpha: 0.28,
          skewX: -1.5,
          duration: 0.04,
          ease: 'steps(1)',
        })
        .to(dialog, {
          autoAlpha: 1,
          skewX: 0,
          scaleY: 1,
          filter: 'brightness(1) contrast(1)',
          duration: 0.16,
          ease: 'power2.out',
          clearProps: 'filter,skewX',
        })

      if (headerEl) {
        tl.add(
          createTvTuneTimeline(headerEl, { intensity: 0.8, durationScale: 0.82 }),
          '>-0.04',
        )
      }
      if (stageEl) {
        tl.add(
          createTvTuneTimeline(stageEl, { intensity: 0.9, durationScale: 0.88 }),
          '>-0.08',
        )
      }
      if (closeWrap) {
        tl.to(
          closeWrap,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.34,
            ease: 'power2.out',
          },
          '>-0.08',
        )
      }
    },
    { dependencies: [isOpen] },
  )

  if (!isOpen) return null

  const { width, height } = size
  const safeYoutubeVideoId = isValidYouTubeVideoId(youtubeVideoId)
    ? youtubeVideoId
    : undefined
  const cut = Math.round(Math.min(24, Math.max(14, width * 0.028)))
  const { path: borderPath, perimeter } = buildModalChamferPath(width, height, 2, cut)
  const beamLength = Math.round(perimeter * 0.22)

  return createPortal(
    <div
      ref={overlayRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="trailer-modal-title"
      onClick={(e) => {
        if (e.target === overlayRef.current) {
          handleAnimatedClose()
        }
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        style={
          {
            '--modal-cut': `${cut}px`,
            '--modal-perimeter': perimeter,
            '--modal-beam': beamLength,
            '--modal-gap': perimeter - beamLength,
          } as React.CSSProperties
        }
      >
        {/* Marco SVG octogonal con borde rojo láser animado */}
        <svg
          className={styles.laserSvg}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <filter id={glowFilterId} x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="3.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <path d={borderPath} className={styles.dialogFill} />
          <path d={borderPath} className={styles.laserBase} />
          <path
            d={borderPath}
            className={styles.laserBeamGlow}
            filter={`url(#${glowFilterId})`}
          />
          <path d={borderPath} className={styles.laserBeamCore} />
        </svg>

        <div className={styles.inner}>
          <div className={styles.header} data-trailer="header">
            <div className={styles.headerLeft}>
              <span className={styles.liveDot} aria-hidden="true" />
              <span className={styles.eyebrow}>{t.trailerModal.eyebrow}</span>
            </div>
            <h1 id="trailer-modal-title" className={styles.title}>
              {t.trailerModal.title}
            </h1>
          </div>

          {/* Contenedor 16:9 reservado para la API de YouTube (vacío / standby por ahora) */}
          <div
            className={styles.playerStage}
            data-trailer="stage"
            data-youtube-slot={safeYoutubeVideoId ? 'ready' : 'standby'}
          >
            <div className={styles.scanlines} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.cornerTL}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.cornerTR}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.cornerBL}`} aria-hidden="true" />
            <span className={`${styles.corner} ${styles.cornerBR}`} aria-hidden="true" />

            {safeYoutubeVideoId ? (
              <div id="youtube-trailer-player" className={styles.playerMount} />
            ) : (
              <div className={styles.standbySlot} aria-live="polite">
                <span className={styles.standbySignal}>{t.trailerModal.standbySignal}</span>
                <span className={styles.standbySub}>{t.trailerModal.standbySub}</span>
              </div>
            )}
          </div>

          <div className={styles.footer} data-trailer="close-wrap">
            <HudButton
              label={t.trailerModal.closeLabel}
              icon="reticle"
              onClick={handleAnimatedClose}
            />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
