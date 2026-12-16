import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import {
  createTvTuneTimeline,
  createTypewriterTimeline,
} from '../../animations/hudChoreography'
import type { TargetSector } from '../../data/locationsData'
import { useLanguage } from '../../i18n'
import styles from './LocationTargetCard.module.css'

gsap.registerPlugin(useGSAP)

export interface LocationTargetCardProps {
  /** Se activa cuando termina la coreografía inicial para habilitar re-tipeo al cambiar objetivo con flechas */
  isReady: boolean
  /** Lista reutilizable de objetivos (por defecto los 5 sectores de Red Sphere) */
  targets?: TargetSector[]
  /** Texto del botón principal de selección */
  actionLabel?: string
  /** Callback opcional para futuras escenas (desactivado en standby si no se pasa) */
  onConfirmTarget?: (target: TargetSector) => void
}

/**
 * Componente reutilizable selector de objetivos HUD (sin marco ni fondo exterior):
 * - Flota limpiamente sobre la escena mostrando visor, telemetría y controles.
 * - Interferencia/sintonización TV cada 6s en la imagen de vista previa.
 * - Botones en reposo gris con efecto hover rojo luminoso estilo CTA.
 */
export function LocationTargetCard({
  isReady,
  targets,
  actionLabel,
  onConfirmTarget,
}: LocationTargetCardProps) {
  const { language, t } = useLanguage()
  const resolvedTargets = targets ?? t.locations.targets
  const resolvedActionLabel = actionLabel ?? t.locations.destineAction
  const cardRef = useRef<HTMLElement | null>(null)
  const hasInteractedRef = useRef(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const current: TargetSector = resolvedTargets[activeIndex] ?? resolvedTargets[0]
  const totalCount = String(resolvedTargets.length).padStart(2, '0')

  // Al cambiar de objetivo con las flechas (tras la carga inicial):
  // sintonización TV en la imagen + tipeado rápido de los textos nuevos
  useGSAP(
    () => {
      if (!isReady || !hasInteractedRef.current || !cardRef.current) return

      const root = cardRef.current
      const imgWrap = root.querySelector<HTMLElement>('[data-target="image-stage"]')
      const previewEl = root.querySelector<HTMLElement>('[data-target="preview-text"]')
      const sectorEl = root.querySelector<HTMLElement>('[data-target="sector-text"]')
      const titleEl = root.querySelector<HTMLElement>('[data-target="title-text"]')
      const titleCaret = root.querySelector<HTMLElement>('[data-target="title-caret"]')
      const coordEl = root.querySelector<HTMLElement>('[data-target="coord-text"]')

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches

      if (prefersReducedMotion) {
        if (previewEl) previewEl.textContent = current.previewCode
        if (sectorEl) sectorEl.textContent = current.sectorTag
        if (titleEl) titleEl.textContent = current.title
        if (coordEl) coordEl.textContent = current.coordinates
        return
      }

      if (previewEl) previewEl.textContent = ''
      if (sectorEl) sectorEl.textContent = ''
      if (titleEl) titleEl.textContent = ''
      if (coordEl) coordEl.textContent = ''

      const switchTl = gsap.timeline()

      if (imgWrap) {
        switchTl.add(
          createTvTuneTimeline(imgWrap, { intensity: 0.9, durationScale: 0.72 }),
          0,
        )
      }

      if (previewEl) {
        switchTl.add(
          createTypewriterTimeline(previewEl, current.previewCode, { duration: 0.28 }),
          0.06,
        )
      }
      if (sectorEl) {
        switchTl.add(
          createTypewriterTimeline(sectorEl, current.sectorTag, { duration: 0.2 }),
          0.1,
        )
      }
      if (titleEl) {
        switchTl.add(
          createTypewriterTimeline(titleEl, current.title, {
            duration: 0.34,
            caretEl: titleCaret,
          }),
          0.14,
        )
      }
      if (coordEl) {
        switchTl.add(
          createTypewriterTimeline(coordEl, current.coordinates, { duration: 0.32 }),
          0.18,
        )
      }
    },
    { scope: cardRef, dependencies: [activeIndex] },
  )

  // Sincronización en vivo cuando cambia el idioma mientras la tarjeta ya está activa
  useEffect(() => {
    if (!isReady || !cardRef.current) return
    const root = cardRef.current
    const previewEl = root.querySelector<HTMLElement>('[data-target="preview-text"]')
    const sectorEl = root.querySelector<HTMLElement>('[data-target="sector-text"]')
    const titleEl = root.querySelector<HTMLElement>('[data-target="title-text"]')
    const coordEl = root.querySelector<HTMLElement>('[data-target="coord-text"]')

    if (previewEl) previewEl.textContent = current.previewCode
    if (sectorEl) sectorEl.textContent = current.sectorTag
    if (titleEl) titleEl.textContent = current.title
    if (coordEl) coordEl.textContent = current.coordinates
  }, [language, isReady, current.previewCode, current.sectorTag, current.title, current.coordinates])

  const handlePrev = () => {
    hasInteractedRef.current = true
    setActiveIndex((prev) => (prev - 1 + resolvedTargets.length) % resolvedTargets.length)
  }

  const handleNext = () => {
    hasInteractedRef.current = true
    setActiveIndex((prev) => (prev + 1) % resolvedTargets.length)
  }

  return (
    <aside
      ref={cardRef}
      className={`${styles.card} ${current.isSpecial ? styles.specialMode : ''}`}
      aria-label={t.locations.targetCardAria}
      data-loc="target-card"
      data-active-target-id={current.id}
    >
      <div className={styles.inner}>
        {/* Visor superior de ubicación con interferencia TV cada 6s */}
        <div className={styles.previewBox} data-target="preview-box">
          {/* Esquinas L-bracket HUD */}
          <span className={`${styles.corner} ${styles.cornerTL}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerTR}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBL}`} aria-hidden="true" />
          <span className={`${styles.corner} ${styles.cornerBR}`} aria-hidden="true" />

          <div className={styles.imageStage} data-target="image-stage">
            {current.imageSrc ? (
              <img
                key={current.id}
                src={current.imageSrc}
                alt={current.title}
                className={styles.previewImage}
                draggable={false}
              />
            ) : null}
            <div className={styles.scanlines} aria-hidden="true" />
            <div className={styles.tvGlitchFlash} aria-hidden="true" />
            <div className={styles.imageVignette} aria-hidden="true" />
          </div>

          <div className={styles.previewTopBar}>
            <span className={styles.typedSlot}>
              <span className={`${styles.previewCode} ${styles.ghost}`} aria-hidden="true">
                {current.previewCode}
              </span>
              <span className={`${styles.previewCode} ${styles.live}`}>
                <span data-target="preview-text" />
              </span>
            </span>

            <span className={styles.counter} data-target="counter">
              <span className={styles.counterCurrent}>{current.index}</span>
              <span className={styles.counterSep}> / {totalCount}</span>
            </span>
          </div>
        </div>

        {/* Telemetría de sector: etiqueta roja + título + coordenadas */}
        <div className={styles.infoBlock}>
          <span className={styles.typedSlot}>
            <span className={`${styles.sectorTag} ${styles.ghost}`} aria-hidden="true">
              {current.sectorTag}
            </span>
            <span className={`${styles.sectorTag} ${styles.live}`}>
              <span data-target="sector-text" />
            </span>
          </span>

          <div className={styles.titleRow}>
            <span className={styles.typedSlot}>
              <span className={`${styles.targetTitle} ${styles.ghost}`} aria-hidden="true">
                {current.title}
              </span>
              <h3 className={`${styles.targetTitle} ${styles.live}`} aria-label={current.title}>
                <span data-target="title-text" />
                <span
                  className={styles.caret}
                  data-target="title-caret"
                  aria-hidden="true"
                />
              </h3>
            </span>

            <span className={styles.typedSlot}>
              <span className={`${styles.coordText} ${styles.ghost}`} aria-hidden="true">
                {current.coordinates}
              </span>
              <span className={`${styles.coordText} ${styles.live}`}>
                <span data-target="coord-text" />
              </span>
            </span>
          </div>
        </div>

        {/* Botonera: reposo gris -> hover rojo láser CTA */}
        <div className={styles.controls} data-target="controls">
          <button
            type="button"
            className={`${styles.hudActionBtn} ${styles.destineBtn}`}
            aria-disabled={!onConfirmTarget}
            onClick={(e) => {
              if (!onConfirmTarget) {
                e.preventDefault()
                return
              }
              onConfirmTarget(current)
            }}
          >
            <span className={styles.btnBracket} aria-hidden="true">[</span>
            <span className={styles.btnLabel}>{resolvedActionLabel}</span>
            <span className={styles.btnBracket} aria-hidden="true">]</span>
          </button>

          {/* Flechas de navegación entre los 5 objetivos */}
          <div className={styles.arrowsRow}>
            <button
              type="button"
              className={`${styles.hudActionBtn} ${styles.arrowBtn}`}
              aria-label={t.locations.prevAria}
              onClick={handlePrev}
            >
              <svg viewBox="0 0 24 14" fill="none" aria-hidden="true">
                <line x1="22" y1="7" x2="3" y2="7" stroke="currentColor" strokeWidth="1.4" />
                <polyline
                  points="9,1.8 3,7 9,12.2"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="square"
                />
              </svg>
            </button>

            <button
              type="button"
              className={`${styles.hudActionBtn} ${styles.arrowBtn}`}
              aria-label={t.locations.nextAria}
              onClick={handleNext}
            >
              <svg viewBox="0 0 24 14" fill="none" aria-hidden="true">
                <line x1="2" y1="7" x2="21" y2="7" stroke="currentColor" strokeWidth="1.4" />
                <polyline
                  points="15,1.8 21,7 15,12.2"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="square"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}
