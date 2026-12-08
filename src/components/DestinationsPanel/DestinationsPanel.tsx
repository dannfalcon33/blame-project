import { useEffect, useRef, useState } from 'react'
import { DESTINATION_ITEMS, HERO_CONTENT } from '../../data/heroData'
import styles from './DestinationsPanel.module.css'

export interface DestinationsPanelProps {
  onSelectDestination?: (destinationId: string) => void
  onViewMap?: () => void
}

interface BoxSize {
  width: number
  height: number
}

function renderTitleChars(text: string, lineKey: string) {
  return text.split('').map((char, idx) => {
    if (char === ' ') {
      return (
        <span
          key={`${lineKey}-sp-${idx}`}
          className={styles.titleSpace}
          aria-hidden="true"
        >
          {'\u00A0'}
        </span>
      )
    }

    return (
      <span
        key={`${lineKey}-${idx}`}
        className={styles.titleCharCell}
        data-hud="dest-char"
        data-target-char={char}
        aria-hidden="true"
      >
        <span className={styles.titleCharGhost}>{char}</span>
        <span className={styles.titleCharLive} data-hud="dest-char-live">
          A
        </span>
      </span>
    )
  })
}

/**
 * Construye la silueta poligonal asimétrica del contenedor DESTINATIONS
 * respetando el chaflán superior izquierdo, escalón técnico superior y remate inclinado derecho.
 */
function buildPanelPolygon(w: number, h: number): string {
  const cutTL = Math.round(Math.min(46, Math.max(24, h * 0.23)))
  const stepX = Math.round(Math.min(w * 0.22, 230))
  const stepDrop = Math.round(Math.min(10, h * 0.055))
  const cutTR = Math.round(Math.min(18, h * 0.1))
  const rightSlant = Math.round(Math.min(42, h * 0.22))
  const cutBL = Math.round(Math.min(10, h * 0.06))

  return [
    `M ${cutTL} 1`,
    `L ${stepX} 1`,
    `L ${stepX + 14} ${1 + stepDrop}`,
    `L ${w - cutTR} ${1 + stepDrop}`,
    `L ${w - 1} ${1 + stepDrop + cutTR}`,
    `L ${w - rightSlant} ${h - 1}`,
    `L ${cutBL} ${h - 1}`,
    `L 1 ${h - cutBL}`,
    `L 1 ${cutTL}`,
    'Z',
  ].join(' ')
}

export function DestinationsPanel({
  onSelectDestination,
  onViewMap,
}: DestinationsPanelProps) {
  const panelRef = useRef<HTMLElement | null>(null)
  const [size, setSize] = useState<BoxSize>({ width: 960, height: 210 })

  useEffect(() => {
    const el = panelRef.current
    if (!el) return

    const update = () => {
      const rect = el.getBoundingClientRect()
      const w = Math.round(rect.width)
      const h = Math.round(rect.height)
      if (w > 0 && h > 0) {
        setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }))
      }
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const { width, height } = size
  const panelPath = buildPanelPolygon(width, height)
  const { destinationsPanel } = HERO_CONTENT
  const fullPanelTitle = `${destinationsPanel.titleLine1} ${destinationsPanel.titleLine2}`

  return (
    <section
      ref={panelRef}
      className={styles.panel}
      aria-label="Destinations — Explore the Red Sphere"
      data-hud="destinations"
    >
      {/* Marco HUD poligonal exacto mediante SVG */}
      <svg
        className={styles.frameSvg}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        aria-hidden="true"
      >
        <path d={panelPath} className={styles.panelFill} />
        <path d={panelPath} className={styles.panelBorder} />

        {/* Acentos metálicos en esquinas del marco */}
        <line
          x1={Math.round(Math.min(46, Math.max(24, height * 0.23)))}
          y1={1}
          x2={Math.round(Math.min(46, Math.max(24, height * 0.23))) + 38}
          y2={1}
          className={styles.cornerHighlight}
        />
        <line
          x1={Math.round(width * 0.24)}
          y1={height - 1}
          x2={Math.round(width * 0.62)}
          y2={height - 1}
          className={styles.bottomAccent}
        />
      </svg>

      <div className={styles.inner}>
        {/* Columna izquierda de texto: H2 TV tune -> Título A-Z -> P teclado -> VIEW MAP TV tune */}
        <div className={styles.infoCol}>
          <h2 className={styles.eyebrow} data-hud="dest-eyebrow">
            {destinationsPanel.eyebrow}
          </h2>

          <p className={styles.title} aria-label={fullPanelTitle} data-hud="dest-title">
            <span className={styles.titleLine}>
              {renderTitleChars(destinationsPanel.titleLine1, 'd1')}
            </span>
            <span className={styles.titleLine}>
              {renderTitleChars(destinationsPanel.titleLine2, 'd2')}
            </span>
          </p>

          <div className={styles.descriptionWrap} data-hud="dest-p">
            <p className={styles.descriptionGhost} aria-hidden="true">
              {destinationsPanel.description}
            </p>
            <p className={styles.descriptionLive} aria-label={destinationsPanel.description}>
              <span data-hud="dest-p-text" />
              <span className={styles.caret} data-hud="dest-p-caret" aria-hidden="true" />
            </p>
          </div>

          <button
            type="button"
            className={styles.viewMapBtn}
            data-hud="dest-view-link"
            onClick={onViewMap}
          >
            <span>{destinationsPanel.actionLabel}</span>
            <svg viewBox="0 0 16 10" fill="none" aria-hidden="true">
              <line x1="0.5" y1="5" x2="14" y2="5" stroke="currentColor" strokeWidth="1.2" />
              <polyline points="10,1.2 14.2,5 10,8.8" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </button>
        </div>

        {/* 4 Tarjetas paralelogramo inclinadas con curvaturas reales */}
        <div className={styles.cardsTrack}>
          {DESTINATION_ITEMS.map((item, idx) => {
            const isFirst = idx === 0
            const isLast = idx === DESTINATION_ITEMS.length - 1

            return (
              <div
                key={item.id}
                className={styles.cardSlot}
                data-hud="destination-card"
              >
                <button
                  type="button"
                  className={`${styles.card} ${isFirst ? styles.cardFirst : ''} ${
                    isLast ? styles.cardLast : ''
                  }`}
                  onClick={() => onSelectDestination?.(item.id)}
                >
                  <div className={styles.cardMedia}>
                    {item.imageSrc ? (
                      <img
                        src={item.imageSrc}
                        alt={item.title}
                        className={styles.cardImage}
                        loading="eager"
                        decoding="async"
                      />
                    ) : (
                      <div className={styles.cardPlaceholder} aria-hidden="true">
                        <span className={styles.placeholderGrid} />
                      </div>
                    )}
                    <span className={styles.cardScanNoise} aria-hidden="true" />
                  </div>

                  <div className={styles.cardVignette} aria-hidden="true" />

                  <div className={styles.cardFooter}>
                    <span className={styles.cardTitle}>{item.title}</span>
                    <svg
                      className={styles.cardReticle}
                      viewBox="0 0 18 18"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle cx="9" cy="9" r="5" className={styles.cardReticleRing} />
                      <circle cx="9" cy="9" r="1.4" className={styles.cardReticleDot} />
                      <line x1="9" y1="1" x2="9" y2="4.2" className={styles.cardReticleAxis} />
                      <line x1="9" y1="13.8" x2="9" y2="17" className={styles.cardReticleAxis} />
                      <line x1="1" y1="9" x2="4.2" y2="9" className={styles.cardReticleAxis} />
                      <line x1="13.8" y1="9" x2="17" y2="9" className={styles.cardReticleAxis} />
                    </svg>
                  </div>
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
