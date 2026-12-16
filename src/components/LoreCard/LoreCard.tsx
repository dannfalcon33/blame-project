import { useEffect, useId, useRef, useState } from 'react'
import type { LoreCardItem } from '../../data/loreData'
import styles from './LoreCard.module.css'

export interface LoreCardProps {
  item: LoreCardItem
  onClick?: (item: LoreCardItem) => void
}

interface BoxSize {
  width: number
  height: number
}

function buildChamferPath(
  w: number,
  h: number,
  inset: number,
  cut: number,
): { path: string; perimeter: number } {
  const x0 = inset
  const y0 = inset
  const x1 = Math.max(inset + 4, w - inset)
  const y1 = Math.max(inset + 4, h - inset)
  const c = Math.min(cut, (x1 - x0) * 0.16, (y1 - y0) * 0.36)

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

/**
 * Tarjeta de archivo Lore (01 // CHARACTERS, 02 // THE LEVEL CITY, 03 // SILICON LIFE):
 * - En reposo: marco octogonal gris metálico oscuro.
 * - En hover: se ilumina en rojo carmesí con borde rojo láser envolvente y acento en índice, miniatura y [+].
 */
export function LoreCard({ item, onClick }: LoreCardProps) {
  const cardRef = useRef<HTMLButtonElement | null>(null)
  const glowFilterId = useId()
  const [size, setSize] = useState<BoxSize>({ width: 400, height: 92 })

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
  const cutInner = Math.round(Math.min(13, height * 0.18))
  const cutOuter = cutInner + 2
  const inner = buildChamferPath(width, height, 5, cutInner)
  const outer = buildChamferPath(width, height, 1.5, cutOuter)

  return (
    <button
      ref={cardRef}
      type="button"
      className={styles.card}
      onClick={() => onClick?.(item)}
      style={{ '--card-perimeter': outer.perimeter } as React.CSSProperties}
    >
      {/* Marco SVG octogonal con línea roja perimetral envolvente en hover */}
      <svg
        className={styles.frameSvg}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <filter id={glowFilterId} x="-15%" y="-35%" width="130%" height="170%">
            <feGaussianBlur stdDeviation="2.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path d={inner.path} className={styles.innerFill} />
        <path d={inner.path} className={styles.innerStroke} />

        <path
          d={outer.path}
          className={styles.outerGlow}
          filter={`url(#${glowFilterId})`}
        />
        <path d={outer.path} className={styles.outerLine} />
      </svg>

      <div className={styles.content}>
        {/* Miniatura cuadrada monocromática */}
        <div className={styles.thumbFrame}>
          {item.imageSrc ? (
            <img
              src={item.imageSrc}
              alt={item.title}
              className={styles.thumbImage}
              decoding="async"
              draggable={false}
            />
          ) : null}
        </div>

        {/* Título e índice */}
        <div className={styles.meta}>
          <div className={styles.titleRow}>
            <span className={styles.index}>{item.index} //</span>
            <span className={styles.title}>{item.title}</span>
          </div>
          <span className={styles.subtitle}>{item.subtitle}</span>
        </div>

        {/* Símbolo [+] derecho */}
        <span className={styles.plusTag} aria-hidden="true">
          [+]
        </span>
      </div>
    </button>
  )
}
