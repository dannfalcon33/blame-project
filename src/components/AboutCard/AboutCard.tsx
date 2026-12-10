import { useEffect, useId, useRef, useState } from 'react'
import type { AboutCardIcon, AboutCardItem } from '../../data/aboutData'
import styles from './AboutCard.module.css'

export interface AboutCardProps {
  item: AboutCardItem
  onClick?: (item: AboutCardItem) => void
}

interface BoxSize {
  width: number
  height: number
}

function buildAboutCardPath(
  w: number,
  h: number,
  inset: number,
  cut: number,
): { path: string; perimeter: number } {
  const x0 = inset
  const y0 = inset
  const x1 = Math.max(inset + 4, w - inset)
  const y1 = Math.max(inset + 4, h - inset)
  const c = Math.min(cut, (x1 - x0) * 0.14, (y1 - y0) * 0.24)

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
  return { path, perimeter: Math.max(100, Math.round(straight + diagonals)) }
}

function renderWatermarkIcon(kind: AboutCardIcon) {
  if (kind === 'artist') {
    return (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <line x1="8" y1="54" x2="54" y2="10" stroke="currentColor" strokeWidth="1.2" />
        <line x1="16" y1="10" x2="56" y2="48" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        <line x1="22" y1="8" x2="22" y2="56" stroke="currentColor" strokeWidth="1.2" />
        <line x1="42" y1="12" x2="42" y2="54" stroke="currentColor" strokeWidth="1" opacity="0.75" />
        <line x1="8" y1="26" x2="56" y2="26" stroke="currentColor" strokeWidth="1" opacity="0.7" />
        <line x1="12" y1="42" x2="54" y2="42" stroke="currentColor" strokeWidth="1.2" />
        <polyline points="22,26 42,16 52,26" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    )
  }

  if (kind === 'works') {
    return (
      <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="10" y="14" width="24" height="34" stroke="currentColor" strokeWidth="1.3" />
        <line x1="15" y1="22" x2="29" y2="22" stroke="currentColor" strokeWidth="1.2" />
        <line x1="15" y1="27" x2="26" y2="27" stroke="currentColor" strokeWidth="1" opacity="0.75" />
        <rect x="26" y="20" width="26" height="34" fill="rgba(10,12,16,0.7)" stroke="currentColor" strokeWidth="1.3" />
        <line x1="31" y1="28" x2="47" y2="28" stroke="currentColor" strokeWidth="1.2" />
        <line x1="31" y1="34" x2="44" y2="34" stroke="currentColor" strokeWidth="1" opacity="0.75" />
        <line x1="31" y1="40" x2="47" y2="40" stroke="currentColor" strokeWidth="1" opacity="0.75" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M10 18C18 16 25 18 32 23C39 18 46 16 54 18V48C46 46 39 48 32 52C25 48 18 46 10 48V18Z"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      <line x1="32" y1="23" x2="32" y2="52" stroke="currentColor" strokeWidth="1.2" />
      <line x1="15" y1="26" x2="27" y2="29" stroke="currentColor" strokeWidth="1" opacity="0.75" />
      <line x1="15" y1="33" x2="27" y2="36" stroke="currentColor" strokeWidth="1" opacity="0.75" />
      <line x1="15" y1="40" x2="27" y2="43" stroke="currentColor" strokeWidth="1" opacity="0.75" />
      <line x1="49" y1="26" x2="37" y2="29" stroke="currentColor" strokeWidth="1" opacity="0.75" />
      <line x1="49" y1="33" x2="37" y2="36" stroke="currentColor" strokeWidth="1" opacity="0.75" />
      <line x1="49" y1="40" x2="37" y2="43" stroke="currentColor" strokeWidth="1" opacity="0.75" />
    </svg>
  )
}

/**
 * Tarjeta de contenido de la sección 04 ABOUT fiel al mockup:
 * - Silueta octogonal oscura con acentos láser rojos en esquina superior e inferior derecha.
 * - Marca de agua vectorial arquitectónica/editorial en la esquina superior derecha.
 * - En hover: se ilumina por completo en rojo carmesí con borde perimetral láser.
 */
export function AboutCard({ item, onClick }: AboutCardProps) {
  const cardRef = useRef<HTMLButtonElement | null>(null)
  const glowFilterId = useId()
  const [size, setSize] = useState<BoxSize>({ width: 410, height: 158 })

  // Medición segura con offsetWidth/offsetHeight (inmune a transforms de GSAP)
  useEffect(() => {
    const el = cardRef.current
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
  }, [])

  const { width, height } = size
  const cut = Math.round(Math.min(16, height * 0.12))
  const inner = buildAboutCardPath(width, height, 4, cut)
  const outer = buildAboutCardPath(width, height, 1.5, cut + 2)

  // Remates láser en esquina superior derecha e inferior derecha (como en el mockup)
  const topRightAccent = `M ${Math.round(width * 0.72)} 4 L ${width - 4 - cut} 4 L ${width - 4} ${4 + cut}`
  const bottomRightAccent = `M ${width - 4} ${Math.round(height * 0.6)} L ${width - 4} ${height - 4 - cut} L ${width - 4 - cut} ${height - 4} L ${Math.round(width * 0.68)} ${height - 4}`

  return (
    <button
      ref={cardRef}
      type="button"
      className={styles.card}
      onClick={() => onClick?.(item)}
      style={{ '--card-perimeter': outer.perimeter } as React.CSSProperties}
    >
      {/* Marco SVG octogonal + acentos rojos + iluminación perimetral en hover */}
      <svg
        className={styles.frameSvg}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <filter id={glowFilterId} x="-15%" y="-25%" width="130%" height="150%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path d={inner.path} className={styles.innerFill} />
        <path d={inner.path} className={styles.innerStroke} />

        {/* Acentos láser característicos en esquina superior e inferior derecha */}
        <path
          d={topRightAccent}
          className={styles.cornerLaser}
          filter={`url(#${glowFilterId})`}
        />
        <path
          d={bottomRightAccent}
          className={styles.cornerLaser}
          filter={`url(#${glowFilterId})`}
        />

        {/* Borde perimetral rojo envolvente en hover */}
        <path
          d={outer.path}
          className={styles.outerGlow}
          filter={`url(#${glowFilterId})`}
        />
        <path d={outer.path} className={styles.outerLine} />
      </svg>

      {/* Marca de agua geométrica superior derecha */}
      <span className={styles.watermark} aria-hidden="true">
        {renderWatermarkIcon(item.icon)}
      </span>

      {/* Contenido de la tarjeta */}
      <div className={styles.content}>
        <span className={styles.tag}>{item.tag}</span>
        <h3 className={styles.title}>{item.title}</h3>
        <p className={styles.description}>{item.description}</p>

        <span className={styles.actionRow}>
          <span className={styles.actionLabel}>{item.actionLabel}</span>
          <svg viewBox="0 0 16 10" fill="none" aria-hidden="true">
            <line x1="0.5" y1="5" x2="14" y2="5" stroke="currentColor" strokeWidth="1.25" />
            <polyline points="10,1.2 14.2,5 10,8.8" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        </span>
      </div>
    </button>
  )
}
