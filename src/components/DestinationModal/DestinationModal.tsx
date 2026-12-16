import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { HudButton } from '../HudButton'
import {
  createTvTuneTimeline,
  createTypewriterTimeline,
} from '../../animations/hudChoreography'
import type { DestinationItem } from '../../data/heroData'
import { useLanguage } from '../../i18n'
import styles from './DestinationModal.module.css'

gsap.registerPlugin(useGSAP)

export interface DestinationModalProps {
  destination: DestinationItem | null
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
  const c = Math.min(cut, (x1 - x0) * 0.16, (y1 - y0) * 0.16)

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
 * Modal holográfico de información de ubicación:
 * - Borde rojo láser continuo con un haz luminoso recorriendo todo el perímetro octogonal.
 * - Apertura tipo holograma parpadeante -> imagen encabezado (sintonización TV) -> H1 (sintonización TV)
 *   -> 3 párrafos P tipeados estilo teclado -> botón inferior para cerrar.
 */
export function DestinationModal({ destination, onClose }: DestinationModalProps) {
  const { t } = useLanguage()
  const overlayRef = useRef<HTMLDivElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const isClosingRef = useRef(false)
  const glowFilterId = useId()
  const [size, setSize] = useState<BoxSize>({ width: 720, height: 600 })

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

    // Apagado holográfico rápido con destello y colapso vertical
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

  // Medición exacta del marco octogonal SVG
  useEffect(() => {
    if (!destination) return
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
  }, [destination])

  // Cierre con tecla Escape
  useEffect(() => {
    if (!destination) return
    isClosingRef.current = false

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleAnimatedClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [destination, handleAnimatedClose])

  // Coreografía de apertura: holograma parpadeante -> imagen (TV) -> H1 (TV) -> 3 párrafos (teclado) -> cerrar
  useGSAP(
    () => {
      if (!destination || !overlayRef.current || !dialogRef.current) return

      const overlay = overlayRef.current
      const dialog = dialogRef.current
      const headerMedia = dialog.querySelector<HTMLElement>('[data-modal="header-media"]')
      const sectorTag = dialog.querySelector<HTMLElement>('[data-modal="sector-tag"]')
      const titleEl = dialog.querySelector<HTMLElement>('[data-modal="title"]')
      const closeWrap = dialog.querySelector<HTMLElement>('[data-modal="close-wrap"]')
      const pTextEls = gsap.utils.toArray<HTMLElement>('[data-modal="p-text"]', dialog)
      const pCaretEls = gsap.utils.toArray<HTMLElement>('[data-modal="p-caret"]', dialog)

      pTextEls.forEach((el) => {
        el.textContent = ''
      })
      gsap.set(pCaretEls, { opacity: 0 })

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      const animatedEls = [headerMedia, sectorTag, titleEl, closeWrap].filter(
        (el): el is HTMLElement => el !== null,
      )

      if (prefersReducedMotion) {
        destination.paragraphs.forEach((text, i) => {
          if (pTextEls[i]) pTextEls[i].textContent = text
        })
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

      // Estado inicial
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

      // 1. Fondo atenuado + apertura del modal como holograma parpadeante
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
          skewX: -4,
          scaleY: 0.96,
          duration: 0.045,
          ease: 'steps(1)',
        })
        .to(dialog, {
          autoAlpha: 0.94,
          skewX: 3,
          scaleY: 1.01,
          filter: 'brightness(1.7) contrast(1.35)',
          duration: 0.05,
          ease: 'steps(1)',
        })
        .to(dialog, {
          autoAlpha: 0.28,
          skewX: -2,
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

      // 2. Imagen de encabezado con efecto de sintonización de canal de TV
      if (headerMedia) {
        tl.add(
          createTvTuneTimeline(headerMedia, { intensity: 0.95, durationScale: 0.95 }),
          '>-0.02',
        )
      }

      if (sectorTag) {
        tl.add(
          createTvTuneTimeline(sectorTag, { intensity: 0.75, durationScale: 0.8 }),
          '>-0.12',
        )
      }

      // 3. H1 con efecto de sintonización de canal de TV
      if (titleEl) {
        tl.add(
          createTvTuneTimeline(titleEl, { intensity: 0.95, durationScale: 0.95 }),
          '>-0.08',
        )
      }

      // Botón inferior disponible en cuanto termina el título para nunca bloquear el cierre
      if (closeWrap) {
        tl.to(
          closeWrap,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.34,
            ease: 'power2.out',
          },
          '>-0.04',
        )
      }

      // 4. Los 3 párrafos P tipeados secuencialmente estilo teclado
      destination.paragraphs.forEach((paragraphText, index) => {
        const textEl = pTextEls[index]
        if (!textEl) return

        tl.add(
          createTypewriterTimeline(textEl, paragraphText, {
            duration: Math.max(0.85, paragraphText.length * 0.0055),
            caretEl: pCaretEls[index] ?? null,
            hideCaretOnComplete: true,
          }),
          index === 0 ? '<-0.12' : '>-0.04',
        )
      })
    },
    { dependencies: [destination?.id] },
  )

  if (!destination) return null

  const { width, height } = size
  const cut = Math.round(Math.min(24, Math.max(14, width * 0.032)))
  const { path: borderPath, perimeter } = buildModalChamferPath(width, height, 2, cut)
  const beamLength = Math.round(perimeter * 0.22)

  return createPortal(
    <div
      ref={overlayRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="destination-modal-title"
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
        {/* Marco SVG octogonal con borde rojo láser y brillo recorriendo todo el perímetro */}
        <svg
          className={styles.laserSvg}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <filter id={glowFilterId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Cuerpo oscuro translúcido del holograma */}
          <path d={borderPath} className={styles.dialogFill} />

          {/* Borde rojo láser base continuo */}
          <path d={borderPath} className={styles.laserBase} />

          {/* Haz luminoso rojo recorriendo todo el borde (halo + núcleo brillante) */}
          <path
            d={borderPath}
            className={styles.laserBeamGlow}
            filter={`url(#${glowFilterId})`}
          />
          <path d={borderPath} className={styles.laserBeamCore} />
        </svg>

        {/* Contenido interior del modal */}
        <div className={styles.inner}>
          {/* Encabezado con imagen del lugar */}
          <div className={styles.headerMedia} data-modal="header-media">
            {destination.imageSrc ? (
              <img
                src={destination.imageSrc}
                alt={destination.title}
                className={styles.headerImage}
                draggable={false}
              />
            ) : null}
            <div className={styles.headerScanlines} aria-hidden="true" />
            <div className={styles.headerVignette} aria-hidden="true" />

            <div className={styles.headerMeta} data-modal="sector-tag">
              <span className={styles.sectorDot} aria-hidden="true" />
              <span className={styles.sectorText}>{destination.subtitle}</span>
              <span className={styles.sectorCode}>{destination.sectorCode}</span>
            </div>
          </div>

          {/* Cuerpo: H1 + 3 párrafos P */}
          <div className={styles.body}>
            <h1
              id="destination-modal-title"
              className={styles.title}
              data-modal="title"
            >
              {destination.title}
            </h1>

            <div className={styles.paragraphs}>
              {destination.paragraphs.map((text, index) => (
                <div key={index} className={styles.paragraphSlot}>
                  <p className={styles.paragraphGhost} aria-hidden="true">
                    {text}
                  </p>
                  <p className={styles.paragraphLive} aria-label={text}>
                    <span data-modal="p-text" />
                    <span
                      className={styles.caret}
                      data-modal="p-caret"
                      aria-hidden="true"
                    />
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Botón inferior para cerrar el modal */}
          <div className={styles.footer} data-modal="close-wrap">
            <HudButton
              label={t.destinations.closeLabel}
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
